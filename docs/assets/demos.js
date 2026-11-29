// All demos call actual package APIs; network writes are simulated.
import * as kit from './kit/index.js';
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const mounts={
menuAim(el,status){
const nav = el.querySelector('nav');
// The adapter emits intent; your component owns panel visibility.
nav.addEventListener('ix:menu-change', ({detail}) => {
  for (const panel of nav.querySelectorAll('[data-ix-menu-panel]')) panel.hidden = panel.dataset.ixMenuPanel !== detail.key;
  for (const trigger of nav.querySelectorAll('[data-ix-menu-trigger]')) trigger.setAttribute('aria-expanded', String(trigger.dataset.ixMenuTrigger === detail.key));
  status(detail.key + ' selected');
});
},
hoverIntent(el,status){
const button = el.querySelector('button');
button.addEventListener('ix:hover-enter', () => status('Intent detected'));
button.addEventListener('ix:hover-leave', () => status('Pointer left'));
button.addEventListener('focus', () => status('Keyboard focus'));
button.addEventListener('click', () => status('Activated'));
button.addEventListener('blur', () => status('Waiting for intent'));
},
tooltipGroup(el,status){
el.addEventListener('ix:tooltip-show', e => status(e.detail.text));
el.addEventListener('ix:tooltip-hide', () => status('Hover or focus a button'));
// This status preview demonstrates timing, not a complete ARIA tooltip.
},
rovingFocus(el,status){
el.addEventListener('focusin', e => status(e.target.textContent + ' focused'));
},
fieldValidation(el,status){
el.addEventListener('ix:validation', e => { status(e.detail.message); e.target.setAttribute('aria-invalid', String(Boolean(e.detail.message))); });
},
debounce(el,status){
const run = kit.debounce(value => status('Search: ' + value), 300);
el.querySelector('input').addEventListener('input', e => run(e.target.value));
return () => run.cancel();
},
latestRequest(el,status){
const request = kit.latestRequest(async (signal, ms) => { await wait(ms); return ms + ' ms result'; });
el.addEventListener('click', async e => { if (!e.target.dataset.ms) return; status('Loading…'); const result = await request.run(Number(e.target.dataset.ms)); if(result.status === 'success') status(result.value); });
return () => request.destroy();
},
singleFlight(el,status){
let calls = 0; const task = kit.singleFlight(async () => { calls++; status('Saving request ' + calls); await wait(900); });
el.querySelector('button').addEventListener('click', async () => { const result = await task.run(); if(result.status === 'success') status('Saved · ' + calls + ' request(s)'); });
},
loadingIndicator(el,status){
const loader = kit.loadingIndicator(show => {el.querySelector('.spinner').hidden = !show;});
el.addEventListener('click', async e => { if(!e.target.dataset.ms) return; for(const b of el.querySelectorAll('button')) b.disabled=true; status('Loading'); loader.start(); await wait(Number(e.target.dataset.ms)); loader.stop(); status('Done'); for(const b of el.querySelectorAll('button')) b.disabled=false; });
return () => loader.destroy();
},
optimistic(el,status){
let saved=false; const button=el.querySelector('button'); const task=kit.optimistic({read:()=>saved,write:value=>{saved=value;button.textContent=saved?'Saved':'Save item';button.setAttribute('aria-pressed',String(saved));},request:async()=>{await wait(700);if(el.querySelector('input').checked)throw Error('Simulated failure');},onError:()=>status('Failed · rolled back')});
button.addEventListener('click',async()=>{status('Saving…');const result=await task.run(!saved);if(result.status==='success')status('Confirmed');});
},
undoAction(el,status){
let action; const remove=el.querySelector('[data-remove]'),undo=el.querySelector('[data-undo]');
remove.addEventListener('click',()=>{action=kit.undoAction({apply(){status('Removed · 5 seconds to undo');remove.disabled=true;undo.disabled=false;},revert(){status('Restored');remove.disabled=false;undo.disabled=true;},commit(){status('Removal confirmed (demo)');remove.disabled=false;undo.disabled=true;}});action.start();});
undo.addEventListener('click',()=>action?.undo());return()=>action?.destroy();
},
normalize(el,status){
el.querySelector('button').addEventListener('click',()=>{const input=el.querySelector('input');input.value=kit.normalize.whitespace(input.value);status('Normalized: '+input.value);});
},
captureFocus(el,status){
const dialog=el.querySelector('dialog');let restore;el.querySelector('[data-open]').addEventListener('click',()=>{restore=kit.captureFocus();dialog.showModal();});el.querySelector('[data-close]').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{restore?.();status('Focus restored');});
},
outsidePress(el,status){
const trigger=el.querySelector('button'),panel=el.querySelector('.menu-panel');function open(value){panel.hidden=!value;trigger.setAttribute('aria-expanded',String(value));status(value?'Open':'Closed');}trigger.addEventListener('click',()=>open(panel.hidden));el.addEventListener('keydown',e=>{if(e.key==='Escape'){open(false);trigger.focus();}});return kit.outsidePress(()=>[trigger,panel],()=>{if(!panel.hidden)open(false);});
},
inputModality(el,status){
const modality=kit.inputModality(value=>status(value));return()=>modality.destroy();
},
dragIntent(el,status){
const handle=el.querySelector('button');let x=0,y=0;const paint=()=>handle.style.transform=`translate(${x}px,${y}px)`;let startX=0,startY=0;const cleanup=kit.dragIntent(handle,{threshold:8,onStart(){startX=x;startY=y;status('Dragging');},onMove({dx,dy}){x=Math.max(-65,Math.min(65,startX+dx));y=Math.max(-25,Math.min(25,startY+dy));paint();},onEnd(){status('Drag ended');}});handle.addEventListener('keydown',e=>{const direction={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];if(direction){e.preventDefault();x=Math.max(-65,Math.min(65,x+direction[0]));y=Math.max(-25,Math.min(25,y+direction[1]));paint();}});return cleanup;
},
motionPreference(el,status){
const motion=kit.motionPreference(reduced=>status(reduced?'Reduced motion enabled':'Standard motion enabled'));return()=>motion.destroy();
},
interruptibleMotion(el,status){
const motion=kit.interruptibleMotion(el.querySelector('.motion-box'));let expanded=false;el.querySelector('button').addEventListener('click',()=>{expanded=!expanded;motion.to({width:expanded?'210px':'75px'},{duration:450});});return()=>motion.destroy();
},
navigationMemory(el,status){
const memory=kit.navigationMemory(),list=el.querySelector('.list-demo');el.querySelector('[data-save]').addEventListener('click',()=>{memory.save('demo',list);status('Position saved');});el.querySelector('[data-restore]').addEventListener('click',()=>status(memory.restore('demo',list)?'Restored':'Save first'));
},
staleCache(el,status){
const cache=kit.staleCache({ttl:2000});let calls=0;el.querySelector('button').addEventListener('click',()=>cache.read('demo',async()=>{await wait(400);return 'Version '+(++calls);},(value,meta)=>status(value+(meta.stale?' · stale, refreshing':' · current'))));return()=>cache.clear();
},
draftRecovery(el,status){
const draft=kit.draftRecovery('ix-docs:sample-title',{fields:['title']});const input=el.querySelector('input');el.querySelector('[data-save]').addEventListener('click',()=>{draft.save({title:input.value});draft.flush();status('Draft saved');});el.querySelector('[data-load]').addEventListener('click',()=>{const value=draft.load();if(value)input.value=value.title;status(value?'Restored':'No draft');});el.querySelector('[data-clear]').addEventListener('click',()=>{draft.clear();status('Cleared');});return()=>draft.destroy();
},
liveAnnouncer(el,status){
const announcer=kit.liveAnnouncer({parent:el});el.querySelector('button').addEventListener('click',()=>{announcer.announce('Preferences saved');status('Preferences saved');});return()=>announcer.destroy();
},
floating(el,status){
const trigger=el.querySelector('.floating-trigger'),panel=el.querySelector('.floating-panel'),placement=el.querySelector('select');let stop,closed=true;const floatingReady=import('./floating-demo.js');function close(){closed=true;stop?.();stop=undefined;panel.hidden=true;trigger.setAttribute('aria-expanded','false');trigger.focus();status('Panel closed');}function open(){closed=false;panel.hidden=false;trigger.setAttribute('aria-expanded','true');floatingReady.then(({floating})=>{if(closed)return;stop=floating(trigger,panel,{placement:placement.value,gap:8,padding:12,onPlacement:value=>status('Panel open · placed '+value)});}).catch(()=>status('Floating demo could not load'));}trigger.addEventListener('click',()=>panel.hidden?open():close());el.querySelector('.floating-close').addEventListener('click',close);placement.addEventListener('change',()=>{if(!panel.hidden){stop?.();stop=undefined;open();}});el.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close();});return()=>{closed=true;stop?.();};
},
focusInvalid(el,status){
const form=el.querySelector('form');form.addEventListener('submit',e=>{e.preventDefault();if(!form.checkValidity()){kit.focusInvalid(form);status('Complete the highlighted field.');}else status('All fields valid (demo).');});
},
unsavedChanges(el,status){
const guard=kit.unsavedChanges();el.querySelector('[data-dirty]').addEventListener('click',()=>{guard.set(true);status('Navigation warning enabled');});el.querySelector('[data-save]').addEventListener('click',()=>{guard.set(false);status('Navigation warning disabled');});return()=>guard.destroy();
},
typeahead(el,status){
const menu=el.querySelector('[role=menu]');const stop=kit.typeahead(menu,{items:()=>menu.querySelectorAll('button:not(:disabled)')});menu.addEventListener('focusin',e=>status(e.target.textContent+' focused'));menu.addEventListener('click',e=>{if(e.target.matches('button'))status(e.target.textContent+' selected (demo)');});return stop;
},
nearViewport(el,status){
return kit.nearViewport(el.querySelector('[data-deferred]'),()=>{el.querySelector('[data-deferred]').textContent='Content initialized';status('Initialized once');},{rootMargin:'0px'});
},
lockScroll(el,status){
const button=el.querySelector('button');let release;function unlock(){release?.();release=undefined;button.textContent='Lock page scroll';button.setAttribute('aria-pressed','false');status('Page scroll available');}button.addEventListener('click',()=>{if(release){unlock();return;}release=kit.lockScroll();button.textContent='Unlock page scroll';button.setAttribute('aria-pressed','true');status('Page scroll locked');});return unlock;
},
intentPrefetch(el,status){
const link=el.querySelector('a');const observer=new MutationObserver(()=>{if([...document.head.querySelectorAll('link[rel=prefetch]')].some(hint=>hint.href===link.href))status('Prefetch hint added (not a guaranteed fetch)');});observer.observe(document.head,{childList:true});return()=>observer.disconnect();
},
};
const cleanups=[];
for(const el of document.querySelectorAll('[data-demo]')){const status=text=>{const node=el.querySelector('.demo-status');if(node)node.textContent=text;};try{const cleanup=mounts[el.dataset.demo]?.(el,status);if(cleanup)cleanups.push(cleanup);}catch(error){status('Demo could not initialize');console.error(error);}}
const ix=kit.createInteractions();ix.start();
// Static pages are destroyed by navigation; preserve BFCache functionality.
window.addEventListener('pagehide',e=>{if(!e.persisted){ix.stop();for(const cleanup of cleanups)cleanup();}});
