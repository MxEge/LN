(()=>{const pairs=[['tlamp','lamp'],['tcc','cc']].map(a=>a.map(i=>document.getElementById(i)));
const show=(p,o)=>{p[1].classList.toggle('open',o);p[0].setAttribute('aria-expanded',o)};
for(const p of pairs){p[0].addEventListener('click',()=>{const o=!p[1].classList.contains('open');pairs.forEach(q=>show(q,q===p&&o))});
const mark=()=>p[0].classList.toggle('act',!!p[1].querySelector('.on'));
new MutationObserver(mark).observe(p[1],{subtree:true,attributes:true,attributeFilter:['class']});mark()}})();