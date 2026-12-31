// Lines of the last turn, places in the log, and who could be hit.
import { open, wait } from './cdp.mjs'; const out=[]; let bad=0; const ok=(n,v,m='')=>{if(!v)bad++;out.push(`${v?'ok  ':'FAIL'} ${n} ${m}`)};
const b=await open('http://localhost:5317/?map=yard&nohelp&fast&seed=12&team=bela.blade,nela.dagger,orel.crossbow.quiver');for(let i=0;i<80&&!(await b.js('!!window.yard').catch(()=>false));i++)await wait(100);await wait(200);
const idle=async()=>{await wait(150);for(let i=0;i<300&&await b.js('yard.busy');i++)await wait(50);await wait(150)};
const at=async(x,y,dy=0)=>{await b.js(`yard.scene.look({x:${x},y:${y}},true)`);await wait(150);const p=await b.js(`yard.scene.screen({x:${x},y:${y}},0)`);return {x:p.x,y:p.y-dy}};
const tip=()=>b.js("document.querySelector('#tip').innerText");
let p;
await b.js("(()=>{const w=structuredClone(yard.world);w.people.find(p=>p.id==='cezin').weapon.jammed=false;yard.world=w})()");await b.key('e');await idle();
const t=await b.js("yard.scene.traces.map(t=>({n:t.n,ours:t.ours,from:t.from??null,dir:t.dir??null,what:t.what}))");ok('lines after the turn of the others',t.some(q=>q.ours&&q.n>0&&(q.from||q.dir!==null)),JSON.stringify(t));
const l=await b.js("(()=>{const e=[...document.querySelectorAll('#log .harm.link')].at(-1);e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+50,y:r.y+7}})()");await b.move(l.x,l.y);await wait(100);ok('a line in the log shows its place',await b.js("!!yard.scene.overlay.event&&yard.scene.overlay.event.n>0"));await b.move(400,300);await wait(100);ok('and lets go of it',await b.js("!yard.scene.overlay.event"));
await b.key('1');await b.key('c');await idle();ok('the first order puts the lines away',await b.js("yard.scene.traces.length")===0);ok('errors',!b.errors.length,b.errors.join());b.close();
console.log(out.join('\n'));console.log(bad?`${bad} FAILED`:'all fine');process.exit(bad?1:0);
