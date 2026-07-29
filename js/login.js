const loginForm = document.querySelector('#login-form');
const username = document.querySelector('#username');
const password = document.querySelector('#password');
const errorMsg = document.querySelector('#login-error');

loginForm.addEventListener('submit', function (e) {
  e.preventDefault();

  const userVal = username.value.trim();
  const passVal = password.value;

  if (!userVal || !passVal) {
    errorMsg.textContent = 'Please fill in both fields.';
    return;
  }

  const getUsername = localStorage.getItem('username');
  const getPassword = localStorage.getItem('password');

  if (!getUsername || !getPassword) {
    errorMsg.textContent = 'No account found. Please register first.';
    return;
  }

  if (getUsername === userVal && getPassword === passVal) {
    errorMsg.textContent = '';
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 600);
  } else {
    errorMsg.textContent = 'Incorrect username or password.';
  }
});
