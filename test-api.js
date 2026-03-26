async function run() {
  const res = await fetch('http://localhost:3000/api/editors', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test', email: 'hello@test.com', password: 'password' })
  });
  const data = await res.json();
  console.log('Status:', res.status);
  console.log('Data:', data);
}
run();
