const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const A=require('../assets/warehouse-data.js');
const B=require('../assets/warehouse-to-data.js');
const I=require('../assets/warehouse-compare.js');
assert.deepEqual(B.counts,[2,3,5]);
assert.equal(I.end(B),8100);
assert.equal(I.total(B),55.5);
assert.deepEqual(B.scenario.map((v,i)=>v*B.counts[i]),[4,16.5,35]);
assert.equal(I.sum(B.scenario.map((v,i)=>v*B.counts[i])),I.total(B));
assert.equal(I.sum(B.cost.at(-1).slice(1)),I.total(B));
assert.deepEqual(B.completion.at(-1).slice(1),B.counts);
assert.deepEqual([0,1,2].map(i=>I.last(B,i)),[1500,6300,8100]);
assert.equal(I.first(B,2),2700);
assert.deepEqual([0,1,2].map(i=>I.avg(B,i).toFixed(2)),['18.52','37.04','88.89']);
assert.equal((I.total(A)-I.total(B)).toFixed(2),'75.00');
assert.equal(I.reduction(I.end(A),I.end(B)).toFixed(2),'73.27');
assert.equal(I.reduction(I.total(A),I.total(B)).toFixed(2),'57.47');
for(const m of ['as','to','compare'])for(let r=0;r<6;r++){
 const p=I.insight(A,B,r,m);assert.ok(p[0].length>40&&p[1].length>25);
}
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const id of ['warehouse-redesign','warehouse-to','warehouse-compare']){
 assert.ok(html.includes('id="'+id+'"'));assert.ok(html.includes('data-workspace-route="'+id+'"'));
}
for(const m of html.matchAll(/(?:href|src|data-sales-image)="(\.\/assets\/02\.Warehouse\/TO-BE_Warehouse\/[^"]+)"/g)){
 assert.ok(fs.existsSync(path.join(root,decodeURIComponent(m[1]))),m[1]);
}
assert.equal((html.match(/data-warehouse-to-insight="/g)||[]).length,6);
console.log('Warehouse TO-BE reconciliation, comparison and asset links passed.');
