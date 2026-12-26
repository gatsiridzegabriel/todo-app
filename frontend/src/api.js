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
  const data = await res.json(); // პასუხი -> ობიექტი
  if (!res.ok) throw new Error(data.message); // 400/401/500 -> შეცდომა
  return data;
}
