import {icon} from './design-system.js';
let packPromise;
const getPack=()=>packPromise??=Promise.all(['places','names','eponyms','world'].map(async f=>{const r=await fetch('./data/atlas/'+f+'.json');if(!r.ok)throw Error('Atlas data unavailable');return r.json()}));
const elt=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const btn=(label,fn,ic)=>{const b=elt('button','nl-button');b.type='button';if(ic)b.innerHTML=icon(ic);b.append(document.createTextNode(label));b.onclick=fn;return b};
const fmt=r=>r?r[0]+' '+r[1]+':'+r[2]:'No registry reference';
function line(a,b){const e=elt('div','atlas-line');e.append(elt('span','',a),elt('span','',b));return e}
function row(title,subtitle,fn,ic='pin'){const b=elt('button','atlas-row');b.type='button';b.innerHTML=icon(ic);const d=elt('div');d.append(elt('strong','',title),elt('small','',subtitle));b.append(d);b.onclick=fn;return b}
function link(label,url){const a=elt('a','',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
export async function renderAtlas(host,context){
 const wrap=elt('section','atlas-wrap');host.replaceChildren(wrap);wrap.append(elt('p','atlas-muted','Loading Biblical Atlas…'));
 let data;try{data=await getPack()}catch(e){wrap.textContent=e.message;return}
 if(!wrap.isConnected)return;
 const [places,names,tribes,world]=data;
 let mode='map',query='',selected=places.find(p=>p.ref?.[0]===context.book&&p.ref?.[1]===context.chapter&&p.ref?.[2]===context.verse)||places.find(p=>p.id.startsWith('Jerusalem@')),ci=0,center=[35.05,32.35],zoom=128,limit=40,activeName=null,activeTribe=null,draw=()=>{};
 wrap.replaceChildren();
 const heading=elt('div','atlas-title');heading.innerHTML=icon('atlas');const h=elt('div');h.append(elt('h2','','Biblical Atlas'),elt('p','atlas-muted','Places, names and tribes'));heading.append(h);
 const contextCard=elt('div','atlas-card');contextCard.append(elt('div','nl-eyebrow','Current passage'),elt('strong','',context.book+' '+context.chapter+':'+context.verse));
 const matches=places.filter(p=>p.ref?.[0]===context.book&&p.ref?.[1]===context.chapter);
 if(matches.length){contextCard.append(elt('p','atlas-muted','Locations indexed in this chapter (registry references only):'));const choices=elt('div','atlas-actions');matches.slice(0,6).forEach(p=>choices.append(btn(p.n,()=>pick(p))));contextCard.append(choices)}
 else contextCard.append(elt('p','atlas-muted','Search the atlas to explore related locations.'));
 const search=elt('label','atlas-search');search.innerHTML=icon('search');const input=elt('input');input.placeholder='Search places, names or tribes';input.setAttribute('aria-label','Search Atlas');input.type='search';search.append(input);
 const tabbar=elt('div','atlas-tabs');const body=elt('div','atlas-wrap');const credits=elt('details','atlas-credits');credits.append(elt('summary','','Atlas sources & information'));const cr=elt('p');cr.append('Data adapted from ',link('Atlas Biblica','https://github.com/Gutenback/atlas-biblica-data'),' (CC BY 4.0), STEPBible and OpenBible.info (CC BY 4.0). Natural Earth basemap (public domain). Modern coastline, not ancient boundaries. ',link('Attribution','./data/atlas/ATTRIBUTION.md'));credits.append(cr);
 wrap.append(contextCard,heading,search,tabbar,body,credits);
 const tabs=[['map','Map','atlas'],['places','Places','pin'],['names','Names','people'],['tribes','Tribes','route']];
 for(const [key,label,ic] of tabs){const b=btn(label,()=>{mode=key;limit=40;render()},ic);b.dataset.mode=key;tabbar.append(b)}
 function pick(p){selected=p;ci=0;mode='map';query='';input.value='';if(p.c.length){center=[p.c[0][1],p.c[0][2]];zoom=180}render()}
 input.oninput=()=>{query=input.value.trim().toLowerCase();limit=40;activeName=null;activeTribe=null;render()};
 function item(p){const r=row(p.n,fmt(p.ref)+' · '+(p.types.join(', ')||'Place')+(p.c.length?'':' · Unlocated'),()=>pick(p));if(p===selected)r.classList.add('active');return r}
 function render(){
  for(const b of tabbar.children)b.classList.toggle('active',b.dataset.mode===mode);body.replaceChildren();
  const filtered=places.filter(p=>!query||[p.n,p.id,...p.c.map(c=>c[0])].some(v=>v.toLowerCase().includes(query)));
  if(mode==='map'){
   if(query&&filtered.length&&!filtered.includes(selected)){selected=filtered[0];ci=0;if(selected.c.length)center=[selected.c[0][1],selected.c[0][2]]}
   const map=elt('div','atlas-map'),canvas=elt('canvas'),controls=elt('div','atlas-map-controls'),caption=elt('div','atlas-map-caption','Modern coastline · Tap a marker · Drag to pan');map.append(canvas,controls,caption);body.append(map);
   const zoomBy=a=>{zoom=Math.max(12,Math.min(2200,zoom*a));draw()};controls.append(btn('+',()=>zoomBy(1.4)),btn('−',()=>zoomBy(.714)),btn('◎',()=>{center=[35.05,32.35];zoom=128;draw()}));
   let hits=[],drag=null;const g=canvas.getContext('2d');
   draw=()=>{if(!canvas.isConnected)return;const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);canvas.width=w*dpr;canvas.height=h*dpr;g.setTransform(dpr,0,0,dpr,0,0);
    const project=(x,y)=>[w/2+(x-center[0])*zoom*.85,h/2-(y-center[1])*zoom];g.fillStyle='#344f65';g.fillRect(0,0,w,h);
    function path(coords,fill,stroke,width=1){if(!coords.length)return;g.beginPath();for(let i=0;i<coords.length;i++){const [x,y]=project(...coords[i]);i?g.lineTo(x,y):g.moveTo(x,y)}if(fill){g.closePath();g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}}
    for(const p of world.land)path(p,'#a0a486','#c5c7a8');for(const p of world.lakes)path(p,'#40677a','#7298a3');for(const p of world.rivers)path(p,null,'#648293',1);
    function water(x,y,t){const [a,b]=project(x,y);g.fillStyle='#d2e5ec';g.font='italic 11px Georgia';g.fillText(t,a,b)}
    water(33.4,32.5,'Mediterranean Sea');water(35.75,32.78,'Sea of Galilee');water(35.7,31.53,'Dead Sea');
    hits=[];let occupied=new Set();
    function marker(p,index,chosen){const c=p.c[index];if(!c)return;const [x,y]=project(c[1],c[2]);if(x<3||x>w-3||y<4||y>h-4)return;const cell=Math.floor(x/22)+','+Math.floor(y/22);if(!chosen&&occupied.has(cell))return;occupied.add(cell);hits.push({x,y,p,index});g.beginPath();g.arc(x,y,chosen?7:3.5,0,Math.PI*2);g.fillStyle=chosen?'#ffe1a4':index>0?'#566d62':'#d2ad6e';g.fill();g.strokeStyle='#35483c';g.lineWidth=1.4;g.stroke();if(chosen||query||zoom>250){g.font=(chosen?'bold 12px':'10px')+' system-ui';const label=chosen?p.n:index?c[0]:p.n;g.lineWidth=3;g.strokeStyle='#35483c';const a=Math.max(3,Math.min(x+9,w-g.measureText(label).width-4));g.strokeText(label,a,y-8);g.fillStyle='#fff9ea';g.fillText(label,a,y-8)}}
    if(selected&&filtered.includes(selected))marker(selected,ci,true);
    filtered.forEach(p=>{if(p!==selected)marker(p,0,false)});
    if(selected&&filtered.includes(selected))selected.c.forEach((_,i)=>{if(i!==ci)marker(selected,i,false)});
   };
   canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,c:[...center],moved:false};canvas.setPointerCapture(e.pointerId)};
   canvas.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>4){drag.moved=true;center=[Math.max(-10,Math.min(67,drag.c[0]-dx/(zoom*.85))),Math.max(6,Math.min(54,drag.c[1]+dy/zoom))];draw()}};
   canvas.onpointerup=e=>{if(!drag)return;const moved=drag.moved;drag=null;if(moved)return;const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;const hit=hits.map(a=>({...a,d:Math.hypot(a.x-x,a.y-y)})).filter(a=>a.d<16).sort((a,b)=>a.d-b.d)[0];if(hit){selected=hit.p;ci=hit.index;render()}};
   canvas.onpointercancel=()=>drag=null;canvas.onwheel=e=>{e.preventDefault();zoomBy(e.deltaY<0?1.12:.89)};
   requestAnimationFrame(draw);
   if(filtered.length&&selected&&filtered.includes(selected)){const p=selected,c=p.c[ci];const detail=elt('section','atlas-card');detail.append(elt('div','nl-eyebrow',p.types.join(' · ')||'Place'),elt('h2','',p.n),line('Registry reference',fmt(p.ref)));
    if(c)detail.append(line('Site identification',c[0]),line('Coordinates',c[2].toFixed(4)+'°, '+c[1].toFixed(4)+'°'),elt('p','atlas-muted',c[3]?'Source-preferred identification, not a certainty.':'Additional identification proposed in the source.'));
    else detail.append(elt('p','atlas-muted','No coordinates supplied for this location.'));
    if(p.c.length>1){detail.append(elt('h3','','Location identifications'));p.c.forEach((a,i)=>{const b=row(a[0],a[3]?'Source-preferred record':'Additional proposal',()=>{ci=i;center=[a[1],a[2]];zoom=Math.max(zoom,350);render()});if(i===ci)b.classList.add('active');detail.append(b)})}
    const actions=elt('div','atlas-actions');if(context.openVerse&&p.ref)actions.append(btn('Open Scripture',()=>context.openVerse(...p.ref),'book'));detail.append(actions,link('Atlas source record',p.url));body.append(detail);
   }
  }
  if(mode==='map'||mode==='places'){body.append(elt('div','atlas-muted',filtered.length+' place records'+(mode==='map'?' · map markers grouped visually':'')));const list=elt('div','atlas-results');const prioritized=query?filtered:[...filtered].sort((a,b)=>Number(b===selected)-Number(a===selected)||a.n.localeCompare(b.n));prioritized.slice(0,limit).forEach(p=>list.append(item(p)));if(filtered.length>limit)list.append(btn('Show more',()=>{limit+=40;render()}));if(!filtered.length)list.append(elt('p','atlas-muted','No matching locations.'));body.append(list)}
  if(mode==='names'){const rows=names.filter(n=>!query||n.n.toLowerCase().includes(query));body.append(elt('p','atlas-muted',rows.length+' name records'));for(const n of rows.slice(0,limit)){const card=elt('div','atlas-card');card.append(row(n.n,n.c.length+' distinct identities',()=>{activeName=activeName===n?null:n;render()},'people'));if(activeName===n){for(const c of n.c){const p=places.find(p=>p.id===c.id);const d=elt('div','atlas-card');d.append(elt('strong','',c.label),elt('small','',c.kind+' · '+(c.ref||'')+' · '+(c.verses??0)+' verse records'),elt('p','atlas-muted',c.description||''));if(p)d.append(btn('Locate on map',()=>pick(p),'pin'));if(c.url)d.append(link('Source record',c.url));card.append(d)}}body.append(card)}if(rows.length>limit)body.append(btn('Show more',()=>{limit+=40;render()}))}
  if(mode==='tribes'){const grouped=Map.groupBy?Map.groupBy(tribes,t=>t.name):new Map([...new Set(tribes.map(t=>t.name))].map(n=>[n,tribes.filter(t=>t.name===n)]));body.append(elt('p','atlas-muted','Explore the person, descendants and territory as separate biblical identities.'));for(const [n,rows] of grouped){if(query&&!n.toLowerCase().includes(query))continue;const card=elt('div','atlas-card');card.append(row(n,'Ancestor · people · territory',()=>{activeTribe=activeTribe===n?null:n;render()},'people'));if(activeTribe===n){const ancestor=elt('div','atlas-card');ancestor.append(elt('div','nl-eyebrow','Person'),elt('strong','',n));if(rows[0].of_atlas_url)ancestor.append(link('Ancestor record',rows[0].of_atlas_url));card.append(ancestor);for(const t of rows){const d=elt('div','atlas-card');d.append(elt('div','nl-eyebrow',t.sense),elt('strong','',t.label),elt('p','atlas-muted',t.reason||''));card.append(d)}}body.append(card)}}
 }
 render();
}
