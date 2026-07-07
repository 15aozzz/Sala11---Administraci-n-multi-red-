fetch('http://localhost:3000/api/marcas/1/canales', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ canalId: 1 })
}).then(async res => {
  console.log(res.status);
  console.log(await res.text());
}).catch(console.error);
