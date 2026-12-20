const assert=require('node:assert/strict');
const D=require('../assets/warehouse-data.js');
const I=require('../assets/warehouse-insights.js');
assert.equal(D.counts.reduce((a,b)=>a+b,0),10);
assert.equal(I.total(D),130.5);
assert.equal(I.end(D),30300);
assert.equal(I.first(D,2),26100);
assert.equal(I.last(D,0),10200);
assert.equal(I.last(D,1),20700);
assert.equal(I.last(D,2),30300);
assert.equal(I.avg(D,0).toFixed(2),'96.53');
assert.equal(I.avg(D,1).toFixed(2),'9.90');
assert.equal(I.avg(D,2).toFixed(2),'23.76');
assert.deepEqual(D.scenario.map((v,i)=>v*D.counts[i]),[16,34.5,80]);
assert.equal(D.activity.reduce((a,b)=>a+b,0),D.scenario.reduce((a,v,i)=>a+v*D.counts[i],0));
for(let r=0;r<6;r++){const x=I.report(D,r);for(const k of ['observation','interpretation','managerial'])assert.ok(x[k][0].length>40&&x[k][1].length>30);}
assert.equal(I.connected(D).length,3);
console.log('Warehouse AS-IS data, reconciliation and bilingual insights passed.');
