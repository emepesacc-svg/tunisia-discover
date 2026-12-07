#!/usr/bin/env node
// مولّد الموقع: node build.js  → ينتج index.html وصفحات p/*.html وملفات SEO
// لتفعيل sitemap.xml والروابط المطلقة: SITE_URL=https://username.github.io/repo node build.js
const fs=require('fs'),path=require('path');
const SITE=(process.env.SITE_URL||'').replace(/\/$/,'');
const OUT=process.env.OUT_DIR||__dirname;
const U=require('./i18n.js');
const GOV=require('./data/gov.js'),PLACES=require('./data/places.js'),FOOD=require('./data/food.js'),M=require('./data/misc.js');
const OLD=require('./data/old.json');
const govById=Object.fromEntries(GOV.map(g=>[g.id,g]));
const REG={north:U.r_north,sahel:U.r_sahel,center:U.r_center,south:U.r_south};
const ICON={gov:'🏛️',place:'🗺️',beach:'🏖️',food:'🍽️',craft:'🧵',festival:'🎭',club:'⚽'};
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
// نص بثلاث لغات
const T=(a)=>`<span class="t" data-fr="${esc(a[1])}" data-en="${esc(a[2])}">${esc(a[0])}</span>`;
const N=o=>T([o.ar,o.fr,o.en]);
const RAW=(o)=>T([o.ar,o.fr,o.en]);

// ربط البيانات القديمة (الصور ومعارضها) بالمعرّفات الجديدة
const OLDMAP={tunis:['gov','tunis'],sousse:['gov','sousse'],kairouan:['gov','kairouan'],tataouine:['gov','tataouine'],
 djerba:['place','djerba'],'ain-draham':['place','ain-draham'],hammamet:['beach','hammamet'],sidi:['beach','sidi'],'djerba-beach':['beach','djerba-beach'],bizerte:['beach','bizerte-beach'],
 couscous:['food','couscous'],brik:['food','brik'],lablabi:['food','lablabi'],tajine:['food','tajine'],mechouia:['food','mechouia'],harissa:['food','harissa'],tabouna:['food','tabouna'],
 esperance:['club','esperance'],'club-africain':['club','club-africain'],etoile:['club','etoile'],css:['club','css']};
const oldImg={},oldGal={};
for(const [k,[t,id]] of Object.entries(OLDMAP)){
  const d=OLD.data[k];const img=d&&d.img||'';
  if(/commons\.wikimedia\.org|footylogos/.test(img)) oldImg[t+':'+id]=img.replace(/\?width=\d+/,'?width=1000');
  if(OLD.gallery[k]) oldGal[t+':'+id]=OLD.gallery[k];
}
// بناء قائمة موحّدة
const ALL=[];
const add=(type,o)=>{o.type=type;o.key=type+':'+o.id;o.href=(type==='festival'?`p/gov-${o.gov}.html`:`p/${type}-${o.id}.html`);
  o.gallery=oldGal[o.key]||[];o.img=oldImg[o.key]||(o.gallery[0]&&o.gallery[0][0])||'';ALL.push(o);return o};
GOV.forEach(g=>add('gov',g));PLACES.forEach(p=>add('place',p));M.beaches.forEach(b=>add('beach',b));
FOOD.forEach(f=>add('food',f));M.crafts.forEach(c=>add('craft',c));M.festivals.forEach(f=>add('festival',f));M.clubs.forEach(c=>add('club',c));
const byKey=Object.fromEntries(ALL.map(o=>[o.key,o]));
const regionsOf=o=>{if(o.rg)return o.rg;if(o.gov&&govById[o.gov])return govById[o.gov].rg;if(o.where)return [...new Set(o.where.map(w=>govById[w]&&govById[w].rg).filter(Boolean))].join(' ');return ''};
const isLogo=o=>o.type==='club';

