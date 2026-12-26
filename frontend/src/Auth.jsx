import { useState } from 'react';
import { api } from './api.js';

export default function Auth({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false); // რომელი ფორმა ჩანს
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [message, setMessage] = useState('');
  const [show, setShow] = useState(false); // true = პაროლი ჩანს ტექსტად

  // ...form ძველ ველებს ინარჩუნებს, [e.target.name] ცვლის მხოლოდ ერთს
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault(); // გვერდი არ გადაიტვირთოს
    try {
      if (isRegister) {
        const data = await api('/register', 'POST', form);
        setMessage(data.message);
        setIsRegister(false); // გადავდივართ შესვლაზე
      } else {
        const data = await api('/login', 'POST', form);
        localStorage.setItem('token', data.token); // ვინახავთ ტოკენს
        localStorage.setItem('name', data.name);
        onLogin(data.name); // ვატყობინებთ App-ს
      }
    } catch (err) {
      setMessage(err.message); // სერვერის შეცდომის ტექსტი
    }
  }

  return (
    <main>
      <h1>{isRegister ? 'რეგისტრაცია' : 'შესვლა'}</h1>
      <form onSubmit={submit}>
        {isRegister && <input name="name" placeholder="სახელი" value={form.name} onChange={change} required />}
        <input name="email" type="email" placeholder="ელ. ფოსტა" value={form.email} onChange={change} required />
        {/* type იცვლება: text = ჩანს, password = დამალულია */}
        <input name="password" type={show ? 'text' : 'password'} placeholder="პაროლი" value={form.password} onChange={change} required />
        {/* type="button": ფორმას არ აგზავნის, მხოლოდ ცვლის show-ს */}
        <button type="button" onClick={() => setShow(!show)}>
          {show ? 'პაროლის დამალვა' : 'პაროლის ჩვენება'}
        </button>
        <button>{isRegister ? 'რეგისტრაცია' : 'შესვლა'}</button>
      </form>
      <p>{message}</p>
      <button onClick={() => { setIsRegister(!isRegister); setMessage(''); }}>
        {isRegister ? 'უკვე მაქვს ანგარიში' : 'ანგარიშის შექმნა'}
      </button>
    </main>
  );
}