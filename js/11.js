(()=>{const b=document.getElementById('burger'),m=document.getElementById('top');
const set=o=>{m.hidden=!o;b.setAttribute('aria-expanded',o);b.textContent=o?'✕':'☰'};
b.addEventListener('click',()=>set(m.hidden));
m.addEventListener('click',e=>{const t=e.target.closest('.bt');if(t&&['zm','rad','mob'].includes(t.id))set(false)});
document.addEventListener('pointerdown',e=>{if(!m.contains(e.target)&&e.target!==b)set(false)},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false)})})();