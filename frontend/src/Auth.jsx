import { useState } from 'react';
import { api } from './api.js';

export default function Auth({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false); // რომელი ფორმა ჩანს
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false); // შეტყობინების ფერი: წითელი თუ მწვანე
  const [show, setShow] = useState(false); // true = პაროლი ჩანს ტექსტად

  // ...form ძველ ველებს ინარჩუნებს, [e.target.name] ცვლის მხოლოდ ერთს
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault(); // გვერდი არ გადაიტვირთოს
    try {
      if (isRegister) {
        const data = await api('/register', 'POST', form);
        setMessage(data.message);
        setIsError(false);
        setIsRegister(false); // გადავდივართ შესვლაზე
      } else {
        const data = await api('/login', 'POST', form);
        localStorage.setItem('token', data.token); // ვინახავთ ტოკენს
        localStorage.setItem('name', data.name);
        onLogin(data.name); // ვატყობინებთ App-ს
      }
    } catch (err) {
      setMessage(err.message); // სერვერის შეცდომის ტექსტი
      setIsError(true);
    }
  }

  function toggleMode() {
    setIsRegister(!isRegister);
    setMessage('');
    setIsError(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-md sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-emerald-950 sm:text-3xl">
            {isRegister ? 'რეგისტრაცია' : 'შესვლა'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isRegister
              ? 'შექმენი ანგარიში დავალებების სამართავად'
              : 'შედი სისტემაში შენს დავალებებზე წვდომისთვის'}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {isRegister && (
            <div>
              <label htmlFor="name" className="mb-1 block text-sm font-medium text-slate-700">
                სახელი
              </label>
              <input
                id="name"
                name="name"
                placeholder="მაგ: გიორგი"
                value={form.name}
                onChange={change}
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-200"
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
              ელ. ფოსტა
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="name@example.com"
              value={form.email}
              onChange={change}
              required
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-200"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">
              პაროლი
            </label>
            <div className="relative">
              {/* type იცვლება: text = ჩანს, password = დამალულია */}
              <input
                id="password"
                name="password"
                type={show ? 'text' : 'password'}
                placeholder="მინიმუმ 6 სიმბოლო"
                value={form.password}
                onChange={change}
                minLength={isRegister ? 6 : undefined}
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pr-20 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-200"
              />
              {/* type="button": ფორმას არ აგზავნის, მხოლოდ ცვლის show-ს */}
              <button
                type="button"
                onClick={() => setShow(!show)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded px-2 py-1 text-xs font-medium text-emerald-700 transition hover:bg-emerald-50 hover:text-emerald-900"
              >
                {show ? 'დამალვა' : 'ჩვენება'}
              </button>
            </div>
          </div>

          {message && (
            <p
              className={`rounded-lg border px-3 py-2 text-sm ${
                isError
                  ? 'border-red-200 bg-red-50 text-red-700'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
              }`}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            className="w-full cursor-pointer rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-300"
          >
            {isRegister ? 'რეგისტრაცია' : 'შესვლა'}
          </button>
        </form>

        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={toggleMode}
            className="cursor-pointer text-sm font-medium text-emerald-700 transition hover:text-emerald-900 hover:underline"
          >
            {isRegister ? 'უკვე მაქვს ანგარიში' : 'ანგარიშის შექმნა'}
          </button>
        </div>
      </div>
    </main>
  );
}