// ერთი ფუნქცია სერვერთან ყველა მოთხოვნისთვის
export async function api(url, method = 'GET', body) {
  const res = await fetch('/api' + url, {
    method, // GET, POST, PUT, DELETE
    headers: {
      'Content-Type': 'application/json', // ვაგზავნით JSON-ს
      Authorization: 'Bearer ' + localStorage.getItem('token'), // ტოკენი
    },
    body: body && JSON.stringify(body), // ობიექტი -> ტექსტი
  });
  const data = await res.json().catch(() => null); // პასუხი -> ობიექტი (თუ სერვერი გათიშულია, null)
  if (!res.ok) throw new Error(data?.message || 'სერვერთან დაკავშირება ვერ მოხერხდა'); // 400/401/500 -> შეცდომა
  if (data === null) throw new Error('სერვერიდან არასწორი პასუხი მოვიდა');
  return data;
}
