/* Aurora shell: fixed physical-left workspace, independent of content direction. */
(()=>{'use strict';const root=document.documentElement,nav=document.getElementById('workspace-nav'),toggle=document.getElementById('workspace-toggle'),pages=[...document.querySelectorAll('#site-content > section[id]')],links=[...nav.querySelectorAll('[data-workspace-route]')],narrow=window.matchMedia('(max-width:760px)');
let saved=false;try{saved=localStorage.getItem('bpmn-aurora-compact')==='true';}catch(_){}let collapsed=narrow.matches||saved;
function apply(){root.classList.toggle('workspace-compact',collapsed);toggle.setAttribute('aria-expanded',String(!collapsed));}
function sync(){const current=pages.find(p=>!p.hidden)?.id||'cases';for(const a of links){if(a.dataset.workspaceRoute===current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}}
toggle.addEventListener('click',()=>{collapsed=!collapsed;if(!narrow.matches){saved=collapsed;try{localStorage.setItem('bpmn-aurora-compact',String(saved));}catch(_){}}apply();});
narrow.addEventListener('change',()=>{collapsed=narrow.matches||saved;apply();});
nav.addEventListener('click',e=>{if(narrow.matches&&e.target.closest('a[data-workspace-route]')){collapsed=true;apply();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&narrow.matches&&!collapsed){collapsed=true;apply();toggle.focus();}});
const observer=new MutationObserver(sync);pages.forEach(p=>observer.observe(p,{attributes:true,attributeFilter:['hidden']}));apply();sync();})();
