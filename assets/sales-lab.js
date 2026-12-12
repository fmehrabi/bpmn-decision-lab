/* Interactive sales learning lab. Recorded snapshots, not a simulator. */
(() => {
'use strict';
const D=SALES_DATA,$=id=>document.getElementById(id),sum=a=>a.reduce((s,v)=>s+v,0);
const lang=()=>document.documentElement.lang==='fa'?1:0,L=(en,fa)=>lang()?fa:en;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>'$'+Number(v).toFixed(2),pct=v=>Number(v).toFixed(2)+'%',clock=t=>[Math.floor(t/3600),Math.floor(t%3600/60),Math.floor(t%60)].map(v=>String(v).padStart(2,'0')).join(':');
const modes={as:'AS-IS',to:'TO-BE'},colors={as:'#8970df',to:'#07999e'},seriesColors=['#7357c7','#078c95','#416bbd'];
const names=['Completion','Cost Per Flow Object','Cost Per Scenario','Queue Time','Resource Usage','Time Cost'];
const label=[['Completion','تکمیل سفارش‌ها'],['Cost per flow object','هزینه عناصر فرایند'],['Cost per scenario','هزینه سناریوها'],['Queue time','زمان صف'],['Resource usage','بهره‌برداری منابع'],['Time cost','انباشت هزینه']];
let mode='compare',report=0,zoom=1,lastImageTrigger=null;
/* Clear report analysis; the full evidence and data remain accessible. */
const I=SALES_INSIGHTS;
function analysis(r,k){
const d=I.report(D,r,k);
return '<h3 class="analysis-title">'+L('Analysis','تحلیل نتایج')+'</h3><div class="analysis-copy"><p>'+esc(d.observation[lang()])+'</p><p>'+esc(d.interpretation[lang()])+'</p><p>'+esc(d.managerial[lang()])+'</p></div>';
}
function renderOriginalInsights(){document.querySelectorAll('[data-insight-report]').forEach(el=>{el.innerHTML=analysis(Number(el.dataset.insightReport),el.dataset.insightMode);});}
function originalTabs(k,i){document.querySelectorAll('[data-original-mode]').forEach(b=>{if(b.dataset.originalMode===k)b.setAttribute('aria-pressed',String(Number(b.dataset.originalTab)===i));});document.querySelectorAll('[data-original-panel]').forEach(p=>{if(p.dataset.originalPanel===k){const hidden=Number(p.dataset.originalIndex)!==i;p.hidden=hidden;p.inert=hidden;p.setAttribute('aria-hidden',String(hidden));}});}
function renderConnected(){const el=$('sales-connected');el.innerHTML=I.connected(D).map(d=>'<article class="connected-finding"><h3>'+esc(d.title[lang()])+'</h3><p>'+esc(d.body[lang()])+'</p><div class="connected-evidence">'+d.evidence.map(e=>'<a class="insight-evidence-link" href="#sales-dashboard" data-sales-report="'+e.r+'" data-sales-mode="compare"><span>'+esc(e.label[lang()])+'</span><strong dir="ltr">'+esc(e.value)+'</strong><span aria-hidden="true">↗</span></a>').join('')+'</div></article>').join('');}
function updateAnalysis(){renderOriginalInsights();renderConnected();renderDashboard();}

const selected=()=>mode==='compare'?['as','to']:[mode];
const end=k=>D[k].completion.at(-1)[0],total=k=>sum(D[k].activity);
const avg=(k,i)=>{const a=D[k].resource;return a.slice(0,-1).reduce((s,r,j)=>s+(a[j+1][0]-r[0])*r[i+1]/D.capacity[i]*100,0)/end(k)};
const asset=(k,n,e)=>'./assets/01.Sales/'+modes[k]+'/'+encodeURIComponent(modes[k]+'_'+n+'.'+e);
const legend=items=>'<div class="sales-chart-legend">'+items.map(([name,c])=>'<span><i class="sales-legend-dot" style="background:'+c+'"></i>'+esc(name)+'</span>').join('')+'</div>';
const kpi=(title,v,delta='')=>'<div class="sales-kpi"><small>'+esc(title)+'</small><strong dir="ltr">'+esc(v)+'</strong>'+(delta?'<span class="delta">'+esc(delta)+'</span>':'')+'</div>';
function summary(){
const metrics=[[L('Operating cost','هزینه عملیاتی'),money(total('as')),money(total('to')),'−46.0%'],[L('Batch completion','زمان تکمیل دسته'),clock(end('as')),clock(end('to')),'−40.0%'],[L('Average cost per registered order','میانگین هزینه هر سفارش ثبت‌شده'),money(total('as')/20),money(total('to')/20),'−46.0%'],[L('Average warehouse capacity in use','میانگین ظرفیت مشغول انبار'),pct(avg('as',0)),pct(avg('to',0)),'+'+(avg('to',0)-avg('as',0)).toFixed(2)+' pp']];
$('sales-summary').innerHTML=metrics.map(([n,a,b,d])=>mode==='compare'?'<div class="sales-kpi comparison-kpi"><small>'+esc(n)+'</small><strong dir="ltr">'+esc(b)+'</strong><div class="kpi-baseline"><span dir="ltr">AS-IS: '+esc(a)+'</span><span class="delta" dir="ltr">'+esc(d)+'</span></div></div>':kpi(n,mode==='as'?a:b)).join('');
}
function bars(labels,values,format,queue=false,scale=null){
const max=scale??Math.max(1,...values.flat());return legend(selected().map(k=>[modes[k],colors[k]]))+labels.map((n,i)=>'<div class="sales-bar-row"><strong>'+esc(n)+'</strong>'+(queue?'<small class="queue-duration">'+L('Activity duration: ','مدت اجرای فعالیت: ')+esc(selected().map(k=>modes[k]+' '+clock(D.duration[k][i])).join(' / '))+'</small>':'')+selected().map((k,j)=>{const v=values[j][i];return '<div class="sales-bar-line"><small>'+modes[k]+'</small><div class="sales-bar-track"><div class="sales-bar-fill" style="width:'+(v/max*100)+'%;'+(v>0?'min-width:2px;':'')+'background:'+colors[k]+'"></div></div><span class="sales-bar-value'+(queue&&v===0?' queue-zero':'')+'">'+esc(queue&&v===0?L('No recorded wait','بدون انتظار ثبت‌شده'):format(v))+'</span></div>'}).join('')+'</div>').join('');
}
function table(headers,rows){return '<details class="sales-data-table"><summary>'+L('View numerical data','نمایش داده‌های عددی')+'</summary><div class="case-table-wrap"><table class="case-table"><thead><tr>'+headers.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>';}
function lineChart(items,maxY,xmax,unit,marker=null){
const W=760,H=260,x=t=>55+t/xmax*675,y=v=>218-v/maxY*190;
let svg='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(unit)+'" xmlns="http://www.w3.org/2000/svg"><g font-size="12" fill="#526c84">';
for(let i=0;i<=4;i++){const v=maxY*i/4;svg+='<path d="M55 '+y(v)+'H730" stroke="#e1e7ef" fill="none"/><text x="48" y="'+(y(v)+4)+'" text-anchor="end">'+Number(v.toFixed(1))+'</text>';}
for(let i=0;i<=4;i++){const t=xmax*i/4;svg+='<text x="'+x(t)+'" y="239" text-anchor="middle">'+(t/3600).toFixed(1)+'h</text>';}
svg+='</g>';
for(const it of items){const points=it.rows;let path='M'+x(points[0][0])+' '+y(points[0][1]);for(let i=1;i<points.length;i++){path+='H'+x(points[i][0])+'V'+y(points[i][1]);}if(points.at(-1)[0]<xmax)path+='H'+x(xmax);svg+='<path d="'+path+'" stroke="'+it.color+'" stroke-width="2.3" stroke-linejoin="round" fill="none" '+(it.dash?'stroke-dasharray="6 4"':'')+'/>';}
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
if(report===1||report===2||report===3){const key=report===1?'activity':report===2?'scenario':'queue';labels=(report===2?D.scenarios:D.tasks).map(x=>x[lang()]);vals=ks.map(k=>D[k][key]);format=report===3?clock:money;html=(report===3?'<p class="queue-explainer">'+L('Waiting time and execution time are different. The chart shows only the reported queue time; “No recorded wait” is exactly zero in the original Excel report. The execution duration is shown separately under each activity. The export does not specify whether the queue figure is a mean or another summary.','زمان انتظار پیش از شروع فعالیت با مدت انجام آن تفاوت دارد. نمودار فقط زمان صف گزارش‌شده را نشان می‌دهد. عبارت «بدون انتظار ثبت‌شده» همان مقدار صفر در فایل اصلی Excel است؛ مدت اجرای فعالیت را جداگانه زیر نام آن می‌بینید. مشخص نیست شاخص صف در خروجی میانگین است یا نوع دیگری از خلاصه آماری.')+'</p>':'')+bars(labels,vals,format,report===3);html+=table([L('Item','عنوان'),...ks.map(k=>modes[k])],labels.map((n,i)=>[n,...vals.map(v=>format(v[i]))]));if(report===2)html+=table([L('Scenario','سناریو'),L('Orders','سفارش‌ها'),...ks.map(k=>modes[k]+' '+L('total','کل'))],labels.map((n,i)=>[n,D.counts[i],...ks.map(k=>money(D[k].scenario[i]*D.counts[i]))]));}
else if(report===4){labels=D.resources.map(x=>x[lang()]);vals=ks.map(k=>labels.map((_,i)=>avg(k,i)));html='<h3>'+L('Average share of capacity in use','میانگین درصد ظرفیتِ مشغول')+'</h3><p class="chart-definition">'+L('100% means all available resource units are busy. The average covers the full duration of each simulation.','۱۰۰ درصد یعنی تمام ظرفیت آن واحد مشغول کار است. میانگین برای کل مدت هر شبیه‌سازی محاسبه می‌شود.')+'</p>'+bars(labels,vals,pct,false,100)+table([L('Resource','منبع'),...ks.map(k=>modes[k])],labels.map((n,i)=>[n,...vals.map(v=>pct(v[i]))]));html+='<h3>'+L('Recorded resource usage over time','بهره‌برداری ثبت‌شده در زمان')+'</h3>'+lineChart(lineItems('resource',ks),100,Math.max(...ks.map(end)),L('Resource usage (%)','بهره‌برداری منابع (٪)'));}
else{const key=report===0?'completion':'cost',max=report===0?20:Math.max(...ks.map(total));html='<h3>'+L(report===0?'Cumulative completed orders':'Cumulative operating cost',report===0?'تعداد تجمعی سفارش‌های تعیین تکلیف‌شده':'هزینه عملیاتی تجمعی')+'</h3>'+lineChart(lineItems(key,ks,true),max,Math.max(...ks.map(end)),report===0?L('Orders','سفارش‌ها'):L('USD','دلار'));html+='<h3>'+L('By scenario','به تفکیک سناریو')+'</h3>'+lineChart(lineItems(key,ks),report===0?12:Math.max(...ks.flatMap(k=>D[k].cost.at(-1).slice(1))),Math.max(...ks.map(end)),label[report][lang()]);html+='<p class="sales-note">'+L('In the scenario chart, solid lines represent AS-IS and dashed lines TO-BE.','در نمودار تفکیک سناریوها، خط پیوسته وضعیت موجود و خط‌چین وضعیت مطلوب را نشان می‌دهد.')+'</p>';if(report===0){html+=table([L('Scenario','سناریو'),...ks.map(k=>modes[k]+' '+L('last completion','آخرین تکمیل'))],D.scenarios.map((n,i)=>[n[lang()],...ks.map(k=>clock(D[k].completion.find(r=>r[i+1]===D.counts[i])[0]))]));}}
$('sales-chart').innerHTML=html;$('sales-chart-insight').innerHTML=analysis(report,mode);
$('sales-chart-links').innerHTML=ks.map(k=>'<a class="sales-btn" href="'+asset(k,names[report],'png')+'" target="_blank" rel="noopener">'+modes[k]+' · '+L('Original image','تصویر اصلی')+'</a><a class="sales-btn" href="'+asset(k,names[report],'xls')+'" download>'+modes[k]+' · XLS</a>').join('');
}
function fadeChart(fn){const el=$('sales-chart');if(matchMedia('(prefers-reduced-motion: reduce)').matches||!el.animate){fn();return}const a=el.animate([{opacity:.3},{opacity:1}],{duration:260});fn();}
const dialog=$('sales-image-dialog'),img=$('sales-large-image');
function setZoom(v){zoom=Math.max(1,Math.min(4,v));img.style.width=(zoom*100)+'%';}
function openImage(b){lastImageTrigger=b;img.src=b.dataset.salesImage;img.alt=b.getAttribute('aria-label')||L('Original report','گزارش اصلی');setZoom(1);dialog.showModal();}
function updateLang(){document.querySelectorAll('#sales-report-select option').forEach(o=>o.textContent=lang()?o.dataset.fa:o.dataset.en);updateAnalysis();}
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;if(b.dataset.originalMode!==undefined){originalTabs(b.dataset.originalMode,Number(b.dataset.originalTab));}if(b.dataset.dashboardMode){mode=b.dataset.dashboardMode;fadeChart(renderDashboard);}if(b.dataset.salesReport!==undefined){report=Number(b.dataset.salesReport);mode=b.dataset.salesMode;renderDashboard();if(b.classList.contains('insight-evidence-link')){const el=$('sales-report-select');el.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});el.focus({preventScroll:true});}}if(b.dataset.salesImage)openImage(b);});
$('sales-report-select').addEventListener('change',e=>{report=Number(e.target.value);fadeChart(renderDashboard);});
$('sales-zoom-in').addEventListener('click',()=>setZoom(zoom+.5));$('sales-zoom-out').addEventListener('click',()=>setZoom(zoom-.5));$('sales-zoom-fit').addEventListener('click',()=>setZoom(1));$('sales-image-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{if(lastImageTrigger)lastImageTrigger.focus();});
new MutationObserver(updateLang).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
updateLang();
})();