/* ============================================================
   RANIKA DESIGN — scroll & motion engine
   ============================================================ */
(function(){
  'use strict';
  const docEl = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Preloader ---------- */
  const pl = document.getElementById('preloader');
  const plBar = pl && pl.querySelector('.pl-bar');
  let plProg = 0;
  const plTimer = setInterval(()=>{ plProg = Math.min(100, plProg + Math.random()*22); if(plBar) plBar.style.width = plProg+'%'; }, 130);
  function hidePreloader(){
    clearInterval(plTimer);
    if(plBar) plBar.style.width='100%';
    setTimeout(()=>{ pl && pl.classList.add('gone'); kickHero(); }, 350);
  }
  window.addEventListener('load', ()=> setTimeout(hidePreloader, 700));
  setTimeout(()=>{ if(pl && !pl.classList.contains('gone')) hidePreloader(); }, 3200);

  /* ---------- Hero intro ---------- */
  function kickHero(){
    document.querySelectorAll('#hero .line').forEach((l,i)=>{ l.style.setProperty('--d',(0.15+i*0.12)+'s'); l.classList.add('in'); });
    document.querySelectorAll('#hero .reveal').forEach(el=>el.classList.add('in'));
  }

  /* ---------- Build chapter nav dots ---------- */
  const sections = [...document.querySelectorAll('main > section[data-chapter]')];
  const cnav = document.querySelector('.chapter-nav');
  sections.forEach((s,i)=>{
    const b=document.createElement('button');
    b.title=s.dataset.chapter; b.setAttribute('aria-label',s.dataset.chapter);
    b.addEventListener('click',()=> s.scrollIntoView({behavior:'smooth'}));
    cnav.appendChild(b);
  });
  const dots=[...cnav.children];

  /* ---------- data-scroll nav (links removed; JS smooth-scroll) ---------- */
  document.addEventListener('click',(e)=>{
    const t=e.target.closest('[data-scroll]');
    if(!t) return;
    e.preventDefault();
    const sel=t.getAttribute('data-scroll');
    const el=sel==='#top'?document.body:document.querySelector(sel);
    if(el) window.scrollTo({top: sel==='#top'?0:el.getBoundingClientRect().top+window.scrollY, behavior:'smooth'});
  });

  /* ---------- Reveal on enter ---------- */
  const revObs = new IntersectionObserver((ents)=>{
    ents.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); revObs.unobserve(e.target);} });
  },{threshold:0.18, rootMargin:'0px 0px -8% 0px'});
  document.querySelectorAll('.reveal, .clip-up, .fade').forEach(el=>revObs.observe(el));
  // line reveals (non-hero)
  document.querySelectorAll('.line').forEach(el=>{ if(el.closest('#hero')) return; revObs.observe(el); });

  /* ---------- Manifesto word highlight ---------- */
  const mf = document.querySelector('[data-manifesto]');
  let mfWords=[];
  if(mf){
    const text = mf.textContent.trim();
    mf.innerHTML='';
    text.split(/\s+/).forEach((w,i)=>{
      const s=document.createElement('span'); s.className='w'; s.textContent=w+' '; mf.appendChild(s); mfWords.push(s);
    });
  }

  /* ---------- Counters ---------- */
  const counters=[...document.querySelectorAll('[data-count]')];
  const cObs=new IntersectionObserver((ents)=>{
    ents.forEach(e=>{ if(e.isIntersecting){ runCount(e.target); cObs.unobserve(e.target);} });
  },{threshold:0.6});
  counters.forEach(c=>cObs.observe(c));
  function runCount(el){
    const target=parseInt(el.dataset.count,10);
    if(el.dataset.plain==='true'){ el.textContent=target; return; }
    const dur=1400; const t0=performance.now();
    function tick(now){
      const p=Math.min(1,(now-t0)/dur);
      const e=1-Math.pow(1-p,3);
      el.textContent=Math.round(target*e);
      if(p<1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ---------- Heritage pinned journey ---------- */
  const heritage=document.getElementById('heritage');
  const track=heritage && heritage.querySelector('.heritage-track');
  const chapters=[...document.querySelectorAll('.heritage-chapter')];
  const layers=[...document.querySelectorAll('.heritage-bg .layer')];
  const segs=[...document.querySelectorAll('.heritage-progress .seg')];
  const cntEl=document.querySelector('.heritage-progress .cnt');
  const N=chapters.length;
  if(track){ track.style.height=(N*100)+'vh'; }
  function pad2(n){return String(n).padStart(2,'0');}
  function setHeritage(idx,localP){
    chapters.forEach((c,i)=>c.classList.toggle('active',i===idx));
    layers.forEach((l,i)=>l.classList.toggle('active',i===idx));
    segs.forEach((s,i)=>{ s.classList.toggle('active',i<=idx); });
    if(cntEl) cntEl.textContent=pad2(idx+1)+' / '+pad2(N);
  }
  setHeritage(0,0);

  /* ---------- Process line fill ---------- */
  const procScroller=document.querySelector('.proc-scroller');
  const procLineFill=document.querySelector('.proc-line i');
  const procSteps=[...document.querySelectorAll('.proc-steps .step')];
  const stepObs=new IntersectionObserver((ents)=>{
    ents.forEach(e=>{ if(e.isIntersecting) e.target.classList.add('in'); });
  },{threshold:0.4});
  procSteps.forEach(s=>stepObs.observe(s));

  /* ---------- Constellation (global reach) ---------- */
  const cvs=document.querySelector('.constellation');
  if(cvs){
    const ctx=cvs.getContext('2d');
    let pts=[], W=0,H=0, raf=0, vis=false;
    function size(){ const r=cvs.getBoundingClientRect(); W=cvs.width=r.width*devicePixelRatio; H=cvs.height=r.height*devicePixelRatio; build(); }
    function build(){ pts=[]; const n=Math.round((W*H)/(38000*devicePixelRatio)); for(let i=0;i<Math.min(90,n);i++){ pts.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.12*devicePixelRatio,vy:(Math.random()-.5)*.12*devicePixelRatio}); } }
    function draw(){
      ctx.clearRect(0,0,W,H);
      for(const p of pts){ p.x+=p.vx; p.y+=p.vy; if(p.x<0||p.x>W)p.vx*=-1; if(p.y<0||p.y>H)p.vy*=-1; }
      for(let i=0;i<pts.length;i++){
        for(let j=i+1;j<pts.length;j++){
          const dx=pts[i].x-pts[j].x, dy=pts[i].y-pts[j].y, d=Math.hypot(dx,dy);
          if(d<150*devicePixelRatio){ ctx.strokeStyle='rgba(161,122,103,'+(0.5*(1-d/(150*devicePixelRatio)))+')'; ctx.lineWidth=devicePixelRatio*.6; ctx.beginPath(); ctx.moveTo(pts[i].x,pts[i].y); ctx.lineTo(pts[j].x,pts[j].y); ctx.stroke(); }
        }
      }
      for(const p of pts){ ctx.fillStyle='rgba(201,168,147,.8)'; ctx.beginPath(); ctx.arc(p.x,p.y,1.6*devicePixelRatio,0,7); ctx.fill(); }
      if(vis && !reduce) raf=requestAnimationFrame(draw);
    }
    const gObs=new IntersectionObserver((e)=>{ vis=e[0].isIntersecting; if(vis && !reduce){ cancelAnimationFrame(raf); draw(); } else cancelAnimationFrame(raf); },{threshold:0.05});
    gObs.observe(cvs);
    window.addEventListener('resize',size); size(); if(reduce) draw();
  }

  /* ---------- Scroll loop (parallax, progress, heritage, manifesto) ---------- */
  const rail=document.querySelector('.progress-rail');
  const topbar=document.querySelector('.topbar');
  const heroMedia=document.querySelector('#hero .hero-media');
  const catBgs=[...document.querySelectorAll('.cat-row')];
  const motion = ()=> parseFloat(getComputedStyle(docEl).getPropertyValue('--motion-scale'))||1;
  let ticking=false;
  function onScroll(){
    if(ticking) return; ticking=true;
    requestAnimationFrame(()=>{
      const y=window.scrollY, vh=window.innerHeight;
      const docH=document.body.scrollHeight-vh;
      if(rail) rail.style.width=(Math.min(1,y/docH)*100)+'%';

      // topbar background (reveals from top on scroll)
      if(topbar) topbar.classList.toggle('is-scrolled', y > 32);

      // active section dot
      let cur=0;
      sections.forEach((s,i)=>{ if(s.offsetTop<=y+vh*0.5) cur=i; });
      dots.forEach((d,i)=>d.setAttribute('aria-current', i===cur?'true':'false'));

      // hero parallax
      if(heroMedia && y<vh*1.2){ heroMedia.style.transform='translateY('+(y*0.32*motion())+'px)'; }

      // categories parallax
      catBgs.forEach(row=>{
        const r=row.getBoundingClientRect();
        if(r.bottom>0 && r.top<vh){ const prog=(r.top+r.height/2 - vh/2)/vh; const bg=row.querySelector('.cat-bg'); if(bg) bg.style.transform='translateY('+(prog*-40*motion())+'px)'; }
      });

      // heritage journey
      if(track){
        const tTop=heritage.offsetTop, tH=track.offsetHeight;
        const p=(y - tTop)/(tH - vh);
        if(p>=-0.02 && p<=1.02){
          const clamped=Math.max(0,Math.min(0.9999,p));
          const idx=Math.floor(clamped*N);
          const localP=(clamped*N)-idx;
          setHeritage(Math.min(N-1,idx),localP);
        }
      }

      // process line fill
      if(procScroller && procLineFill){
        const r=procScroller.getBoundingClientRect();
        const fp=Math.max(0,Math.min(1,(vh*0.7 - r.top)/(r.height*0.8)));
        procLineFill.style.width=(fp*100)+'%';
      }

      // manifesto word highlight
      if(mf && mfWords.length){
        const sec=document.getElementById('manifesto');
        const r=sec.getBoundingClientRect();
        const prog=Math.max(0,Math.min(1,(vh*0.78 - r.top)/(r.height*0.62)));
        const lit=Math.round(prog*mfWords.length);
        mfWords.forEach((w,i)=>w.classList.toggle('lit',i<lit));
      }

      ticking=false;
    });
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll);
  onScroll();

  /* expose for tweaks */
  window.__ranika = { onScroll };
})();
