'use strict';
(() => {
 const $=id=>document.getElementById(id), songs=window.SONGS, audio=$('cal-audio'), base=window.TIMING_OVERRIDES||{};
 let song=null, current=0, inputs=[], records=[], drafts={};
 function read(id){try{return JSON.parse(localStorage.getItem('bubu-timing:'+id)||'null')}catch{return null}}
 function state(){return {starts:inputs.map(x=>x.value===''?null:Number(x.value)),offset:Number($('offset').value)||0}}
 function valid(s){return s&&Array.isArray(s.starts)&&s.starts.every((x,i)=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&(!i||x>s.starts[i-1]))&&Number.isFinite(s.offset)}
 function inform(m){$('cal-status').textContent=m}
 function count(){const s=state();const n=s.starts.filter(x=>typeof x==='number'&&Number.isFinite(x)).length;inform(song.title+' · verso '+(current+1)+'/'+inputs.length+' · '+n+' marcas de tiempo.')}
 function setCurrent(i,go=false){
  current=Math.max(0,Math.min(inputs.length-1,i));records.forEach((row,j)=>row.classList.toggle('active',j===current));
  if(go&&inputs[current].value!==''&&audio.readyState>=1)audio.currentTime=Math.min(audio.duration,Math.max(0,+inputs[current].value));
  records[current]?.scrollIntoView({block:'nearest'});count()
 }
 songs.forEach(s=>{const opt=document.createElement('option');opt.value=s.id;opt.textContent=s.title+' — '+s.artist;$('choose').append(opt)});
 function select(){
   if(song&&inputs.length)drafts[song.id]=state();
   song=songs.find(s=>s.id===$('choose').value);current=0;
   const st=drafts[song.id]||read(song.id)||base[song.id]||{starts:song.lyrics.map(x=>x.start),offset:song.offset||0};
   $('offset').value=st.offset??0;inputs=[];records=[];const frag=document.createDocumentFragment();
   song.lyrics.forEach((line,i)=>{const row=document.createElement('tr'), id=document.createElement('td'), lyric=document.createElement('td'), time=document.createElement('td'), input=document.createElement('input'), translation=document.createElement('span');
     id.textContent=line.id;lyric.textContent=line.it;translation.textContent=line.es;lyric.append(translation);
     input.type='number';input.min='0';input.step='.01';input.value=st.starts[i]??'';input.setAttribute('aria-label','Tiempo del verso '+line.id);time.append(input);
     input.addEventListener('change',count);input.addEventListener('focus',()=>setCurrent(i));row.addEventListener('click',e=>{if(e.target!==input)setCurrent(i,true)});
     row.append(id,lyric,time);frag.append(row);inputs.push(input);records.push(row)});
   $('rows').replaceChildren(frag);audio.pause();
   audio.src=song.audio;audio.load();setCurrent(0)
 }
 function mark(){
  if(audio.readyState<1){inform('Espera a que cargue la canción antes de marcar.');return}
  inputs[current].value=audio.currentTime.toFixed(2);setCurrent(Math.min(current+1,inputs.length-1));
 }
 function save(){
  const s=state();if(!valid(s)){inform('Completa los tiempos faltantes y comprueba que cada inicio sea estrictamente posterior al anterior.');return false}
  if(Number.isFinite(audio.duration)&&s.starts.at(-1)>=audio.duration){inform('La última marca debe ser anterior al final del audio.');return false}
  drafts[song.id]=s;
  try{localStorage.setItem('bubu-timing:'+song.id,JSON.stringify(s));inform('Guardado en este navegador. Exporta para incluirlo en el ZIP.')}catch{inform('No se pudo usar almacenamiento local. Exporta los tiempos.')}
  return true
 }
 function exportAll(){
  drafts[song.id]=state();const all={...base};
  for(const s of songs){const v=drafts[s.id]||read(s.id)||base[s.id];if(v&&v.starts?.length===s.lyrics.length&&valid(v))all[s.id]=v}
  if(!Object.keys(all).length){inform('No hay un conjunto de marcas completo para exportar.');return}
  const blob=new Blob(['window.TIMING_OVERRIDES = '+JSON.stringify(all,null,2)+';\n'],{type:'text/javascript'}), url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url;a.download='timing-overrides.js';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);inform('Exportación preparada. Sustituye data/timing-overrides.js por el archivo descargado. Las canciones incompletas no se exportan.');
 }
 $('choose').addEventListener('change',select);$('mark').addEventListener('click',mark);$('back').addEventListener('click',()=>setCurrent(current-1,true));$('forward').addEventListener('click',()=>setCurrent(current+1,true));$('save').addEventListener('click',save);$('export').addEventListener('click',exportAll);
 $('import').addEventListener('change',async()=>{try{const f=$('import').files[0];if(!f)return;const data=JSON.parse((await f.text()).replace(/^window\.TIMING_OVERRIDES\s*=\s*/,'').replace(/;\s*$/,''));let n=0;for(const s of songs){const v=data[s.id];if(v?.starts?.length===s.lyrics.length&&valid(v)){drafts[s.id]=v;n++;try{localStorage.setItem('bubu-timing:'+s.id,JSON.stringify(v))}catch{}}}inputs=[];select();inform('Importadas '+n+' canciones válidas.')}catch{inform('Archivo de tiempos inválido.')}});
 audio.addEventListener('error',()=>inform('No se pudo cargar el audio incluido. Revisa que exista en la carpeta de la canción.'));
 window.addEventListener('keydown',ev=>{if(['INPUT','SELECT','BUTTON','TEXTAREA'].includes(document.activeElement?.tagName))return;if(ev.key.toLowerCase()==='m'){ev.preventDefault();mark()}else if(ev.code==='Space'){ev.preventDefault();if(audio.paused)audio.play().catch(()=>{});else audio.pause()}});
 select();
})();
