// Step 13: verifica statica soltanto presentazionale, nessuna dipendenza da Firebase.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname,'..');
const js = fs.readFileSync(path.join(root,'js/ui/f24-register-render.js'),'utf8');
const css = fs.readFileSync(path.join(root,'css/style.css'),'utf8');
const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
let tests=0;
function test(name,check){check();tests++;console.log('✓',name)}
test('stesse chiavi e selettori modello luglio/novembre',()=>{assert.match(js,/data-season=\\?"jul/);assert.match(js,/data-season=\\?"nov/);assert.match(js,/function preset\(which\)/)});
test('descrizioni leggibili per entrambi i modelli',()=>{assert.match(js,/Modello estivo/);assert.match(js,/1ª rata e saldi/);assert.match(js,/Modello novembre/);assert.match(js,/2ª rata/)});
test('evidenziazione accessibile',()=>{assert.match(js,/aria-pressed/);assert.match(js,/highlightPreset\(which\)/);assert.match(js,/highlightPreset\(season\)/)});
test('CSS F24 localizzato',()=>{assert.match(css,/#f24-register-page \.f24-preset/);assert.match(css,/html\[data-theme="dark"\] #f24-register-page \.f24-preset/);assert.match(css,/#f24-register-page \.alert-info/)});
test('nuova versione e busting risorse',()=>{assert.match(html,/FAC - V\.13\.20_step 14/);assert.match(html,/style\.css\?v=13\.20-step14/);assert.match(html,/f24-register-render\.js\?v=13\.20-step14/)});
console.log(`F24 preset UI: ${tests} test superati`);
