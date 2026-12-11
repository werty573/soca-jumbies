/* Register page: verify on WhatsApp, choose package + outfits, hold, pay. Writes to the shared store the admin reads. */
(function(){
  var $=function(id){return document.getElementById(id)};
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var data=SJ.get(),cur='TTD',state={verified:false,phone:'',name:'',code:'',holdRef:null};
  try{cur=sessionStorage.getItem('sj-cur')||'TTD'}catch(e){}
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  function pad(n){return n<10?'0'+n:String(n)}
  function m(ttd){return SJ.money(SJ.toCur(ttd,cur,data.rules.usdRate),cur)}
  function pkg(n){return data.packages.filter(function(p){return p.name===n})[0]}
  function renderPackages(){
    var sel=$('fPack'),keep=sel.value;
    sel.innerHTML='<option value="">Choose a package</option>'+data.packages.map(function(p){var ok=SJ.available(data,p);return '<option value="'+esc(p.name)+'"'+(ok?'':' disabled')+'>'+esc(p.name)+' '+m(p.price)+(ok?'':' (sold out)')+'</option>'}).join('');
    if(keep&&pkg(keep)&&SJ.available(data,pkg(keep)))sel.value=keep;
    var crew=$('fCrew'),kc=crew.value||'1';crew.innerHTML='';
    for(var i=1;i<=data.rules.maxPer;i++){crew.insertAdjacentHTML('beforeend','<option value="'+i+'">'+i+(i===1?' spot':' spots')+'</option>')}
    crew.value=Math.min(+kc,data.rules.maxPer);
    renderOutfits();
    $('depTxt').textContent=m(data.rules.deposit)+' a spot now, balance by '+data.rules.balanceDue;
    document.querySelectorAll('[data-cur]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.cur===cur)});
    updateSummaries();
  }
  document.addEventListener('click',function(e){
    var c=e.target.closest('[data-cur]');if(c){cur=c.dataset.cur;try{sessionStorage.setItem('sj-cur',cur)}catch(err){}renderPackages()}
  });
  /* Registration: verify, choose, pay */
  function showStep(name){
    document.querySelectorAll('.step').forEach(function(s){s.classList.toggle('is-active',s.dataset.step===name)});
    var order=['verify','choose','pay','done'],idx=order.indexOf(name);
    document.querySelectorAll('.bar-steps li').forEach(function(li,i){li.classList.toggle('on',i<=Math.min(idx,2))});
    if(window.ScrollTrigger)ScrollTrigger.refresh();
  }
  function setErr(el,bad){el.closest('.field').classList.toggle('invalid',bad);el.setAttribute('aria-invalid',bad);return bad}
  function busy(btn,on){if(on)btn.setAttribute('aria-busy','true');else btn.removeAttribute('aria-busy')}
  function alertMsg(t){var a=$('dupAlert');a.classList.toggle('show',!!t);a.querySelector('span').textContent=t||''}
  var resendT;
  function startResend(){var n=30,b=$('resendBtn');b.disabled=true;clearInterval(resendT);b.textContent='Resend in 30s';resendT=setInterval(function(){n--;if(n<=0){clearInterval(resendT);b.disabled=false;b.textContent='Resend code'}else b.textContent='Resend in '+n+'s'},1000)}
  function newCode(){state.code=String(Math.floor(100000+Math.random()*900000));$('demoCode').textContent=state.code}
  $('sendBtn').addEventListener('click',function(){
    data=SJ.get();
    var name=$('fName'),phone=$('fPhone'),dg=SJ.digits(phone.value);
    $('phoneErr').textContent='Enter a 7 or 10 digit number.';
    var bad=[setErr(name,name.value.trim().length<2),setErr(phone,!(dg.length===7||dg.length===10))];
    alertMsg('');
    if(bad.indexOf(true)>-1){(name.value.trim().length<2?name:phone).focus();return}
    var ex=SJ.findByPhone(data,dg);
    if(ex){alertMsg('This number already has a registration ('+ex.ref+'). One registration per WhatsApp number. Message the band if you need to change it.');return}
    var btn=this;busy(btn,true);
    setTimeout(function(){
      busy(btn,false);state.phone=dg;state.name=name.value.trim();newCode();
      $('codeField').hidden=false;btn.hidden=true;$('verifyBtn').hidden=false;phone.readOnly=true;name.readOnly=true;
      startResend();$('fCode').focus();
    },800);
  });
  $('resendBtn').addEventListener('click',function(){newCode();startResend()});
  function verify(){
    var c=$('fCode');
    if(setErr(c,c.value.replace(/\D/g,'')!==state.code)){c.focus();return}
    var btn=$('verifyBtn');busy(btn,true);
    setTimeout(function(){busy(btn,false);state.verified=true;$('verifiedTxt').textContent=state.name+', your number is verified';showStep('choose');updateSummaries()},600);
  }
  $('verifyBtn').addEventListener('click',verify);
  $('fCode').addEventListener('input',function(){this.value=this.value.replace(/\D/g,'').slice(0,6);if(this.value.length===6)verify()});

  /* Outfit and size per spot, drawn from live inventory */
  function sizeOpts(item,keep){
    var it=SJ.inv(data,item);if(!it)return '<option value="">Size</option>';
    return '<option value="">Size</option>'+Object.keys(it.onHand).map(function(sz){
      var l=SJ.pieceLeft(data,item,sz);
      return '<option value="'+sz+'"'+(l?'':' disabled')+(sz===keep&&l?' selected':'')+'>'+sz+(l?(l<=3?' (only '+l+' left)':' ('+l+' left)'):' (sold out)')+'</option>';
    }).join('');
  }
  function renderOutfits(){
    var box=$('outfits'),prev=outfits(),n=+$('fCrew').value||1,html='';
    for(var i=0;i<n;i++){
      var pv=prev[i]||{};
      var items=data.inventory.map(function(it){
        var total=Object.keys(it.onHand).reduce(function(s,sz){return s+SJ.pieceLeft(data,it.name,sz)},0);
        return '<option value="'+esc(it.name)+'"'+(total?'':' disabled')+(pv.item===it.name&&total?' selected':'')+'>'+esc(it.name)+(total?'':' (sold out)')+'</option>';
      }).join('');
      html+='<div class="orow" data-i="'+i+'"><span class="onum">Spot '+(i+1)+'</span>'+
        '<select class="o-item" aria-label="Spot '+(i+1)+' outfit"><option value="">Outfit</option>'+items+'</select>'+
        '<select class="o-size" aria-label="Spot '+(i+1)+' size">'+sizeOpts(pv.item,pv.size)+'</select></div>';
    }
    box.innerHTML=html;
  }
  function outfits(){
    return Array.prototype.map.call(document.querySelectorAll('#outfits .orow'),function(row){return {item:row.querySelector('.o-item').value,size:row.querySelector('.o-size').value}});
  }
  $('outfits').addEventListener('change',function(e){
    $('outField').classList.remove('invalid');
    if(e.target.classList.contains('o-item')){var row=e.target.closest('.orow');row.querySelector('.o-size').innerHTML=sizeOpts(e.target.value,'')}
  });
  function checkOutfits(){
    var list=outfits(),need={};
    if(list.some(function(x){return !x.item||!x.size}))return 'Pick an outfit and size for every spot.';
    list.forEach(function(x){var k=x.item+'|'+x.size;need[k]=(need[k]||0)+1});
    for(var k in need){var a=k.split('|'),l=SJ.pieceLeft(data,a[0],a[1]);if(need[k]>l)return l?'Only '+l+' '+a[0]+' left in '+a[1]+'.':a[0]+' in '+a[1]+' just sold out. Pick another size.'}
    return '';
  }

  function plan(){return document.querySelector('input[name=plan]:checked').value}
  function method(){return document.querySelector('input[name=method]:checked').value}
  function calc(){
    var p=pkg($('fPack').value),n=+$('fCrew').value||1;
    var total=p?p.price*n:0,dep=Math.min(total,data.rules.deposit*n);
    var now=plan()==='deposit'?dep:total;
    return {p:p,n:n,total:total,now:now,balance:total-now};
  }
  function sumHTML(c,label){
    return '<span>Total</span><b>'+m(c.total)+'</b>'+(c.balance?'<span>Balance by '+esc(data.rules.balanceDue)+'</span><b>'+m(c.balance)+'</b>':'')+
      '<span class="due-l">'+label+'</span><b class="due">'+m(c.now)+'</b>';
  }
  function updateSummaries(){
    var c=calc();
    $('sumChoose').innerHTML=sumHTML(c,'Due when you pay');
    $('sumPay').innerHTML=sumHTML(c,method()==='card'?'Pay now':'Transfer within 24 hours');
    $('payLbl').textContent=method()==='card'?'Pay '+m(c.now):'Hold for bank transfer';
  }
  document.querySelectorAll('#fPack,#fCrew,input[name=plan],input[name=method]').forEach(function(el){el.addEventListener('change',function(){if(el.id==='fPack')setErr(el,false);if(el.id==='fCrew')renderOutfits();updateSummaries()})});

  var holdTimer;
  function startHoldClock(expires){
    clearInterval(holdTimer);
    function t(){var s=Math.max(0,Math.round((expires-Date.now())/1000));$('holdT').textContent=pad(Math.floor(s/60))+':'+pad(s%60);
      if(s<=0){clearInterval(holdTimer);releaseHold('Your hold ran out and the spots went back on sale. You can choose again.')}}
    t();holdTimer=setInterval(t,1000);
  }
  function releaseHold(msg){
    data=SJ.get();var r=data.regs.filter(function(x){return x.ref===state.holdRef})[0];
    if(r&&r.status==='held'){r.status='expired';SJ.save(data)}
    state.holdRef=null;clearInterval(holdTimer);renderPackages();showStep('choose');
    if(msg){$('packErr').textContent=msg;setErr($('fPack'),true)}
  }
  $('holdBtn').addEventListener('click',function(){
    data=SJ.get();renderPackages();
    var c=calc(),p=c.p;
    var msg=!p?'Pick a package.':SJ.left(data,p)<c.n?'Only '+SJ.left(data,p)+' spots left in '+p.name+'.':'';
    $('packErr').textContent=msg||'Pick a package.';
    if(setErr($('fPack'),!!msg)){$('fPack').focus();return}
    var om=checkOutfits();$('outErr').textContent=om||'Pick an outfit and size for every spot.';
    $('outField').classList.toggle('invalid',!!om);
    if(om){renderOutfits();$('outField').classList.add('invalid');var first=document.querySelector('#outfits select');if(first)first.focus();return}
    var btn=this;busy(btn,true);
    setTimeout(function(){
      busy(btn,false);
      var exp=Date.now()+data.rules.holdMin*6e4,ref='SJ-'+(4830+data.regs.length+Math.floor(Math.random()*60));
      data.regs.unshift({ref:ref,name:state.name,phone:state.phone,verified:true,pack:p.name,outfits:outfits(),crew:c.n,currency:cur,plan:plan(),method:'card',paid:0,total:c.total,status:'held',expires:exp,at:Date.now()});
      SJ.save(data);state.holdRef=ref;renderPackages();updateSummaries();
      startHoldClock(exp);showStep('pay');
    },600);
  });
  $('cancelHold').addEventListener('click',function(){releaseHold('')});
  $('payBtn').addEventListener('click',function(){
    var btn=this;busy(btn,true);
    setTimeout(function(){
      busy(btn,false);clearInterval(holdTimer);
      data=SJ.get();var r=data.regs.filter(function(x){return x.ref===state.holdRef})[0];
      if(!r||r.status!=='held'){releaseHold('Your hold ran out. Please choose again.');return}
      var c=calc(),meth=method(),p=pkg(r.pack);
      r.method=meth;r.currency=cur;
      if(meth==='card'){r.paid=c.now;r.status=c.balance?'deposit':'paid';delete r.expires;p.sold+=r.crew;SJ.consume(data,r)}
      else{r.expires=Date.now()+24*36e5}
      SJ.save(data);renderPackages();
      var first=state.name.split(' ')[0],season=data.season;
      $('doneTitle').textContent=meth==='card'?'You\'re in, '+first+'.':'Spots held for 24 hours, '+first+'.';
      $('doneText').textContent=meth==='card'?'Your deposit is paid and your spots are locked in. Your receipt is on WhatsApp.':'Transfer the amount below within 24 hours. We sent the bank details to your WhatsApp.';
      var rows=[['Reference',r.ref],['Package',r.pack+(r.crew>1?' x '+r.crew:'')],['Outfits',SJ.outfitText(r)],['Total',m(c.total)],[meth==='card'?'Paid now':'To transfer',m(c.now)]];
      if(c.balance)rows.push(['Balance by '+data.rules.balanceDue,m(c.balance)]);
      $('receipt').innerHTML=rows.map(function(x){return '<dt>'+esc(x[0])+'</dt><dd>'+esc(x[1])+'</dd>'}).join('');
      $('waMsg').textContent=meth==='card'
        ?'Soca Jumbies: Hi '+first+', you\'re registered for J\'ouvert '+season.year+': '+season.theme+'.\nRef '+r.ref+'. '+r.pack+' x '+r.crew+' ('+SJ.outfitText(r)+').\nPaid '+m(c.now)+(c.balance?'. Balance '+m(c.balance)+' due by '+data.rules.balanceDue:'. Paid in full')+'.\nShow this message and your ID at pack collection.'
        :'Soca Jumbies: Hi '+first+', your '+r.crew+' spot'+(r.crew>1?'s are':' is')+' held for 24 hours.\nRef '+r.ref+'. Transfer '+m(c.now)+' to the band account and reply with your receipt.';
      $('waTime').textContent=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
      $('payNote').hidden=meth!=='card';
      state.holdRef=null;showStep('done');
      if(window.SJUI&&SJUI.lenis)SJUI.lenis.scrollTo($('regForm'),{offset:-90});else $('regForm').scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'});
    },1200);
  });
  $('againBtn').addEventListener('click',function(){
    state={verified:false,phone:'',name:'',code:'',holdRef:null};
    ['fName','fPhone','fCode'].forEach(function(id){var el=$(id);el.value='';el.readOnly=false});
    $('codeField').hidden=true;$('sendBtn').hidden=false;$('verifyBtn').hidden=true;alertMsg('');
    showStep('verify');$('fName').focus();
  });
  document.querySelectorAll('.field input').forEach(function(el){el.addEventListener('input',function(){el.closest('.field').classList.remove('invalid')})});
  SJ.onChange(function(d){data=d;renderPackages()});
  renderPackages();
  var want=new URLSearchParams(location.search).get('pack');
  if(want&&pkg(want)&&SJ.available(data,pkg(want))){$('fPack').value=want;updateSummaries()}
})();
