/* Interactive sales learning lab. Recorded snapshots, not a simulator. */
(() => {
'use strict';
const D=SALES_DATA,$=id=>document.getElementById(id),sum=a=>a.reduce((s,v)=>s+v,0);
const lang=()=>document.documentElement.lang==='fa'?1:0,L=(en,fa)=>lang()?fa:en;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>'$'+Number(v).toFixed(2),pct=v=>Number(v).toFixed(2)+'%',clock=t=>[Math.floor(t/3600),Math.floor(t%3600/60),Math.floor(t%60)].map(v=>String(v).padStart(2,'0')).join(':');
const modes={as:'AS-IS',to:'TO-BE'},colors={as:'#b59180',to:'#789783'},seriesColors=['#77648e','#799985','#a98c65'];
const names=['Completion','Cost Per Flow Object','Cost Per Scenario','Queue Time','Resource Usage','Time Cost'];
const label=[['Completion','تکمیل سفارش‌ها'],['Cost per flow object','هزینه عناصر فرایند'],['Cost per scenario','هزینه سناریوها'],['Queue time','زمان صف'],['Resource usage','بهره‌برداری منابع'],['Time cost','انباشت هزینه']];
let mode='compare',report=0,time=0,timer=null,zoom=1,lastImageTrigger=null;
/* Insight Lens, evidence hotspots and discovery state. */
let learning='study';try{if(localStorage.getItem('bpmn-sales-learning')==='discovery')learning='discovery';}catch(_){}
const revealed=new Set(),activePoint=new Map(),I=SALES_INSIGHTS;
const insightKey=(r,k)=>k+':'+r;
function answerVisible(key){return learning==='study'||revealed.has(key);}
function insightButton(key,visible){return '<button type="button" class="sales-btn insight-reveal" data-insight-reveal="'+key+'" aria-expanded="'+visible+'">'+(visible?L('Hide analysis','پنهان کردن تحلیل'):L('Reveal analysis','مشاهده تحلیل'))+'</button>';}
const insightIcons=['01','02','03'];
function lens(r,k,original=false){
const key=insightKey(r,k),v=answerVisible(key),d=I.report(D,r,k),p=I.points(D,r,k),active=activePoint.get(key)??0;
const fields=[[L('Observation','مشاهده'),d.observation],[L('Interpretation','تفسیر'),d.interpretation],[L('Managerial insight','بینش مدیریتی'),d.managerial]];
return '<div class="insight-lens-inner"><header class="insight-heading"><span class="insight-lens-icon" aria-hidden="true">◎</span><div><h3>'+L('Insight Lens','دریچه تحلیل')+'</h3><small>'+L('Read evidence, interpret, decide','مشاهده، تفسیر، تصمیم')+'</small></div></header>'+
'<div class="insight-question"><small>'+L('Reflection','پرسش تأملی')+'</small><p>'+esc(d.question[lang()])+'</p></div>'+
(learning==='discovery'?insightButton(key,v):'')+
(v?'<div class="insight-fields">'+fields.map(([name,body],i)=>'<section><div class="insight-field-title"><span>'+insightIcons[i]+'</span><h4>'+esc(name)+'</h4></div><p>'+esc(body[lang()])+'</p></section>').join('')+'</div>':'<p class="insight-muted">'+L('Inspect the chart and formulate your interpretation before revealing the analysis.','ابتدا نمودار را بررسی کنید و برداشت خود را شکل دهید؛ سپس تحلیل را مشاهده کنید.')+'</p>')+
'<div class="insight-points"><h4>'+L(original?'Evidence points':'Explore chart hotspots',original?'نقاط مهم شواهد':'کاوش نقاط مهم نمودار')+'</h4><div class="insight-point-list">'+p.map((pt,i)=>'<button type="button" class="insight-point-button" data-insight-key="'+key+'" data-insight-point="'+i+'" aria-pressed="'+(i===active)+'"><span class="insight-number">'+(i+1)+'</span><span>'+esc(pt.label[lang()])+'</span></button>').join('')+'</div><div class="insight-point-detail" aria-live="polite"><strong dir="ltr">'+esc(p[active].value)+'</strong>'+(v?'<p>'+esc(p[active].explanation[lang()])+'</p>':'')+'</div></div></div>';
}
function renderOriginalInsights(){document.querySelectorAll('[data-insight-report]').forEach(el=>{el.innerHTML=lens(Number(el.dataset.insightReport),el.dataset.insightMode,true);});}
function renderConnected(){const el=$('sales-connected');el.innerHTML=I.connected(D).map((d,i)=>{const key='connected:'+i,v=answerVisible(key);return '<article class="insight-network-card"><div class="insight-network-title"><span class="insight-number">'+(i+1)+'</span><h3>'+esc(v?d.title[lang()]:L('Evidence challenge ','تمرین شواهد ')+(i+1))+'</h3></div><div class="insight-evidence-grid">'+d.evidence.map(e=>'<a class="insight-evidence-link" href="#sales-dashboard" data-sales-report="'+e.r+'" data-sales-mode="compare"><small>'+esc(e.label[lang()])+'</small><strong dir="ltr">'+esc(e.value)+'</strong><span>'+L('Open report','مشاهده گزارش')+' ↗</span></a>').join('')+'</div><div class="insight-question"><small>'+L('Reflection','پرسش تأملی')+'</small><p>'+esc(d.question[lang()])+'</p></div>'+(learning==='discovery'?insightButton(key,v):'')+(v?'<p class="insight-network-body">'+esc(d.body[lang()])+'</p>':'')+'</article>';}).join('');}
function updateLearning(){document.documentElement.dataset.salesLearning=learning;document.querySelectorAll('[data-learning-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.learningMode===learning)));renderOriginalInsights();renderConnected();renderDashboard();}
function updatePoint(key,i){activePoint.set(key,i);const [k,r]=key.split(':');document.querySelectorAll('[data-insight-report]').forEach(el=>{if(el.dataset.insightReport===r&&el.dataset.insightMode===k)el.innerHTML=lens(Number(r),k,true);});if(key===insightKey(report,mode)){$('sales-chart-insight').innerHTML=lens(report,mode);document.querySelectorAll('#sales-chart [data-hotspot]').forEach(el=>{const on=Number(el.dataset.hotspot)===i;el.classList.toggle('is-selected',on);el.setAttribute('aria-pressed',String(on));});}}
function chartPoint(i){const key=insightKey(report,mode);updatePoint(key,i);}
function hotspotButton(i){return '<button type="button" class="insight-chart-hotspot'+((activePoint.get(insightKey(report,mode))??0)===i?' is-selected':'')+'" data-hotspot="'+i+'" aria-pressed="'+((activePoint.get(insightKey(report,mode))??0)===i)+'" aria-label="'+esc(L('Evidence point ','نقطه شواهد ')+(i+1))+'">'+(i+1)+'</button>';}
function focusReplacement(container,selector){const el=container?.querySelector(selector);if(el)el.focus({preventScroll:true});}
document.addEventListener('click',e=>{
const el=e.target.closest('[data-learning-mode],[data-insight-reveal],[data-insight-point],[data-hotspot]');if(!el)return;
if(el.dataset.learningMode){learning=el.dataset.learningMode;revealed.clear();try{localStorage.setItem('bpmn-sales-learning',learning);}catch(_){}updateLearning();return;}
if(el.dataset.insightReveal){const key=el.dataset.insightReveal,container=el.closest('.insight-lens-inner,.insight-network-card')?.parentElement;if(revealed.has(key))revealed.delete(key);else revealed.add(key);renderOriginalInsights();renderConnected();$('sales-chart-insight').innerHTML=lens(report,mode);focusReplacement(container,'[data-insight-reveal="'+key+'"]');return;}
if(el.dataset.insightPoint!==undefined){const key=el.dataset.insightKey,i=Number(el.dataset.insightPoint),container=el.closest('.insight-lens-inner')?.parentElement;updatePoint(key,i);focusReplacement(container,'[data-insight-point="'+i+'"]');return;}
if(el.dataset.hotspot!==undefined)chartPoint(Number(el.dataset.hotspot));
});
document.addEventListener('keydown',e=>{const el=e.target.closest('g[data-hotspot]');if(el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();chartPoint(Number(el.dataset.hotspot));}});

const selected=()=>mode==='compare'?['as','to']:[mode];
const end=k=>D[k].completion.at(-1)[0],total=k=>sum(D[k].activity);
const avg=(k,i)=>{const a=D[k].resource;return a.slice(0,-1).reduce((s,r,j)=>s+(a[j+1][0]-r[0])*r[i+1]/D.capacity[i]*100,0)/end(k)};
const at=(rows,t)=>{let r=rows[0];for(const v of rows){if(v[0]>t)break;r=v}return r.slice(1)};
const asset=(k,n,e)=>'./assets/01.Sales/'+modes[k]+'/'+encodeURIComponent(modes[k]+'_'+n+'.'+e);
const legend=items=>'<div class="sales-chart-legend">'+items.map(([name,c])=>'<span><i class="sales-legend-dot" style="background:'+c+'"></i>'+esc(name)+'</span>').join('')+'</div>';
const kpi=(title,v,delta='')=>'<div class="sales-kpi"><small>'+esc(title)+'</small><strong dir="ltr">'+esc(v)+'</strong>'+(delta?'<span class="delta">'+esc(delta)+'</span>':'')+'</div>';
function summary(){
const metrics=[[L('Operating cost','هزینه عملیاتی'),money(total('as')),money(total('to')),'−46.0%'],[L('Batch completion','زمان تکمیل دسته'),clock(end('as')),clock(end('to')),'−40.0%'],[L('Cost per order','هزینه هر سفارش'),money(total('as')/20),money(total('to')/20),'−46.0%'],[L('Mean warehouse utilization','میانگین بهره‌برداری انبار'),pct(avg('as',0)),pct(avg('to',0)),'+'+(avg('to',0)-avg('as',0)).toFixed(2)+' pp']];
$('sales-summary').innerHTML=metrics.map(([n,a,b,d])=>kpi(n,mode==='compare'?a+' → '+b:mode==='as'?a:b,mode==='compare'?d:'')).join('');
}
function bars(labels,values,format){
const max=Math.max(1,...values.flat());return legend(selected().map(k=>[modes[k],colors[k]]))+labels.map((n,i)=>'<div class="sales-bar-row"><div class="insight-bar-label"><strong>'+esc(n)+'</strong>'+(()=>{const p=I.points(D,report,mode).findIndex(pt=>pt.row===i);return p<0?'':hotspotButton(p);})()+'</div>'+selected().map((k,j)=>{const v=values[j][i];return '<div class="sales-bar-line"><small>'+modes[k]+'</small><div class="sales-bar-track"><div class="sales-bar-fill" style="width:'+(v/max*100)+'%;background:'+colors[k]+'"></div></div><span class="sales-bar-value">'+esc(format(v))+'</span></div>'}).join('')+'</div>').join('');
}
function table(headers,rows){return '<details class="sales-data-table"><summary>'+L('View numerical data','نمایش داده‌های عددی')+'</summary><div class="case-table-wrap"><table class="case-table"><thead><tr>'+headers.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>';}
function lineChart(items,maxY,xmax,unit,marker=null,hotspots=false){
const W=760,H=260,x=t=>55+t/xmax*675,y=v=>218-v/maxY*190;
let svg='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(unit)+'" xmlns="http://www.w3.org/2000/svg"><g font-size="12" fill="#56525c">';
for(let i=0;i<=4;i++){const v=maxY*i/4;svg+='<path d="M55 '+y(v)+'H730" stroke="#e5e0dc" fill="none"/><text x="48" y="'+(y(v)+4)+'" text-anchor="end">'+Number(v.toFixed(1))+'</text>';}
for(let i=0;i<=4;i++){const t=xmax*i/4;svg+='<text x="'+x(t)+'" y="239" text-anchor="middle">'+(t/3600).toFixed(1)+'h</text>';}
svg+='</g>';
for(const it of items){const points=it.rows;let path='M'+x(points[0][0])+' '+y(points[0][1]);for(let i=1;i<points.length;i++){path+='H'+x(points[i][0])+'V'+y(points[i][1]);}if(points.at(-1)[0]<xmax)path+='H'+x(xmax);svg+='<path d="'+path+'" stroke="'+it.color+'" stroke-width="2.3" stroke-linejoin="round" fill="none" '+(it.dash?'stroke-dasharray="6 4"':'')+'/>';}
if(hotspots){const pts=I.points(D,report,mode);pts.forEach((pt,i)=>{(pt.events||[]).forEach(ev=>{const on=(activePoint.get(insightKey(report,mode))??0)===i,px=x(ev.t),py=y(ev.v);svg+='<g class="insight-svg-hotspot'+(on?' is-selected':'')+'" role="button" tabindex="0" data-hotspot="'+i+'" aria-pressed="'+on+'" aria-label="'+esc(L('Evidence point ','نقطه شواهد ')+(i+1)+' · '+pt.label[lang()]+' · '+modes[ev.mode])+'"><title>'+esc(pt.label[lang()]+' · '+clock(ev.t))+'</title><circle cx="'+px+'" cy="'+py+'" r="10"/><text x="'+px+'" y="'+(py+3.5)+'" text-anchor="middle">'+(i+1)+'</text></g>';});});}
if(marker!==null)svg+='<path d="M'+x(marker)+' 25V218" stroke="#34353d" stroke-dasharray="3 3"/>';
return legend(items.map(it=>[it.name,it.color]))+svg+'</svg>';
}
function lineItems(key,which,aggregate=false){
return which.flatMap(k=>{const rows=D[k][key];if(aggregate)return [{name:modes[k],color:colors[k],rows:rows.map(r=>[r[0],sum(r.slice(1))])}];const labels=key==='resource'?D.resources:D.scenarios;return labels.map((n,i)=>({name:modes[k]+' · '+n[lang()],color:seriesColors[i],dash:k==='to',rows:rows.map(r=>[r[0],key==='resource'?r[i+1]/D.capacity[i]*100:r[i+1]])}));});
}
function renderDashboard(){
summary();$('sales-report-select').value=String(report);
document.querySelectorAll('[data-dashboard-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.dashboardMode===mode)));
const ks=selected();let html='',labels,vals,format;
if(report===1||report===2||report===3){const key=report===1?'activity':report===2?'scenario':'queue';labels=(report===2?D.scenarios:D.tasks).map(x=>x[lang()]);vals=ks.map(k=>D[k][key]);format=report===3?clock:money;html=bars(labels,vals,format);html+=table([L('Item','عنوان'),...ks.map(k=>modes[k])],labels.map((n,i)=>[n,...vals.map(v=>format(v[i]))]));if(report===2)html+=table([L('Scenario','سناریو'),L('Orders','سفارش‌ها'),...ks.map(k=>modes[k]+' '+L('total','کل'))],labels.map((n,i)=>[n,D.counts[i],...ks.map(k=>money(D[k].scenario[i]*D.counts[i]))]));}
else if(report===4){labels=D.resources.map(x=>x[lang()]);vals=ks.map(k=>labels.map((_,i)=>avg(k,i)));html='<h3>'+L('Time-weighted mean utilization','میانگین وزنی زمانی بهره‌برداری')+'</h3>'+bars(labels,vals,pct)+table([L('Resource','منبع'),...ks.map(k=>modes[k])],labels.map((n,i)=>[n,...vals.map(v=>pct(v[i]))]));html+='<h3>'+L('Recorded resource usage over time','بهره‌برداری ثبت‌شده در زمان')+'</h3>'+lineChart(lineItems('resource',ks),100,Math.max(...ks.map(end)),L('Resource usage (%)','بهره‌برداری منابع (٪)'));}
else{const key=report===0?'completion':'cost',max=report===0?20:Math.max(...ks.map(total));html='<h3>'+L(report===0?'Cumulative completed orders':'Cumulative operating cost',report===0?'تعداد تجمعی سفارش‌های تعیین تکلیف‌شده':'هزینه عملیاتی تجمعی')+'</h3>'+lineChart(lineItems(key,ks,true),max,Math.max(...ks.map(end)),report===0?L('Orders','سفارش‌ها'):L('USD','دلار'),null,true);html+='<h3>'+L('By scenario','به تفکیک سناریو')+'</h3>'+lineChart(lineItems(key,ks),report===0?12:Math.max(...ks.flatMap(k=>D[k].cost.at(-1).slice(1))),Math.max(...ks.map(end)),label[report][lang()]);html+='<p class="sales-note">'+L('Solid lines: AS-IS. Dashed lines: TO-BE.','خط پیوسته: AS-IS؛ خط چین: TO-BE.')+'</p>';if(report===0){html+=table([L('Scenario','سناریو'),...ks.map(k=>modes[k]+' '+L('last completion','آخرین تکمیل'))],D.scenarios.map((n,i)=>[n[lang()],...ks.map(k=>clock(D[k].completion.find(r=>r[i+1]===D.counts[i])[0]))]));}}
$('sales-chart').innerHTML=html;$('sales-chart-insight').innerHTML=lens(report,mode);
$('sales-chart-links').innerHTML=ks.map(k=>'<a class="sales-btn" href="'+asset(k,names[report],'png')+'" target="_blank" rel="noopener">'+modes[k]+' · '+L('Original image','تصویر اصلی')+'</a><a class="sales-btn" href="'+asset(k,names[report],'xls')+'" download>'+modes[k]+' · XLS</a>').join('');
}
function fadeChart(fn){const el=$('sales-chart');if(matchMedia('(prefers-reduced-motion: reduce)').matches||!el.animate){fn();return}const a=el.animate([{opacity:.3},{opacity:1}],{duration:260});fn();}
const events=[...new Set(['as','to'].flatMap(k=>['completion','resource','cost'].flatMap(n=>D[k][n].map(r=>r[0]))))].sort((a,b)=>a-b);
function renderReplay(){
$('replay-time').value=String(time);$('replay-clock').textContent=clock(time);
$('replay-output').innerHTML=['as','to'].map(k=>{const done=at(D[k].completion,time),cost=at(D[k].cost,time),res=at(D[k].resource,time);return '<div class="sales-replay-card"><h3>'+modes[k]+'</h3><div class="sales-kpis">'+kpi(L('Completed','تعیین تکلیف‌شده'),sum(done)+'/20')+kpi(L('Recorded cost','هزینه ثبت‌شده'),money(sum(cost)))+'</div>'+D.scenarios.map((n,i)=>'<div class="sales-replay-unit"><small>'+esc(n[lang()])+' · '+done[i]+'/'+D.counts[i]+'</small><progress max="'+D.counts[i]+'" value="'+done[i]+'"></progress></div>').join('')+'<h4>'+L('Busy resource units','تعداد منابع مشغول')+'</h4>'+D.resources.map((n,i)=>'<div class="sales-replay-unit"><small>'+esc(n[lang()])+' · '+res[i]+'/'+D.capacity[i]+'</small><progress max="'+D.capacity[i]+'" value="'+res[i]+'"></progress></div>').join('')+'</div>'}).join('');
$('replay-chart').innerHTML=lineChart(lineItems('completion',['as','to'],true),20,60000,L('Completed orders','سفارش‌های تعیین تکلیف‌شده'),time);
$('replay-play').disabled=timer!==null;$('replay-pause').disabled=timer===null;
}
function stop(){if(timer!==null){clearInterval(timer);timer=null;}}
function setTime(v){time=Math.max(0,Math.min(60000,Math.floor(v)));renderReplay();}
function play(){if(timer!==null)return;if(time===60000)time=0;let previous=performance.now();timer=setInterval(()=>{if($('sales-replay').hidden){stop();renderReplay();return}const now=performance.now(),delta=(now-previous)/1000*Number($('replay-speed').value);previous=now;time=Math.min(60000,time+delta);if(time===60000)stop();renderReplay();},100);renderReplay();}
function whatif(){const v=Number($('sales-cost-slider').value),cost=213+20*v;$('sales-cost-value').textContent=money(v);$('sales-whatif-output').innerHTML=kpi(L('Total operating cost','هزینه عملیاتی کل'),money(cost))+kpi(L('Difference from AS-IS','تفاوت با AS-IS'),money(413-cost))+kpi(L('Cost reduction','کاهش هزینه'),((413-cost)/413*100).toFixed(1)+'%');}
const questions=[
{q:['Which activity has the largest reported queue in AS-IS?','کدام فعالیت در AS-IS بیشترین شاخص صف را دارد؟'],a:[['Validation','دریافت و بررسی اعتبار سفارش'],['Production','تولید'],['Dispatch','ارسال']],correct:0,f:['Validation: the reported queue is 7:05:00.','دریافت و بررسی اعتبار سفارش: شاخص صف گزارش‌شده ۷:۰۵:۰۰ است.']},
{q:['Where does the largest reported queue move after automation?','پس از اتوماسیون، بیشترین شاخص صف به کجا منتقل می‌شود؟'],a:[['Sales','فروش'],['Dispatch','ارسال'],['Production scheduling','زمان‌بندی تولید']],correct:1,f:['Dispatch reaches 4:19:57; downstream capacity remains unchanged.','ارسال به ۴:۱۹:۵۷ می‌رسد؛ ظرفیت پایین‌دست ثابت مانده است.']},
{q:['What is the operating cost saving for the 20-order batch?','صرفه‌جویی عملیاتی دسته ۲۰ سفارشی چقدر است؟'],a:[['$95','$95'],['$200','$200'],['$190','$190']],correct:2,f:['20 × ($10 − $0.50) = $190.','۲۰ × (۱۰ − ۰٫۵) = ۱۹۰ دلار.']},
{q:['Does a shorter total completion time mean every order completes sooner?','آیا کاهش زمان تکمیل کل به معنای تکمیل سریع‌تر تک‌تک سفارش‌هاست؟'],a:[['Yes','بله'],['Not necessarily','الزاماً خیر']],correct:1,f:['The first out-of-stock order finishes later in TO-BE.','اولین سفارش فاقد موجودی در TO-BE دیرتر تکمیل می‌شود.']},
{q:['Is the $190 saving net investment profit?','آیا صرفه‌جویی ۱۹۰ دلاری سود خالص سرمایه‌گذاری است؟'],a:[['Yes','بله'],['No, implementation costs are excluded','خیر، هزینه پیاده‌سازی لحاظ نشده است']],correct:1,f:['The model compares operating costs only.','مدل فقط هزینه‌های عملیاتی را مقایسه می‌کند.']}];
const answers={};
function quiz(){ $('sales-quiz').innerHTML=questions.map((q,i)=>'<div class="sales-quiz-item"><h3>'+(i+1)+'. '+esc(q.q[lang()])+'</h3>'+q.a.map((a,j)=>'<button type="button" class="sales-btn" data-quiz="'+i+'" data-answer="'+j+'" aria-pressed="'+(answers[i]===j)+'">'+esc(a[lang()])+'</button>').join('')+'<div class="feedback" aria-live="polite">'+(answers[i]===undefined?'':esc((answers[i]===q.correct?L('Correct. ','درست. '):L('Review the result. ','نتیجه را دوباره بررسی کنید. '))+q.f[lang()]))+'</div></div>').join('')+'<p>'+L('Score','امتیاز')+': '+questions.filter((q,i)=>answers[i]===q.correct).length+'/'+questions.length+'</p><button class="sales-btn" type="button" id="quiz-reset">'+L('Reset answers','بازنشانی پاسخ‌ها')+'</button>';}
const dialog=$('sales-image-dialog'),img=$('sales-large-image');
function setZoom(v){zoom=Math.max(1,Math.min(4,v));img.style.width=(zoom*100)+'%';}
function openImage(b){lastImageTrigger=b;img.src=b.dataset.salesImage;img.alt=b.getAttribute('aria-label')||L('Original report','گزارش اصلی');setZoom(1);dialog.showModal();}
function updateLang(){document.querySelectorAll('#sales-report-select option').forEach(o=>o.textContent=lang()?o.dataset.fa:o.dataset.en);updateLearning();renderReplay();whatif();quiz();}
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;if(b.dataset.dashboardMode){mode=b.dataset.dashboardMode;fadeChart(renderDashboard);}if(b.dataset.salesReport!==undefined){report=Number(b.dataset.salesReport);mode=b.dataset.salesMode;renderDashboard();if(b.classList.contains('insight-evidence-link')){const el=$('sales-report-select');el.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});el.focus({preventScroll:true});}}if(b.dataset.salesImage)openImage(b);if(b.dataset.costPreset!==undefined){$('sales-cost-slider').value=b.dataset.costPreset;whatif();}if(b.dataset.quiz!==undefined){const i=Number(b.dataset.quiz),j=Number(b.dataset.answer);answers[i]=j;quiz();$('sales-quiz').querySelector('[data-quiz="'+i+'"][data-answer="'+j+'"]').focus();}if(b.id==='quiz-reset'){Object.keys(answers).forEach(k=>delete answers[k]);quiz();$('quiz-reset').focus();}});
$('sales-report-select').addEventListener('change',e=>{report=Number(e.target.value);fadeChart(renderDashboard);});
$('sales-cost-slider').addEventListener('input',whatif);
$('replay-time').addEventListener('input',e=>{stop();setTime(Number(e.target.value));});
$('replay-play').addEventListener('click',play);$('replay-pause').addEventListener('click',()=>{stop();renderReplay();});$('replay-reset').addEventListener('click',()=>{stop();setTime(0);});
$('replay-next').addEventListener('click',()=>{stop();setTime(events.find(v=>v>time)??60000);});
$('replay-prev').addEventListener('click',()=>{stop();setTime(events.findLast(v=>v<time)??0);});
$('sales-zoom-in').addEventListener('click',()=>setZoom(zoom+.5));$('sales-zoom-out').addEventListener('click',()=>setZoom(zoom-.5));$('sales-zoom-fit').addEventListener('click',()=>setZoom(1));$('sales-image-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{if(lastImageTrigger)lastImageTrigger.focus();});
new MutationObserver(updateLang).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
new MutationObserver(()=>{if($('sales-replay').hidden){stop();renderReplay();}}).observe($('sales-replay'),{attributes:true,attributeFilter:['hidden']});
updateLang();
})();