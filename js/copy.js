// Adds a "copy" button to every <pre> block. Used by the blog (baseof.html)
// and the hand-written project pages.
document.querySelectorAll('main pre').forEach(pre => {
  const btn = document.createElement('button');
  btn.className = 'copy-btn';
  btn.textContent = 'copy';
  btn.addEventListener('click', () => {
    navigator.clipboard.writeText(pre.innerText).then(() => {
      btn.textContent = 'copied';
      setTimeout(() => btn.textContent = 'copy', 1500);
    });
  });
  pre.appendChild(btn);
});
