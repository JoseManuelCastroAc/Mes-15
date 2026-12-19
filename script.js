'use strict';
(() => {
 const $ = id => document.getElementById(id);
 const config = window.GIFT_CONFIG;
 const songs = window.SONGS;
 const audio = $('audio'), seek = $('seek');
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const scaleDelay = ms => reduced.matches ? Math.min(ms, 30) : ms;
 let screen = 'intro', transitionBusy = false, giftToken = 0;
 let selected = null, activeSong = null, activeLines = [], timed = false, offset = 0;
 let rendered = -1, sceneIndex = -1, artSlot = 0, artRequest = 0, frame = null, playToken = 0;
 let lyricButtons = [], manualIndex = 0, scrollTime = 0;
 let ended = false, audioFailed = false;
 const overrides = window.TIMING_OVERRIDES || {};
 const sceneEls = ['art-a','art-b'].map($);
 const timeText = v => Number.isFinite(v) && v >= 0 ? String(Math.floor(v/60)).padStart(2,'0')+':'+String(Math.floor(v%60)).padStart(2,'0') : '--:--';
 const wait = (fn,ms) => setTimeout(fn,scaleDelay(ms));
 function safeRead(key){try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}}
 function resolveTiming(song){
   const local = safeRead('bubu-timing:'+song.id);
   const override = local || overrides[song.id];
   let starts = song.lyrics.map(x=>x.start), actualOffset = song.offset || 0;
   if (override && Array.isArray(override.starts) && override.starts.length===starts.length && validStarts(override.starts)){
     starts = override.starts; actualOffset = Number.isFinite(override.offset)?override.offset:0;
   }
   return {lines:song.lyrics.map((x,i)=>({...x,start:starts[i]})),offset:actualOffset,valid:validStarts(starts),custom:!!(override&&validStarts(override.starts))};
 }
 function validStarts(starts){
   return Array.isArray(starts) && starts.length>0 && starts.every((x,i)=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&(i===0||x>starts[i-1]));
 }
 function createStars(){
   const fragment=document.createDocumentFragment();
   let seed=73; const random=()=>((seed=(seed*16807)%2147483647)-1)/2147483646;
   for(let i=0;i<54;i++){const star=document.createElement('i');star.className='star';star.style.cssText='left:'+100*random()+'%;top:'+100*random()+'%;--s:'+(1+2*random())+'px;--o:'+(0.16+0.5*random())+';--t:'+(3+5*random())+'s;--d:-'+5*random()+'s';fragment.append(star)}
   $('stars').append(fragment);
 }
 function setScreen(target,{focus=true}={}){
   if(screen===target) return;
   $(screen).hidden=true;$(screen).classList.remove('leave');
   screen=target;$(screen).hidden=false;window.scrollTo(0,0);
   if(focus) $(screen).querySelector('h1')?.focus({preventScroll:true});
 }
 function transition(target,cb){
   if(transitionBusy) return; transitionBusy=true;$(screen).classList.add('leave');
   wait(()=>{setScreen(target);transitionBusy=false;cb?.()},350);
 }
 function resetGift(){
   giftToken++;
   const world=$('gift-world');world.className='gift-world';
   $('heart-button').disabled=false;$('heart-button').classList.remove('clicked');
   $('box-button').disabled=false;$('device-button').hidden=true;$('device-button').disabled=true;
   $('gift-title').textContent=config.gift.title;$('gift-text').textContent=config.gift.text;$('gift-hint').textContent=config.gift.hint;
 }
 function leaveAudio(){playToken++;audio.pause();stopFrame();}
 function backCollection(){leaveAudio();transition('collection')}
 $('intro-title').textContent=config.intro.title;$('intro-text').textContent=config.intro.text;$('intro-hint').textContent=config.intro.hint;
 $('collection-title').textContent=config.collection.title;$('collection-subtitle').textContent=config.collection.subtitle;
 $('song-count').textContent=songs.length+' canciones';resetGift();createStars();
 $('heart-button').addEventListener('click',()=>{
   if(screen!=='intro'||transitionBusy)return;
   $('heart-button').disabled=true;$('heart-button').classList.add('clicked');
   wait(()=>{transition('gift',()=> $('box-button').focus({preventScroll:true}))},500)
 });
 $('box-button').addEventListener('click',()=>{
   if(screen!=='gift'||$('box-button').disabled)return;
   $('box-button').disabled=true;$('device-button').hidden=false;
   const token=++giftToken;
   requestAnimationFrame(()=>requestAnimationFrame(()=>{if(token!==giftToken)return;$('gift-world').classList.add('opening');$('gift-hint').textContent='';}));
   wait(()=>{if(token!==giftToken||screen!=='gift')return;$('gift-world').classList.add('revealed');$('device-button').disabled=false;$('gift-title').textContent='Nuestra música, mi amor.';$('gift-text').textContent='Un pequeño lugar para guardar lo que mi corazón te canta.';$('gift-hint').textContent='Toca el reproductor.';$('device-button').focus({preventScroll:true})},2850);
 });
 $('device-button').addEventListener('click',()=>{
   if(screen!=='gift'||$('device-button').disabled)return;
   $('device-button').disabled=true;$('gift-world').classList.add('expanding');
   wait(()=>transition('collection'),500);
 });
 document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>{
   if(b.dataset.action==='intro'){leaveAudio();resetGift();transition('intro')}
   else if(b.dataset.action==='collection')backCollection();
 }));
 function imageSource(song,n){return song.imageBase+song.scenes[n].image}
 function imageFallback(img){img.addEventListener('error',()=>{if(img.dataset.fallback)return;img.dataset.fallback='1';img.src='assets/songs/bellissimissima/i_4.webp'})}
 const grid=document.createDocumentFragment();
 songs.forEach(song=>{
   const b=document.createElement('button');b.type='button';b.className='song-card';b.dataset.song=song.id;
   const cover=document.createElement('span');cover.className='song-cover';
   const img=new Image();img.loading='lazy';img.decoding='async';img.alt='';imageFallback(img);img.src=imageSource(song,0);cover.append(img);
   const content=document.createElement('span');content.className='song-content';
   const meta=document.createElement('span');meta.style.minWidth='0';const title=document.createElement('span');title.className='song-title';title.textContent=song.title;
   const artist=document.createElement('span');artist.className='song-artist';artist.textContent=song.artist;
   meta.append(title,artist);const arrow=document.createElement('span');arrow.className='song-arrow';arrow.textContent='›';arrow.setAttribute('aria-hidden','true');content.append(meta,arrow);
   b.append(cover,content); b.addEventListener('click',()=>{if(transitionBusy)return;leaveAudio();selected=song;openLetter(song);});grid.append(b)
 });
 $('song-grid').append(grid);
 function openLetter(song){
   selected=song;
   $('letter-title').textContent=song.title;$('letter-artist').textContent=song.artist;$('letter-message').textContent=song.dedication;
   const img=$('letter-image');img.dataset.fallback='';imageFallback(img);img.src=imageSource(song,3);img.alt='Bubu y Dudu: '+song.scenes[3].description;
   $('letter-caption').textContent=song.scenes[3].description;
   $('letter-note').hidden=true;
   transition('letter')
 }
 $('letter-again').addEventListener('click',()=>{if(!activeSong)return;leaveAudio();openLetter(activeSong)});
 function status(s){$('audio-status').textContent=s;$('audio-status').hidden=!s}
 function initSong(song){
   leaveAudio();activeSong=song;selected=song;
   const timing=resolveTiming(song);activeLines=timing.lines;timed=timing.valid;offset=timing.offset;
   rendered=-1;sceneIndex=-1;manualIndex=0;audioFailed=false;ended=false;artRequest++;
   $('finish').hidden=true;seek.value=0;seek.disabled=true;
   $('player-title').textContent=song.title;$('player-artist').textContent=song.artist;
   $('transport-title').textContent=song.title;$('transport-artist').textContent=song.artist;
   $('elapsed').textContent='00:00';$('total').textContent=timeText(song.expectedDuration);
   $('manual-controls').hidden=timed;
   $('sync-note').hidden=timed;
   $('sync-note').textContent='Puedes recorrer la letra manualmente.';
   status('Cargando audio…');
   $('scene-steps').replaceChildren(...song.scenes.map(s=>{const span=document.createElement('span');span.title=s.description;return span}));
   renderLyricsList();showLyrics(false);renderLine(0,true);
   audio.src=song.audio;audio.load();
 }
 function showLyrics(open){
   $('full-lyrics').hidden=!open;$('verse').hidden=open;$('lyrics-toggle').setAttribute('aria-expanded',String(open));
   $('lyrics-toggle').textContent=open?'Volver al verso':'Ver letra completa';
   if(open) scrollActive(true);
 }
 $('lyrics-toggle').addEventListener('click',()=>showLyrics($('full-lyrics').hidden));
 function showSpanish(el,line){
   if(activeSong?.id==='bellissimissima'&&line.id===28&&line.es.lastIndexOf(' (')!==-1){
      const index=line.es.lastIndexOf(' (');const voice=document.createElement('small');voice.className='second-voice';voice.textContent=line.es.slice(index+1);el.replaceChildren(line.es.slice(0,index),voice);
   }else el.textContent=line.es;
 }
 function renderLyricsList(){
   const frag=document.createDocumentFragment();
   lyricButtons=activeLines.map((line,i)=>{
      const li=document.createElement('li');const b=document.createElement('button');b.type='button';b.className='lyric-line';
      const orig=document.createElement('span');orig.lang='it';orig.textContent=line.it;
      const trans=document.createElement('span');trans.className='translation';showSpanish(trans,line);b.append(orig,trans);li.append(b);frag.append(li);
      b.addEventListener('click',()=>{if(timed&&audio.readyState>=1&&!audioFailed){seekTo(line.start+offset);showLyrics(false)}else{manualIndex=i;renderLine(i,true);showLyrics(false)}});return b;
   });$('lyrics-list').replaceChildren(frag)
 }
 function scrollActive(force=false){
   if($('full-lyrics').hidden||(!force&&Date.now()-scrollTime<4500))return;
   const line=lyricButtons[rendered];if(!line)return;const panel=$('full-lyrics');
   const relative=line.getBoundingClientRect().top-panel.getBoundingClientRect().top+panel.scrollTop;
   panel.scrollTo({top:Math.max(0,relative-panel.clientHeight*.35),behavior:force||reduced.matches?'auto':'smooth'});
 }
 for(const ev of ['wheel','touchstart','pointerdown'])$('full-lyrics').addEventListener(ev,()=>{scrollTime=Date.now()},{passive:true});
 function updateArt(idx){
   if(idx===sceneIndex)return;sceneIndex=idx;
   const song=activeSong, scene=song.scenes[idx], request=++artRequest;
   $('scene-caption').textContent=scene.description;
   [...$('scene-steps').children].forEach((el,i)=>el.classList.toggle('active',i===idx));
   const target=1-artSlot, next=sceneEls[target], path=imageSource(song,idx);
   next.onload=()=>{if(request!==artRequest)return;next.onload=null;if(artSlot!==target)sceneEls[artSlot].classList.remove('visible');next.classList.add('visible');artSlot=target;};
   next.onerror=()=>{if(request!==artRequest)return;next.onerror=null;next.src='assets/songs/bellissimissima/i_4.webp'};
   next.alt='Bubu y Dudu: '+scene.description;next.src=path;
   if(next.complete&&next.naturalWidth&&next.onload){const loaded=next.onload;next.onload=null;loaded();}
   // Preload next scene only; album covers use lazy loading.
   if(idx+1<song.scenes.length){const pre=new Image();pre.src=imageSource(song,idx+1)}
 }
 function renderLine(i,force=false){
   if(!activeSong)return;i=Math.max(0,Math.min(activeLines.length-1,i));
   if(i===rendered&&!force)return;lyricButtons[rendered]?.removeAttribute('aria-current');
   rendered=i;const line=activeLines[i];$('current-it').textContent=line.it;showSpanish($('current-es'),line);
   $('previous-line').textContent=activeLines[i-1]?.it||'';$('next-line').textContent=activeLines[i+1]?.it||'';
   $('verse-counter').textContent=(i+1)+' / '+activeLines.length;
   $('previous-verse').disabled=i===0;$('next-verse').disabled=i===activeLines.length-1;
   lyricButtons[i]?.setAttribute('aria-current','true');
   const scene=activeSong.scenes.findIndex(s=>line.id<=s.through);updateArt(Math.max(0,scene));scrollActive();
 }
 function findLine(t){
   let lo=0,hi=activeLines.length-1,answer=0;
   while(lo<=hi){const mid=(lo+hi)>>1;if(activeLines[mid].start<=t){answer=mid;lo=mid+1}else hi=mid-1}
   return answer;
 }
 $('previous-verse').addEventListener('click',()=>{manualIndex=Math.max(0,rendered-1);renderLine(manualIndex)});
 $('next-verse').addEventListener('click',()=>{manualIndex=Math.min(activeLines.length-1,rendered+1);renderLine(manualIndex)});
 function sync(){
   if(!activeSong)return;
   const total=Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:activeSong.expectedDuration;
   const t=audio.currentTime||0;
   if(total){seek.max=total;seek.value=Math.min(t,total);seek.style.setProperty('--progress',(100*Math.min(t,total)/total)+'%');}
   $('elapsed').textContent=timeText(t);$('total').textContent=timeText(total);
   seek.setAttribute('aria-valuetext',timeText(t)+' de '+timeText(total));
   const playing=!audio.paused&&!audio.ended;
   $('play-icon').textContent=playing?'Ⅱ':'▶';$('play-button').setAttribute('aria-label',playing?'Pausar':ended?'Volver a reproducir':'Reproducir');
   if(timed&&audio.readyState>=1&&!audioFailed)renderLine(ended?activeLines.length-1:findLine(t-offset));
 }
 function tick(){frame=null;sync();if(!audio.paused&&!audio.ended)frame=requestAnimationFrame(tick)}
 function stopFrame(){if(frame!==null)cancelAnimationFrame(frame);frame=null;sync()}
 function seekTo(t){if(audio.readyState<1||audioFailed)return;audio.currentTime=Math.max(0,Math.min(audio.duration,t));ended=false;$('finish').hidden=true;sync()}
 seek.addEventListener('input',()=>seekTo(seek.valueAsNumber));
 seek.addEventListener('keydown',ev=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(ev.key)){ev.preventDefault();seekTo(audio.currentTime+(['ArrowRight','ArrowUp'].includes(ev.key)?5:-5))}});
 async function startAudio(){
   const token=++playToken;$('finish').hidden=true;
   if(audioFailed){audioFailed=false;status('Volviendo a cargar la canción…');audio.src=activeSong.audio;audio.load();}
   if(audio.ended||ended){audio.currentTime=0;manualIndex=0;renderLine(0,true);ended=false;}
   try{await audio.play();if(token!==playToken)return;status('')}catch(e){if(token!==playToken)return;status('No se pudo iniciar el audio. Toca reproducir para intentar otra vez.');}
 }
 $('listen-button').addEventListener('click',()=>{
   if(!selected||transitionBusy)return;const same=activeSong===selected;
   if(!same)initSong(selected);
   setScreen('player');startAudio();
 });
 $('play-button').addEventListener('click',()=>{if(audio.paused||audio.ended)startAudio();else{playToken++;audio.pause();}});
 $('replay').addEventListener('click',()=>{manualIndex=0;renderLine(0,true);seekTo(0);startAudio()});
 $('mute').addEventListener('click',()=>{audio.muted=!audio.muted;$('mute').setAttribute('aria-label',audio.muted?'Activar sonido':'Silenciar');$('mute').title=audio.muted?'Activar sonido':'Silenciar';$('mute-waves').setAttribute('d',audio.muted?'M16 9l5 6m0-6-5 6':'M16 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14')});
 audio.addEventListener('loadedmetadata',()=>{audioFailed=false;seek.disabled=false;status('');$('manual-controls').hidden=timed;sync()});
 for(const ev of ['timeupdate','seeking','seeked','durationchange','play'])audio.addEventListener(ev,sync);
 audio.addEventListener('playing',()=>{status('');if(frame===null)tick()});
 audio.addEventListener('pause',()=>{stopFrame()});
 audio.addEventListener('waiting',()=>{if(!audio.paused)status('Cargando audio…')});
 audio.addEventListener('ended',()=>{ended=true;stopFrame();renderLine(activeLines.length-1,true);$('finish').hidden=false;status('')});
 audio.addEventListener('error',()=>{if(!activeSong)return;audioFailed=true;seek.disabled=true;status('No se pudo cargar la canción. Comprueba tu conexión y toca reproducir para reintentar.');$('manual-controls').hidden=false;stopFrame()});
 window.addEventListener('pagehide',()=>audio.pause());
 // Expose pure helpers to smoke tests without a build system.
 window.GiftPlayerTest = {validStarts,findLine,resolveTiming,getState:()=>({screen,activeSong:activeSong?.id,rendered,sceneIndex,timed,audioFailed})};
})();
