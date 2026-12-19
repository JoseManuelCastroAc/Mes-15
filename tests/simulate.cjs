// Exercises script.js with a lightweight deterministic DOM/audio double. This is not a browser rendering test.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');const read=p=>fs.readFileSync(path.join(root,p),'utf8');
class Classes{constructor(e){this.e=e;this.set=new Set()}add(...xs){xs.forEach(x=>this.set.add(x))}remove(...xs){xs.forEach(x=>this.set.delete(x))}toggle(x,b){if(b===undefined)b=!this.set.has(x);b?this.set.add(x):this.set.delete(x);return b}contains(x){return this.set.has(x)}}
class E{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.events={};this.classList=new Classes(this);this.dataset={};this.style={setProperty(){}};this.attributes={};this.hidden=false;this.disabled=false;this.complete=true;this.naturalWidth=100;this._text='';this.scrollTop=0;this.clientHeight=300;this.value='';}
 set textContent(t){this._text=String(t);this.children=[]}get textContent(){return this._text+this.children.map(x=>typeof x==='string'?x:x.textContent).join('')}
 append(...xs){for(const x of xs){if(x?.tagName==='FRAGMENT')this.children.push(...x.children);else this.children.push(x)}}
 replaceChildren(...xs){this.children=[];this._text='';this.append(...xs)}
 setAttribute(k,v){this.attributes[k]=String(v)}getAttribute(k){return this.attributes[k]}removeAttribute(k){delete this.attributes[k]}
 addEventListener(k,fn){(this.events[k]??=[]).push(fn)}
 emit(k,props={}){for(const fn of this.events[k]||[])fn({target:this,preventDefault(){},...props});}
 click(){if(!this.disabled)this.emit('click')}focus(){}scrollTo(){}scrollIntoView(){}getBoundingClientRect(){return {top:0}}
 querySelector(){return new E('h1')}
 set src(v){this._src=v}get src(){return this._src}
 set className(v){this.classList.set=new Set(v.split(/\s+/))}get className(){return [...this.classList.set].join(' ')}
}
class Audio extends E{
 constructor(){super('audio');this.paused=true;this.ended=false;this.readyState=0;this.duration=NaN;this.currentTime=0;this.error=null;this.muted=false}
 load(){this.currentTime=0;this.ended=false;this.error=null;this.readyState=0;this.duration=NaN}
 play(){if(this.error)return Promise.reject(new Error());this.paused=false;this.emit('play');this.emit('playing');return Promise.resolve()}
 pause(){this.paused=true;this.emit('pause')}
}
const elements=new Map();for(const m of read('index.html').matchAll(/\bid="([^"]+)"/g))elements.set(m[1],new E());elements.set('audio',new Audio());
for(const id of ['gift','collection','letter','player','finish','full-lyrics','manual-controls','device-button'])elements.get(id).hidden=true;
const nav=['intro','collection','collection','collection'].map(s=>{const e=new E('button');e.dataset.action=s;return e});
const doc={getElementById:id=>{assert(elements.has(id),'missing '+id);return elements.get(id)},createDocumentFragment:()=>new E('fragment'),createElement:tag=>new E(tag),querySelectorAll:()=>nav};
const rAF=[];const timers=[];const ctx={window:{scrollTo(){},addEventListener(){}},document:doc,Image:class extends E{constructor(){super('img')}},matchMedia:()=>({matches:false}),localStorage:{getItem(){return null}},setTimeout:fn=>{timers.push(fn);return 1},requestAnimationFrame:fn=>{rAF.push(fn);return 1},cancelAnimationFrame(){},console,URL:{revokeObjectURL(){},createObjectURL(){return 'blob:mock'}}};vm.createContext(ctx);for(const p of ['data/songs.js','data/timing-overrides.js','script.js'])vm.runInContext(read(p),ctx,{filename:p});
const flushTimers=()=>{while(timers.length)timers.shift()()};const flushAnimation=()=>{for(let i=0;i<Math.min(rAF.length,3);i++)rAF.shift()()};
const el=id=>elements.get(id),state=()=>ctx.window.GiftPlayerTest.getState();
(async()=>{
 el('heart-button').click();flushTimers();assert.equal(state().screen,'gift');
 el('box-button').click();flushAnimation();flushTimers();assert(el('gift-world').classList.contains('revealed'));
 el('device-button').click();flushTimers();assert.equal(state().screen,'collection');
 assert.equal(el('song-grid').children.length,6);el('song-grid').children[0].click();flushTimers();assert.equal(state().screen,'letter');
 assert.match(el('letter-message').textContent,/parque/);el('listen-button').click();assert.equal(state().screen,'player');
 const audio=el('audio');audio.readyState=1;audio.duration=157.536;audio.emit('loadedmetadata');await Promise.resolve();
 for(const [t,index,scene] of [[.14,0,0],[41,18,1],[74,26,2],[98,36,3],[155,49,3]]){
   audio.currentTime=t;audio.emit('timeupdate');assert.equal(state().rendered,index);assert.equal(state().sceneIndex,scene);
 }
 audio.currentTime=74;audio.emit('seeked');assert.match(el('current-es').textContent,/mis padres/);
 el('lyrics-toggle').click();assert(!el('full-lyrics').hidden);el('lyrics-list').children[18].children[0].click();assert.equal(state().rendered,18);
 el('letter-again').click();flushTimers();assert.equal(state().screen,'letter');assert.equal(audio.paused,true);
 nav[1].click();flushTimers();assert.equal(state().screen,'collection');
 for (const [index,song] of ctx.window.SONGS.entries()) {
   el('song-grid').children[index].click();flushTimers();el('listen-button').click();
   assert.equal(state().activeSong,song.id);assert.equal(state().timed,true);
   assert.equal(audio.src,song.audio);
   audio.readyState=1;audio.duration=song.expectedDuration;audio.emit('loadedmetadata');await Promise.resolve();
   assert(el('manual-controls').hidden);
   let previous=0;
   for(const [scene,range] of song.scenes.entries()){
      for(const i of [previous,range.through-1]){
         audio.currentTime=song.lyrics[i].start+.001;audio.emit('seeked');
         assert.equal(state().rendered,i,song.id+' verse '+(i+1));assert.equal(state().sceneIndex,scene);
      }
      previous=range.through;
   }
   audio.ended=true;audio.paused=true;audio.emit('ended');assert(!el('finish').hidden);assert.equal(state().rendered,song.lyrics.length-1);
   el('replay').click();assert(el('finish').hidden);
   nav[1].click();flushTimers();assert.equal(state().screen,'collection');assert(audio.paused);
 }
 // Network/audio error fallback: read the lyrics, no upload selector, retry included file.
 el('song-grid').children[3].click();flushTimers();el('listen-button').click();await Promise.resolve();
 audio.error={code:4};audio.emit('error');assert(state().audioFailed);assert(!el('manual-controls').hidden);
 assert.match(el('audio-status').textContent,/conexión/);
 el('next-verse').click();assert.equal(state().rendered,1);
 audio.paused=true;el('play-button').click();assert(!state().audioFailed);
 audio.readyState=1;audio.duration=ctx.window.SONGS[3].expectedDuration;audio.emit('loadedmetadata');assert(el('manual-controls').hidden);
 assert(!elements.has('local-file'));
 console.log('PASS: complete gift flow, six included MP3s, all 24 scenes, seek, bilingual lyrics, finish/replay, navigation, and retry without a file picker.');
})().catch(e=>{console.error(e);process.exit(1)})
