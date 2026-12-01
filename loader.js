'use strict';
/* ---------- Loading screen: loads the photo and sounds, then shows the menu ---------- */
function preload() {
  const tasks = [];
  if (CONFIG.photo) tasks.push(new Promise(res => {
    const im = new Image();
    im.onload = () => { photo = im; menuArt(); res(); };
    im.onerror = res;
    im.src = CONFIG.photo;
  }));
  A.init();
  tasks.push(A.loadAll());
  tasks.push(new Promise(res => setTimeout(res, 800)));
  const bar = $('bar');
  let done = 0;
  tasks.forEach(t => t.then(() => { bar.style.width = (++done / tasks.length * 100) + '%'; }));
  return Promise.all(tasks);
}
