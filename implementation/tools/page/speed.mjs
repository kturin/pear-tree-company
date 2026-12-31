// How long each place takes from the click to the first picture, in milliseconds: node speed.mjs
import { open, wait } from './cdp.mjs';
for (const map of ['camp', 'weigh', 'yard', 'fair', 'lodge', 'inn', 'ice']) { const b = await open('about:blank', { w: 1600, h: 1000 }); const t = performance.now(); await b.send('Page.navigate', { url: `http://localhost:5317/?map=${map}&nohelp&fast` }); while (!(await b.js('!!(window.yard || window.camp)').catch(() => false))) await wait(20); console.log(map, Math.round(performance.now() - t), b.errors.join()); b.close(); }
