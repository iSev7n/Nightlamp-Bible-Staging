import test from 'node:test';
import assert from 'node:assert/strict';
import {createAudioController,audioDefaults} from '../js/audio.js';
const row={book:'Psalms',chapter:23,verse:1,text:'The Lord is my shepherd.'};
function setup(){
 const spoken=[],messages=[];
 const engine={cancel(){},getVoices:()=>[],speak:u=>spoken.push(u.text)};
 class U{constructor(text){this.text=text}}
 const audio=createAudioController({engine,Utterance:U,prefs:()=>({...audioDefaults,narrator:'af_heart'}),notice:s=>messages.push(s)});
 return {audio,messages,spoken};
}
test('No AI download by default',()=>assert.equal(audioDefaults.narrator,''));
test('Unavailable Web Audio falls back once per chapter',()=>{
 const {audio,messages,spoken}=setup();
 audio.start([row],'KJV');
 assert.equal(messages.length,1);assert.deepEqual(spoken,[row.text]);assert.equal(audio.session.deviceOnly,true);
 audio.stop();
});
test('Spanish is handled directly by the device',()=>{
 const {audio,messages,spoken}=setup();
 audio.start([row],'NVI-ES');
 assert.deepEqual(messages,[]);assert.deepEqual(spoken,[row.text]);audio.stop();
});
test('Stop while audio context is resuming prevents stale playback',async()=>{
 let resume;
 globalThis.AudioContext=class {state='suspended';resume(){return new Promise(resolve=>resume=resolve)}close(){return Promise.resolve()}};
 const {audio,messages,spoken}=setup();
 const timer=globalThis.setTimeout;
 globalThis.setTimeout=(...args)=>timer(...args).unref();
 try{
 audio.start([row],'KJV');audio.stop();resume();
 await new Promise(r=>setImmediate(r));
 assert.deepEqual(spoken,[]);assert.deepEqual(messages,[]);assert.equal(audio.session,null);
 }finally{globalThis.setTimeout=timer;delete globalThis.AudioContext}
});
