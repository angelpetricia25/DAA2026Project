(() => {
 const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const $ = (s, root=document) => [...root.querySelectorAll(s)];
 const cap = document.getElementById('cap');
 const fill = document.getElementById('capacity-fill');
 const updateCapacity = () => { if(fill && cap) fill.style.width = Math.min(100, Math.max(0, Number(cap.value)||0)) + '%'; };
 cap?.addEventListener('input', updateCapacity); updateCapacity();
 if (reduced || !window.anime) return;
 anime.timeline({ easing:'easeOutExpo' })
  .add({targets:'.topbar',translateY:[-30,0],opacity:[0,1],duration:750})
  .add({targets:'.hero-copy .eyebrow',opacity:[0,1],translateY:[18,0],duration:600},'-=350')
  .add({targets:'.hero h1',opacity:[0,1],translateY:[55,0],duration:950},'-=380')
  .add({targets:'.hero-lede,.hero-actions',opacity:[0,1],translateY:[22,0],duration:700,delay:anime.stagger(120)},'-=500')
  .add({targets:'.gear-art',opacity:[0,1],scale:[.86,1],rotate:[-4,0],duration:1200},'-=1000')
  .add({targets:'.art-tag,.art-label,.art-crosshair',opacity:[0,1],duration:700,delay:anime.stagger(100)},'-=750');
 const revealTargets = $('.section-head,.inventory-panel,.capacity-panel,.principle-row,.algo-card,.workbench,.briefing-title,.briefing-list article');
 revealTargets.forEach(el=>el.classList.add('reveal'));
 const observer = new IntersectionObserver(entries => entries.forEach(entry => {
   if(!entry.isIntersecting) return;
   const el=entry.target; observer.unobserve(el);
   el.classList.add('is-visible');
   anime({targets:el,opacity:[0,1],translateY:[32,0],duration:850,easing:'easeOutCubic'});
 }),{threshold:.12});
 revealTargets.forEach(el=>observer.observe(el));
 const art = document.querySelector('.hero-art');
 window.addEventListener('pointermove',e=>{
   if(!art || e.pointerType==='touch') return;
   const r=art.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
   const gear=art.querySelector('.gear-art'); if(gear) gear.style.transform='translate('+x*10+'px,'+y*9+'px)';
 },{passive:true});
 const oldRender = window.renderItems;
 const itemRoot = document.getElementById('items');
 if(itemRoot) new MutationObserver(()=>anime({targets:'#items tr',opacity:[0,1],translateX:[-14,0],duration:420,delay:anime.stagger(45),easing:'easeOutQuad'})).observe(itemRoot,{childList:true});
 document.getElementById('solve')?.addEventListener('click',()=>{
   setTimeout(()=>{const r=document.getElementById('result');if(r)anime({targets:r.children,opacity:[0,1],translateY:[18,0],duration:650,delay:anime.stagger(75),easing:'easeOutCubic'});},80);
 });
 document.querySelectorAll('#tabs button').forEach(b=>b.addEventListener('click',()=>anime({targets:'#result > *',opacity:[0,1],translateY:[12,0],duration:350,easing:'easeOutQuad'})));
})();