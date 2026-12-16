/* Project map: pins for every featured project (grouped by location) and each work base.
   Relies on globals from the page script: P, ROLES, COUNTRY, state, shown, renderGrid, openLB. */
(function(){
const AR=document.documentElement.lang==='ar';
const T=AR?{
  all:'كل الدول',projects:'مشروع',project:'مشروع',locs:'موقع',countries:'دول',country:'دولة',base:'مقر عمل',
  open:'افتح الملصق',note:'المواقع تقريبية على مستوى المدينة أو الطريق. البرامج الوطنية مثبتة في العاصمة.',
  moreH:'مشاريع أخرى',projH:'المشاريع',legendP:'موقع مشروع (الحجم حسب عدد المشاريع)',legendB:'مقر عمل',noMap:'تعذّر تحميل الخريطة.'
}:{
  all:'All countries',projects:'projects',project:'project',locs:'locations',countries:'countries',country:'country',base:'Work base',
  open:'Open poster',note:'Locations are approximate, at city or road level. Nationwide programmes are pinned at the capital.',
  moreH:'Other project experience',projH:'Projects',legendP:'Project location (size = number of projects)',legendB:'Work base',noMap:'The map could not be loaded.'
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
  jubail:[27.0110,49.6580,'KSA','Jubail Industrial City, Saudi Arabia','مدينة الجبيل الصناعية، السعودية'],
  berri:[26.9300,49.5800,'KSA','Berri Gas Plant, Saudi Arabia','معمل غاز بري، السعودية'],
  tanajib:[27.8300,48.8800,'KSA','Tanajib, Saudi Arabia','تناقيب، السعودية'],
  safaniyah:[28.0000,48.7600,'KSA','Safaniyah, Saudi Arabia','السفانية، السعودية'],
  abqaiq:[25.9350,49.6700,'KSA','Abqaiq, Saudi Arabia','بقيق، السعودية'],
  qurayyah:[25.8400,50.1200,'KSA','Qurayyah, Saudi Arabia','القرية، السعودية'],
  hawiyah:[24.8500,49.3500,'KSA','Al Hawiyah, Saudi Arabia','الحوية، السعودية'],
  omdurman:[15.6440,32.4780,'SDN','Omdurman, Sudan','أم درمان، السودان'],
  bahri:[15.6420,32.5540,'SDN','Khartoum North (Bahri), Sudan','الخرطوم بحري، السودان'],
  kassala:[15.4510,36.4000,'SDN','Kassala, Sudan','كسلا، السودان'],
  sinnar:[13.5500,33.6000,'SDN','Sinnar, Sudan','سنار، السودان'],
  skordofan:[11.0100,29.7200,'SDN','South Kordofan, Sudan','جنوب كردفان، السودان'],
  tokar:[18.0000,38.1000,'SDN','Tokar–Garora Road, Sudan','طريق طوكر – قرورة، السودان'],
  halfa:[21.8000,31.4800,'SDN','Wadi Halfa, Sudan','وادي حلفا، السودان'],
  zalingei:[12.9000,23.4800,'SDN','Zalingei, Sudan','زالنجي، السودان'],
  daein:[11.4000,26.1300,'SDN','El Daein, Sudan','الضعين، السودان'],
  baleela:[11.2000,28.3500,'SDN','Baleela, West Kordofan, Sudan','بليلة، غرب كردفان، السودان'],
  adar:[10.0200,32.9000,'SDN','Adar oilfield (then Sudan, now South Sudan)','حقل عدار (السودان آنذاك، جنوب السودان حالياً)'],
  gambia:[13.4000,-16.0500,'GMB','Mandinaba–Soma Road, The Gambia','طريق ماندينابا – سوما، غامبيا'],
  chantilly:[38.8940,-77.4310,'USA','Chantilly, Virginia, USA','شانتيلي، فرجينيا، الولايات المتحدة']
};
// Location of each project, in the same order as P (null = location not stated).
const PL=['doha','salwa','doha','doha','doha','doha','riyadh','riyadh','riyadh','riyadh','riyadh','riyadh','riyadh','riyadh','riyadh','riyadh',
  'doha','riyadh','riyadh','riyadh','riyadh','dhahran','udh','dammam','doha','doha','shamal',null,'dirab','dammam','dhahran','dammam','dammam','khartoum',
  'darfur','khartoum','khartoum','yemen','shendi','alahsa','alahsa','riyadh','doha','salwa','sailiya','doha','umslal','heeran','riyadh'];
// Further project experience (no poster): [location, English title, Arabic title, category key]
const X=[
 ['qurayyah','Qurayyah–Abqaiq Road Speed Study','دراسة السرعات على طريق القرية – بقيق','safety'],
 ['dhahran','National Industrial Training Center Traffic & Safety Study','دراسة المرور والسلامة لمركز التدريب الصناعي الوطني','safety'],
 ['berri','Berri Gas Plant Speed Study','دراسة السرعات في معمل غاز بري','safety'],
 ['dammam','Safety Audits for Roads & Intersections in Dammam','تدقيق السلامة للطرق والتقاطعات في الدمام','safety'],
 ['jubail','Jubail Work Zone Traffic Plan (RC Jubail)','خطة المرور لمناطق العمل في الجبيل (الهيئة الملكية بالجبيل)','safety'],
 ['jubail','TS‑1 Safety Study (RC Jubail)','دراسة السلامة TS‑1 (الهيئة الملكية بالجبيل)','safety'],
 ['khartoum','Nile Street Safety Study (14 km)','دراسة السلامة لشارع النيل (14 كم)','safety'],
 ['dammam','Review of Traffic Impact Studies by Other Consultants','مراجعة دراسات الأثر المروري المعدّة من استشاريين آخرين','planning'],
 ['dammam','Improvements of Hayat Plaza','تحسينات حياة بلازا','planning'],
 ['khartoum','AlSunut CBD Traffic Model (third-party review)','نموذج المرور لمنطقة السنط المركزية (مراجعة طرف ثالث)','planning'],
 ['omdurman','Omdurman Bus Terminal (Site 1) Traffic Study','دراسة مرورية لموقف حافلات أم درمان (الموقع 1)','planning'],
 ['bahri','Khartoum North Bus Terminal (Site 2) Traffic Study','دراسة مرورية لموقف حافلات الخرطوم بحري (الموقع 2)','planning'],
 ['tanajib','Tanajib Road Improvement Project','مشروع تحسين طريق تناقيب','design'],
 ['abqaiq','Upgrade of Abqaiq–Ain Dar Road','تطوير طريق بقيق – عين دار','design'],
 ['qurayyah','Upgrade of Qurayyah Road','تطوير طريق القرية','design'],
 ['tokar','Tokar–Garora Road Design (264 km) & Traffic Study','تصميم طريق طوكر – قرورة (264 كم) والدراسة المرورية','design'],
 ['gambia','Supervision of Mandinaba–Soma Road','الإشراف على طريق ماندينابا – سوما','design'],
 ['sinnar','Sinnar Lot 1 Agricultural Roads Traffic Study','دراسة مرورية لطرق سنار الزراعية – الحزمة 1','design'],
 ['skordofan','Southern Kordofan Lot 3 Agricultural Roads','طرق جنوب كردفان الزراعية – الحزمة 3','design'],
 ['omdurman','Upgrading Serviceability of Nile Street (Omdurman): Design & Traffic Study','رفع كفاءة شارع النيل (أم درمان): التصميم والدراسة المرورية','design'],
 ['dhahran','Bridge Complex Long-Term Improvement (Saudi Aramco)','التحسين طويل المدى لمجمع الجسور (أرامكو السعودية)','interchange'],
 ['dammam','Ali Bin Abi Talib & Jubail Highway Interchange','تقاطع طريق علي بن أبي طالب مع طريق الجبيل السريع','interchange'],
 ['khartoum','Africa Road / Riyadh Road Interchange, Khartoum','تقاطع شارع أفريقيا مع شارع الرياض، الخرطوم','interchange'],
 ['khartoum','Nile Street & Blue Nile Bridge Interchange','تقاطع شارع النيل مع جسر النيل الأزرق','interchange'],
 ['hawiyah','Residential & Industrial Park at Al Hawiyah TIS','دراسة الأثر المروري للمجمع السكني والصناعي في الحوية','traffic'],
 ['abqaiq','New Pipe Yard at Abqaiq Traffic Study','دراسة مرورية لساحة الأنابيب الجديدة في بقيق','traffic'],
 ['safaniyah','Safaniyah Marine Facility Traffic Study','دراسة مرورية لمرفق السفانية البحري','traffic'],
 ['dhahran','Saniyah Plants Traffic Study (Saudi Aramco)','دراسة مرورية لمعامل السانية (أرامكو السعودية)','traffic'],
 ['berri','Berri Gas Plant Traffic Study','دراسة مرورية لمعمل غاز بري','traffic'],
 ['khartoum','Al Rodais City Traffic Study','دراسة مرورية لمدينة الروضيس','traffic'],
 ['khartoum','Tuti–Bahri Bridge Traffic Study','دراسة مرورية لجسر توتي – بحري','traffic'],
 ['kassala','Kassala Bridge Traffic Study','دراسة مرورية لجسر كسلا','traffic'],
 ['sinnar','Sinnar Bridges (5 bridges) Traffic Study','دراسة مرورية لجسور سنار (5 جسور)','traffic'],
 ['khartoum','Community Access Roads Traffic Study','دراسة مرورية لطرق الوصول المجتمعية','traffic'],
 ['shendi','Upgrading Serviceability of Gaili–Shendi–Atbara Road: Traffic Study','رفع كفاءة طريق الجيلي – شندي – عطبرة: الدراسة المرورية','traffic'],
 ['skordofan','Abu Gibeiha–Talodi–Kalogi–Kadugli Road Traffic Study','دراسة مرورية لطريق أبو جبيهة – تلودي – كالوقي – كادقلي','traffic'],
 ['dammam','Omer Bin Khatab Road Capacity & LOS','السعة ومستوى الخدمة لطريق عمر بن الخطاب','capacity'],
 ['dammam','Jabr Bin Hayan / King Fahad Road Capacity & LOS','السعة ومستوى الخدمة لطريق جابر بن حيان / طريق الملك فهد','capacity'],
 ['dammam','Prince Mitab Road (5 km) Capacity & LOS','السعة ومستوى الخدمة لطريق الأمير متعب (5 كم)','capacity'],
 ['dammam','Mohammed Bin Abdulwahab Road Capacity & LOS','السعة ومستوى الخدمة لطريق محمد بن عبدالوهاب','capacity'],
 ['halfa','Design & Construction Supervision of Wadi Halfa Airport','تصميم مطار وادي حلفا والإشراف على تنفيذه','pm'],
 ['zalingei','Design & Construction Supervision of Zalingei Airport','تصميم مطار زالنجي والإشراف على تنفيذه','pm'],
 ['daein','Design & Construction Supervision of El Daein Airport','تصميم مطار الضعين والإشراف على تنفيذه','pm'],
 ['adar','EPCC of Adar Operation Base Camp Extension','الهندسة والتوريد والإنشاء لتوسعة معسكر قاعدة عمليات عدار','pm'],
 ['baleela','EPCC of New Baleela Airport','الهندسة والتوريد والإنشاء لمطار بليلة الجديد','pm']
];
const XC=AR?{safety:'دراسات السلامة',planning:'التخطيط',design:'دراسات الجدوى وتصميم الطرق',interchange:'التصميم المبدئي للتقاطعات',traffic:'الدراسات المرورية',capacity:'السعة ومستوى الخدمة',pm:'إدارة المشاريع'}
 :{safety:'Safety study',planning:'Planning',design:'Feasibility study & road design',interchange:'Interchange concept design',traffic:'Traffic study',capacity:'Capacity & LOS',pm:'Project management'};
// Work base of each role, in the same order as ROLES.
const RL=['khartoum','chantilly','khartoum','dammam','doha','riyadh'];
const CC={KSA:'--d-safety',QAT:'--d-invest',SDN:'--d-traffic',USA:'--d-crash',YEM:'--d-planning',GMB:'--d-strategy'};
const CN=Object.assign({},typeof COUNTRY!=='undefined'?COUNTRY:{},{GMB:AR?'غامبيا':'The Gambia'});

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
.pm-pop .pm-x{padding:5px 2px}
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
const g=k=>G[k]||(G[k]={k,proj:[],more:[],roles:[]});
P.forEach((p,i)=>{if(PL[i])g(PL[i]).proj.push(p);});
ROLES.forEach((r,i)=>{if(RL[i])g(RL[i]).roles.push(r);});
X.forEach(x=>g(x[0]).more.push({t:AR?x[2]:x[1],c:XC[x[3]]}));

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
  if(grp.more.length){h+=`<div class="pm-n" style="margin-top:6px">${grp.proj.length?T.moreH:T.projH} · ${grp.more.length}</div><ul>`+
    grp.more.map(p=>`<li><div class="pm-x"><b>${esc(p.t)}</b><small>${esc(p.c)}</small></div></li>`).join('')+'</ul>';}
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
    const col=cv(CC[loc[2]]);const ll=[loc[0],loc[1]];pts.push(ll);cs.add(loc[2]);const n=grp.proj.length+grp.more.length;np+=n;
    let m;
    if(n){
      m=Lf.circleMarker(ll,{radius:6+3*Math.sqrt(n),color:'#fff',weight:2,fillColor:col,fillOpacity:.88});
    }else{
      m=Lf.marker(ll,{icon:Lf.divIcon({className:'',html:`<div class="pm-diamond" style="border-color:${col}"></div>`,iconSize:[16,16],iconAnchor:[8,8]})});
    }
    m.bindPopup(()=>popup(grp),{maxWidth:320});
    m.bindTooltip(`${AR?loc[4]:loc[3]}${n?` · ${n}`:''}`,{direction:'top',offset:[0,-6]});
    m.addTo(layer);
  });
  document.getElementById('pm-count').textContent=`${np} ${T.projects} · ${pts.length} ${T.locs} · ${cs.size} ${cs.size===1?T.country:T.countries}`;
  if(pts.length===1)map.setView(pts[0],9);
  else if(pts.length)map.fitBounds(pts,{padding:[30,30],maxZoom:co?10:5});
}

// Country chips
const tools=document.getElementById('pm-tools');
const order=['KSA','QAT','SDN','YEM','GMB','USA'].filter(c=>Object.values(G).some(x=>L[x.k][2]===c));
const mk=(c,label)=>{const b=document.createElement('button');b.type='button';b.className='mchip';b.setAttribute('aria-pressed',c===''?'true':'false');
  b.innerHTML=(c?`<i style="background:${cv(CC[c])}"></i>`:'')+esc(label);
  b.onclick=()=>{tools.querySelectorAll('.mchip').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));draw(c);};return b;};
tools.prepend(mk('',T.all),...order.map(c=>mk(c,CN[c])));
document.getElementById('pm-foot').innerHTML=`<span><i class="lg-p"></i>${T.legendP}</span><span><i class="lg-b"></i>${T.legendB}</span><span>${T.note}</span>`;

draw('');
// Leaflet needs a size recalculation if the section was laid out late.
new ResizeObserver(()=>map.invalidateSize()).observe(box);
})();
