/* دليل تونس — تفاعل الواجهة: لغات، وضع داكن، بحث، مفضلة، خريطة، طقس، صور ويكيبيديا */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var LS={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
var root=document.body.getAttribute('data-root')||'';
var lang=document.documentElement.lang||'ar';
var I18N=window.__I18N||{};
var tr=function(a){return (a&&(a[lang==='fr'?1:lang==='en'?2:0]))||(a&&a[0])||''};

/* ---------- اللغة ---------- */
var titleMeta=$('meta[name="tn-title"]'),arTitle=document.title;
function applyLang(l){
  lang=l;var d=document.documentElement;d.lang=l;d.dir=l==='ar'?'rtl':'ltr';LS.set('tn_lang',l);
  $$('.t').forEach(function(el){
    if(el.dataset.ar===undefined)el.dataset.ar=el.textContent;
    var v=l==='ar'?el.dataset.ar:(el.dataset[l]||el.dataset.ar);el.textContent=v;
  });
  $$('.seg button').forEach(function(b){b.classList.toggle('on',b.dataset.lang===l)});
  var si=$('#siteSearch');if(si)si.placeholder=si.dataset['ph'+l.charAt(0).toUpperCase()+l.slice(1)]||si.placeholder;
  $$('.langnote').forEach(function(n){n.hidden=l==='ar'});
  if(titleMeta){document.title=l==='ar'?arTitle:(titleMeta.dataset[l]||arTitle)}
  updateCount();$$('[data-weather]').forEach(renderWeather);refreshPopups();
}
$$('.seg button').forEach(function(b){b.addEventListener('click',function(){applyLang(b.dataset.lang)})});

/* ---------- الوضع الداكن والقائمة ---------- */
var tt=$('#themeToggle');
if(tt)tt.addEventListener('click',function(){var n=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=n;LS.set('tn_theme',n)});
var mt=$('#menuToggle'),nav=$('#mainNav');
if(mt&&nav){mt.addEventListener('click',function(){var o=nav.classList.toggle('open');mt.setAttribute('aria-expanded',o)});$$('a',nav).forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open')})})}
var toTop=$('#toTop');
if(toTop){window.addEventListener('scroll',function(){toTop.hidden=window.scrollY<700},{passive:true});toTop.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})})}

/* ---------- المفضلة ---------- */
var favs=[];try{favs=JSON.parse(LS.get('tn_fav')||'[]')}catch(e){favs=[]}
function saveFavs(){LS.set('tn_fav',JSON.stringify(favs))}
function paintFavs(){
  $$('[data-fav]').forEach(function(b){var on=favs.indexOf(b.dataset.fav)>-1;b.classList.toggle('on',on);b.textContent=on?'♥':'♡';b.setAttribute('aria-pressed',on)});
  $$('.favcount').forEach(function(c){c.textContent=favs.length});
}
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-fav]');if(!b)return;e.preventDefault();
  var k=b.dataset.fav,i=favs.indexOf(k);if(i>-1)favs.splice(i,1);else favs.push(k);
  saveFavs();paintFavs();if(state.type==='fav')update();
});

/* ---------- البحث والفلاتر ---------- */
var norm=function(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[ً-ٰٟ̀-ͯ]/g,'').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,' ').trim()};
var state={q:'',type:'all',region:'all',cat:'all'};
var items=$$('.searchable'),input=$('#siteSearch'),countEl=$('#resultCount'),noRes=$('#noResults');
items.forEach(function(c){c._s=norm(c.innerText+' '+(c.dataset.search||''))});
var lastVisible=0;
function active(){return !!(state.q||state.type!=='all'||state.region!=='all'||state.cat!=='all')}
function update(){
  if(!input)return;var q=norm(state.q),n=0;
  items.forEach(function(c){
    var ok=(!q||c._s.indexOf(q)>-1)&&
      (state.type==='all'||(state.type==='fav'?favs.indexOf(c.dataset.key)>-1:c.dataset.type===state.type))&&
      (state.region==='all'||(c.dataset.region||'').split(' ').indexOf(state.region)>-1)&&
      (state.cat==='all'||c.dataset.type!=='food'||c.dataset.cat===state.cat);
    c.hidden=!ok;if(ok)n++;
  });
  lastVisible=n;
  $$('[data-section]').forEach(function(s){
    var has=$$('.searchable',s).some(function(c){return !c.hidden});
    if(s.hasAttribute('data-nofilter'))s.hidden=(s.id!=='map')&&(active()&&state.type!=='all'||!!q);
    else s.hidden=!has;
  });
  if(noRes)noRes.hidden=n>0;updateCount();
}
function updateCount(){
  if(!countEl)return;
  countEl.textContent=active()?(lastVisible+' '+tr(I18N.res_n)):tr(I18N.res_idle);
}
if(input){
  input.addEventListener('input',function(){state.q=input.value;update()});
  $('#clearSearch').addEventListener('click',function(){input.value='';state.q='';update();input.focus()});
  $$('.filter').forEach(function(b){b.addEventListener('click',function(){$$('.filter').forEach(function(x){x.classList.remove('selected')});b.classList.add('selected');state.type=b.dataset.filter;update()})});
  $$('#regionChips .chip').forEach(function(b){b.addEventListener('click',function(){$$('#regionChips .chip').forEach(function(x){x.classList.remove('selected')});b.classList.add('selected');state.region=b.dataset.region;update()})});
  $$('#catChips .chip').forEach(function(b){b.addEventListener('click',function(){$$('#catChips .chip').forEach(function(x){x.classList.remove('selected')});b.classList.add('selected');state.cat=b.dataset.cat;update()})});
  var fl=$('[data-favlink]');
  function showFavs(){var f=$('.filter[data-filter="fav"]');if(f)f.click();var e=$('#explore');if(e)e.scrollIntoView({behavior:'smooth'})}
  if(fl)fl.addEventListener('click',function(e){e.preventDefault();showFavs()});
  if(/[?&]fav=1/.test(location.search))setTimeout(showFavs,50);
}

