import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {streakEvolution, flameSvg, flameEmbers, evolutionStyle, renderStreakCard} from '../js/streak-evolution.js';
import {lifetimeCompletion} from '../js/reading-activity.js';
const source = fs.readFileSync(new URL('../js/journey.js',import.meta.url),'utf8');
const sw = fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8');

test('weekly evolutions begin only at completed streak days, including the first requested colors', () => {
  for (const [day, level, name] of [[0,0,'First Light'],[1,0,'First Light'],[6,0,'First Light'],[7,1,'Blue Embers'],[13,1,'Blue Embers'],[14,2,'Golden Embers'],[20,2,'Golden Embers'],[21,3,'Rising Embers'],[28,4,'Violet Flame']]) {
    const e = streakEvolution(day);
    assert.equal(e.level, level);
    assert.equal(e.name, name);
    assert.equal(e.nextIn, 7-day%7);
    assert.equal(e.active, day>0);
  }
  assert.equal(streakEvolution(7).accent, '#75baff');
  assert.equal(streakEvolution(14).accent, '#ffcf78');
  assert.equal(streakEvolution(-1).level, 0);
  assert.equal(streakEvolution(NaN).level, 0);
});

test('a full year of distinct tiers plus deterministic ongoing evolution, bounded particle count', () => {
  const all = Array.from({length:150},(_,i)=>streakEvolution(i*7));
  assert.equal(new Set(all.slice(0,53).map(e=>e.name)).size,53);
  assert.equal(new Set(all.slice(0,53).map(e=>e.accent+e.core+e.outer)).size,53);
  assert.ok(all.every((e,i)=>e.level===i && e.embers<=12 && /^#[0-9a-f]{6}$/i.test(e.accent)));
  for (const e of all) {
    assert.deepEqual(streakEvolution(e.level*7+6), {...e, active:true, nextIn:1});
    assert.equal((flameEmbers(e).match(/class="nl-ember"/g)||[]).length,e.embers);
    assert.ok(evolutionStyle(e).includes(e.accent));
  }
  assert.notEqual(streakEvolution(364).accent,streakEvolution(371).accent);
  assert.notEqual(flameSvg('streak'),flameSvg('goal')); // no duplicate SVG gradient IDs
});

test('canonical lifetime completion counts only full books and chapters, never repeated reads or cycle resets', () => {
  const canon={Matthew:{1:[1,2],2:[1]},Mark:{1:[1,2]},Jude:{1:[1]}};
  const read={'Matthew|1|1':true,'Matthew|1|2':true,'Matthew|2|1':true,'Mark|1|1':true,'Jude|1|1':true,'Mark|1|2':false,'NonCanonical|1|1':true};
  const original=JSON.stringify(read);
  assert.deepEqual(lifetimeCompletion(canon,read),{booksCompleted:2,chaptersRead:3});
  assert.equal(JSON.stringify(read),original);
  assert.deepEqual(lifetimeCompletion(canon,{}),{booksCompleted:0,chaptersRead:0});
  read['Mark|1|2']=true;
  assert.deepEqual(lifetimeCompletion(canon,read),{booksCompleted:3,chaptersRead:4});
  const realCanon=JSON.parse(fs.readFileSync(new URL('../data/canon.json',import.meta.url),'utf8'));
  const matthew=Object.fromEntries(Object.entries(realCanon.Matthew).flatMap(([c,vs])=>vs.map(v=>['Matthew|'+c+'|'+v,true])));
  assert.deepEqual(lifetimeCompletion(realCanon,matthew),{booksCompleted:1,chaptersRead:28});
});

test('new derived fields are included in existing snapshot and modules cached offline',()=>{
  assert.ok(source.includes('...lifetimeCompletion(canon, s.read), streakColor:streakEvolution(streak()).accent'));
  assert.ok(source.includes('bibleJourneys:s.rounds')); // old clients and full Bible journeys retained
  assert.ok(sw.includes('"./js/streak-evolution.js"') && sw.includes('"./js/reading-activity.js"'));
  assert.ok(source.includes('const count = streak()'));
});

test('the actual Home card uses real partial goal progress and does not mark today completed before the goal',()=>{
 const week=Array.from({length:7},(_,i)=>({date:'2026-12-'+(11+i),label:'Day '+i,done:i<6}));
 const html=renderStreakCard({count:6,best:6,todayRead:8,goal:10,done:false,week});
 assert.match(html,/data-evolution="0"/);
 assert.match(html,/data-goal-complete="false"/);
 assert.match(html,/8 \/ 10 verses/);
 assert.match(html,/--progress:80%/);
 assert.match(html,/aria-valuenow="8"/);
 assert.equal((html.match(/class="done"/g)||[]).length,6);
 assert.match(html,/2026-12-17: Goal not complete/);
 week[6].done=true;
 const done=renderStreakCard({count:7,best:7,todayRead:10,goal:10,done:true,week});
 assert.match(done,/data-evolution="1"/);
 assert.match(done,/Blue Embers/);
 assert.match(done,/--progress:100%/);
 assert.equal((done.match(/class="done"/g)||[]).length,7);
 assert.match(done,/2026-12-17: Goal complete/);
});
