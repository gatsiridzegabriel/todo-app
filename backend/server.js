import 'dotenv/config'; // .env ფაილს კითხულობს process.env-ში
import express from 'express'; // სერვერის ფრეიმვორკი
import mongoose from 'mongoose';
import bcrypt from 'bcrypt'; // პაროლის დაჰეშვა
import jwt from 'jsonwebtoken'; // შესვლის "საშვი" (ტოკენი)
import { User, Task } from './models.js';

const app = express(); // ვქმნით აპლიკაციას
app.use(express.json()); // middleware: მოთხოვნის JSON-ს დებს req.body-ში

// ---------- რეგისტრაცია ----------
app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body || {}; // ფორმიდან მოსული მონაცემები
  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!cleanName || !cleanEmail || typeof password !== 'string' || password.length < 6)
    return res.status(400).json({ message: 'შეავსეთ ყველა ველი (პაროლი მინ. 6 სიმბოლო)' });
  if (await User.findOne({ email: cleanEmail })) // ელ. ფოსტის უნიკალურობის შემოწმება
    return res.status(400).json({ message: 'ეს ელ. ფოსტა უკვე რეგისტრირებულია' });
  const hash = await bcrypt.hash(password, 10); // 10 = salt rounds (სირთულე)
  await User.create({ name: cleanName, email: cleanEmail, password: hash }); // ვინახავთ ჰეშს და არა პაროლს
  res.status(201).json({ message: 'რეგისტრაცია წარმატებულია' }); // 201 = შეიქმნა
});

// ---------- შესვლა ----------
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body || {};
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!cleanEmail || typeof password !== 'string' || !password)
    return res.status(400).json({ message: 'შეიყვანეთ ელ. ფოსტა და პაროლი' });
  const user = await User.findOne({ email: cleanEmail }); // ვეძებთ მომხმარებელს
  // compare ადარებს შეყვანილ პაროლს შენახულ ჰეშს (true / false)
  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ message: 'ელ. ფოსტა ან პაროლი არასწორია' });
  // ტოკენში ვწერთ მომხმარებლის id-ს და ხელს ვაწერთ საიდუმლო გასაღებით
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.json({ token, name: user.name });
});

// ---------- middleware: ამოწმებს, შესულია თუ არა ----------
function auth(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1]; // "Bearer xxx" -> "xxx"
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id; // ყალბ ტოკენზე ისვრის შეცდომას
    next(); // ყველაფერი რიგზეა, გადავდივართ როუტზე
  } catch {
    res.status(401).json({ message: 'გთხოვთ, თავიდან შეხვიდეთ სისტემაში' });
  }
}

// ---------- CRUD (ყველგან user: req.userId, რომ სხვისი ვერ ნახო) ----------
app.get('/api/tasks', auth, async (req, res) => { // Read
  res.json(await Task.find({ user: req.userId }));
});

app.post('/api/tasks', auth, async (req, res) => { // Create
  const task = await Task.create({ title: req.body.title, user: req.userId });
  res.status(201).json(task);
});

app.put('/api/tasks/:id', auth, async (req, res) => { // Update
  const { title, done, progress } = req.body || {};
  const updates = {};
  if (title !== undefined) updates.title = title;
  if (progress !== undefined) {
    const value = Number(progress);
    if (Number.isNaN(value) || value < 0 || value > 100)
      return res.status(400).json({ message: 'პროცენტი უნდა იყოს 0-დან 100-მდე' });
    updates.progress = value;
    updates.done = value === 100; // 100%-ზე დავალება ავტომატურად შესრულებულია
  } else if (done !== undefined) {
    updates.done = done;
    updates.progress = done ? 100 : 0; // მონიშვნისას 100%, მოხსნისას 0%
  }
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.userId }, // რომელი (:id მისამართიდან)
    updates, // რა შეიცვალოს
    { new: true, runValidators: true } // დააბრუნე განახლებული და შეამოწმე სქემით
  );
  if (!task) return res.status(404).json({ message: 'ვერ მოიძებნა' });
  res.json(task);
});

app.delete('/api/tasks/:id', auth, async (req, res) => { // Delete
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!task) return res.status(404).json({ message: 'ვერ მოიძებნა' });
  res.json({ message: 'წაიშალა' });
});

// შეცდომების დამუშავება: Express 5 async შეცდომებს თვითონ აგზავნის აქ
app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 11000) // MongoDB: უნიკალური ველის (ელ. ფოსტის) დუბლიკატი
    return res.status(400).json({ message: 'ეს ელ. ფოსტა უკვე რეგისტრირებულია' });
  res.status(500).json({ message: 'სერვერის შეცდომა' });
});

// ჯერ ვუკავშირდებით Atlas-ს, მერე ვრთავთ სერვერს
await mongoose.connect(process.env.MONGO_URI);
app.listen(5000, () => console.log('სერვერი: http://localhost:5000'));
