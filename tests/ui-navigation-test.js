/* Verify shared page/language fade behavior without browser dependencies. */
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname,'../assets/app.js'),'utf8');
async function run(reduced) {
  const pageIds=['cases',...Array.from({length:10},(_,i)=>'case-'+String(i+1).padStart(2,'0'))];
  const focus=[];
  const pages=pageIds.map(id=>({id,hidden:false,querySelector:()=>({focus:()=>focus.push(id)})}));
  const transitions=[], pending=[], events={}, docEvents={}, store=new Map();
  const attrs=new Map(), classes=new Set();
  const content={dir:'ltr',style:{},querySelectorAll:()=>pages,
    classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)},
    setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k),
    animate:(frames,options)=>{
      transitions.push({frames,options});
      let resolve;
      const finished=new Promise(r=>{resolve=r;});
      pending.push(resolve);
      return {finished,cancel(){}};
    }
  };
  const buttons=['fa','en'].map(lang=>({dataset:{setLang:lang},pressed:null,
    setAttribute(k,v){this.pressed=v;},addEventListener(k,fn){this.click=fn;}}));
  const location={hash:''};
  const document={documentElement:{},getElementById:()=>content,
    querySelectorAll:()=>buttons,addEventListener:(k,fn)=>docEvents[k]=fn};
  let scrolls=0;
  const window={matchMedia:()=>({matches:reduced}),scrollTo:()=>scrolls++,addEventListener:(k,fn)=>events[k]=fn};
  const history={pushState:(_a,_b,hash)=>{location.hash=hash;}};
  vm.runInNewContext(src,{document,window,history,location,localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}});
  const tick=()=>new Promise(r=>setImmediate(r));
  const step=async()=>{if(!reduced){assert.ok(pending.length);pending.shift()();}await tick();};
  const active=()=>pages.filter(p=>!p.hidden).map(p=>p.id);
  const clickRoute=route=>{const link={target:'',getAttribute:()=> '#'+route,hasAttribute:()=>false};docEvents.click({button:0,target:{closest:()=>link},preventDefault(){}});};
  assert.deepEqual(active(),['cases']);
  assert.equal(document.documentElement.lang,'en');
  clickRoute('case-02');
  if(!reduced)assert.deepEqual(active(),['cases']);
  await step();
  assert.deepEqual(active(),['case-02']);
  await step();
  assert.equal(focus.at(-1),'case-02');
  assert.equal(classes.size,0);
  buttons[0].click();
  if(!reduced)assert.equal(content.dir,'ltr');
  await step();
  assert.equal(content.dir,'rtl');
  assert.equal(document.documentElement.dir,'ltr');
  assert.equal(buttons[0].pressed,'true');
  await step();
  assert.equal(scrolls,1);
  clickRoute('case-01');
  // Coalesce a second language request during the route fade.
  buttons[1].click();
  await step();
  if(reduced)await tick();
  assert.deepEqual(active(),['case-01']);
  assert.equal(content.dir,'ltr');
  await step();
  location.hash='#home';events.popstate();events.hashchange();
  await step();await step();
  assert.deepEqual(active(),['cases']);
  assert.equal(content.style.opacity,'');
  assert.equal(attrs.has('aria-busy'),false);
  assert.equal(classes.size,0);
  assert.equal(reduced?transitions.length===0:transitions.length===8,true);
}
(async()=>{await run(false);await run(true);console.log('UI fade navigation tests passed.');})().catch(err=>{console.error(err);process.exitCode=1;});
