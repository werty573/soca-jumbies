/* Shared behaviour for every Soca Jumbies page: theme, menu, smooth scroll, reveals, bubbles. */
(function(){
  var root=document.documentElement;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $=function(s,c){return (c||document).querySelector(s)};
  window.SJUI={reduce:reduce};

  /* Theme */
  var tb=$('#themeBtn');
  if(tb)tb.addEventListener('click',function(){var t=root.dataset.theme==='dark'?'light':'dark';root.dataset.theme=t;try{localStorage.setItem('sj-theme',t)}catch(e){}});

  /* Phone menu: a circle that opens from the button */
  var mb=$('#menuBtn'),dr=$('#drawer');
  function setMenu(o){dr.classList.toggle('is-open',o);mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Close menu':'Open menu');mb.innerHTML=o?'<i class="ph ph-x"></i>':'<i class="ph ph-list"></i>';document.body.style.overflow=o?'hidden':''}
  if(mb&&dr){
    mb.addEventListener('click',function(){setMenu(!dr.classList.contains('is-open'))});
    dr.addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&dr.classList.contains('is-open'))setMenu(false)});
  }

  /* Season text from the admin, on every page */
  if(window.SJ){
    var d=SJ.get(),s=d.season,dt=new Date(s.date),tz={timeZone:'America/Port_of_Spain'};
    var vals={year:s.year,theme:s.theme,tagline:s.tagline,desc:s.desc,place:s.place||'Tunapuna',
      dateShort:dt.toLocaleDateString('en-GB',Object.assign({day:'numeric',month:'long'},tz)),
      dateLong:dt.toLocaleDateString('en-GB',Object.assign({weekday:'long',day:'numeric',month:'long'},tz))};
    document.querySelectorAll('[data-s]').forEach(function(el){if(vals[el.dataset.s]!=null)el.textContent=vals[el.dataset.s]});
    document.querySelectorAll('[data-r]').forEach(function(el){if(d.rules[el.dataset.r]!=null)el.textContent=d.rules[el.dataset.r]});
    var target=dt.getTime(),cells=document.querySelectorAll('[data-u]');
    if(cells.length){
      var pad=function(n){return n<10?'0'+n:String(n)};
      var tick=function(){var x=Math.max(0,target-Date.now());cells.forEach(function(c){var u=c.dataset.u;c.textContent=u==='d'?pad(Math.floor(x/864e5)):u==='h'?pad(Math.floor(x/36e5)%24):u==='m'?pad(Math.floor(x/6e4)%60):pad(Math.floor(x/1e3)%60)})};
      tick();setInterval(tick,1000);
    }
  }

  /* Lightbox for any [data-lightbox] image button */
  var lb=$('#lightbox');
  if(lb){
    document.addEventListener('click',function(e){var b=e.target.closest('[data-lightbox]');if(!b)return;var img=b.querySelector('img');$('#lbImg').src=img.dataset.full||img.src.replace(/w=\d+/,'w=1800');$('#lbImg').alt=img.alt;$('#lbCap').textContent=img.alt;lb.showModal()});
    $('#lbClose').addEventListener('click',function(){lb.close()});
    lb.addEventListener('click',function(e){if(e.target===lb)lb.close()});
  }

  /* Soap bubbles: iridescent rims that drift up and pop when tapped */
  window.Bubbles=function(canvas,opts){
    var ctx=canvas.getContext('2d'),w=0,h=0,dpr=Math.min(2,window.devicePixelRatio||1),list=[],pops=[],running=false,raf;
    function size(){var r=canvas.getBoundingClientRect();w=r.width;h=r.height;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
    function make(b){var r=opts.min+Math.random()*(opts.max-opts.min);return {x:Math.random()*w,y:b?h+r+Math.random()*80:Math.random()*h,r:r,v:.25+Math.random()*.55+(opts.max-r)*.005,ph:Math.random()*6.28,rot:Math.random()*6.28}}
    function film(b){var g;if(ctx.createConicGradient){g=ctx.createConicGradient(b.rot,b.x,b.y);g.addColorStop(0,'rgba(240,72,158,.95)');g.addColorStop(.3,'rgba(63,214,196,.9)');g.addColorStop(.55,'rgba(255,240,170,.85)');g.addColorStop(.8,'rgba(170,150,255,.85)');g.addColorStop(1,'rgba(240,72,158,.95)')}else{g='rgba(240,72,158,.8)'}return g}
    function draw(b){
      var inner=ctx.createRadialGradient(b.x,b.y,b.r*.2,b.x,b.y,b.r);inner.addColorStop(0,'rgba(255,255,255,0)');inner.addColorStop(.82,'rgba(255,255,255,.06)');inner.addColorStop(1,'rgba(255,255,255,.28)');
      ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,6.283);ctx.fillStyle=inner;ctx.fill();
      ctx.lineWidth=Math.max(1.2,b.r*.055);ctx.strokeStyle=film(b);ctx.globalAlpha=opts.alpha||.7;ctx.stroke();ctx.globalAlpha=1;
      ctx.beginPath();ctx.ellipse(b.x-b.r*.38,b.y-b.r*.42,b.r*.22,b.r*.1,-.7,0,6.283);ctx.fillStyle='rgba(255,255,255,.8)';ctx.fill();
    }
    function frame(t){
      ctx.clearRect(0,0,w,h);
      list.forEach(function(b,i){b.y-=b.v;b.x+=Math.sin(t/1400+b.ph)*.35;b.rot+=.004;if(b.y<-b.r-10)list[i]=make(true);draw(b)});
      pops=pops.filter(function(p){p.k+=.05;if(p.k>=1)return false;ctx.globalAlpha=1-p.k;ctx.beginPath();ctx.arc(p.x,p.y,p.r*(1+p.k*.6),0,6.283);ctx.lineWidth=1.5;ctx.strokeStyle='rgba(240,72,158,.9)';ctx.stroke();
        for(var j=0;j<8;j++){var a=j/8*6.283,dd=p.r*(1+p.k*1.4);ctx.beginPath();ctx.arc(p.x+Math.cos(a)*dd,p.y+Math.sin(a)*dd,2*(1-p.k)+.6,0,6.283);ctx.fillStyle='rgba(63,214,196,.95)';ctx.fill()}ctx.globalAlpha=1;return true});
      if(running)raf=requestAnimationFrame(frame);
    }
    size();for(var i=0;i<opts.count;i++)list.push(make(false));
    var api={canvas:canvas,pop:function(cx,cy){for(var i=list.length-1;i>=0;i--){var b=list[i];if(Math.hypot(cx-b.x,cy-b.y)<b.r+8){pops.push({x:b.x,y:b.y,r:b.r,k:0});list[i]=make(true);if(reduce)frame(0);return true}}return false}};
    if(reduce){frame(0);return api}
    new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!running){running=true;raf=requestAnimationFrame(frame)}else if(!v){running=false;cancelAnimationFrame(raf)}}).observe(canvas);
    window.addEventListener('resize',size);
    return api;
  };
  document.querySelectorAll('canvas.bubbles').forEach(function(c){
    var host=c.parentElement,big=c.dataset.size==='big';
    var b=Bubbles(c,{count:big?13:9,min:big?12:10,max:big?58:40,alpha:.55});
    host.addEventListener('click',function(e){if(e.target.closest('a,button,input,select,label'))return;var r=c.getBoundingClientRect();b.pop(e.clientX-r.left,e.clientY-r.top)});
  });

  /* Headroom bar: solid after the top, hidden going down, back going up */
  var bar=$('.bar');

  /* Motion layer. Skipped for reduced motion or if the libraries failed to load. */
  if(reduce||!window.gsap||!window.ScrollTrigger){
    if(bar)new IntersectionObserver(function(es){bar.classList.toggle('is-solid',!es[0].isIntersecting)}).observe($('#top-sentinel'));
    return;
  }
  gsap.registerPlugin(ScrollTrigger);if(window.SplitText)gsap.registerPlugin(SplitText);
  root.classList.add('motion');

  if(window.Lenis){
    var lenis=new Lenis({lerp:.11,smoothWheel:true});
    window.SJUI.lenis=lenis;
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(function(t){lenis.raf(t*1000)});gsap.ticker.lagSmoothing(0);
    document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a||a.getAttribute('href').length<2)return;var t=document.querySelector(a.getAttribute('href'));if(t){e.preventDefault();lenis.scrollTo(t,{offset:-20})}});
  }

  if(bar){
    ScrollTrigger.create({start:0,end:'max',onUpdate:function(self){
      var y=self.scroll();bar.classList.toggle('is-solid',y>40);
      bar.classList.toggle('is-hidden',self.direction===1&&y>320&&!(dr&&dr.classList.contains('is-open')));
    }});
    var pg=$('.progress');if(pg)gsap.to(pg,{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:.3}});
  }

  /* Headlines: lines rise out of a mask */
  document.fonts.ready.then(function(){
    document.querySelectorAll('[data-split]').forEach(function(el){
      if(!window.SplitText)return;
      var sp=new SplitText(el,{type:'lines,words',mask:'lines',linesClass:'sl'});
      var now=el.dataset.split==='now';
      gsap.from(sp.lines,{yPercent:105,duration:1.1,ease:'expo.out',stagger:.09,delay:now?.15:0,scrollTrigger:now?null:{trigger:el,start:'top 85%'}});
    });
    ScrollTrigger.refresh();
  });

  /* Entry reveals */
  document.addEventListener('DOMContentLoaded',function(){
    ScrollTrigger.batch('.rv',{start:'top 90%',once:true,onEnter:function(els){gsap.fromTo(els,{opacity:0,y:48},{opacity:1,y:0,duration:1,ease:'expo.out',stagger:.08,overwrite:true,onComplete:function(){els.forEach(function(el){el.classList.add('is-in')});gsap.set(els,{clearProps:'opacity,transform'})}})}});
  });

  /* Marquee: drifts, flips with scroll direction */
  var mq=$('#mq');
  if(mq){var tw=gsap.to(mq,{xPercent:-50,ease:'none',duration:28,repeat:-1});tw.totalTime(28*400);
    ScrollTrigger.create({trigger:mq,start:'top bottom',end:'bottom top',onUpdate:function(self){gsap.to(tw,{timeScale:self.direction*Math.min(4,1+Math.abs(self.getVelocity())/600),duration:.2,overwrite:true});gsap.to(tw,{timeScale:self.direction,duration:1,delay:.25})}})}

  window.addEventListener('load',function(){ScrollTrigger.refresh()});
})();