/* ---------- صور ويكيبيديا (احتياطي عند غياب الصورة) ---------- */
var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);fetchWiki(e.target)}})},{rootMargin:'300px'}):null;
function setLoaded(img){img.classList.add('loaded')}
function fetchWiki(img){
  var t=img.dataset.wiki;if(!t||img.dataset.tried)return;img.dataset.tried='1';
  var key='tn_w2:'+t,c=LS.get(key);
  if(c){if(c!=='-')useSrc(img,c);return}
  fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(t.replace(/ /g,'_')),{headers:{'Accept':'application/json'}})
   .then(function(r){return r.ok?r.json():null}).then(function(j){
     var u='-';
     if(j&&j.type!=='disambiguation'&&j.thumbnail&&j.thumbnail.source){
       u=j.thumbnail.source;var w=j.originalimage&&j.originalimage.width||0;
       if(w>=900)u=u.replace(/\/\d+px-/,'/900px-');else if(j.originalimage&&j.originalimage.source&&!/\.svg$/i.test(j.originalimage.source))u=j.originalimage.source;
     }
     LS.set(key,u);if(u!=='-')useSrc(img,u);
   }).catch(function(){});
}
function useSrc(img,u){img.onload=function(){setLoaded(img)};img.onerror=function(){img.remove()};img.src=u}
$$('.media img').forEach(function(img){
  img.addEventListener('load',function(){setLoaded(img)});
  img.addEventListener('error',function(){
    img.removeAttribute('src');
    if(img.dataset.wiki&&!img.dataset.tried)fetchWiki(img);else img.remove();
  });
  if(img.getAttribute('src')){if(img.complete&&img.naturalWidth)setLoaded(img)}
  else if(img.dataset.wiki){if(io&&!img.closest('.detail-cover'))io.observe(img);else fetchWiki(img)}
});

/* ---------- الخريطة ---------- */
var markers=[],bigMap=null;
function popupHTML(p){return '<b>'+tr(p.n)+'</b><br><a href="'+root+p.href+'">'+tr(I18N.more)+' →</a>'}
function refreshPopups(){markers.forEach(function(m){m.marker.setPopupContent(popupHTML(m.p))})}
function tiles(map){L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© OpenStreetMap'}).addTo(map)}
function initBig(){
  var el=$('#bigMap');if(!el||bigMap)return;
  if(typeof L==='undefined'){el.innerHTML='<p style="padding:20px">…</p>';return}
  bigMap=L.map(el,{scrollWheelZoom:false}).fitBounds([[30.2,7.5],[37.4,11.6]]);tiles(bigMap);
  (window.__PINS||[]).forEach(function(p){
    var ic=L.divIcon({className:'',html:'<div class="pin '+p.t+'"></div>',iconSize:[14,14],iconAnchor:[7,7]});
    var m=L.marker([p.la,p.ln],{icon:ic}).bindPopup(popupHTML(p)).addTo(bigMap);markers.push({marker:m,p:p});
  });
  $$('[data-pin]').forEach(function(cb){cb.addEventListener('change',function(){markers.forEach(function(m){if(m.p.t===cb.dataset.pin){cb.checked?m.marker.addTo(bigMap):bigMap.removeLayer(m.marker)}})})});
  bigMap.on('focus',function(){bigMap.scrollWheelZoom.enable()});
}
function initMini(){
  var el=$('#miniMap');if(!el||typeof L==='undefined')return;
  var la=+el.dataset.lat,ln=+el.dataset.lng,m=L.map(el,{scrollWheelZoom:false}).setView([la,ln],9);tiles(m);
  L.marker([la,ln]).addTo(m).bindPopup(el.dataset.name);
}
function mapsReady(){
  var el=$('#bigMap');
  if(el){if(io){var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){o.disconnect();initBig()}},{rootMargin:'300px'});o.observe(el)}else initBig()}
  initMini();
}