// ---------- أجزاء مشتركة ----------
const THEME_JS=`<script>try{var d=document.documentElement,t=localStorage.getItem('tn_theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'),l=localStorage.getItem('tn_lang')||'ar';d.dataset.theme=t;d.lang=l;d.dir=l==='ar'?'rtl':'ltr'}catch(e){}</script>`;
function layout({title,titleT,desc,root,body,og,ld,bodyClass='',extraHead=''}){
  const canon=SITE?`<link rel="canonical" href="${SITE}/${og&&og.path||''}">`:'';
  const ogImg=og&&og.img&&/^https?:/.test(og.img)?`<meta property="og:image" content="${esc(og.img)}">`:'';
  return `<!doctype html>
<html lang="ar" dir="rtl" data-theme="light"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="tn-title" data-fr="${esc(titleT[1])}" data-en="${esc(titleT[2])}">
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:locale" content="ar_TN">${ogImg}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#102c49">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%23e52835'/%3E%3Ctext x='32' y='46' font-size='40' text-anchor='middle' fill='white' font-family='sans-serif'%3E%D8%AA%3C/text%3E%3C/svg%3E">
${canon}${THEME_JS}<script>window.__I18N=${JSON.stringify({res_n:U.res_n,res_none:U.res_none,res_idle:U.res_idle,more:U.more,copied:U.copied,wLoading:U.wLoading,wFail:U.wFail,fav_add:U.fav_add})};</script>
<link rel="stylesheet" href="${root}style.css">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css">
${extraHead}${ld?`<script type="application/ld+json">${JSON.stringify(ld)}</script>`:''}
<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js" defer></script>
<script src="${root}app.js" defer></script></head>
<body class="${bodyClass}" data-root="${root}">
${header(root)}
${body}
${footer(root)}
<div id="lightbox" class="lightbox" hidden><button class="lb-close" aria-label="close">×</button><button class="lb-prev" aria-label="prev">‹</button><figure><img alt=""><figcaption></figcaption></figure><button class="lb-next" aria-label="next">›</button></div>
<button id="toTop" class="to-top" hidden aria-label="top">↑</button>
</body></html>`;
}
function header(root){
  const home=root?'../index.html':'';
  const h=(id)=>root?`${root}index.html#${id}`:`#${id}`;
  return `<header class="topbar"><a class="brand" href="${root}index.html"><span class="logo">ت</span><span>${T(['تونس','Tunisie','Tunisia'])}<small>${T(U.brandSub)}</small></span></a>
<button id="menuToggle" class="menu-toggle" aria-label="menu" aria-expanded="false">☰</button>
<nav id="mainNav"><a href="${h('map')}">${T(U.nav_map)}</a><a href="${h('governorates')}">${T(U.nav_gov)}</a><a href="${h('places')}">${T(U.nav_places)}</a><a href="${h('beaches')}">${T(U.nav_beaches)}</a><a href="${h('food')}">${T(U.nav_food)}</a><a href="${h('crafts')}">${T(U.nav_crafts)}</a><a href="${h('festivals')}">${T(U.nav_fest)}</a><a href="${h('trips')}">${T(U.nav_trips)}</a><a href="${h('phrases')}">${T(U.nav_phr)}</a><a href="${h('football')}">${T(U.nav_football)}</a></nav>
<div class="tools"><a class="favlink" href="${root}index.html?fav=1#explore" data-favlink>❤ <span class="t" data-fr="${esc(U.favs[1])}" data-en="${esc(U.favs[2])}">${U.favs[0]}</span> <b class="favcount">0</b></a>
<div class="seg" role="group" aria-label="language"><button data-lang="ar">ع</button><button data-lang="fr">FR</button><button data-lang="en">EN</button></div>
<button id="themeToggle" class="icon-btn" aria-label="theme"><span class="sun">☀</span><span class="moon">☾</span></button></div></header>`;
}
function footer(root){
  return `<footer><div class="foot"><a class="brand" href="${root}index.html"><span class="logo">ت</span><span>${T(['تونس','Tunisie','Tunisia'])}<small>${T(U.brandSub)}</small></span></a><p>${T(U.foot)}</p></div><p class="credit">${T(U.credit)}</p></footer>`;
}
const mediaHTML=(o,eager)=>{
  const wiki=o.wiki?` data-wiki="${esc(o.wiki)}"`:'';
  const src=o.img?` src="${esc(o.img)}"`:'';
  return `<div class="media t-${o.type}${isLogo(o)?' logo-media':''}${o.rg?' r-'+o.rg:''}"><span class="ico" aria-hidden="true">${ICON[o.type]}</span>${(o.img||o.wiki)?`<img ${eager?'':'loading="lazy" '}alt="${esc(o.ar)}"${src}${wiki}>`:''}</div>`;
};
const favBtn=o=>`<button class="fav" type="button" data-fav="${o.key}" aria-pressed="false" aria-label="${esc(U.fav_add[0])}">♡</button>`;
function kindLabel(o){
  if(o.type==='gov')return T(REG[o.rg]);
  if(o.gov&&govById[o.gov])return N(govById[o.gov]);
  if(o.type==='food')return T(U['c_'+o.cat]);
  if(o.type==='festival')return esc(o.month);
  return '';
}
function card(o){
  const srch=[o.ar,o.fr,o.en,o.lb||'',o.intro||'',(o.tags||[]).join(' '),o.gov?govById[o.gov].ar:'',o.month||''].join(' ');
  const href=o.href;
  const label=o.lb||o.month||'';
  return `<article class="card searchable" data-type="${o.type}" data-region="${regionsOf(o)}"${o.cat?` data-cat="${o.cat}"`:''} data-key="${o.key}" data-search="${esc(srch)}">
<a class="media-link" href="${href}" tabindex="-1" aria-hidden="true">${mediaHTML(o)}</a>${favBtn(o)}
<div class="cardbody"><span class="tag">${o.type==='festival'?esc(o.month):esc(label)}</span><h3><a href="${href}">${N(o)}</a></h3>
<p class="meta">${o.type==='gov'?'':kindLabel(o)}</p><p class="desc">${esc(o.intro||'')}</p><a class="go" href="${href}">${T(U.more)}</a></div></article>`;
}
const section=(id,k,h,inner,cls='')=>`<section class="section ${cls}" id="${id}" data-section><div class="wrap"><div class="section-title"><div><span class="kicker">${T(k)}</span><h2>${T(h)}</h2></div></div>${inner}</div></section>`;
const cards=(list)=>`<div class="cards">${list.map(card).join('')}</div>`;

