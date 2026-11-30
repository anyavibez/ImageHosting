/* Browser preview only. IMVU HTML/TXT contains no JavaScript. */
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer: fine)');let last=0;
 document.addEventListener('pointermove',event=>{
  if(reduced.matches||!fine.matches||event.pointerType==='touch'||!event.target.closest('.anv-celestial')||performance.now()-last<85)return;
  last=performance.now();
  const dot=document.createElement('span');dot.className='nyx-cursor-particle';dot.setAttribute('aria-hidden','true');
  dot.textContent=Math.random()>.5?'✧':'✦';dot.style.left=event.clientX+'px';dot.style.top=event.clientY+'px';dot.style.setProperty('--trail-x',(Math.random()*26-13)+'px');dot.style.setProperty('--trail-y',(-16-Math.random()*23)+'px');
  document.body.appendChild(dot);setTimeout(()=>dot.remove(),650);
 },{passive:true});
 reduced.addEventListener('change',()=>{if(reduced.matches)document.querySelectorAll('.nyx-cursor-particle').forEach(dot=>dot.remove());});
})();
