// The things that changed in the view this round, tried in a real page.
import { open, wait } from './cdp.mjs';
const team='bela.blade,nela.dagger,orel.crossbow.quiver,iva.dagger,marin', out=[]; let bad=0; const ok=(n,v,more='')=>{ if(!v) bad++; out.push(`${v?'ok  ':'FAIL'} ${n} ${more}`); };
const page=async()=>{ const b=await open(`http://localhost:5317/?map=yard&nohelp&fast&seed=3&team=${team}`); for(let i=0;i<60&&!(await b.js('!!window.yard').catch(()=>false));i++) await wait(100); return b; };
const idle=async(b)=>{ await wait(120); for(let i=0;i<300&&await b.js('yard.busy');i++) await wait(60); await wait(80); };
const set=(b,f)=>b.js(`(()=>{const w=structuredClone(yard.world);const P=(id)=>w.people.find(p=>p.id===id);(${f})(w,P);yard.world=w})()`);
const card=(b,id)=>b.js(`(()=>{const e=document.querySelector('.man[data-id=${id}]').getBoundingClientRect();return {x:e.x+30,y:e.y+40}})()`);
const tip=(b)=>b.js("document.querySelector('#tip').innerText"), log=(b)=>b.js("document.querySelector('#log').innerText");
const at=async(b,x,y,dy=0)=>{ await b.js(`yard.scene.look({x:${x},y:${y}},true)`); await wait(150); const p=await b.js(`yard.scene.screen({x:${x},y:${y}},0)`); return {x:p.x,y:p.y-dy}; };
await Promise.all([
 async()=>{ const b=await page(); // carrying, bleeding, portraits
  await set(b,`(w,P)=>{P('iva').condition='down';P('iva').health=0;P('iva').roundsLeft=1;P('iva').x=P('nela').x;P('iva').y=P('nela').y;P('nela').low=false;P('nela').concentration=100}`);
  await b.key('2'); await b.key('a'); const c=await card(b,'iva'); await b.move(c.x,c.y); await wait(100); ok('portrait shows the price', /Bandage: Iva/.test(await tip(b))); await b.click(c.x,c.y); await idle(b); ok('portrait is a target', await b.js("yard.world.people.find(p=>p.id==='iva').stable"));
  await b.key('3'); const cb=await card(b,'bela'); await b.click(cb.x,cb.y); ok('portrait still chooses', await b.js("document.querySelector('.man[data-id=bela]').getAttribute('aria-pressed')")==='true');
  await b.key('2'); await b.key('u'); await b.click(c.x,c.y); await idle(b); const t=await b.js("document.querySelector('.man[data-id=nela] span').innerText"); ok('card of a carrier', t==='carries Iva', t);
  ok('no text hangs out of a card', await b.js("[...document.querySelectorAll('.man span')].every(e=>e.scrollHeight<=e.clientHeight+1)")); ok('errors', !b.errors.length, b.errors.join()); b.close(); },
 async()=>{ const b=await page(); // standing up is part of the order, and the hint stays fresh
  await set(b,`(w,P)=>{P('feri').x=14;P('feri').y=15;P('nela').x=13;P('nela').y=15;P('nela').low=true;P('nela').concentration=100;P('marin').x=5}`);
  await b.key('2'); const p=await at(b,14,15,25); await b.move(p.x,p.y); await wait(120); const h=await tip(b); ok('strike while low says so', /Includes standing up/.test(h)&&/25 stamina, 36 concentration/.test(h), h.replace(/\n+/g,' / ')); await b.click(p.x,p.y); await idle(b);
  const hp=await b.js("yard.world.people.find(p=>p.id==='feri').health"); ok('strike happened', hp<100, hp); const q=await tip(b); ok('hint is fresh', q.includes(`Health ${hp} of`), q.replace(/\n+/g,' / ')); ok('errors', !b.errors.length, b.errors.join()); b.close(); },
 async()=>{ const b=await page(); // long walks
  await set(b,`(w,P)=>{for(const p of w.people) if(p.faction!=='team'){p.condition='down';p.health=0;p.stable=true}}`);
  await b.key('4'); const r0=await b.js('yard.world.round'), p=await at(b,32,24); await b.move(p.x,p.y); await wait(120); await b.click(p.x,p.y); await idle(b); await wait(300); await idle(b); const e=await b.js("(()=>{const p=yard.world.people.find(p=>p.id==='iva');return [p.x,p.y,yard.world.round]})()"); ok('one click walks the whole way', e[0]===32&&e[1]===24&&e[2]>r0, e.join());
  await set(b,`(w,P)=>{P('lev').condition='able';P('lev').health=100;P('lev').x=24;P('lev').y=16;P('iva').x=10;P('iva').y=22;P('bela').x=13}`); await b.js('0'); const k=await b.js("(()=>{const w=yard.world;return Object.keys(w.known.team)})()"); await b.key('4'); const q=await at(b,30,22+0); await b.move(q.x,q.y); await wait(100); ok('not with a known enemy about', !/longer/.test(await tip(b)), k.join()); const r=await b.js('yard.world.round'); await b.click(q.x,q.y); await idle(b); ok('no round passes then', await b.js('yard.world.round')===r); ok('errors', !b.errors.length, b.errors.join()); b.close(); },
 async()=>{ const b=await page(); // a shot by somebody nobody sees
  await set(b,`(w,P)=>{for(const p of w.people) if(p.faction==='team'&&p.id!=='bela'){p.condition='down';p.stable=true;p.health=0;p.x=2;p.y=2+w.people.indexOf(p)} P('bela').x=24;P('bela').y=22;P('bela').low=false;for(const i of ['amel','lev','toma','cezin']){P(i).condition='down';P(i).health=0;P(i).stable=true} P('feri').x=24;P('feri').y=35;P('feri').low=false;P('feri').prepared={kind:'overwatch',at:{x:23,y:22},radius:2};const c=w.things.find(t=>t.kind==='crate');c.x=24;c.y=34;delete w.known.team.feri;w.things=w.things.filter(t=>!(t!==c&&t.x>=22&&t.x<=26&&t.y>22&&t.y<36))}`);
  const s=await b.js(`(()=>{const w=yard.world;return w.people.filter(p=>p.condition==='able').map(p=>p.id).join()})()`); ok('set up', s==='bela,feri', s); await b.key('1'); const p=await at(b,23,22); await b.move(p.x,p.y); await b.click(p.x,p.y); await idle(b); const l=await log(b); ok('an unseen shot is reported', /A bolt, from the south/.test(l), l.replace(/\n+/g,' / ').slice(-200)); ok('errors', !b.errors.length, b.errors.join()); b.close(); },
].map((f)=>f().catch(e=>{bad++;out.push('FAIL '+e.message)})));
console.log(out.join('\n')); console.log(bad?`${bad} FAILED`:'all fine'); process.exit(bad?1:0);
