// No dependencies. Run with Node: node tests/verify.cjs
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const ctx={window:{}};vm.createContext(ctx);vm.runInContext(read('data/songs.js'),ctx);
const songs=ctx.window.SONGS, ids=new Set();assert.equal(songs.length,6);
let scenes=0, lines=0;
for(const song of songs){
 assert(!ids.has(song.id));ids.add(song.id);assert(song.dedication.length>40);assert.equal(song.scenes.length,4);
 assert(song.scenes.every((s,i)=>s.through>0&&(!i||s.through>song.scenes[i-1].through)));assert.equal(song.scenes.at(-1).through,song.lyrics.length);
 song.scenes.forEach(({image})=>{assert(fs.existsSync(path.join(root,song.imageBase,image)),song.id+image);assert.equal(image.slice(-5),'.webp');scenes++});
 song.lyrics.forEach((x,i)=>{assert.equal(x.id,i+1);assert(x.it&&x.es);lines++});
 assert(song.lyrics.every((x,i)=>Number.isFinite(x.start)&&x.start>=0&&(!i||x.start>song.lyrics[i-1].start)));
 assert(Number.isFinite(song.expectedDuration)&&song.expectedDuration>song.lyrics.at(-1).start);
 const audioPath=path.join(root,song.audio);
 assert(fs.existsSync(audioPath),song.id+' audio missing');
 assert(fs.statSync(audioPath).size>100000,song.id+' audio too small');
}
assert.equal(scenes,24);assert.equal(songs[0].lyrics.length,50);assert.match(songs[0].lyrics[26].es,/mis padres/);
assert(!read('index.html').includes('type="file"'));
assert(!read('script.js').includes('local-file'));
for(const p of ['script.js','calibrar.js','data/songs.js','data/timing-overrides.js'])new vm.Script(read(p));
console.log('PASS:',songs.length,'songs,',lines,'bilingual pairs,',scenes,'valid scene paths, six MP3 files, ordered timing and JavaScript syntax.');
