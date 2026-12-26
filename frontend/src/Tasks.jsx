import { useState, useEffect } from 'react';
import { api } from './api.js';

export default function Tasks({ name, onLogout }) {
  const [tasks, setTasks] = useState([]); // დავალებების სია
  const [title, setTitle] = useState(''); // ინფუთის ტექსტი
  const [message, setMessage] = useState('');

  // ასრულებს მოქმედებას და მერე ბაზიდან თავიდან კითხულობს სიას
  async function run(action) {
    try {
      if (action) await action();
      setTasks(await api('/tasks')); // Read
      setMessage('');
    } catch (err) {
      setMessage(err.message);
    }
  }

  useEffect(() => { run(); }, []); // [] = მხოლოდ ერთხელ, გახსნისას

  function add(e) {
    e.preventDefault();
    run(async () => {
      await api('/tasks', 'POST', { title }); // Create
      setTitle(''); // ვასუფთავებთ ინფუთს
    });
  }

  const update = (task, changes) => run(() => api('/tasks/' + task._id, 'PUT', { ...task, ...changes })); // Update
  const remove = (id) => run(() => api('/tasks/' + id, 'DELETE')); // Delete

  function edit(task) {
    const text = prompt('ახალი ტექსტი', task.title); // პატარა ფანჯარა
    if (text) update(task, { title: text });
  }

  return (
    <main>
      <h1>{name}, შენი დავალებები</h1>
      <button onClick={onLogout}>გასვლა</button>
      <form onSubmit={add}>
        <input placeholder="ახალი დავალება" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <button>დამატება</button>
      </form>
      <p>{message}</p>
      <ul>
        {tasks.map((task) => ( // თითო დავალებაზე თითო <li>
          <li key={task._id}> {/* key: React-ი ელემენტებს ამით არჩევს */}
            <input type="checkbox" checked={task.done} onChange={() => update(task, { done: !task.done })} />
            <span className={task.done ? 'done' : ''}>{task.title}</span>
            <button onClick={() => edit(task)}>შეცვლა</button>
            <button onClick={() => remove(task._id)}>წაშლა</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
