(function(){
  // LOADER
  const lbar=document.getElementById('lbar'),lpct=document.getElementById('loader-pct'),loader=document.getElementById('loader');
  let pct=0;
  const loadInt=setInterval(()=>{
    pct+=Math.random()*10+4;
    if(pct>=100){pct=100;clearInterval(loadInt);setTimeout(()=>loader.classList.add('done'),300)}
    lbar.style.width=Math.round(pct)+'%';
    lpct.textContent=Math.round(pct)+'%';
  },50);

  // CUSTOM CURSOR
  const cur=document.getElementById('cursor');
  let cx=0,cy=0,tx=0,ty=0;
  const lerp=(a,b,t)=>a+(b-a)*t;
  document.addEventListener('mousemove',e=>{tx=e.clientX;ty=e.clientY});
  document.querySelectorAll('button,a,.room-card,.bk-field,.gallery-tile,.amenity-item,.rev-card,.price-card').forEach(el=>{
    el.addEventListener('mouseenter',()=>cur.classList.add('big'));
    el.addEventListener('mouseleave',()=>cur.classList.remove('big'));
  });
  function animCursor(){
    cx=lerp(cx,tx,.1);cy=lerp(cy,ty,.1);
    cur.style.left=cx+'px';cur.style.top=cy+'px';
    requestAnimationFrame(animCursor);
  }
  animCursor();

  // NAV SCROLL
  const nav=document.querySelector('nav');
  window.addEventListener('scroll',()=>{
    nav.classList.toggle('scrolled',window.scrollY>80);
  });

  // HAMBURGER
  const hamburger=document.querySelector('.hamburger');
  const navLinks=document.querySelector('.nav-links');
  if(hamburger){
    hamburger.addEventListener('click',()=>{navLinks.classList.toggle('open')});
    navLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>navLinks.classList.remove('open')));
  }

  // SCROLL REVEAL
  const revealEls=document.querySelectorAll('.reveal');
  const revealObs=new IntersectionObserver((entries)=>{
    entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');revealObs.unobserve(e.target)}});
  },{threshold:.15});
  revealEls.forEach(el=>revealObs.observe(el));

  // HERO CANVAS - 3D Forest Night Scene
  const canvas=document.getElementById('hero-canvas');
  const ctx=canvas.getContext('2d');
  function resizeCanvas(){canvas.width=canvas.offsetWidth;canvas.height=canvas.offsetHeight}
  resizeCanvas();
  window.addEventListener('resize',resizeCanvas);

  let time=0,mouseX=.5,mouseY=.5;
  canvas.addEventListener('mousemove',e=>{
    const r=canvas.getBoundingClientRect();
    mouseX=(e.clientX-r.left)/r.width;
    mouseY=(e.clientY-r.top)/r.height;
  });

  // Particles
  const particles=[];
  for(let i=0;i<80;i++){
    particles.push({
      x:Math.random(),y:Math.random(),
      r:Math.random()*1.8+.3,speed:Math.random()*.4+.05,
      drift:(Math.random()-.5)*.1,alpha:Math.random()*.45+.05
    });
  }

  // Trees
  const trees=[];
  for(let i=0;i<12;i++){
    trees.push({
      x:.05+i*.08+(Math.random()-.5)*.03,
      h:.12+Math.random()*.14,
      w:.015+Math.random()*.012,
      phase:Math.random()*Math.PI*2,
      depth:Math.random()
    });
  }
  trees.sort((a,b)=>a.depth-b.depth);

  function drawScene(){
    const W=canvas.width,H=canvas.height;
    ctx.clearRect(0,0,W,H);

    // Sky gradient
    const sky=ctx.createLinearGradient(0,0,0,H);
    sky.addColorStop(0,'#030201');sky.addColorStop(.5,'#0d0804');sky.addColorStop(1,'#1a0e06');
    ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);

    // Parallax nebula glows
    for(let i=0;i<5;i++){
      const sx=W*(.15+i*.18)+Math.sin(time*.15+i)*W*.01+(mouseX-.5)*20;
      const sy=H*(.1+i*.05)+Math.cos(time*.12+i*1.3)*H*.01+(mouseY-.5)*10;
      const sr=H*(.08+i*.04);
      const sg=ctx.createRadialGradient(sx,sy,0,sx,sy,sr);
      sg.addColorStop(0,'rgba(200,169,110,.045)');sg.addColorStop(1,'transparent');
      ctx.fillStyle=sg;ctx.fillRect(0,0,W,H);
    }

    // Stars
    particles.forEach(p=>{
      p.y-=p.speed/H;p.x+=p.drift/W;
      if(p.y<-.01){p.y=1.01;p.x=Math.random()}
      if(p.x<0||p.x>1){p.x=Math.random();p.y=1}
      const flicker=Math.sin(time*2+p.x*100)*.15+.85;
      ctx.beginPath();
      ctx.arc(p.x*W,p.y*H,p.r,0,Math.PI*2);
      ctx.fillStyle=`rgba(200,169,110,${p.alpha*flicker})`;
      ctx.fill();
    });

    // Moon
    const mx=W*.82+(mouseX-.5)*-15,my=H*.12+(mouseY-.5)*-8;
    const moon=ctx.createRadialGradient(mx,my,0,mx,my,H*.08);
    moon.addColorStop(0,'rgba(250,240,210,.5)');moon.addColorStop(.35,'rgba(220,180,100,.15)');moon.addColorStop(1,'transparent');
    ctx.fillStyle=moon;ctx.fillRect(mx-H*.1,my-H*.1,H*.2,H*.2);

    // Ground
    ctx.fillStyle='rgba(15,8,3,.95)';
    ctx.fillRect(0,H*.88,W,H*.12);
    const groundG=ctx.createLinearGradient(0,H*.85,0,H*.92);
    groundG.addColorStop(0,'transparent');groundG.addColorStop(1,'rgba(15,8,3,.9)');
    ctx.fillStyle=groundG;ctx.fillRect(0,H*.85,W,H*.07);

    // Trees
    trees.forEach(tr=>{
      const sway=Math.sin(time*.4+tr.phase)*W*.003;
      const px=(mouseX-.5)*(-8*tr.depth);
      const bx=tr.x*W+px;
      const tH=tr.h*H;const tW=tr.w*W;
      ctx.save();ctx.translate(bx,H*.88);

      // Trunk
      ctx.strokeStyle=`rgba(80,45,15,${.5+tr.depth*.3})`;
      ctx.lineWidth=tW*.18;
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(sway*.3,-tH*.35);ctx.stroke();

      // Foliage
      const tg=ctx.createLinearGradient(0,-tH,0,-tH*.25);
      tg.addColorStop(0,`rgba(20,50,15,${.6+tr.depth*.3})`);
      tg.addColorStop(1,`rgba(10,25,8,${.5+tr.depth*.2})`);
      ctx.fillStyle=tg;
      ctx.beginPath();
      ctx.moveTo(sway,-tH*.28);
      ctx.lineTo(sway-tW*.55,-tH*.42);ctx.lineTo(sway-tW*.35,-tH*.52);
      ctx.lineTo(sway-tW*.6,-tH*.62);ctx.lineTo(sway-tW*.32,-tH*.72);
      ctx.lineTo(sway-tW*.5,-tH*.82);ctx.lineTo(sway,-tH);
      ctx.lineTo(sway+tW*.5,-tH*.82);ctx.lineTo(sway+tW*.32,-tH*.72);
      ctx.lineTo(sway+tW*.6,-tH*.62);ctx.lineTo(sway+tW*.35,-tH*.52);
      ctx.lineTo(sway+tW*.55,-tH*.42);
      ctx.closePath();ctx.fill();
      ctx.restore();
    });

    // Hotel building
    const bx=W*.35+(mouseX-.5)*-6,by=H*.42,bw=W*.3,bh=H*.42;
    ctx.fillStyle='rgba(25,15,5,.93)';
    ctx.beginPath();ctx.roundRect(bx,by,bw,bh,4);ctx.fill();
    ctx.strokeStyle='rgba(200,169,110,.2)';ctx.lineWidth=.5;ctx.stroke();

    // Roof
    ctx.fillStyle='rgba(200,169,110,.45)';
    ctx.beginPath();ctx.moveTo(bx-4,by);ctx.lineTo(bx+bw/2,by-bh*.16);ctx.lineTo(bx+bw+4,by);ctx.closePath();ctx.fill();
    ctx.strokeStyle='rgba(200,169,110,.2)';ctx.stroke();

    // Sign
    ctx.fillStyle='rgba(200,169,110,.7)';ctx.font=`${bw*.06}px 'Playfair Display',serif`;ctx.textAlign='center';
    ctx.fillText('Wood·n·Stay',bx+bw/2,by-bh*.04);

    // Windows with animated lights
    const cols=4,rows=3;
    for(let r=0;r<rows;r++){
      for(let c=0;c<cols;c++){
        const wx=bx+bw*.1+c*(bw*.22),wy=by+bh*.1+r*(bh*.28);
        const ww=bw*.15,wh=bh*.18;
        const lit=Math.sin(time*.35+c*1.7+r*2.3)>-.3;
        if(lit){
          const wg=ctx.createRadialGradient(wx+ww/2,wy+wh/2,0,wx+ww/2,wy+wh/2,ww*.8);
          wg.addColorStop(0,'rgba(255,200,80,.65)');wg.addColorStop(1,'rgba(200,140,40,.1)');
          ctx.fillStyle=wg;
          // Window halo
          const halo=ctx.createRadialGradient(wx+ww/2,wy+wh/2,0,wx+ww/2,wy+wh/2,ww*1.5);
          halo.addColorStop(0,'rgba(255,180,60,.08)');halo.addColorStop(1,'transparent');
          ctx.save();ctx.fillStyle=halo;ctx.fillRect(wx-ww*.5,wy-wh*.5,ww*2,wh*2);ctx.restore();
          ctx.fillStyle=wg;
        }else{ctx.fillStyle='rgba(12,6,2,.8)'}
        ctx.beginPath();ctx.roundRect(wx,wy,ww,wh,2);ctx.fill();
        ctx.strokeStyle='rgba(200,169,110,.15)';ctx.lineWidth=.5;ctx.stroke();
        // Cross bars
        ctx.beginPath();ctx.moveTo(wx+ww/2,wy);ctx.lineTo(wx+ww/2,wy+wh);
        ctx.moveTo(wx,wy+wh/2);ctx.lineTo(wx+ww,wy+wh/2);ctx.stroke();
      }
    }

    // Door
    const dx=bx+bw*.38,dy=by+bh*.72,dw=bw*.24,dh=bh*.28;
    ctx.fillStyle='rgba(35,20,8,.9)';ctx.beginPath();ctx.roundRect(dx,dy,dw,dh,[4,4,0,0]);ctx.fill();
    ctx.strokeStyle='rgba(200,169,110,.25)';ctx.lineWidth=.5;ctx.stroke();
    // Door light
    const dlg=ctx.createRadialGradient(dx+dw/2,dy,0,dx+dw/2,dy,dh*.6);
    dlg.addColorStop(0,'rgba(255,200,80,.2)');dlg.addColorStop(1,'transparent');
    ctx.fillStyle=dlg;ctx.fillRect(dx-10,dy-20,dw+20,dh);

    // Ground glow
    const glow=ctx.createRadialGradient(bx+bw/2,H*.88,0,bx+bw/2,H*.88,bw*.7);
    glow.addColorStop(0,'rgba(200,169,110,.06)');glow.addColorStop(1,'transparent');
    ctx.fillStyle=glow;ctx.fillRect(0,H*.75,W,H*.25);

    // Vignette
    const vig=ctx.createRadialGradient(W/2,H/2,W*.25,W/2,H/2,W*.7);
    vig.addColorStop(0,'transparent');vig.addColorStop(1,'rgba(0,0,0,.4)');
    ctx.fillStyle=vig;ctx.fillRect(0,0,W,H);

    time+=.016;
    requestAnimationFrame(drawScene);
  }
  drawScene();

  // SMOOTH ANCHOR LINKS
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click',e=>{
      e.preventDefault();
      const t=document.querySelector(a.getAttribute('href'));
      if(t)t.scrollIntoView({behavior:'smooth',block:'start'});
    });
  });
})();
