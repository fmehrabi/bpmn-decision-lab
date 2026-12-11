/* Run the actual browser module against a minimal DOM to exercise insight state and generated charts. */
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const D=require('../assets/sales-data.js'),I=require('../assets/sales-insights.js');
function element(dataset={}){return {dataset,innerHTML:'',textContent:'',value:'',hidden:false,style:{},attrs:{},classList:{contains:()=>false,toggle(){}},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},addEventListener(k,f){(this.events??={})[k]=f},focus(){},scrollIntoView(){},querySelector(){return null},closest(){return null}}}
const ids=new Map(), get=id=>{if(!ids.has(id))ids.set(id,element());return ids.get(id);};
get('sales-cost-slider').value='10';
const original=Array.from({length:12},(_,i)=>element({insightReport:String(i%6),insightMode:i<6?'as':'to'}));
const toggles=['study','discovery'].map(learningMode=>element({learningMode})),modes=['as','to','compare'].map(dashboardMode=>element({dashboardMode}));
const options=Array.from({length:6},(_,i)=>element({en:'Report '+i,fa:'گزارش '+i}));
const handlers={},doc={documentElement:{lang:'en',dataset:{}},getElementById:get,querySelectorAll(sel){return sel==='[data-insight-report]'?original:sel==='[data-learning-mode]'?toggles:sel==='[data-dashboard-mode]'?modes:sel==='#sales-report-select option'?options:[];},addEventListener(k,f){(handlers[k]??=[]).push(f)}};
const observers=[];class MutationObserver{constructor(fn){this.fn=fn}observe(el,opts){observers.push({el,opts,fn:this.fn})}}
const store=new Map(),localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
const ctx={SALES_DATA:D,SALES_INSIGHTS:I,document:doc,localStorage,MutationObserver,matchMedia:()=>({matches:true}),performance:{now:()=>0},setInterval:()=>1,clearInterval(){}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../assets/sales-lab.js'),'utf8'),ctx);
function click(dataset,tag='button'){const el=element(dataset);el.closest=()=>null;for(const f of handlers.click)f({target:{closest(sel){if(sel==='button,a')return tag==='button'||tag==='a'?el:null;return el;}}});}
assert.ok(get('sales-chart-insight').innerHTML.includes('Managerial insight'));assert.ok(get('sales-chart').innerHTML.includes('data-hotspot='));
for(let r=0;r<6;r++){get('sales-report-select').events.change({target:{value:String(r)}});for(const m of ['as','to','compare']){click({dashboardMode:m});assert.ok(get('sales-chart').innerHTML.includes('data-hotspot='));assert.ok(get('sales-chart-insight').innerHTML.includes('Interpretation'));}}
click({learningMode:'discovery'});assert.equal(doc.documentElement.dataset.salesLearning,'discovery');assert.equal(store.get('bpmn-sales-learning'),'discovery');assert.ok(!get('sales-chart-insight').innerHTML.includes('insight-fields'));assert.ok(original.every(el=>!el.innerHTML.includes('insight-fields')));assert.ok(!get('sales-connected').innerHTML.includes('insight-network-body'));assert.ok(get('sales-chart-insight').innerHTML.includes('Reflection'));
click({insightReveal:'compare:5'});assert.ok(get('sales-chart-insight').innerHTML.includes('insight-fields'));click({insightReveal:'compare:5'});assert.ok(!get('sales-chart-insight').innerHTML.includes('insight-fields'));
click({insightReveal:'as:0'});assert.ok(original[0].innerHTML.includes('insight-fields'));assert.ok(!original[6].innerHTML.includes('insight-fields'));
click({insightReveal:'connected:0'});assert.equal((get('sales-connected').innerHTML.match(/insight-network-body/g)||[]).length,1);
get('sales-report-select').events.change({target:{value:'3'}});click({hotspot:'2'});assert.ok(get('sales-chart-insight').innerHTML.includes('04:19:57'));assert.ok(get('sales-chart-insight').innerHTML.includes('data-insight-point="2" aria-pressed="true"'));
doc.documentElement.lang='fa';observers.find(o=>o.el===doc.documentElement).fn();assert.ok(get('sales-chart-insight').innerHTML.includes('دریچه تحلیل'));assert.ok(!get('sales-chart-insight').innerHTML.includes('insight-fields'));click({learningMode:'study'});assert.ok(get('sales-chart-insight').innerHTML.includes('بینش مدیریتی'));assert.ok(original.every(el=>el.innerHTML.includes('insight-fields')));
console.log('Interactive insight state, 18 chart combinations, reveals, hotspots and Persian switch passed.');
