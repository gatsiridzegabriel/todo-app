import mongoose from 'mongoose'; // ბიბლიოთეკა MongoDB-სთან სამუშაოდ

// სქემა = რა ველები აქვს დოკუმენტს ბაზაში
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true }, // unique: ორი ერთნაირი ვერ იქნება
  password: { type: String, required: true }, // აქ ინახება მხოლოდ ჰეში
});

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  done: { type: Boolean, default: false }, // ახალი დავალება შეუსრულებელია
  progress: { type: Number, default: 0, min: 0, max: 100 }, // შესრულების დონე (0-დან 100%-მდე)
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // ვისია დავალება
});

// მოდელი = ობიექტი, რომლითაც ვეძებთ, ვამატებთ, ვცვლით და ვშლით
export const User = mongoose.model('User', userSchema);
export const Task = mongoose.model('Task', taskSchema);
