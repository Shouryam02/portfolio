// Robust site script — canvas particles, ripples, smooth scroll, contact form, resume helpers
(function(){
  // Canvas setup
  const canvas = document.getElementById('bg-canvas');
  const hasCanvas = !!canvas && !!canvas.getContext;
  const ctx = hasCanvas ? canvas.getContext('2d') : null;
  let w = 0, h = 0, particles = [];

  function resize(){
    if(!hasCanvas) return;
    w = canvas.width = innerWidth; h = canvas.height = innerHeight; initParticles();
  }
  window.addEventListener('resize', resize, {passive:true});

  function initParticles(count=Math.max(20, Math.round((w*h)/60000))){
    particles = [];
    for(let i=0;i<count;i++){
      particles.push({ x: Math.random()*w, y: Math.random()*h, vx: (Math.random()-0.5)*0.6, vy: (Math.random()-0.5)*0.6, r: Math.random()*1.6+0.6 });
    }
  }

  function update(){
    if(!hasCanvas) return;
    ctx.clearRect(0,0,w,h);
    for(let p of particles){
      p.x += p.vx; p.y += p.vy;
      if(p.x < 0 || p.x > w) p.vx *= -1;
      if(p.y < 0 || p.y > h) p.vy *= -1;
      ctx.beginPath(); ctx.fillStyle = 'rgba(110,231,183,0.9)'; ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
    }
    // connect
    for(let i=0;i<particles.length;i++){
      for(let j=i+1;j<particles.length;j++){
        const a = particles[i], b = particles[j];
        const dx = a.x-b.x, dy = a.y-b.y; const d = Math.hypot(dx,dy);
        if(d < 140){ ctx.strokeStyle = `rgba(110,231,183,${1 - d/140})`; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke(); }
      }
    }
    requestAnimationFrame(update);
  }

  // Ripples
  function bindRipples(){
    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('click', function(e){
        const rect = this.getBoundingClientRect();
        const span = document.createElement('span');
        const size = Math.max(rect.width, rect.height);
        span.style.width = span.style.height = size + 'px';
        span.style.left = (e.clientX - rect.left - size/2) + 'px';
        span.style.top = (e.clientY - rect.top - size/2) + 'px';
        span.className = 'ripple';
        this.appendChild(span);
        setTimeout(()=> span.remove(), 600);
      });
    });
  }

  // Smooth-scrolling
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if(target){ e.preventDefault(); target.scrollIntoView({behavior:'smooth', block:'start'}); }
    });
  });

  // Contact form
  const form = document.getElementById('contactForm');
  if(form){
    form.addEventListener('submit', e => {
      e.preventDefault();
      const sendBtn = document.getElementById('sendBtn');
      sendBtn.textContent = 'Sent ✓';
      setTimeout(()=> sendBtn.textContent = 'Send', 2000);
      form.reset();
    });
  }

  // Copy email
  const copyEmail = document.getElementById('copyEmail');
  if(copyEmail){
    copyEmail.addEventListener('click', e=>{
      e.preventDefault(); navigator.clipboard && navigator.clipboard.writeText('your.email@example.com');
      copyEmail.textContent = 'Copied ✓'; setTimeout(()=>copyEmail.textContent='Copy Email',1500);
    });
  }

  // Resume helpers
  const resumeBtn = document.getElementById('downloadResume');

  function showResumeMissing(){
    if(!resumeBtn) return;
    if(document.querySelector('.resume-warning')) return;
    const warn = document.createElement('span');
    warn.className = 'resume-warning';
    warn.innerText = 'Resume not found — upload to /assets/resume.pdf';
    resumeBtn.parentNode.insertBefore(warn, resumeBtn.nextSibling);
    resumeBtn.classList.add('disabled');
    resumeBtn.addEventListener('click', e => e.preventDefault());
  }

  function showFileProtocolTip(){
    if(!resumeBtn) return;
    if(document.querySelector('.resume-tip')) return;
    const tip = document.createElement('span');
    tip.className = 'resume-tip';
    tip.innerText = "Tip: If Resume doesn't download when viewing via file://, run 'python3 -m http.server' in the project folder and open http://localhost:8000";
    resumeBtn.parentNode.insertBefore(tip, resumeBtn.nextSibling);
  }

  async function checkResume(){
    if(!resumeBtn) return;
    const href = resumeBtn.getAttribute('href');
    if(!href || href === '#'){ showResumeMissing(); return; }
    if(location.protocol === 'file:'){ showFileProtocolTip(); return; }
    try{ const res = await fetch(href, { method: 'HEAD' }); if(!res.ok) showResumeMissing(); }
    catch(err){ try{ const res2 = await fetch(href); if(!res2.ok) showResumeMissing(); }catch(err2){ showResumeMissing(); } }
  }

  // Resume modal and controls
  const resumeModal = document.getElementById('resumeModal');
  function showResumeModal(){ if(resumeModal) resumeModal.classList.remove('hidden'); }
  function hideResumeModal(){ if(resumeModal) resumeModal.classList.add('hidden'); }
  const copyCmdBtn = document.getElementById('copyCmd');
  if(copyCmdBtn) copyCmdBtn.addEventListener('click', async ()=>{ try{ await navigator.clipboard.writeText('python3 -m http.server'); copyCmdBtn.textContent = 'Copied ✓'; setTimeout(()=>copyCmdBtn.textContent='Copy command',1500);}catch(e){ copyCmdBtn.textContent='Copy failed'; setTimeout(()=>copyCmdBtn.textContent='Copy command',1500);} });
  const closeModalBtn = document.getElementById('closeModal');
  if(closeModalBtn) closeModalBtn.addEventListener('click', hideResumeModal);
  if(resumeModal){ resumeModal.addEventListener('click', (e)=>{ if(e.target === resumeModal) hideResumeModal(); }); const closeBtn = resumeModal.querySelector('.modal-close'); if(closeBtn) closeBtn.addEventListener('click', hideResumeModal); }

  if(resumeBtn){ resumeBtn.addEventListener('click', (e)=>{ if(location.protocol === 'file:'){ e.preventDefault(); showResumeModal(); } }); }

  // Start everything
  resize(); update(); bindRipples(); checkResume();
})();
