/* Project map: pins for every featured project (grouped by location) and each work base.
   Relies on globals from the page script: P, ROLES, COUNTRY, state, shown, renderGrid, openLB. */
(function(){
const AR=document.documentElement.lang==='ar';
const T=AR?{
  all:'كل الدول',projects:'مشروع',project:'مشروع',locs:'موقع',countries:'دول',country:'دولة',base:'مقر عمل',
  open:'افتح الملصق',note:'المواقع تقريبية على مستوى المدينة أو الطريق. البرامج الوطنية مثبتة في العاصمة.',
  legendP:'موقع مشروع (الحجم حسب عدد المشاريع)',legendB:'مقر عمل',noMap:'تعذّر تحميل الخريطة.'
}:{
  all:'All countries',projects:'projects',project:'project',locs:'locations',countries:'countries',country:'country',base:'Work base',
  open:'Open poster',note:'Locations are approximate, at city or road level. Nationwide programmes are pinned at the capital.',
  legendP:'Project location (size = number of projects)',legendB:'Work base',noMap:'The map could not be loaded.'
};
// Locations: [lat, lng, country, English name, Arabic name]
const L={
  doha:[25.2854,51.5310,'QAT','Doha, Qatar (incl. nationwide programmes)','الدوحة، قطر (تشمل البرامج الوطنية)'],
  salwa:[25.2350,51.4700,'QAT','Salwa Road, Doha','طريق سلوى، الدوحة'],
  shamal:[25.3700,51.4900,'QAT','Al Shamal Road, Qatar','طريق الشمال، قطر'],
  sailiya:[25.2100,51.3600,'QAT','Al Sailiya Road, Qatar','طريق السيلية، قطر'],
  umslal:[25.4150,51.4050,'QAT','Umm Slal, Qatar','أم صلال، قطر'],
  heeran:[25.3000,51.3300,'QAT','Rawdat Abu Al Heeran, Qatar','روضة أبو الحيران، قطر'],
  riyadh:[24.7136,46.6753,'KSA','Riyadh, Saudi Arabia','الرياض، السعودية'],
  alahsa:[24.6680,46.7380,'KSA','Al Ahsa St × Jarir St, Riyadh','تقاطع شارع الأحساء مع شارع جرير، الرياض'],
  dirab:[24.4700,46.6000,'KSA','Dirab Road, Riyadh','طريق ديراب، الرياض'],
  dhahran:[26.3036,50.1450,'KSA','Dhahran, Saudi Arabia','الظهران، السعودية'],
  dammam:[26.4207,50.0888,'KSA','Dammam, Eastern Province','الدمام، المنطقة الشرقية'],
  udh:[24.6500,49.2000,'KSA','Udhailiyah–Haradh, Saudi Arabia','العضيلية – حرض، السعودية'],
  khartoum:[15.5007,32.5599,'SDN','Khartoum, Sudan (incl. nationwide programmes)','الخرطوم، السودان (تشمل البرامج الوطنية)'],
  darfur:[13.6300,25.3500,'SDN','Darfur, Sudan','دارفور، السودان'],
  shendi:[16.6900,33.4300,'SDN','Gaili–Shendi–Atbara Highway, Sudan','طريق الجيلي – شندي – عطبرة، السودان'],
  yemen:[14.4500,44.1000,'YEM','Sana\'a–Taiz, Yemen','صنعاء – تعز، اليمن'],
  chantilly:[38.8940,-77.4310,'USA','Chantilly, Virginia, USA','شانتيلي، فرجينيا، الولايات المتحدة']
};
// Location of each project, in the same order as P (null = location not stated).
const PL=['doha','salwa','doha','doha','doha','doha','riyadh','riyadh','riyadh','riyadh','riyadh','riyadh','riyadh','riyadh','riyadh','riyadh',
  'doha','riyadh','riyadh','riyadh','riyadh','dhahran','udh','dammam','doha','doha','shamal',null,'dirab','dammam','dhahran','dammam','dammam',null,
  'darfur','khartoum','khartoum','yemen','shendi','alahsa','alahsa','riyadh','doha','salwa','sailiya','doha','umslal','heeran','riyadh'];
// Work base of each role, in the same order as ROLES.
const RL=['khartoum','chantilly','khartoum','dammam','doha','riyadh'];
const CC={KSA:'--d-safety',QAT:'--d-invest',SDN:'--d-traffic',USA:'--d-crash',YEM:'--d-planning'};

const css=`
#projmap .map-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}
#projmap .mchip{border:1px solid var(--line);background:var(--surface);border-radius:99px;padding:4px 12px;font-size:13px;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
#projmap .mchip[aria-pressed="true"]{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
#projmap .mchip i{width:10px;height:10px;border-radius:50%;display:inline-block}
#projmap .mcount{margin-inline-start:auto;font:500 13px var(--f-mono);color:var(--muted)}
#pmap{height:clamp(340px,55vh,520px);border-radius:8px;border:1px solid var(--line);background:var(--sunken);z-index:0}
#projmap .map-foot{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:10px;font-size:12.5px;color:var(--muted)}
#projmap .map-foot span{display:inline-flex;align-items:center;gap:6px}
#projmap .lg-p{width:12px;height:12px;border-radius:50%;background:var(--muted);opacity:.8}
#projmap .lg-b{width:11px;height:11px;transform:rotate(45deg);border:2.5px solid var(--muted);background:var(--surface)}
.pm-pop{font:13px/1.45 var(--f-body);max-width:300px}
.pm-pop h4{margin:0 0 6px;font:700 15px/1.2 var(--f-display)}
.pm-pop .pm-base{margin:0 0 6px;padding:6px 8px;border-radius:6px;background:#f1f4f2;font-size:12.5px}
.pm-pop ul{list-style:none;margin:0;padding:0;max-height:220px;overflow:auto}
.pm-pop li+li{border-top:1px solid #e3e8e4}
.pm-pop li button{all:unset;cursor:pointer;display:block;padding:5px 2px;width:100%}
.pm-pop li button:hover b,.pm-pop li button:focus-visible b{text-decoration:underline}
.pm-pop li small{display:block;color:#5c6a62}
.pm-pop .pm-n{font:500 11.5px var(--f-mono);letter-spacing:.05em;text-transform:uppercase;color:#5c6a62;margin-bottom:2px}
.pm-diamond{width:16px;height:16px;transform:rotate(45deg);border:3px solid;background:#fff;border-radius:2px;box-shadow:0 1px 3px rgba(0,0,0,.35)}
`;
document.head.append(Object.assign(document.createElement('style'),{textContent:css}));

const sec=document.getElementById('projmap');if(!sec)return;
const box=document.getElementById('pmap');
if(typeof window.L==='undefined'){box.textContent=T.noMap;return;}
const Lf=window.L;
const cv=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim()||'#555';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// Group projects and work bases by location.
const G={};
const g=k=>G[k]||(G[k]={k,proj:[],roles:[]});
P.forEach((p,i)=>{if(PL[i])g(PL[i]).proj.push(p);});
ROLES.forEach((r,i)=>{if(RL[i])g(RL[i]).roles.push(r);});

const map=Lf.map(box,{scrollWheelZoom:false,worldCopyJump:true,minZoom:2});
const carto=d=>`https://{s}.basemaps.cartocdn.com/${d?'dark_all':'light_all'}/{z}/{x}/{y}{r}.png`;
const cartoAttr='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';
const osm=Lf.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,
  attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
const light=Lf.tileLayer(carto(false),{subdomains:'abcd',maxZoom:19,attribution:cartoAttr});
const darkL=Lf.tileLayer(carto(true),{subdomains:'abcd',maxZoom:19,attribution:cartoAttr});

Lf.control.layers(AR?{'OpenStreetMap':osm,'خريطة فاتحة':light,'خريطة داكنة':darkL}:{'OpenStreetMap':osm,'Light':light,'Dark':darkL},null).addTo(map);
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>draw(cur));
map.once('focus',()=>map.scrollWheelZoom.enable());

function openPoster(p){
  map.closePopup();
  if(typeof state!=='undefined'){state.domain=null;state.country='';state.q='';state.ent=null;}
  const fc=document.getElementById('f-country'),fq=document.getElementById('f-q');if(fc)fc.value='';if(fq)fq.value='';
  try{if(typeof renderChips==='function')renderChips();}catch(e){}
  try{if(typeof renderEntFilter==='function')renderEntFilter();}catch(e){}
  if(typeof renderGrid==='function')renderGrid();
  const i=shown.indexOf(p);if(i>-1)openLB(i,0);
}

function popup(grp){
  const loc=L[grp.k];const d=document.createElement('div');d.className='pm-pop';
  let h=`<h4>${esc(AR?loc[4]:loc[3])}</h4>`;
  grp.roles.forEach(r=>{h+=`<div class="pm-base"><b>${T.base}:</b> ${esc(r.r)} · ${esc(r.o)}<br><small>${esc(r.txt)}</small></div>`;});
  if(grp.proj.length){h+=`<div class="pm-n">${grp.proj.length} ${grp.proj.length===1?T.project:T.projects}</div><ul>`+
    grp.proj.map((p,j)=>`<li><button type="button" data-j="${j}" title="${T.open}"><b>${esc(p.t)}</b><small>${esc([p.c,p.y].filter(Boolean).join(' · '))}</small></button></li>`).join('')+'</ul>';}
  d.innerHTML=h;
  d.querySelectorAll('button[data-j]').forEach(b=>b.addEventListener('click',()=>openPoster(grp.proj[+b.dataset.j])));
  return d;
}

const layer=Lf.layerGroup().addTo(map);
let cur='';
function draw(co){
  cur=co;layer.clearLayers();const pts=[];let np=0;const cs=new Set();
  Object.values(G).forEach(grp=>{
    const loc=L[grp.k];if(co&&loc[2]!==co)return;
    const col=cv(CC[loc[2]]);const ll=[loc[0],loc[1]];pts.push(ll);cs.add(loc[2]);np+=grp.proj.length;
    let m;
    if(grp.proj.length){
      m=Lf.circleMarker(ll,{radius:6+3*Math.sqrt(grp.proj.length),color:'#fff',weight:2,fillColor:col,fillOpacity:.88});
    }else{
      m=Lf.marker(ll,{icon:Lf.divIcon({className:'',html:`<div class="pm-diamond" style="border-color:${col}"></div>`,iconSize:[16,16],iconAnchor:[8,8]})});
    }
    m.bindPopup(()=>popup(grp),{maxWidth:320});
    m.bindTooltip(`${AR?loc[4]:loc[3]}${grp.proj.length?` · ${grp.proj.length}`:''}`,{direction:'top',offset:[0,-6]});
    m.addTo(layer);
  });
  document.getElementById('pm-count').textContent=`${np} ${T.projects} · ${pts.length} ${T.locs} · ${cs.size} ${cs.size===1?T.country:T.countries}`;
  if(pts.length===1)map.setView(pts[0],9);
  else if(pts.length)map.fitBounds(pts,{padding:[30,30],maxZoom:co?10:5});
}

// Country chips
const tools=document.getElementById('pm-tools');
const order=['KSA','QAT','SDN','YEM','USA'].filter(c=>Object.values(G).some(x=>L[x.k][2]===c));
const mk=(c,label)=>{const b=document.createElement('button');b.type='button';b.className='mchip';b.setAttribute('aria-pressed',c===''?'true':'false');
  b.innerHTML=(c?`<i style="background:${cv(CC[c])}"></i>`:'')+esc(label);
  b.onclick=()=>{tools.querySelectorAll('.mchip').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));draw(c);};return b;};
tools.prepend(mk('',T.all),...order.map(c=>mk(c,COUNTRY[c])));
document.getElementById('pm-foot').innerHTML=`<span><i class="lg-p"></i>${T.legendP}</span><span><i class="lg-b"></i>${T.legendB}</span><span>${T.note}</span>`;

draw('');
// Leaflet needs a size recalculation if the section was laid out late.
new ResizeObserver(()=>map.invalidateSize()).observe(box);
})();
