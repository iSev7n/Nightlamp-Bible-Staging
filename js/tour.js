// The overlay is modal. Only the walkthrough buttons respond while a target is lit.
const key='nightlamp.staging.tour.v1';
const steps=[
 ['home','#nl-nav','Find your way','Home shows your daily goal. Bible and Scroll are two ways to read. Plans guides your reading, and Journey tracks your progress.'],
 ['bible','#nl-nav [data-page=bible]','Read a chapter','Bible keeps the chapter together. Choose a passage, then tap a verse to use the tools above it.'],
 ['bible','#verseBookmarkBtn','Save a verse','Tap the heart to save the selected verse. Find it again in Scroll under Saved Scripture. Tap the heart again to remove it.'],
 ['bible','#highlightBtn','Highlight the words','Use the highlighter for the selected verse. To mark a single word, press and hold the word in the text.'],
 ['bible','#noteBtn','Keep a thought','Select a verse, tap Notes, write your thought and tap Save. Open Notes later to find it again.'],
 ['bible','#verseListenBtn','Listen from here','Tap the speaker to start at the selected verse. In Audio & Narration, choose a voice and turn on chapter reading to keep going.'],
 ['scroll','#nl-nav [data-page=scroll]','One verse at a time','Salvation Scroll gives one verse the whole reading area. Swipe up for the next verse or down to go back.'],
 ['scroll','.nl-scroll-top label','Choose a Scroll mode','Continue reading follows the Bible in order. Discover Scripture mixes verses. You can also choose Jesus and His Teachings, Saved Scripture or a custom book.'],
 ['home','#settingsBtn','Make Nightlamp yours','Change the theme or voice here. Find backups in Your Data. Open How to use Nightlamp to replay this tour anytime.']
];
const articles=[
 ['Bible or Salvation Scroll?', 'Use Bible to see a whole chapter. Tap a verse to select it, then choose a tool above the text. In Scroll, swipe up or down to move through individual verses. Tap the reading area if the controls fade.'],
 ['What do the Scroll modes do?', '<b>Continue reading</b> follows the Bible in order.<br><br><b>Discover Scripture</b> shuffles verses.<br><br><b>Jesus and His Teachings</b> follows a curated selection.<br><br><b>Saved Scripture</b> shows verses marked with a heart.<br><br><b>Custom book</b> limits reading to a book you choose. Open a reading plan to see its daily readings.'],
 ['Save or find a verse','Select a verse in Bible and tap the heart. In Scroll, tap the heart below the verse. Open Scroll → Mode → Saved Scripture to revisit your collection. Tap a filled heart to remove a verse.'],
 ['Highlight a verse or a word','Select a verse and tap the highlighter to choose a color. Press and hold a word for word formatting. Choose a second word to extend the selection to a phrase.'],
 ['Write a note','Select a verse, tap Notes, enter your reflection and tap Save. In Scroll, use the note icon below the verse. Return to the verse to edit the note.'],
 ['Listen to a chapter','In Settings → Audio & Narration, select a voice. Enable Read to the end of the chapter. Return to Bible or Scroll and tap the speaker at verse 1. Disable the option to hear one verse.'],
 ['Follow a plan and track progress','Open Plans and choose a plan and day. Journey shows your reading activity and milestones. Change your daily goal in Settings → Goals & Celebrations.'],
 ['Protect your reading history','Open Settings → Your Data → Backup & Restore and export a backup. Keep the file outside the app. Restoring replaces journey progress, so check the date and counts first. Local recovery copies are under Data recovery.'],
 ['Customize a home screen widget','On Android staging 0.4.6 or later, press and hold Verse of the Day or Discover Scripture and choose the settings or edit option if offered. You can also tap the verse to see its full text and widget settings. Choose the size, typeface and opacity, then tap Save widget. Tap its heading to open Nightlamp.']
];
export function setupTour(journey){
 if(!journey)return;
 const help=document.createElement('section');
 help.dataset.settingsView='howto';help.hidden=true;help.className='nl-guide';
 help.innerHTML='<p class="nl-muted">Choose a topic or take the guided tour.</p><button type="button" class="nl-button primary">Replay guided tour</button>'+articles.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'<p class="nl-muted">If Quiet Place is on, turn it off to see the full tour.</p>';
 document.querySelector('#settingsModal .overlay-body').append(help);
 const $=q=>document.querySelector(q);
 function begin(welcome){
  if($('#nl-tour')||document.body.classList.contains('nl-quiet'))return;
  if(!$('#settingsModal').hidden)$('#settingsCloseBtn').click();
  const dialog=document.createElement('dialog');
  dialog.id='nl-tour';dialog.setAttribute('aria-labelledby','nl-tour-title');
  dialog.innerHTML='<div class="tour-hole" aria-hidden="true"></div><section aria-live="polite"><div class="tour-kicker"></div><h2 id="nl-tour-title" tabindex="-1"></h2><p></p><footer><button data-skip>Skip tour</button><button data-prev>Back</button><button data-next>Next</button></footer></section>';
  document.body.append(dialog);
  let step=welcome?-1:0,selector='',page='',raf;
  const card=dialog.querySelector('section'),hole=dialog.querySelector('.tour-hole');
  const skip=dialog.querySelector('[data-skip]'),next=dialog.querySelector('[data-next]'),prev=dialog.querySelector('[data-prev]');
  const layout=()=>{
    if(!dialog.open)return;
    const rect=selector&&$(selector)?.getBoundingClientRect(),H=dialog.clientHeight,W=dialog.clientWidth;
    const visible=rect&&rect.width&&rect.height&&rect.bottom>0&&rect.top<H;
    hole.hidden=!visible;dialog.classList.toggle('tour-dim',!visible);
    let start=12,space=H-24;
    if(visible){
      const x=Math.max(2,rect.left-5),y=Math.max(2,rect.top-5),end=Math.min(rect.bottom+5,H-2);
      Object.assign(hole.style,{left:x+'px',top:y+'px',width:Math.min(rect.right+5,W-2)-x+'px',height:end-y+'px'});
      if(y>H-end)space=y-27;else{start=end+15;space=H-start-12;}
    }
    card.style.maxHeight=Math.max(95,space)+'px';
    const h=card.offsetHeight;
    card.style.top=(visible?(start>12?start:Math.max(10,start+space-h)):Math.max(12,(H-h)/2))+'px';
  };
  function place(){cancelAnimationFrame(raf);raf=requestAnimationFrame(layout);}
  function draw(){
    const [where,target,title,copy]=steps[step]||['','','Welcome to Nightlamp','Would you like a quick tour? See where to read, save verses and take notes. You can always start again from Settings.'];
    if(where&&where!==page){journey.tourPage(where);page=where;}
    selector=target;
    card.querySelector('.tour-kicker').textContent=step<0?'NIGHTLAMP  ✦  GETTING STARTED':'QUICK TOUR    '+(step+1)+' / '+steps.length;
    card.querySelector('h2').textContent=title;card.querySelector('p').textContent=copy;
    prev.hidden=step<1;skip.textContent=step<0?'Maybe later':'Skip tour';skip.hidden=step===steps.length-1;
    next.textContent=step<0?'Start tour':step===steps.length-1?'Finish':'Next';
    card.scrollTop=0;card.querySelector('h2').focus({preventScroll:true});
    layout();place();
  }
  const observer=new ResizeObserver(place);
  observer.observe(card);
  dialog.addEventListener('close',()=>{
    observer.disconnect();cancelAnimationFrame(raf);window.removeEventListener('resize',place);
    if(page)journey.tourPage('home');
    dialog.remove();
    try{localStorage.setItem(key,'done');}catch{}
    $('#settingsBtn')?.focus({preventScroll:true});
  },{once:true});
  skip.onclick=()=>dialog.close();prev.onclick=()=>{step--;draw();};
  next.onclick=()=>{if(++step===steps.length)dialog.close();else draw();};
  window.addEventListener('resize',place);
  dialog.showModal();draw();
 }
 help.querySelector('button').onclick=()=>begin(false);
 try{if(!localStorage.getItem(key)&&$('#settingsModal').hidden&&!$('dialog[open]'))begin(true);}catch{}
}
