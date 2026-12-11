/* Bubble Jam page: the scene drifts, and the road-day line draws itself as you read down. */
(function(){
  if(!window.gsap||!document.documentElement.classList.contains('motion'))return;
  var img=document.querySelector('#wideArt img');
  if(img)gsap.fromTo(img,{scale:1.18,yPercent:-6},{scale:1,yPercent:6,ease:'none',scrollTrigger:{trigger:'#wideArt',start:'top bottom',end:'bottom top',scrub:true}});
  var line=document.querySelector('.tl-line i'),items=gsap.utils.toArray('.tl-item');
  gsap.to(line,{scaleY:1,ease:'none',scrollTrigger:{trigger:'#tl',start:'top 70%',end:'bottom 60%',scrub:true}});
  items.forEach(function(it){
    ScrollTrigger.create({trigger:it,start:'top 65%',onEnter:function(){it.classList.add('on')},onLeaveBack:function(){it.classList.remove('on')}});
    gsap.from(it,{x:40,opacity:0,duration:.9,ease:'expo.out',scrollTrigger:{trigger:it,start:'top 85%'}});
  });
})();
