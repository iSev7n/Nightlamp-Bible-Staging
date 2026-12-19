import { icon } from './design-system.js';
import { stories } from './geography-stories.js';
import { renderAtlas } from './atlas.js';
const el=(tag,cls='',text)=>{const e=document.createElement(tag);e.className=cls;if(text!=null)e.textContent=text;return e};
const button=(text,fn,ic)=>{const b=el('button','nl-button');b.type='button';if(ic)b.innerHTML=icon(ic);b.append(document.createTextNode(text));b.onclick=fn;return b};
const link=(text,url)=>{const a=el('a','',text);a.href=url;a.target='_blank';a.rel='noopener';return a};
const fmt=(book,ch,a,b=a)=>book+' '+ch+':'+a+(a===b?'':'–'+b);
const LAYERS={terrain:'Terrain', 'land-cover':'Land cover', parchment:'Parchment', outline:'Outline'};
const images = new Map();
function layerImage(layer){if(layer==='outline')return null;if(!images.has(layer)){const img=new Image();img.src='./assets/maps/'+layer+'.webp';images.set(layer,img)}return images.get(layer)}
const reduceMotion=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const ease=t=>t*t*(3-2*t);
let loaded;
function pack(){return loaded??=Promise.all(['places','world'].map(async n=>{const r=await fetch('./data/atlas/'+n+'.json');if(!r.ok)throw Error('Geographic data unavailable');return r.json()})).catch(e=>{loaded=null;throw e})}
const escRegex=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function hav(a,b){const rd=Math.PI/180,dlat=(b[2]-a[2])*rd,dlon=(b[1]-a[1])*rd;const x=Math.sin(dlat/2)**2+Math.cos(a[2]*rd)*Math.cos(b[2]*rd)*Math.sin(dlon/2)**2;return Math.round(6371*2*Math.asin(Math.min(1,Math.sqrt(x))))}
export async function renderGeography(host,context){
 const wrap=el('section','geo-wrap');host.replaceChildren(wrap);wrap.append(el('p','atlas-muted','Loading geography…'));
 let places,world;try{[places,world]=await pack()}catch(e){wrap.textContent=e.message;return}if(!wrap.isConnected)return;
 const key=context.book+'|'+context.chapter, story=stories[key];
 const byId=new Map(places.map(p=>[p.id,p]));
 let rows=[];try{rows=await context.getChapter?.(context.book,context.chapter)||[]}catch{}if(!wrap.isConnected)return;
 let events=story?.events.map((e,i)=>({start:e[0],end:e[1],p:byId.get(e[2]),title:e[3],description:e[4],order:e[5],i})).filter(e=>e.p) || [];
 if(!story){
  // Text matches are not verified ancient identities. Only unique names may
  // receive a proposed pin; ambiguous place names are not silently resolved.
  const grouped=new Map();for(const p of places){const n=p.n.toLowerCase();if(!grouped.has(n))grouped.set(n,[]);grouped.get(n).push(p)}
  for(const [n,ps] of grouped){if(n.length<4||ps.length!==1||!ps[0].c.length)continue;const re=new RegExp('(?:^|[^a-z])'+escRegex(n)+'(?=$|[^a-z])','i');const r=rows.find(r=>re.test(r.text||''));if(r)events.push({start:Number(r.verse),end:Number(r.verse),p:ps[0],title:ps[0].n,description:'Name match only. This may refer to a different place or person.',order:null})}
  events.sort((a,b)=>a.start-b.start);events=events.slice(0,20);events.forEach((e,i)=>e.i=i);
 }
 const selectedVerse=Number(context.verse)||1;
 let active=events.findIndex(e=>selectedVerse>=e.start&&selectedVerse<=e.end);if(active<0)active=0;
 let candidate=0,showRoute=Boolean(story?.events.some(e=>e[5]!=null)),scope='chapter',center=null,scale=null,canvas,draw=()=>{},viewEvents=events,baseFit,layer='terrain',animation=0,routeProgress=1,pulse=0,flight=null;
 try{const saved=localStorage.getItem('nightlamp-geography-layer_staging');if(Object.hasOwn(LAYERS,saved))layer=saved}catch{}
 wrap.replaceChildren();
 const title=el('div','geo-title');const mark=el('span','geo-title-icon');mark.innerHTML=icon('atlas');const titleText=el('div');titleText.append(el('h2','','Scripture Geography'));title.append(mark,titleText);
 const controls=el('div','geo-demo');const select=el('select');select.setAttribute('aria-label','Explore a journey');const first=el('option','','Explore a journey');first.value='';select.append(first);for(const [k,s] of Object.entries(stories)){const o=el('option','',k.replace('|',' ')+' · '+s.title);o.value=k;select.append(o)}select.onchange=()=>{if(!select.value)return;const [b,c]=select.value.split('|');context.navigate?.(b,Number(c),1)};controls.append(select);
 const hero=el('section','geo-story');hero.append(el('div','nl-eyebrow',context.book+' '+context.chapter+' · Verse '+selectedVerse),el('h2','',story?.title||'Places in this chapter'),el('p','atlas-muted',story?.region||'Geographic context'));if(story)hero.append(el('p','geo-intro',story.intro));else hero.append(el('p','geo-intro','Possible place names in this chapter. Identifications are not verified for this passage.'));
 const selection=el('div','geo-toolbar');const ch=button('Chapter',()=>{scope='chapter';renderView(false)});const vv=button('This verse',()=>{scope='verse';renderView(false)});const browse=button('Browse atlas',async()=>{await renderAtlas(host,context);const back=button('Back to passage geography',()=>renderGeography(host,context),'back');host.prepend(back)},'search');selection.append(ch,vv,browse);
 const area=el('div','geo-area');wrap.append(title,controls,hero,selection,area);
 function renderView(keep=false){
  if(!wrap.isConnected)return;
  viewEvents=scope==='verse'?events.filter(e=>selectedVerse>=e.start&&selectedVerse<=e.end):events;
  if(!viewEvents.some(e=>e.i===active)){active=viewEvents[0]?.i??-1;candidate=0}
  ch.classList.toggle('active',scope==='chapter');vv.classList.toggle('active',scope==='verse');
  cancelAnimationFrame(animation);animation=0;flight=null;area.replaceChildren();
  if(!viewEvents.length){const empty=el('section','atlas-card');empty.append(el('h3','','No mapped location for this selection'),el('p','atlas-muted','Not every biblical passage describes a particular place. Try the chapter view or explore a journey.'));area.append(empty);return}
  const e=events[active];const mapCard=el('section','geo-mapcard'), mapHead=el('div','geo-maphead');const layerSelect=el('select','geo-layer');layerSelect.setAttribute('aria-label','Map layer');for(const [key,name] of Object.entries(LAYERS)){const option=el('option','',name);option.value=key;layerSelect.append(option)}layerSelect.value=layer;layerSelect.onchange=()=>{layer=layerSelect.value;try{localStorage.setItem('nightlamp-geography-layer_staging',layer)}catch{};const img=layerImage(layer);if(img&&!img.complete)img.addEventListener('load',()=>draw(),{once:true});draw()};mapHead.append(el('strong','',scope==='chapter'?'Chapter map':'Verse map'),layerSelect);mapCard.append(mapHead);
  const map=el('div','geo-map');canvas=el('canvas');canvas.setAttribute('aria-label','Interactive geographic map of '+context.book+' '+context.chapter);const tools=el('div','geo-mapcontrols');function control(ic,label,handler){const b=el('button','nl-button');b.type='button';b.innerHTML=icon(ic);b.title=label;b.setAttribute('aria-label',label);b.onclick=()=>{cancelAnimationFrame(animation);animation=0;handler()};return b}tools.append(control('plus','Zoom in',()=>{scale*=1.4;draw()}),control('minus','Zoom out',()=>{scale/=1.4;draw()}),control('locate','Fit all locations',()=>{center=null;scale=null;draw()}));map.append(canvas,tools);
  const legend=el('div','geo-legend');legend.append(el('span','','● Selected location'),el('span','','○ Other location'));if(showRoute&&scope==='chapter')legend.append(el('span','','╌ Sequence only'));
  const foot=el('div','geo-mapfoot');foot.textContent='Modern terrain · Connections are illustrative';
  mapCard.append(map,legend,foot);
  if(story?.events.some(x=>x[5]!=null)&&scope==='chapter'){const r=button('Play journey',()=>{showRoute=true;center=null;scale=null;draw();animateRoute()},'play');r.classList.add('geo-route-toggle');mapCard.append(r)}
  area.append(mapCard);
  const info=el('section','geo-event');if(e){const p=e.p,c=p.c[candidate]||p.c[0];const matched=selectedVerse>=e.start&&selectedVerse<=e.end;
    const head=el('div','geo-eventhead'),label=el('div');label.append(el('div','nl-eyebrow',fmt(context.book,context.chapter,e.start,e.end)),el('h2','',e.title));const nav=el('div','geo-event-nav');const idx=viewEvents.findIndex(v=>v.i===e.i);const prev=button('',()=>choose(viewEvents[idx-1]?.i),'back');prev.setAttribute('aria-label','Previous location');prev.disabled=idx===0;const next=button('',()=>choose(viewEvents[idx+1]?.i),'next');next.setAttribute('aria-label','Next location');next.disabled=idx===viewEvents.length-1;nav.append(prev,next);head.append(label,nav);info.append(head);if(matched)info.append(el('span','geo-current','Relevant to selected verse'));info.append(el('p','geo-intro',e.description));
    const box=el('div','geo-location');box.append(el('div','nl-eyebrow','Geographic identification'),el('strong','',p.n.replaceAll('_',' ')));if(c){box.append(el('p','atlas-muted',c[0]));box.append(el('p','atlas-muted',c[4]==='representative point'||c[4]==='center'?'Representative point of a region; not an exact event site.':p.c.length>1?'One proposed site identification; see other candidates.':'Indexed geographic identification; not proof of the exact event site.'))}else box.append(el('p','atlas-muted','No known coordinates in the dataset.'));
    if(p.c.length>1){const s=el('select');s.setAttribute('aria-label','Location identification');p.c.forEach((x,i)=>{const o=el('option','',x[0]+(x[3]?' · source preferred':' · alternative'));o.value=i;s.append(o)});s.value=candidate;s.onchange=()=>{candidate=Number(s.value);const xy=p.c[candidate];center=[xy[1],xy[2]];scale=Math.max(baseFit||100,160);renderView(true)};box.append(s)}
    const dist=story&&idx>0&&c&&viewEvents[idx-1].p.c[0]?hav(viewEvents[idx-1].p.c[0],c):null;if(dist!==null)box.append(el('p','atlas-muted','Approx. '+dist+' km straight-line from previous listed event location; not travel distance.'));
    const actual=rows.find(r=>Number(r.verse)===e.start);if(actual){const scripture=el('details','geo-scripture');scripture.append(el('summary','',fmt(context.book,context.chapter,e.start)+' · Read verse'),el('p','',actual.text));box.append(scripture)}
    info.append(box);const a=el('div','atlas-actions');if(context.openVerse)a.append(button('Read Scripture',()=>context.openVerse(context.book,context.chapter,e.start),'book'));a.append(link('Location source',p.url));info.append(a);area.append(info)
  }
  const timeline=el('section','geo-timeline');timeline.append(el('h3','',story?'Follow the story':'Possible place mentions'));viewEvents.forEach((v,j)=>{const b=el('button','geo-timeline-row'+(v.i===active?' active':''));const num=el('span','geo-step',String(j+1)),d=el('div');d.append(el('strong','',v.title),el('small','',fmt(context.book,context.chapter,v.start,v.end)+' · '+v.p.n));b.append(num,d);b.onclick=()=>choose(v.i);timeline.append(b)});area.append(timeline);
  const credits=el('details','atlas-credits');credits.append(el('summary','','Sources and map interpretation'));const p=el('p');p.append('Curated journeys cover selected chapters. Location records: ',link('Atlas Biblica (CC BY 4.0)','https://github.com/Gutenback/atlas-biblica-data'),', derived from STEPBible and OpenBible.info. Modern relief and land cover: Natural Earth (public domain). Parchment is a color treatment of the terrain layer. Dashed lines connect successive named stages only; they are not historical paths, roads or borders. ',link('Full attribution','./data/atlas/ATTRIBUTION.md'));credits.append(p);area.append(credits);
  if(!keep){center=null;scale=null}
  setupMap(map);
 }
 function choose(i){if(i==null)return;active=i;candidate=0;routeProgress=1;renderView(true);const c=events[i]?.p.c[0];if(c&&center)animateTo([c[1],c[2]]);area.querySelector('.geo-mapcard')?.scrollIntoView({block:'nearest',behavior:reduceMotion()?'instant':'smooth'})}
 function animateTo(to){if(!center)return;if(reduceMotion()||context.motion===false){center=to;draw();return}const from=[...center],begin=performance.now();cancelAnimationFrame(animation);function step(now){if(!canvas?.isConnected||!wrap.isConnected)return;const t=Math.min(1,(now-begin)/650);center=from.map((v,i)=>v+(to[i]-v)*ease(t));pulse=t;draw();if(t<1)animation=requestAnimationFrame(step);else{pulse=0;draw();animation=0}}animation=requestAnimationFrame(step)}
 function animateRoute(){routeProgress=0;cancelAnimationFrame(animation);if(reduceMotion()||context.motion===false){routeProgress=1;draw();return}const begin=performance.now();function step(now){if(!canvas?.isConnected||!wrap.isConnected)return;routeProgress=Math.min(1,(now-begin)/2200);draw();if(routeProgress<1)animation=requestAnimationFrame(step);else animation=0}animation=requestAnimationFrame(step)}
 function setupMap(map){
  const points=viewEvents.filter(e=>e.p.c.length).map(e=>e.p.c[e.i===active?candidate:0]||e.p.c[0]);let hits=[],drag=null;
  const g=canvas.getContext('2d');
  function fit(w,h){if(!points.length){center=[35,32];scale=100;return}const xs=points.map(c=>c[1]),ys=points.map(c=>c[2]);const pad=w<500?90:130;center=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2];const spanX=Math.max(0.6,Math.max(...xs)-Math.min(...xs)),spanY=Math.max(.6,Math.max(...ys)-Math.min(...ys));scale=Math.min(480,Math.max(8,Math.min((w-pad)/(.85*spanX),(h-100)/spanY)));baseFit=scale}
  draw=()=>{if(!canvas.isConnected)return;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const dpr=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}g.setTransform(dpr,0,0,dpr,0,0);if(!center||!scale)fit(w,h);scale=Math.max(8,Math.min(2400,scale));const project=(x,y)=>[w/2+(x-center[0])*scale*.85,h/2-(y-center[1])*scale];g.fillStyle='#345368';g.fillRect(0,0,w,h);
   function path(coords,fill,stroke,width=1){if(!coords.length)return;g.beginPath();coords.forEach((p,i)=>{const [x,y]=project(...p);i?g.lineTo(x,y):g.moveTo(x,y)});if(fill){g.closePath();g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}}
   (world.land||[]).forEach(p=>path(p,'#a6aa8e','#c9cbb0'));(world.lakes||[]).forEach(p=>path(p,'#40677a','#7298a3'));(world.rivers||[]).forEach(p=>path(p,null,'#7897a6',.8));
   const img=layerImage(layer);if(img?.complete&&img.naturalWidth){const [left,top]=project(-12,55),[right,bottom]=project(68,5);g.drawImage(img,left,top,right-left,bottom-top)}
   const geographicLabels=[[33,32.8,'Mediterranean Sea'],[33.1,28.3,'Gulf of Suez'],[35.8,32.8,'Sea of Galilee'],[35.75,31.5,'Dead Sea']];for(const [lon,lat,label] of geographicLabels){const [x,y]=project(lon,lat);g.font='italic 11px Georgia';g.fillStyle='#e4e9d9';g.strokeStyle='#354d51';g.lineWidth=2;g.strokeText(label,x,y);g.fillText(label,x,y)}
   if(showRoute&&scope==='chapter'){const route=viewEvents.filter(e=>e.order!=null&&e.p.c.length).sort((a,b)=>a.order-b.order).map(e=>{const c=e.p.c[e.i===active?candidate:0]||e.p.c[0];return [c[1],c[2]]});const segments=route.slice(1).map((p,i)=>Math.hypot((p[0]-route[i][0])*.85,p[1]-route[i][1]));let left=segments.reduce((a,b)=>a+b,0)*routeProgress;const partial=route.slice(0,1);for(let j=0;j<segments.length;j++){const len=segments[j];if(left>=len){partial.push(route[j+1]);left-=len}else{if(len>0)partial.push(route[j].map((v,k)=>v+(route[j+1][k]-v)*left/len));break}}g.setLineDash([6,5]);path(route,null,'#423829',3.8);path(partial,null,'#ffe09a',2.4);g.setLineDash([])}
   hits=[];const used=[];const list=[...viewEvents].sort((a,b)=>Number(a.i===active)-Number(b.i===active));for(const e of list){const c=e.p.c[e.i===active?candidate:0]||e.p.c[0];if(!c)continue;const [x,y]=project(c[1],c[2]);if(x<0||x>w||y<0||y>h)continue;const sel=e.i===active;hits.push({x,y,i:e.i});g.beginPath();g.arc(x,y,sel?9:6,0,Math.PI*2);g.fillStyle=sel?'#ffdf8c':'#f6edd6';g.fill();g.strokeStyle='#493e27';g.lineWidth=2;g.stroke();if(sel){g.beginPath();g.arc(x,y,13+Math.sin(pulse*Math.PI)*9,0,Math.PI*2);g.strokeStyle='#f6df9b';g.lineWidth=1.5;g.stroke()}
     const name=e.p.n;g.font=(sel?'bold 12px':'600 11px')+' system-ui';const tw=g.measureText(name).width;let tx=Math.min(w-tw-5,Math.max(5,x+11)),ty=y-9;for(let j=0;j<5&&used.some(r=>Math.abs(r.y-ty)<14&&tx<r.x+r.w&&tx+tw>r.x);j++)ty+=17;ty=Math.max(15,Math.min(h-8,ty));if(Math.abs(ty-y)>16){g.beginPath();g.moveTo(x,y);g.lineTo(tx,ty-3);g.strokeStyle='#584f3c';g.lineWidth=1;g.stroke()}used.push({x:tx,y:ty,w:tw});g.lineWidth=3;g.strokeStyle='#3b493f';g.strokeText(name,tx,ty);g.fillStyle='#fff9eb';g.fillText(name,tx,ty)
   }
   const km=100,px=km/111*scale*.85/Math.max(.3,Math.cos(center[1]*Math.PI/180));if(px<120&&px>15){g.fillStyle='#fffaed';g.fillRect(12,h-22,px,2);g.font='10px system-ui';g.strokeStyle='#334633';g.lineWidth=2;g.strokeText('~100 km',12,h-27);g.fillText('~100 km',12,h-27)}
  };
  canvas.onpointerdown=e=>{cancelAnimationFrame(animation);animation=0;routeProgress=1;if(!center)return;drag={x:e.clientX,y:e.clientY,c:[...center],moved:false};canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>5){drag.moved=true;center=[Math.max(-12,Math.min(68,drag.c[0]-dx/(scale*.85))),Math.max(5,Math.min(55,drag.c[1]+dy/scale))];draw()}};
  canvas.onpointerup=e=>{if(!drag)return;const moved=drag.moved;drag=null;if(moved)return;const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;const hit=hits.map(p=>({...p,d:Math.hypot(p.x-x,p.y-y)})).filter(p=>p.d<21).sort((a,b)=>a.d-b.d)[0];if(hit)choose(hit.i)};
  canvas.onpointercancel=()=>drag=null;canvas.onwheel=e=>{e.preventDefault();cancelAnimationFrame(animation);animation=0;routeProgress=1;if(!scale)return;scale*=e.deltaY<0?1.13:.885;draw()};const img=layerImage(layer);if(img&&!img.complete)img.addEventListener('load',()=>draw(),{once:true});requestAnimationFrame(draw)
 }
 renderView();
}
