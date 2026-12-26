const themeToggleBtn = document.getElementById('theme-toggle');
const themeToggleMobileBtn = document.getElementById('theme-toggle-mobile');
const themeLabel = document.getElementById('theme-label');

function setIcon(btn, isLight) {
  if (!btn) return;
  const icon = btn.querySelector('i');
  if (!icon) return;
  icon.classList.toggle('fa-moon', !isLight);
  icon.classList.toggle('fa-sun', isLight);
}

function applyTheme(isLight) {
  document.body.classList.toggle('light-mode', isLight);
  setIcon(themeToggleBtn, isLight);
  setIcon(themeToggleMobileBtn, isLight);
  if (themeLabel) {
    themeLabel.textContent = isLight ? 'Light Mode' : 'Dark Mode';
  }
}

let savedTheme = null;
try {
  savedTheme = localStorage.getItem('essence-theme');
} catch (e) {
  savedTheme = null;
}
applyTheme(savedTheme === 'light');

function toggleTheme() {
  const isLight = !document.body.classList.contains('light-mode');
  applyTheme(isLight);
  try {
    localStorage.setItem('essence-theme', isLight ? 'light' : 'dark');
  } catch (e) {}
}

if (themeToggleBtn) themeToggleBtn.addEventListener('click', toggleTheme);
if (themeToggleMobileBtn) themeToggleMobileBtn.addEventListener('click', toggleTheme);
