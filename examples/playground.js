import {hoverIntent,fieldValidation,debounce,undoAction} from '../src/index.js';
const $=id=>document.getElementById(id);
const hover=$('hover'),tip=$('tip');
function show(open){tip.hidden=!open;hover.setAttribute('aria-expanded',String(open));}
const stopHover=hoverIntent(hover,{onEnter:()=>show(true),onLeave:()=>show(false)});
hover.addEventListener('focus',()=>show(true));hover.addEventListener('blur',()=>show(false));hover.addEventListener('click',()=>show(true));hover.addEventListener('keydown',e=>{if(e.key==='Escape')show(false);});
const validation=fieldValidation($('email'),{validate:(v,e)=>!v.trim()?'Enter an email.':e.validity.typeMismatch?'Invalid email.':'',render:(message,e)=>{$('error').textContent=message;e.setAttribute('aria-invalid',String(!!message));}});
const search=debounce(v=>$('result').textContent=`Search for: ${v}`,300);$('search').addEventListener('input',e=>search(e.target.value));
let action;
$('delete').addEventListener('click',()=>{action=undoAction({apply(){ $('status').textContent='Item removed temporarily';$('delete').disabled=true;$('undo').disabled=false;},revert(){ $('status').textContent='Item restored';$('delete').disabled=false;$('undo').disabled=true;},commit(){ $('status').textContent='Removal committed (demo only)';$('undo').disabled=true; }});action.start();});
$('undo').addEventListener('click',()=>action?.undo());
// In a dynamic component, run these when unmounting rather than on page exit.
window.addEventListener('pagehide',()=>{stopHover();validation.destroy();search.cancel();action?.destroy();},{once:true});
