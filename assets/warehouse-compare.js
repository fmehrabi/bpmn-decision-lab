/* Case 02 comparison of recorded Visual Paradigm results. */
const WAREHOUSE_COMPARE=(()=>{
'use strict';
const sum=a=>a.reduce((s,v)=>s+v,0);
const clock=t=>[Math.floor(t/3600),Math.floor(t%3600/60),Math.floor(t%60)].map(v=>String(v).padStart(2,'0')).join(':');
const end=d=>d.completion.at(-1)[0];
const total=d=>sum(d.activity);
const avg=(d,i)=>sum(d.resource.slice(0,-1).map((r,j)=>(d.resource[j+1][0]-r[0])*r[i+1]))/end(d);
const first=(d,i)=>d.completion.find(r=>r[i+1]>0)[0];
const last=(d,i)=>d.completion.find(r=>r[i+1]===d.counts[i])[0];
const reduction=(a,b)=>100*(a-b)/a;
const money=v=>'$'+v.toFixed(2);
const pct=v=>v.toFixed(2)+'%';
const names=[['Completion','تکمیل درخواست‌ها'],['Cost per flow object','هزینه هر عنصر فرایند'],['Cost per scenario','هزینه هر سناریو'],['Queue time','زمان صف'],['Resource usage','بهره‌برداری منابع'],['Time cost','انباشت هزینه در زمان']];
function insight(a,b,r,mode){
const both=mode==='compare',to=mode==='to',d=to?b:a;
const pair=(en,fa)=>[en,fa];
const common=[
pair('All 10 requests reach an end event in '+clock(end(d))+'. Completion includes rejection and issuing a preliminary purchase request.','هر ۱۰ درخواست در '+clock(end(d))+' به یکی از نقاط پایان می‌رسند. رد درخواست و صدور پیش‌درخواست خرید نیز پایان مسیر محسوب می‌شوند.'),
pair('Activity costs are totals across all executions. Registration costs '+money(d.activity[0])+', review '+money(d.activity[1])+' and inventory checking '+money(d.activity[2])+'.','هزینه هر فعالیت مجموع تمام دفعات اجرای آن است. هزینه ثبت درخواست '+money(d.activity[0])+'، بررسی مدیریت '+money(d.activity[1])+' و بررسی موجودی '+money(d.activity[2])+' است.'),
pair('The rejected, out-of-stock and in-stock paths cost '+d.scenario.map(money).join(' / ')+' per request respectively.','هزینه هر درخواست در مسیرهای ردشده، فاقد موجودی و دارای موجودی به‌ترتیب '+d.scenario.map(money).join('، ')+' است.'),
pair('Queue time measures recorded waiting before an activity. The values are accumulated across executions of each activity.','زمان صف، انتظار ثبت‌شده پیش از شروع فعالیت است. مقادیر برای هر فعالیت در تمام دفعات اجرا جمع شده‌اند.'),
pair('Utilization is the percentage of recorded capacity in use at each time. The average is weighted by the duration of each recorded state.','بهره‌برداری درصد ظرفیت مشغول در هر زمان است. میانگین با وزن مدت هر وضعیت ثبت‌شده محاسبه می‌شود.'),
pair('The chart tracks cumulative cost over the simulation. The final total is '+money(total(d))+'.','نمودار انباشت هزینه در طول شبیه‌سازی را نشان می‌دهد. هزینه نهایی '+money(total(d))+' است.')
];
const compare=[
pair('Batch completion falls from '+clock(end(a))+' to '+clock(end(b))+' ('+pct(reduction(end(a),end(b)))+' less). The first in-stock completion moves from '+clock(first(a,2))+' to '+clock(first(b,2))+'.','زمان تکمیل دسته از '+clock(end(a))+' به '+clock(end(b))+' می‌رسد؛ کاهش '+pct(reduction(end(a),end(b)))+'. نخستین تحویل کالای موجود از '+clock(first(a,2))+' به '+clock(first(b,2))+' منتقل می‌شود.'),
pair('Registration falls from $60 to $0 in the cost report. The procurement handoff worth $10 disappears, and direct delivery costs $10 versus $15 previously. Review and inventory costs remain $20 and $24.','در گزارش هزینه، ثبت درخواست از ۶۰ دلار به صفر می‌رسد. تحویل به تدارکات با هزینه ۱۰ دلار حذف می‌شود و هزینه تحویل نهایی از ۱۵ به ۱۰ دلار می‌رسد. هزینه بررسی مدیریت و موجودی به‌ترتیب ۲۰ و ۲۴ دلار باقی می‌ماند.'),
pair('The same 2 / 3 / 5 request split costs '+money(total(a))+' in AS-IS and '+money(total(b))+' in TO-BE. The saving is '+money(total(a)-total(b))+' ('+pct(reduction(total(a),total(b)))+').','با توزیع ثابت ۲، ۳ و ۵ درخواست، هزینه از '+money(total(a))+' به '+money(total(b))+' می‌رسد. صرفه‌جویی '+money(total(a)-total(b))+'، معادل '+pct(reduction(total(a),total(b)))+' است.'),
pair('Registration waiting falls from 130 to 10 minutes and final delivery from 230 to 40 minutes. Review stays at 25 minutes. Inventory checking rises from 0 to 30 minutes and preliminary purchase requests from 10 to 35 minutes. The procurement handoff is removed.','انتظار ثبت درخواست از ۱۳۰ به ۱۰ دقیقه و انتظار تحویل نهایی از ۲۳۰ به ۴۰ دقیقه می‌رسد. بررسی مدیریت ۲۵ دقیقه باقی می‌ماند. انتظار بررسی موجودی از صفر به ۳۰ و پیش‌درخواست خرید از ۱۰ به ۳۵ دقیقه می‌رسد. مرحله تحویل به تدارکات حذف شده است.'),
pair('The AS-IS procurement role is busy for '+pct(avg(a,0))+' of the batch. TO-BE assigns registration to employees and delivery to the warehouse. These are different resource roles, so compare their workloads with care.','در وضعیت موجود میانگین بهره‌برداری تدارکات '+pct(avg(a,0))+' است. در وضعیت مطلوب ثبت به کارکنان و تحویل به انبار واگذار می‌شود. نقش منابع تغییر کرده است و بار آن‌ها باید با توجه به این تفاوت تفسیر شود.'),
pair('The cost difference reaches '+money(total(a)-total(b))+' by the end of the batch. The TO-BE cost report records zero cost for employee registration. Any implementation or additional employee time cost would need separate assessment.','اختلاف هزینه در پایان دسته به '+money(total(a)-total(b))+' می‌رسد. در گزارش مطلوب برای ثبت توسط کارکنان هزینه‌ای منظور نشده است. هزینه پیاده‌سازی یا زمان اضافی کارکنان نیازمند ارزیابی جداگانه است.')
];
if(both)return compare[r];
if(to&&r===0)return pair('All 10 requests finish by 02:15:00. The two rejections finish by 00:25:00, the three out-of-stock paths by 01:45:00 and the five in-stock deliveries by 02:15:00. The first delivery finishes at 00:45:00.','هر ۱۰ درخواست تا ۰۲:۱۵:۰۰ تعیین تکلیف می‌شوند. دو درخواست ردشده تا ۰۰:۲۵:۰۰، سه مسیر فاقد موجودی تا ۰۱:۴۵:۰۰ و پنج تحویل تا ۰۲:۱۵:۰۰ پایان می‌یابند. نخستین تحویل در ۰۰:۴۵:۰۰ انجام می‌شود.');
if(to&&r===1)return pair('Inventory checking is the largest activity cost at $24, followed by management review at $20. Direct delivery costs $10 and preliminary purchase requests cost $1.50. Employee registration is recorded at $0.','بررسی موجودی با ۲۴ دلار بیشترین هزینه فعالیت را دارد و پس از آن بررسی مدیریت با ۲۰ دلار قرار می‌گیرد. تحویل مستقیم ۱۰ دلار و پیش‌درخواست خرید ۱٫۵ دلار هزینه دارد. هزینه ثبت توسط کارکنان صفر ثبت شده است.');
if(to&&r===3)return pair('Direct delivery has the largest accumulated wait at 40 minutes, followed by preliminary purchase requests at 35, inventory checking at 30, review at 25 and registration at 10 minutes.','بیشترین انتظار تجمعی مربوط به تحویل مستقیم با ۴۰ دقیقه است. پس از آن پیش‌درخواست خرید با ۳۵، بررسی موجودی با ۳۰، بررسی مدیریت با ۲۵ و ثبت درخواست با ۱۰ دقیقه قرار دارند.');
if(to&&r===4)return pair('The recorded time-weighted averages are '+d.resources.map((n,i)=>n[0]+' '+pct(avg(d,i))).join(', ')+'. Warehouse utilization reaches 100% from 00:15 to the batch end.','میانگین‌های وزنی بهره‌برداری به‌ترتیب کارکنان '+pct(avg(d,0))+'، مدیریت '+pct(avg(d,1))+' و انبار '+pct(avg(d,2))+' است. بهره‌برداری انبار از دقیقه ۱۵ تا پایان دسته ۱۰۰ درصد ثبت شده است.');
return common[r];
}
function detail(a,b,r,mode){
const both=[
['Both runs resolve the same number of requests. The shorter batch reflects the changed routing and resource assignments in these simulations.','در هر دو اجرا تعداد یکسانی درخواست تعیین تکلیف می‌شود. کاهش زمان دسته بازتاب مسیر و تخصیص منابع در این شبیه‌سازی‌هاست.'],
['The $75 difference consists of $60 less registration cost, $10 from the removed handoff and $5 less final delivery cost.','اختلاف ۷۵ دلاری شامل ۶۰ دلار کاهش هزینه ثبت، ۱۰ دلار بابت حذف تحویل واسطه و ۵ دلار کاهش هزینه تحویل نهایی است.'],
['Per-request savings are $6 for rejection, $6 for out-of-stock approval and $9 for in-stock approval.','صرفه‌جویی هر درخواست در مسیر رد ۶ دلار، تأیید بدون موجودی ۶ دلار و تأیید با موجودی ۹ دلار است.'],
['Queue totals describe waiting across executions and should not be read as the elapsed time of a single request.','مجموع زمان صف، انتظار تمام دفعات اجرا را نشان می‌دهد و زمان سپری‌شده یک درخواست نیست.'],
['The warehouse averages '+pct(avg(b,2))+' in TO-BE versus '+pct(avg(a,2))+' in AS-IS. Direct delivery concentrates work in the warehouse; check capacity before increasing demand.','میانگین بهره‌برداری انبار در وضعیت مطلوب '+pct(avg(b,2))+' و در وضعیت موجود '+pct(avg(a,2))+' است. تحویل مستقیم بار را به انبار منتقل می‌کند. پیش از افزایش تقاضا، ظرفیت آن را بررسی کنید.'],
['The two cost curves cover different batch durations. The final values compare the same 10 requests.','دو منحنی هزینه طول زمانی متفاوتی دارند. مقادیر نهایی هزینه به همان ۱۰ درخواست مربوط‌اند.']
];
const to=[
['The three out-of-stock cases end with a preliminary purchase request. They do not represent goods delivered to employees.','سه مورد فاقد موجودی با صدور پیش‌درخواست خرید پایان می‌یابند و به معنای تحویل کالا به کارکنان نیستند.'],
['The inventory and review activities together account for $44 of the $55.50 recorded total.','بررسی موجودی و مدیریت در مجموع ۴۴ دلار از هزینه ۵۵٫۵ دلاری ثبت‌شده را تشکیل می‌دهند.'],
['Multiplying each path cost by its count gives $4, $16.50 and $35 respectively.','با ضرب هزینه هر مسیر در تعداد آن، هزینه کل مسیرها به‌ترتیب ۴، ۱۶٫۵ و ۳۵ دلار می‌شود.'],
['The direct delivery queue remains the largest at 40 minutes across five deliveries.','صف تحویل مستقیم با ۴۰ دقیقه انتظار تجمعی در پنج تحویل، همچنان بیشترین مقدار را دارد.'],
['The warehouse reaches 100% utilization from minute 15 onward. The recorded employees role averages '+pct(avg(b,0))+'.','بهره‌برداری انبار از دقیقه ۱۵ به ۱۰۰ درصد می‌رسد. میانگین ثبت‌شده برای کارکنان '+pct(avg(b,0))+' است.'],
['The final scenario totals reconcile to $55.50. Employee registration has zero recorded cost in the export.','جمع هزینه سناریوها با ۵۵٫۵ دلار برابر است. در خروجی، هزینه ثبت درخواست توسط کارکنان صفر است.']
];
return (mode==='compare'?both[r]:mode==='to'?to[r]:null);
}
return {sum,clock,end,total,avg,first,last,reduction,money,pct,names,insight,detail};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=WAREHOUSE_COMPARE;
