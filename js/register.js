const registerForm = document.querySelector('#register-form');
const username = document.querySelector('#username');
const email = document.querySelector('#email');
const password = document.querySelector('#password');
const errorMsg = document.querySelector('#register-error');

registerForm.addEventListener('submit', function (e) {
  e.preventDefault();

  const userVal = username.value.trim();
  const emailVal = email.value.trim();
  const passVal = password.value;

  if (!userVal || !emailVal || !passVal) {
    errorMsg.textContent = 'Please fill in all fields.';
    return;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(emailVal)) {
    errorMsg.textContent = 'Please enter a valid email address.';
    return;
  }

  errorMsg.textContent = '';
  localStorage.setItem('username', userVal);
  localStorage.setItem('email', emailVal);
  localStorage.setItem('password', passVal);

  setTimeout(() => {
    window.location.href = 'login.html';
  }, 600);
});