/* ---------- الطقس (Open-Meteo) ---------- */
var WC=[[[0],'☀️',['صافٍ','Dégagé','Clear']],[[1,2,3],'⛅',['غائم جزئيًا','Nuageux','Partly cloudy']],[[45,48],'🌫️',['ضباب','Brouillard','Fog']],[[51,53,55,56,57],'🌦️',['رذاذ','Bruine','Drizzle']],[[61,63,65,66,67,80,81,82],'🌧️',['مطر','Pluie','Rain']],[[71,73,75,77,85,86],'❄️',['ثلج','Neige','Snow']],[[95,96,99],'⛈️',['عاصفة رعدية','Orage','Thunderstorm']]];
function wc(code){for(var i=0;i<WC.length;i++)if(WC[i][0].indexOf(code)>-1)return WC[i];return [[],'🌡️',['—','—','—']]}
function renderWeather(el){
  var b=$('.w-body',el),d=el._data;if(!d){return}
  var c=wc(d.current.weather_code),loc=lang==='ar'?'ar-TN':lang;
  var days=d.daily.time.map(function(t,i){var w=wc(d.daily.weather_code[i]);var n=new Date(t+'T12:00:00').toLocaleDateString(loc,{weekday:'short'});return '<div>'+n+'<br>'+w[1]+'<br><b>'+Math.round(d.daily.temperature_2m_max[i])+'°</b> / '+Math.round(d.daily.temperature_2m_min[i])+'°</div>'}).join('');
  b.innerHTML='<div class="w-now"><span>'+c[1]+'</span><span>'+Math.round(d.current.temperature_2m)+'°C<br><small>'+tr(c[2])+'</small></span></div><div class="w-days">'+days+'</div>';
}
function initWeather(){
  $$('[data-weather]').forEach(function(el){
    var u='https://api.open-meteo.com/v1/forecast?latitude='+el.dataset.lat+'&longitude='+el.dataset.lng+'&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=3';
    fetch(u).then(function(r){return r.json()}).then(function(d){if(!d.current)throw 0;el._data=d;renderWeather(el)})
     .catch(function(){$('.w-body',el).textContent=tr(I18N.wFail)||'—'});
  });
}

/* ---------- معرض الصور والمشاركة ---------- */
var lb=$('#lightbox'),gi=$$('.gallery-item'),cur=0;
function showLb(i){cur=(i+gi.length)%gi.length;var b=gi[cur];$('img',lb).src=b.dataset.src;$('figcaption',lb).textContent=b.dataset.title+' — '+b.dataset.desc;lb.hidden=false;document.body.classList.add('lb-open')}
function closeLb(){lb.hidden=true;document.body.classList.remove('lb-open')}
if(lb&&gi.length){
  gi.forEach(function(b,i){b.addEventListener('click',function(){showLb(i)})});
  $('.lb-close',lb).addEventListener('click',closeLb);$('.lb-prev',lb).addEventListener('click',function(){showLb(cur-1)});$('.lb-next',lb).addEventListener('click',function(){showLb(cur+1)});
  lb.addEventListener('click',function(e){if(e.target===lb)closeLb()});
  document.addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')closeLb();if(e.key==='ArrowLeft')showLb(cur+(document.dir==='rtl'?1:-1));if(e.key==='ArrowRight')showLb(cur+(document.dir==='rtl'?-1:1))});
}
function toast(m){var t=document.createElement('div');t.textContent=m;t.style.cssText='position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:#102c49;color:#fff;padding:8px 18px;border-radius:99px;z-index:60;font-weight:700';document.body.appendChild(t);setTimeout(function(){t.remove()},2200)}
$$('[data-share]').forEach(function(b){b.addEventListener('click',function(){
  var data={title:document.title,url:location.href};
  if(navigator.share){navigator.share(data).catch(function(){})}
  else if(navigator.clipboard){navigator.clipboard.writeText(location.href).then(function(){toast(tr(I18N.copied))})}
})});

/* ---------- بدء التشغيل ---------- */
paintFavs();applyLang(LS.get('tn_lang')||'ar');update();initWeather();
if(document.readyState==='complete')mapsReady();else window.addEventListener('load',mapsReady);
})();
