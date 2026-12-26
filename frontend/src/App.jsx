import { useState } from 'react';
import Auth from './Auth.jsx';
import Tasks from './Tasks.jsx';

export default function App() {
  // state: შესული მომხმარებლის სახელი (refresh-ის შემდეგაც რჩება)
  const [name, setName] = useState(localStorage.getItem('name'));

  function logout() {
    localStorage.clear(); // ვშლით ტოკენს და სახელს
    setName(null); // ეკრანი თავიდან დაიხატება
  }

  // შესულია -> დავალებები, თუ არა -> ფორმა. onLogin და onLogout არის props
  return name ? <Tasks name={name} onLogout={logout} /> : <Auth onLogin={setName} />;
}
