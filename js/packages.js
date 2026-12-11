/* Tickets, compare-table names, outfit stock board and the TTD/USD switch. All from the admin's data. */
(function(){
  var data=SJ.get(),cur='TTD';
  try{cur=sessionStorage.getItem('sj-cur')||'TTD'}catch(e){}
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  function m(ttd){return SJ.money(SJ.toCur(ttd,cur,data.rules.usdRate),cur)}
  window.SJCur={get:function(){return cur},m:m};

  function ticket(p,i,full){
    var ok=SJ.available(data,p),left=SJ.left(data,p),feat=i===1;
    var amt=SJ.toCur(p.price,cur,data.rules.usdRate).toLocaleString('en-US');
    var perks=full?p.perks:p.perks.slice(0,3);
    return '<article class="ticket rv'+(feat?' feat':'')+(ok?'':' is-out')+'">'+
      (feat?'<span class="tag tag-feat" style="background:var(--accent);color:var(--on-accent)">Most picked</span>':'')+
      (ok?'':'<span class="stamp">SOLD OUT</span>')+
      '<div class="t-top"><span class="t-name">'+esc(p.name)+'</span><p class="t-price"><small>'+(cur==='USD'?'US$':'TT$')+'</small>'+amt+'</p></div>'+
      '<div class="t-cut" aria-hidden="true"></div>'+
      '<div class="t-body"><p class="t-note">Deposit '+m(data.rules.deposit)+' a spot</p>'+
      (ok?'<span class="t-left"><i class="ph ph-ticket"></i>'+(left<=25?'Only '+left+' spots left':left+' spots left')+'</span>':'')+
      '<ul class="t-perks">'+perks.map(function(k){return '<li><i class="ph ph-check"></i>'+esc(k)+'</li>'}).join('')+'</ul>'+
      (ok?'<a class="btn '+(feat?'btn-accent':'btn-line')+'" href="register.html?pack='+encodeURIComponent(p.name)+'">Choose '+esc(p.name)+(feat?'<span class="isl"><i class="ph ph-arrow-up-right"></i></span>':'')+'</a>'
         :'<span class="btn btn-line" aria-disabled="true">Sold out</span>')+
      '</div></article>';
  }
  var rendered=false;
  function navState(box){var n=box.nextElementSibling;if(!n||!n.classList.contains('t-nav'))return;var b=n.querySelectorAll('button');b[0].disabled=box.scrollLeft<8;b[1].disabled=box.scrollLeft+box.clientWidth>=box.scrollWidth-8}
  function render(){
    document.querySelectorAll('[data-tickets]').forEach(function(box){
      var full=box.dataset.tickets==='full';
      box.innerHTML=data.packages.map(function(p,i){return ticket(p,i,full)}).join('');
      if(rendered)box.querySelectorAll('.rv').forEach(function(el){el.classList.add('is-in')});
      if(!box.nextElementSibling||!box.nextElementSibling.classList.contains('t-nav')){
        box.insertAdjacentHTML('afterend','<div class="t-nav"><button type="button" data-tdir="-1" aria-label="Previous package"><i class="ph ph-arrow-left"></i></button><button type="button" data-tdir="1" aria-label="Next package"><i class="ph ph-arrow-right"></i></button></div>');
        box.addEventListener('scroll',function(){navState(box)},{passive:true});
      }
      navState(box);
    });
    document.querySelectorAll('[data-pk]').forEach(function(th){var p=data.packages[+th.dataset.pk];if(p)th.textContent=p.name});
    document.querySelectorAll('[data-cur-amt]').forEach(function(el){el.textContent=m(+el.dataset.curAmt)});
    document.querySelectorAll('[data-stock]').forEach(function(box){
      box.innerHTML=data.inventory.map(function(it){
        return '<div class="sb rv is-in"><h3>'+esc(it.name)+'</h3><div class="sizes">'+Object.keys(it.onHand).map(function(sz){
          var l=SJ.pieceLeft(data,it.name,sz);
          return '<span class="sz'+(l===0?' out':l<=3?' low':'')+'"><b>'+esc(sz)+'</b><small>'+(l===0?'Sold out':l+' left')+'</small></span>';
        }).join('')+'</div></div>';
      }).join('');
    });
    document.querySelectorAll('[data-cur]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.cur===cur)});
    rendered=true;
  }
  document.addEventListener('click',function(e){
    var t=e.target.closest('[data-tdir]');
    if(t){var box=t.closest('.t-nav').previousElementSibling,card=box.querySelector('.ticket');box.scrollBy({left:(+t.dataset.tdir)*(card?card.offsetWidth+18:300),behavior:'smooth'});return}
    var c=e.target.closest('[data-cur]');if(!c)return;
    cur=c.dataset.cur;try{sessionStorage.setItem('sj-cur',cur)}catch(err){}
    render();document.dispatchEvent(new CustomEvent('sj:cur',{detail:cur}));
  });
  SJ.onChange(function(d){data=d;render()});
  render();
})();
