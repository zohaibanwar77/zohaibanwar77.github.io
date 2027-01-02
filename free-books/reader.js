/* Professional reader: zoom in/out with %, page X of Y, prev/next page.
   Pages are screen-pages: one page = one viewport of reading, recalculated
   on zoom/resize so the count always matches what the reader sees. */
(function(){
  var MIN=70,MAX=170,STEP=10;
  var zoom=100;
  try{var saved=parseInt(localStorage.getItem('readerZoom'),10);if(saved>=MIN&&saved<=MAX)zoom=saved;}catch(e){}
  var zp=document.getElementById('zp'),zOut=document.getElementById('zOut'),zIn=document.getElementById('zIn');
  var pgTop=document.getElementById('pgTop');
  var bar=document.createElement('div');bar.id='pagebar';
  bar.innerHTML='<button id="pgPrev" aria-label="Previous page">‹</button>'+
    '<span class="info"><span id="pgInfo">Page 1 of 1</span><small id="pgPct">0% read</small></span>'+
    '<button id="pgNext" aria-label="Next page">›</button>';
  document.body.appendChild(bar);
  var info=document.getElementById('pgInfo'),pct=document.getElementById('pgPct');
  var prev=document.getElementById('pgPrev'),next=document.getElementById('pgNext');
  var main=document.querySelector('main');

  function pageHeight(){return Math.max(200,window.innerHeight-70);}
  function totalPages(){
    var h=document.documentElement;
    return Math.max(1,Math.ceil((h.scrollHeight-window.innerHeight)/pageHeight())+1);
  }
  function currentPage(total){
    var y=window.scrollY||document.documentElement.scrollTop;
    var p=Math.floor(y/pageHeight())+1;
    return Math.min(total,Math.max(1,p));
  }
  function update(){
    var h=document.documentElement;
    var max=h.scrollHeight-h.clientHeight;
    var done=max>0?Math.min(100,Math.max(0,(h.scrollTop/max)*100)):100;
    var prog=document.getElementById('progress');
    if(prog)prog.style.width=done+'%';
    var total=totalPages(),cur=currentPage(total);
    if(done>=99.5)cur=total;
    info.textContent='Page '+cur+' of '+total;
    pct.textContent=Math.round(done)+'% read';
    if(pgTop)pgTop.textContent='Page '+cur+' / '+total;
    prev.disabled=cur<=1;
    next.disabled=cur>=total;
  }
  function applyZoom(keepPlace){
    var h=document.documentElement,max=h.scrollHeight-h.clientHeight;
    var ratio=(keepPlace&&max>0)?h.scrollTop/max:0;
    document.body.style.fontSize=(18*zoom/100)+'px';
    if(main)main.style.maxWidth=Math.min(920,Math.round(720*zoom/100))+'px';
    if(zp)zp.textContent=zoom+'%';
    if(zOut)zOut.disabled=zoom<=MIN;
    if(zIn)zIn.disabled=zoom>=MAX;
    try{localStorage.setItem('readerZoom',String(zoom));}catch(e){}
    requestAnimationFrame(function(){
      if(keepPlace){var m=h.scrollHeight-h.clientHeight;window.scrollTo(0,ratio*m);}
      update();
    });
  }
  function setZoom(z){zoom=Math.min(MAX,Math.max(MIN,z));applyZoom(true);}
  if(zOut)zOut.addEventListener('click',function(){setZoom(zoom-STEP);});
  if(zIn)zIn.addEventListener('click',function(){setZoom(zoom+STEP);});
  if(zp)zp.addEventListener('click',function(){setZoom(100);});
  prev.addEventListener('click',function(){window.scrollBy({top:-pageHeight(),behavior:'smooth'});});
  next.addEventListener('click',function(){window.scrollBy({top:pageHeight(),behavior:'smooth'});});
  document.addEventListener('keydown',function(e){
    if(e.key==='+'||e.key==='=')setZoom(zoom+STEP);
    else if(e.key==='-'||e.key==='_')setZoom(zoom-STEP);
    else if(e.key==='ArrowRight')next.click();
    else if(e.key==='ArrowLeft')prev.click();
  });
  var ticking=false;
  addEventListener('scroll',function(){
    if(!ticking){ticking=true;requestAnimationFrame(function(){update();ticking=false;});}
  },{passive:true});
  addEventListener('resize',update);
  applyZoom(false);
  update();
})();