// ---------- الصفحة الرئيسية ----------
function indexPage(){
  const pins=[...GOV.map(g=>['gov',g]),...PLACES.map(p=>['place',p]),...M.beaches.map(b=>['beach',b])].map(([t,o])=>({t,id:o.id,href:o.type?o.href:'',n:[o.ar,o.fr,o.en],la:o.lat,ln:o.lng,}));
  pins.forEach((p,i)=>{p.href=byKey[p.t+':'+p.id].href});
  const filt=['all','gov','place','beach','food','craft','fest','club','fav'];
  const fmap={fest:'festival'};
  const filters=filt.map((f,i)=>`<button class="filter${i?'':' selected'}" data-filter="${fmap[f]||f}">${T(U['f_'+f])}</button>`).join('');
  const regs=['all','north','sahel','center','south'].map((r,i)=>`<button class="chip${i?'':' selected'}" data-region="${r}">${T(U['r_'+r])}</button>`).join('');
  const cats=['all','main','starter','street','sweet','drink','pantry'].map((c,i)=>`<button class="chip${i?'':' selected'}" data-cat="${c}">${T(U['c_'+c])}</button>`).join('');
  const fests=M.festivals.map(f=>`<article class="fest searchable" data-type="festival" data-region="${regionsOf({gov:f.gov})}" data-key="festival:${f.id}" data-search="${esc([f.ar,f.fr,f.en,f.intro,f.month].join(' '))}"><span class="month">${esc(f.month)}</span><h3>${N(f)}</h3><p>${esc(f.intro)}</p><a class="go" href="p/gov-${f.gov}.html">${N(govById[f.gov])}</a></article>`).join('');
  const trips=M.itineraries.map(t=>`<article class="trip"><h3>${N(t)}</h3><ol>${t.days.map(d=>`<li><b>${esc(d[0])}</b> ${esc(d[1])}</li>`).join('')}</ol><div class="stops">${t.stops.map(s=>{const o=byKey['gov:'+s]||byKey['place:'+s]||byKey['beach:'+s];return o?`<a href="${o.href}">${N(o)}</a>`:''}).join('')}</div></article>`).join('');
  const phr=M.phrases.map(p=>`<div class="phrase"><b>${esc(p[0])}</b><i>${esc(p[1])}</i><span class="t" data-fr="${esc(p[2])}" data-en="${esc(p[3])}">${esc(p[2])}</span></div>`).join('');
  const body=`<main>
<section class="hero" id="home"><div class="shade"></div><div class="hero-text"><span class="kicker">${T(U.heroKicker)}</span><h1>${T(U.heroH1a)}<br><em>${T(U.heroH1b)}</em></h1><p>${T(U.heroP)}</p><a class="btn" href="#explore">${T(U.heroBtn)} <span class="arr"></span></a></div></section>
<section class="stats wrap"><div><b>24</b><span>${T(U.stat_gov)}</span></div><div><b>${PLACES.length}</b><span>${T(U.stat_places)}</span></div><div><b>${M.beaches.length}</b><span>${T(U.stat_beach)}</span></div><div><b>${FOOD.length}</b><span>${T(U.stat_food)}</span></div></section>
<section class="intro wrap" id="explore"><div><span class="kicker">${T(U.introK)}</span><h2>${T(U.introH)}</h2></div><p>${T(U.introP)}</p></section>
<section class="search wrap"><label for="siteSearch">${T(U.searchLabel)}</label>
<div class="searchbox"><span>⌕</span><input id="siteSearch" type="search" data-ph-ar="${esc(U.searchPh[0])}" data-ph-fr="${esc(U.searchPh[1])}" data-ph-en="${esc(U.searchPh[2])}" placeholder="${esc(U.searchPh[0])}" autocomplete="off"><button id="clearSearch" type="button">${T(U.clear)}</button></div>
<div class="filters">${filters}</div><div class="chips" id="regionChips">${regs}</div><p id="resultCount" aria-live="polite" class="count"></p></section>
<section class="section" id="map" data-nofilter><div class="wrap"><div class="section-title"><div><span class="kicker">${T(U.mapK)}</span><h2>${T(U.mapH)}</h2></div><p class="note">${T(U.mapNote)}</p></div>
<div class="maplegend"><label><input type="checkbox" data-pin="gov" checked><i class="dot gov"></i>${T(U.l_gov)}</label><label><input type="checkbox" data-pin="place" checked><i class="dot place"></i>${T(U.l_place)}</label><label><input type="checkbox" data-pin="beach" checked><i class="dot beach"></i>${T(U.l_beach)}</label></div>
<div id="bigMap" class="map" role="region" aria-label="map"></div></div></section>
${section('governorates',U.govK,U.govH,cards(ALL.filter(o=>o.type==='gov')))}
${section('places',U.placesK,U.placesH,cards(ALL.filter(o=>o.type==='place')),'alt')}
${section('beaches',U.beachK,U.beachH,cards(ALL.filter(o=>o.type==='beach')))}
${section('food',U.foodK,U.foodH,`<div class="chips" id="catChips">${cats}</div>`+cards(ALL.filter(o=>o.type==='food'))+`<p class="foodnote">${T(U.foodNote)}</p>`,'alt')}
${section('crafts',U.craftK,U.craftH,cards(ALL.filter(o=>o.type==='craft')))}
${section('festivals',U.festK,U.festH,`<div class="fests">${fests}</div><p class="foodnote">${T(U.festNote)}</p>`,'alt')}
<section class="section" id="trips" data-nofilter><div class="wrap"><div class="section-title"><div><span class="kicker">${T(U.tripK)}</span><h2>${T(U.tripH)}</h2></div></div><div class="trips">${trips}</div></div></section>
<section class="section alt" id="phrases" data-nofilter><div class="wrap"><div class="section-title"><div><span class="kicker">${T(U.phrK)}</span><h2>${T(U.phrH)}</h2></div></div><div class="phrases">${phr}</div></div></section>
${section('football',U.ftK,U.ftH,cards(ALL.filter(o=>o.type==='club'))+`<p class="foodnote">${T(U.ftNote)}</p>`)}
<section class="closing wrap"><div><span class="kicker">${T(U.closeK)}</span><h2>${T(U.closeH)}</h2></div><a class="btn" href="#explore">${T(U.closeBtn)} <span class="arr"></span></a></section>
<p id="noResults" class="wrap noresults" hidden>${T(U.res_none)}</p>
</main><script>window.__PINS=${JSON.stringify(pins)};</script>`;
  const title='تونس | اكتشف جمالها — دليل الولايات والشواطئ والأكلات';
  return layout({title,titleT:['',"Tunisie | Découvrez sa beauté — guide des gouvernorats, plages et cuisine","Tunisia | Discover its beauty — governorates, beaches & food guide"],desc:'دليل تونس الشامل: 24 ولاية، معالم أثرية، شواطئ، أكلات تقليدية، حرف، مهرجانات، رحلات جاهزة وخريطة تفاعلية.',root:'',body,og:{path:''},bodyClass:'home',
    ld:{'@context':'https://schema.org','@type':'WebSite',name:'تونس | اكتشف جمالها',inLanguage:['ar','fr','en']}});
}

