const loader=document.getElementById('loader');
window.addEventListener('load',()=>setTimeout(()=>loader.classList.add('done'),500));

// Reveal content as it enters view; fail open if IntersectionObserver is unavailable.
const revealItems=[...document.querySelectorAll('.reveal')];
if('IntersectionObserver' in window){
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target);}
  }),{threshold:0.08,rootMargin:'0px 0px -35px 0px'});
  revealItems.forEach(el=>revealObserver.observe(el));
  // Keep the opening composition visible on devices where observer startup is delayed.
  window.addEventListener('load',()=>document.querySelectorAll('.hero .reveal').forEach(el=>el.classList.add('visible')),{once:true});
}else{revealItems.forEach(el=>el.classList.add('visible'));}

const menuButton=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
menuButton.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuButton.setAttribute('aria-expanded','false');}));
const glow=document.querySelector('.cursor-glow');
if(glow && window.matchMedia('(pointer:fine)').matches){window.addEventListener('pointermove',e=>{glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px';},{passive:true});}
document.getElementById('year').textContent=new Date().getFullYear();


// Automatic cinematic page tour. It begins after the opening hero settles,
// pauses immediately when the visitor takes control, and can be resumed.
const tourButton = document.getElementById('autoTour');
const tourLabel = document.getElementById('tourLabel');
const tourIcon = document.getElementById('tourIcon');
let tourRunning = true;
let tourFrame = 0;
let lastTourTime = 0;
let tourStarted = false;
const TOUR_SPEED = 46; // pixels per second
function updateTourControl(){
  tourButton.setAttribute('aria-pressed', String(tourRunning));
  tourLabel.textContent = tourRunning ? 'AUTO TOUR · PAUSE' : 'AUTO TOUR · RESUME';
  tourIcon.textContent = tourRunning ? 'Ⅱ' : '▶';
  tourButton.classList.toggle('is-paused', !tourRunning);
}
function stopTour(){
  tourRunning = false;
  cancelAnimationFrame(tourFrame);
  updateTourControl();
}
function runTour(now){
  if(!tourRunning) return;
  if(!lastTourTime) lastTourTime = now;
  const delta = Math.min((now-lastTourTime)/1000, .05);
  lastTourTime = now;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  if(window.scrollY >= maxScroll-2){ stopTour(); return; }
  window.scrollBy(0, TOUR_SPEED*delta);
  tourFrame = requestAnimationFrame(runTour);
}
function startTour(){
  if(window.scrollY >= document.documentElement.scrollHeight-window.innerHeight-2){ window.scrollTo(0,0); }
  tourRunning = true; lastTourTime = 0; updateTourControl();
  tourFrame = requestAnimationFrame(runTour);
}
tourButton.addEventListener('click',()=>{ if(tourRunning) stopTour(); else startTour(); });
['wheel','touchstart','pointerdown','keydown'].forEach(type=>window.addEventListener(type,event=>{
  if(type==='keydown' && !['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' ','Escape'].includes(event.key)) return;
  if(event.target===tourButton || tourButton.contains(event.target)) return;
  if(tourRunning) stopTour();
},{passive:true}));
window.addEventListener('load',()=>{
  if(tourStarted) return; tourStarted=true;
  setTimeout(()=>{ if(window.scrollY<8 && tourRunning){ lastTourTime=0; tourFrame=requestAnimationFrame(runTour); } },3200);
},{once:true});
updateTourControl();
