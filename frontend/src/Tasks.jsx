import { useState, useEffect } from 'react';
import { api } from './api.js';

export default function Tasks({ name, onLogout }) {
  const [tasks, setTasks] = useState([]); // დავალებების სია
  const [title, setTitle] = useState(''); // ახალი დავალების ინფუთი
  const [message, setMessage] = useState(''); // შეცდომის შეტყობინება
  const [editingId, setEditingId] = useState(null); // რომელი დავალება რედაქტირდება
  const [editTitle, setEditTitle] = useState(''); // რედაქტირების ინფუთის ტექსტი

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
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    run(async () => {
      await api('/tasks', 'POST', { title: cleanTitle }); // Create
      setTitle(''); // ვასუფთავებთ ინფუთს
    });
  }

  const update = (task, changes) =>
    run(() => api('/tasks/' + task._id, 'PUT', changes)); // Update
  const remove = (id) => run(() => api('/tasks/' + id, 'DELETE')); // Delete

  // ძველ დავალებებს progress ველი შეიძლება არ ჰქონდეს — done-ის მიხედვით ვაჩვენებთ 100%-ს ან 0%-ს
  const getProgress = (task) => task.progress ?? (task.done ? 100 : 0);

  // გადაადგილებისას მაშინვე ვაახლებთ ეკრანს (ბაზას ყოველ პიქსელზე არ ვტვირთავთ)
  function changeProgress(id, value) {
    const num = Number(value);
    setTasks((prev) =>
      prev.map((t) => (t._id === id ? { ...t, progress: num, done: num === 100 } : t))
    );
  }

  // ხელის გაშვებისას (ან კლავიატურით შეცვლისას) ვინახავთ MongoDB-ში
  const saveProgress = (task, value) => update(task, { progress: Number(value) });

  function startEdit(task) {
    setEditingId(task._id);
    setEditTitle(task.title);
  }

  function saveEdit(e, task) {
    e.preventDefault();
    const cleanTitle = editTitle.trim();
    if (!cleanTitle) return;
    run(async () => {
      await api('/tasks/' + task._id, 'PUT', { title: cleanTitle });
      setEditingId(null); // ვხურავთ რედაქტირების რეჟიმს
      setEditTitle('');
    });
  }

  const doneCount = tasks.filter((task) => task.done).length; // შესრულებულების რაოდენობა

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-2xl space-y-5 sm:space-y-6">
        {/* ზედა პანელი: მისალმება და გასვლა */}
        <header className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold text-emerald-950 sm:text-2xl">
              {name}, შენი დავალებები
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              სულ: {tasks.length} • შესრულებული: {doneCount}
            </p>
          </div>
          <button
            onClick={onLogout}
            className="w-full cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 sm:w-auto"
          >
            გასვლა
          </button>
        </header>

        {/* ახალი დავალების დამატება */}
        <form
          onSubmit={add}
          className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:p-5"
        >
          <input
            placeholder="ახალი დავალება..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-200"
          />
          <button
            type="submit"
            className="w-full cursor-pointer rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-300 sm:w-auto"
          >
            დამატება
          </button>
        </form>

        {/* შეცდომის შეტყობინება */}
        {message && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
            {message}
          </p>
        )}

        {/* დავალებების სია */}
        {tasks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-8 text-center text-sm text-slate-500">
            ჯერ დავალებები არ გაქვს. დაამატე პირველი ზემოთ.
          </div>
        ) : (
          <ul className="space-y-3">
            {tasks.map((task) => ( // თითო დავალებაზე თითო <li>
              <li
                key={task._id} // key: React-ი ელემენტებს ამით არჩევს
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-200"
              >
                {editingId === task._id ? (
                  <form
                    onSubmit={(e) => saveEdit(e, task)}
                    className="flex flex-col gap-2 sm:flex-row sm:items-center"
                  >
                    <input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      required
                      autoFocus
                      className="flex-1 rounded-lg border border-emerald-500 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-200"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 cursor-pointer rounded-lg bg-emerald-700 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-emerald-800 sm:flex-none"
                      >
                        შენახვა
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="flex-1 cursor-pointer rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 sm:flex-none"
                      >
                        გაუქმება
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
                        <input
                          type="checkbox"
                          checked={task.done}
                          onChange={() => update(task, { done: !task.done })}
                          className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-emerald-700 sm:mt-0"
                        />
                        <span
                          className={`break-words text-sm sm:text-base ${
                            task.done ? 'text-slate-400 line-through' : 'text-slate-800'
                          }`}
                        >
                          {task.title}
                        </span>
                      </div>

                      <div className="flex shrink-0 gap-2">
                        <button
                          onClick={() => startEdit(task)}
                          className="flex-1 cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 sm:flex-none"
                        >
                          შეცვლა
                        </button>
                        <button
                          onClick={() => remove(task._id)}
                          className="flex-1 cursor-pointer rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-50 sm:flex-none"
                        >
                          წაშლა
                        </button>
                      </div>
                    </div>

                    {/* შესრულების სლაიდერი 0%-დან 100%-მდე */}
                    <div className="flex items-center gap-3 border-t border-slate-100 pt-3">
                      <span className="shrink-0 text-xs font-medium text-slate-500">
                        შესრულება
                      </span>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={getProgress(task)}
                        onChange={(e) => changeProgress(task._id, e.target.value)}
                        onPointerUp={(e) => saveProgress(task, e.target.value)}
                        onKeyUp={(e) => saveProgress(task, e.target.value)}
                        aria-label="დავალების შესრულების პროცენტი"
                        className="h-2 flex-1 cursor-pointer accent-emerald-700"
                      />
                      <span
                        className={`w-12 shrink-0 rounded-full px-2 py-0.5 text-center text-xs font-semibold ${
                          getProgress(task) === 100
                            ? 'bg-emerald-100 text-emerald-800'
                            : getProgress(task) > 0
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {getProgress(task)}%
                      </span>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
