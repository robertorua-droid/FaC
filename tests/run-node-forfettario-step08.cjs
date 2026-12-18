const fs=require('fs');
const vm=require('vm');
const path=require('path');
const root=path.resolve(__dirname,'..');
const result=[];
const h={
 test(name, fn){try{fn();result.push({status:'PASS',name})}catch(e){result.push({status:'FAIL',name,error:e.message})}},
 assertEqual(a,b,msg){if(a!==b) throw new Error(msg||`atteso ${b}, ricevuto ${a}`)},
 assertDeepEqual(a,b,msg){if(JSON.stringify(a)!==JSON.stringify(b)) throw new Error(msg||`atteso ${JSON.stringify(b)}, ricevuto ${JSON.stringify(a)}`)},
 assertTrue(a,msg){if(a!==true) throw new Error(msg||`atteso true, ricevuto ${a}`)},
 assertFalse(a,msg){if(a!==false) throw new Error(msg||`atteso false, ricevuto ${a}`)},
 assertApprox(a,b,e,msg){if(Math.abs(a-b)>(e??0.000001)) throw new Error(msg||`atteso ${b}, ricevuto ${a}`)},
 assertIncludes(a,b,msg){if(!String(a).includes(String(b))) throw new Error(msg||`manca ${b}`)},
 run(){ }
};
const env={window:{TestHarness:h,ForfettarioCalc:require('../js/features/tax/forfettario-calc.js')},console};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'forfettario-calc.spec.js'),'utf8'),env);
for(const r of result) console.log(r.status,r.name,r.error||'');
console.log(`TEST RISULTATO ${result.filter(r=>r.status==='PASS').length} PASS, ${result.filter(r=>r.status==='FAIL').length} FAIL`);
process.exitCode=result.some(r=>r.status==='FAIL')?1:0;
