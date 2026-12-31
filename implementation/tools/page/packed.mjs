import { open, wait } from './cdp.mjs';
const u = new URL('../../dist/pear-tree-company.html', import.meta.url).href;
await Promise.all([['a', ''], ['b', '?map=inn&nohelp'], ['c', '?map=fair&nohelp']].map(async ([n, q]) => { const b = await open(u + q); await wait(1500); console.log(n, await b.js('document.title+" "+(window.yard?yard.world.mission+" "+yard.world.people.length:Object.keys(camp.state.kits).length)'), 'errors', b.errors.length); if (n === 'a') await b.shot('title'); b.close(); }));
