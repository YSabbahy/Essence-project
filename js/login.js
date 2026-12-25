const API_URL = 'http://localhost:5274/api';

const loginForm = document.querySelector('#login-form');
const username = document.querySelector('#username');
const password = document.querySelector('#password');
const errorMsg = document.querySelector('#login-error');

loginForm.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userVal = username.value.trim();
  const passVal = password.value;

  if (!userVal || !passVal) {
    errorMsg.textContent = 'Please fill in both fields.';
    return;
  }

  errorMsg.textContent = '';

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: userVal, password: passVal })
    });

    if (!response.ok) {
      errorMsg.textContent = 'Incorrect username or password.';
      return;
    }

    const data = await response.json();
    localStorage.removeItem('password');
    localStorage.setItem('username', data.username);
    window.location.href = 'index.html';
  } catch (error) {
    errorMsg.textContent = 'Could not reach the server.';
  }
});
