/* Gallery: filter the masonry by year. */
(function(){
  var btns=document.querySelectorAll('[data-year]:not(figure)'),figs=document.querySelectorAll('#masonry figure');
  btns.forEach(function(b){b.addEventListener('click',function(){
    btns.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    figs.forEach(function(f){f.hidden=b.dataset.year!=='all'&&f.dataset.year!==b.dataset.year;if(!f.hidden)f.classList.add('is-in')});
    if(window.ScrollTrigger)ScrollTrigger.refresh();
  })});
})();