// ---------- صفحات التفاصيل ----------
const KIND={gov:['ولاية تونسية','Gouvernorat','Governorate'],place:['معلم ووجهة','Site','Place'],beach:['شاطئ','Plage','Beach'],food:['من المطبخ التونسي','Cuisine tunisienne','Tunisian cuisine'],craft:['حرفة تقليدية','Artisanat','Traditional craft'],club:['كرة القدم التونسية','Football tunisien','Tunisian football']};
const info=(l,v)=>v?`<div class="i"><span>${T(l)}</span><b>${v}</b></div>`:'';
function detailPage(o){
  const g=o.gov&&govById[o.gov];
  const budget=o.budget?T(U['b'+o.budget]):'';
  const infos=[
    o.type==='gov'?info(U.i_region,T(REG[o.rg])):'',
    g&&o.type!=='gov'?info(U.i_gov,`<a href="gov-${g.id}.html">${N(g)}</a>`):'',
    info(U.i_season,esc(o.season)),info(U.i_reach,esc(o.reach)),info(U.i_days,esc(o.days)),info(U.i_budget,budget),
    o.type==='club'?info(U.d_colors,esc(o.colors))+info(U.d_city,esc(o.city)):''].join('');
  const sec=(h,html)=>html?`<section class="info"><h2>${T(h)}</h2>${html}</section>`:'';
  const list=a=>a&&a.length?`<ul class="ticks">${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
  let main='';
  if(o.type==='food'){
    main+=sec(U.d_ing,`<div class="tags big">${o.ing.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`);
    main+=sec(U.d_where,`<p class="links">${(o.where||[]).map(w=>`<a href="gov-${w}.html">${N(govById[w])}</a>`).join('')}</p>`);
    main+=sec(U.d_tip,`<p>${esc(o.tip)}</p>`);
  }else if(o.type==='club'){
    main+=sec(U.d_note,`<p>للتفاصيل الحديثة حول الفريق والمباريات راجع الموقع الرسمي للنادي أو الجامعة التونسية لكرة القدم.</p>`);
  }else{
    main+=sec(U.d_see,list(o.see));
    if(o.type==='gov')main+=sec(U.d_taste,`<p>${esc(o.taste)}</p>`);
    main+=sec(U.d_tip,`<p>${esc(o.tip)}</p>`);
  }
  // محتويات الولاية
  let inside='';
  if(o.type==='gov'){
    const grp=['place','beach','food','craft','festival','club'].flatMap(t=>ALL.filter(x=>x.type===t&&(x.gov===o.id||(t==='food'&&(x.where||[]).includes(o.id)))));
    if(grp.length)inside=`<section class="section-block"><h2>${T(U.d_inside)}</h2><div class="cards small">${grp.map(card).join('')}</div></section>`;
  }
  const near=(o.near||[]).map(n=>byKey['gov:'+n]).filter(Boolean);
  const nearHTML=near.length?`<section class="section-block"><h2>${T(U.d_near)}</h2><div class="cards small">${near.map(card).join('')}</div></section>`:'';
  const gal=o.gallery.length?`<section class="section-block photo-gallery"><h2>${T(U.d_gallery)}</h2><div class="gallery-grid">${o.gallery.map((x,i)=>`<button class="gallery-item" type="button" data-src="${esc(x[0])}" data-title="${esc(x[1])}" data-desc="${esc(x[2])}"><img loading="lazy" alt="${esc(x[1])}" src="${esc(x[0])}" onerror="this.closest('button').classList.add('image-failed')"><span class="gallery-caption"><strong>${esc(x[1])}</strong></span></button>`).join('')}</div></section>`:'';
  const weather=o.lat?`<aside class="weather" data-weather data-lat="${o.lat}" data-lng="${o.lng}"><h3>${T(U.d_weather)}</h3><div class="w-body">${T(U.wLoading)}</div></aside>`:'';
  const map=o.lat?`<section class="section-block"><h2>${T(U.d_map)}</h2><div id="miniMap" class="map small" data-lat="${o.lat}" data-lng="${o.lng}" data-name="${esc(o.ar)}"></div></section>`:'';
  const body=`<main class="wrap detail-main"><a class="back go-back" href="../index.html"><span class="arr back-arr"></span> ${T(U.back)}</a>
<article class="detail-card"><div class="detail-cover">${mediaHTML(o,true)}<div class="detail-shade"></div><div class="detail-heading"><span class="kicker">${T(KIND[o.type])}</span><h1>${N(o)}</h1><span class="lb">${esc(o.lb||'')}</span></div></div>
<div class="detail-copy"><div class="actions">${favBtn(o)}<button class="share" type="button" data-share>${T(U.share)}</button></div>
<p class="langnote" hidden>${T(U.langnote)}</p>
<p class="detail-intro">${esc(o.intro)}</p>
${infos?`<div class="infogrid">${infos}</div>`:''}
<div class="two-col"><div class="detail-sections">${main}</div>${weather}</div>
${o.tags?`<div class="tags">${o.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`:''}
${gal}${map}${inside}${nearHTML}</div></article></main>`;
  const ld=(o.lat&&o.type!=='food')?{'@context':'https://schema.org','@type':o.type==='gov'?'TouristDestination':'TouristAttraction',name:o.ar,alternateName:[o.fr,o.en],description:o.intro,geo:{'@type':'GeoCoordinates',latitude:o.lat,longitude:o.lng},inLanguage:'ar'}:null;
  const title=`${o.ar} | تونس — اكتشف جمالها`;
  return layout({title,titleT:['',`${o.fr} | Tunisie`,`${o.en} | Tunisia`],desc:o.intro,root:'../',body,og:{path:o.href,img:/^https?:/.test(o.img)?o.img:''},ld,bodyClass:'detail-page'});
}
// ---------- كتابة الملفات ----------
const W=(f,s)=>{const p=path.join(OUT,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s)};
fs.rmSync(path.join(OUT,'p'),{recursive:true,force:true});
W('index.html',indexPage());
let count=0;
for(const o of ALL){if(o.type==='festival')continue;W(`p/${o.type}-${o.id}.html`,detailPage(o));count++}
// 404 وتحويل الروابط القديمة details.html?id=
const oldRedirect=Object.fromEntries(Object.entries(OLDMAP).map(([k,[t,id]])=>[k,`p/${t}-${id}.html`]));
W('details.html',`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>تونس</title><meta name="robots" content="noindex"></head><body><p><a href="index.html">← الدليل</a></p><script>var m=${JSON.stringify(oldRedirect)},id=new URLSearchParams(location.search).get('id');location.replace(m[id]||'index.html')</script></body></html>`);
{const r=SITE?SITE+'/':'';W('404.html',layout({title:'الصفحة غير موجودة | تونس',titleT:['','Page introuvable','Page not found'],desc:'الصفحة غير موجودة',root:r,body:`<main class="wrap notfound"><h1>${T(U.notFoundH)}</h1><p>${T(U.notFoundP)}</p><a class="btn" href="${r}index.html">${T(U.back)}</a></main>`}))}
W('robots.txt',`User-agent: *\nAllow: /\n${SITE?`Sitemap: ${SITE}/sitemap.xml\n`:''}`);
if(SITE){const urls=['',...ALL.filter(o=>o.type!=='festival').map(o=>o.href)];W('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u=>`<url><loc>${SITE}/${u}</loc></url>`).join('')}</urlset>`)}
console.log('pages:',count+1,'| items:',ALL.length);
