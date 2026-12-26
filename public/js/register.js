const API_URL = 'http://localhost:5274/api';

const registerForm = document.querySelector('#register-form');
const username = document.querySelector('#username');
const email = document.querySelector('#email');
const password = document.querySelector('#password');
const errorMsg = document.querySelector('#register-error');

registerForm.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userVal = username.value.trim();
  const emailVal = email.value.trim();
  const passVal = password.value;

  if (!userVal || !emailVal || !passVal) {
    errorMsg.textContent = 'Please fill in all fields.';
    return;
  }

  errorMsg.textContent = '';

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: userVal, email: emailVal, password: passVal })
    });

    if (!response.ok) {
      const data = await response.json();
      errorMsg.textContent = data.message || 'Please check your details.';
      return;
    }

    window.location.href = 'login.html';
  } catch (error) {
    errorMsg.textContent = 'Could not reach the server.';
  }
});
