/* Home: the poster settles as you arrive, tilts with the pointer, and the key art zooms to full bleed. */
(function(){
  if(!window.gsap||!document.documentElement.classList.contains('motion'))return;
  var frame=document.querySelector('#poster .frame'),sticker=document.querySelector('#poster .sticker');
  gsap.from(frame,{y:80,rotate:-12,opacity:0,duration:1.4,ease:'expo.out',delay:.2});
  gsap.from(sticker,{scale:0,rotate:-40,duration:1,ease:'back.out(2)',delay:.9});
  // Pointer tilt: feedback that the poster is a physical object (desktop only)
  if(matchMedia('(hover:hover)').matches){
    var stage=document.querySelector('.stage'),qx=gsap.quickTo(frame,'rotationY',{duration:.8,ease:'power3'}),qy=gsap.quickTo(frame,'rotationX',{duration:.8,ease:'power3'});
    stage.addEventListener('pointermove',function(e){var r=stage.getBoundingClientRect();qx((e.clientX-r.left)/r.width*14-7);qy(-((e.clientY-r.top)/r.height*10-5))});
    stage.addEventListener('pointerleave',function(){qx(0);qy(0)});
  }
  // Leaving the hero, the poster straightens and drifts up
  gsap.to(frame,{rotate:0,y:-60,ease:'none',scrollTrigger:{trigger:'.stage',start:'top top',end:'bottom top',scrub:true}});

  // Zoom: the scene grows from a card to the full screen, then the line lands on it
  var art=document.getElementById('zoomArt'),copy=document.getElementById('zoomCopy');
  var tl=gsap.timeline({scrollTrigger:{trigger:'#zoom',start:'top top',end:'bottom bottom',scrub:.6}});
  tl.to(art,{width:'100vw',height:'100dvh',borderRadius:0,ease:'none',duration:1})
    .to(art,{'--shade':1,ease:'none',duration:.4},.6)
    .fromTo(copy,{opacity:0,y:60},{opacity:1,y:0,ease:'none',duration:.4},.7)
    .to({},{duration:.3});
})();
