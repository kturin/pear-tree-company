// Every team size on every screen: nothing may hang out, overlap or disappear.
import { open, wait } from './cdp.mjs';
const SIZES = [[1024, 700], [1280, 720], [1440, 860], [1920, 1080], [2560, 1440]], IDS = ['bela', 'nela', 'orel', 'iva', 'marin'], KIT = { bela: 'blade.blanket.sausage', nela: 'dagger.crowbar.bottle', orel: 'crossbow.quiver.dagger.stone.brandy.stone.stone.stone.stone.stone', iva: 'dagger.rope.spikes.goose', marin: 'whistle.cards' };
const PROBE = `(()=>{const bad=[],W=innerWidth,H=innerHeight,r=e=>e.getBoundingClientRect(),vis=e=>{const q=r(e);return q.width>0&&q.height>0&&getComputedStyle(e).visibility!=='hidden'};
 const out=(sel)=>document.querySelectorAll(sel).forEach(e=>{if(!vis(e))return;const q=r(e);if(q.left<-1||q.top<-1||q.right>W+1||q.bottom>H+1)bad.push(sel+' outside '+[q.left,q.top,q.right,q.bottom].map(Math.round))});
 ['#team','#orders','#log','#corner','.man','.order','#end','#menu','#status','#bag','#shelf','#where','#map'].forEach(out);
 const over=(a,b)=>{const x=document.querySelector(a),y=document.querySelector(b);if(!x||!y||!vis(x)||!vis(y))return;const p=r(x),q=r(y);if(p.left<q.right-1&&q.left<p.right-1&&p.top<q.bottom-1&&q.top<p.bottom-1)bad.push(a+' over '+b)};
 [['#team','#orders'],['#orders','#log'],['#log','#corner'],['#grid','#status'],['#bag','#panel'],['#where','#shelf'],['#shelf','#panel'],['#where','#panel'],['#bag','#shelf']].forEach(p=>over(...p));
 const g=document.querySelector('#grid');if(g.scrollHeight>g.clientHeight+1)bad.push('orders cut off: '+g.scrollHeight+' in '+g.clientHeight+' '+g.className);
 const ends=r(g);document.querySelectorAll('#grid .order').forEach(e=>{const q=r(e);if(q.bottom>ends.bottom+1||q.right>ends.right+1)bad.push('order hidden: '+e.getAttribute('aria-label'))});
 document.querySelectorAll('.man').forEach(e=>{for(const c of e.querySelectorAll('b,span'))if(c.scrollWidth>c.clientWidth+1||c.scrollHeight>c.clientHeight+3)bad.push('text cut: '+c.textContent+' '+c.scrollWidth+'x'+c.scrollHeight+' in '+c.clientWidth+'x'+c.clientHeight)});
 const st=document.querySelector('#status');if(st.scrollHeight>st.clientHeight+3)bad.push('status cut '+st.scrollHeight+' in '+st.clientHeight);
 if(document.documentElement.scrollWidth>W)bad.push('page wider than the screen');
 return [...new Set(bad)]})()`;
const ONLY = process.argv[3]?.split(',').map(Number), PART = process.argv[2] ?? 'all'; let total = 0, seen = 0; const shots = new Set(process.argv.slice(2));
await Promise.all(SIZES.map(async ([w, h], k) => {
  await wait(k * 400); const b = await open('http://localhost:5317/?map=camp', { w, h }); await wait(700);
  const check = async (label) => { seen++; const bad = await b.js(PROBE); if (bad.length || b.errors.length) { total++; console.log(`${w}x${h} ${label}:`, bad.slice(0, 5).join(' | '), b.errors.splice(0).join(' ').slice(0, 200)); } };
  if (PART === 'all' || PART === 'camp') for (let n = 0; n <= 5; n++) { await b.js(`(()=>{camp.state.going=${JSON.stringify(IDS.slice(0, n))};camp.draw()})()`); await wait(60); await check(`camp ${n}`); for (let i = 1; i <= 5; i++) { await b.js(`document.querySelectorAll('#team .man')[${i - 1}].click()`); await wait(40); await check(`camp chosen ${i}`); } }
  for (const map of ['yard', 'fair', 'inn', 'ice', 'weigh', 'lodge']) for (let n = 1; n <= 5; n++) {
    if (PART !== 'all' && PART !== map) continue; if (map === 'weigh' && n !== 3) continue; if (map !== 'yard' && ![1, 3, 5].includes(n) || ONLY && !ONLY.includes(n)) continue;
    const team = IDS.slice(5 - n).map((i) => `${i}.${KIT[i]}`).join(',');
    await b.send('Page.navigate', { url: `http://localhost:5317/?map=${map}&nohelp&fast&seed=3&team=${team}` }); for (let i = 0; i < 60; i++) { await wait(120); if (await b.js('!!window.yard && yard.world.people.length>0').catch(() => false)) break; } await wait(150);
    for (let i = 1; i <= n; i++) { await b.key(String(i)); await wait(40); await check(`${map} ${n} person ${i}`); }
    await b.key('i'); await wait(60); await check(`${map} ${n} bag`); if (map === 'yard' && (n === 5 || n === 1)) await b.shot(`ui-${n}-${w}`); await b.key('i');
    // Carrying, bleeding, limping, empty and jammed: the longest things a card has to say.
    if (n > 1) { await b.js(`(()=>{const w=structuredClone(yard.world),t=w.people.filter(p=>p.faction==='team');const d=t[t.length-1];d.condition='down';d.health=0;d.roundsLeft=2;d.low=true;t[0].carries=d.id;d.x=t[0].x;d.y=t[0].y;t[0].low=false;if(t[1]!==d){t[1].legHurt=true;t[1].low=true;if(t[1].weapon)t[1].weapon.unloaded=1}if(t[2]&&t[2]!==d&&t[2].weapon){t[2].weapon.jammed=true;t[2].low=true;t[2].legHurt=true}yard.world=w})()`); await wait(60); { await check(`${map} ${n} in trouble`); const cut = await b.js("[...document.querySelectorAll('.man span')].filter(e=>e.scrollHeight>e.clientHeight+1).map(e=>e.innerText).join()"); if (cut) { total++; console.log(`${w}x${h} ${map} ${n} card text cut: ${cut}`); } } if (map === 'yard' && n === 5 && w === 1024) await b.shot('trouble-1024'); }
  }
  b.close();
}));
console.log(`${seen} states looked at, ${total} with problems`);
