(function(){
  var D=window.FL, $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
  var LANG=(function(){try{return localStorage.getItem('forma-lang')}catch(e){return null}})()||'ar';

  function applyLang(l){
    LANG=l; var ar=l==='ar';
    document.documentElement.lang=l; document.documentElement.dir=ar?'rtl':'ltr'; document.body.dir=ar?'rtl':'ltr';
    $$('[data-ar][data-en]').forEach(function(el){
      var v=el.getAttribute(ar?'data-ar':'data-en'); if(v===null) return;
      if(!el.children.length){ el.textContent=v; return; }
      for(var i=0;i<el.childNodes.length;i++){var n=el.childNodes[i]; if(n.nodeType===3 && n.textContent.trim()){n.textContent=v; return;}}
    });
    $$('[data-ar-placeholder]').forEach(function(el){ el.setAttribute('placeholder', el.getAttribute(ar?'data-ar-placeholder':'data-en-placeholder')||el.getAttribute('data-ar-placeholder')); });
    var lb=$('#lang'); if(lb) lb.textContent=ar?'EN':'ع';
    try{localStorage.setItem('forma-lang',l)}catch(e){}
    document.dispatchEvent(new CustomEvent('langchange'));
  }
  var lb=$('#lang'); if(lb) lb.addEventListener('click',function(){ applyLang(LANG==='ar'?'en':'ar'); });

  var nav=$('#nav');
  if(nav){var solid=nav.classList.contains('scrolled');
    var f=function(){ if(window.scrollY>20) nav.classList.add('scrolled'); else if(!solid) nav.classList.remove('scrolled'); };
    f(); window.addEventListener('scroll',f,{passive:true});}

  var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){e.target.classList.add('in'); io.unobserve(e.target);} });
  },{rootMargin:'0px 0px -5% 0px',threshold:.05}):null;
  function watch(){ $$('.rv:not(.in)').forEach(function(el){ io?io.observe(el):el.classList.add('in'); }); }

  function card(p){
    return '<a class="card rv" href="service.html?p='+p.slug+'">'
      +'<div class="shot"><img src="'+p.img+'" alt="'+p.name+'" loading="lazy"></div>'
      +'<div class="body"><div class="tag">'+p.n+' · <span data-ar="'+p.cat+'" data-en="'+p.cat+'">'+p.cat+'</span></div>'
      +'<h3 data-ar="'+p.nameAr+'" data-en="'+p.name+'">'+p.nameAr+'</h3>'
      +'<div class="row"><span class="price">'+p.price+'</span><span class="unit">EGP</span></div></div></a>';
  }

  var grid=$('#grid');
  if(grid && D){
    var filters=$('#filters');
    if(filters){
      var cats=[{k:'all',ar:'الكل',en:'All'}].concat(['print','design','finish','batch'].map(function(k){
        var p=D.items.filter(function(x){return x.cat===k})[0];
        return {k:k,ar:p?p.nameAr:'',en:k};
      }));
      filters.innerHTML=cats.map(function(c,i){return '<button data-k="'+c.k+'"'+(i===0?' class="on"':'')+' data-ar="'+c.ar+'" data-en="'+c.en+'">'+c.ar+'</button>'}).join('');
      $$('button',filters).forEach(function(b){ b.addEventListener('click',function(){
        $$('button',filters).forEach(function(x){x.classList.remove('on')}); b.classList.add('on');
        var k=b.getAttribute('data-k'); render(k==='all'?D.items:D.items.filter(function(p){return p.cat===k}));
      });});
    }
    render(D.items);
    function render(arr){ grid.innerHTML=arr.map(card).join(''); watch(); }
  }

  var mats=$('#mats');
  if(mats && D) mats.innerHTML=D.materials.map(function(m){
    return '<div class="mat rv"><div class="n">'+m.n+'</div><h3>'+m.name+'</h3><p data-ar="'+m.noteAr+'" data-en="'+m.note+'">'+m.noteAr+'</p></div>';
  }).join('');

  var steps=$('#steps');
  if(steps && D) steps.innerHTML=D.process.map(function(s){
    return '<div class="step rv"><div class="n">'+s.n+'</div><h3 data-ar="'+s.tAr+'" data-en="'+s.t+'">'+s.tAr+'</h3><p data-ar="'+s.dAr+'" data-en="'+s.d+'">'+s.dAr+'</p></div>';
  }).join('');

  var wg=$('#workgrid');
  if(wg && D) wg.innerHTML=D.projects.map(function(p){
    return '<figure class="rv"><img src="'+p.img+'" alt="'+p.name+'" loading="lazy"><figcaption><b data-ar="'+p.nameAr+'" data-en="'+p.name+'">'+p.nameAr+'</b><span data-ar="'+p.kindAr+'" data-en="'+p.kind+'">'+p.kindAr+'</span></figcaption></figure>';
  }).join('');

  if($('#pName2') && D){
    var slug=new URLSearchParams(location.search).get('p')||D.items[0].slug;
    var p=D.items.filter(function(x){return x.slug===slug})[0]||D.items[0];
    function fill(){
      var ar=LANG==='ar';
      document.title=(ar?p.nameAr:p.name)+' — FORMA LAB';
      $('#pImg').src=p.img; $('#pImg').alt=p.name;
      $('#pName').textContent=ar?p.nameAr:p.name;
      $('#pName2').textContent=ar?p.nameAr:p.name;
      $('#pPrice').textContent=p.price;
      $('#pLine').textContent=ar?p.lineAr:p.line;
      $('#pBody').textContent=ar?p.bodyAr:p.body;
      var sp=ar?p.specsAr:p.specs;
      $('#pSpecs').innerHTML=sp.map(function(r){return '<tr><th>'+r[0]+'</th><td>'+r[1]+'</td></tr>'}).join('');
      var i=D.items.indexOf(p), nx=D.items[(i+1)%D.items.length];
      $('#pNext').innerHTML='<span class="eyebrow">'+(ar?'التالي':'Next')+'</span><a href="service.html?p='+nx.slug+'">'+(ar?nx.nameAr:nx.name)+' →</a>';
    }
    fill(); document.addEventListener('langchange',fill);
  }

  var form=$('#form');
  if(form) form.addEventListener('submit',function(e){e.preventDefault(); $('#sent').classList.add('on'); form.querySelector('button[type=submit]').textContent=LANG==='ar'?'اتبعت':'Sent';});

  applyLang(LANG); watch();
})();
