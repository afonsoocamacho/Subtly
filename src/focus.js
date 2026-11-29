/** Focus restoration and roving tabindex for custom composite widgets.
 * Do not add a second focus trap to an existing accessible modal. */
export function captureFocus(){const previous=document.activeElement;return ()=>{if(previous instanceof HTMLElement&&previous.isConnected)previous.focus({preventScroll:true});};}
export function rovingFocus(root,{selector='[data-roving-item]',orientation='vertical',wrap=true}={}){
    const items=()=>[...root.querySelectorAll(selector)].filter(e=>!e.matches(':disabled,[aria-disabled="true"]')&&e.getClientRects().length);
    const originals=new Map();
    function sync(active){for(const e of items()){if(!originals.has(e))originals.set(e,e.getAttribute('tabindex'));e.tabIndex=e===active?0:-1;}}
    function refresh(){const list=items();sync(list.find(e=>e===document.activeElement)||list.find(e=>e.tabIndex===0)||list[0]);}
    function key(e){const list=items(),i=list.indexOf(e.target);if(i<0||e.altKey||e.ctrlKey||e.metaKey||!list.length)return;let n=i;const rtl=getComputedStyle(root).direction==='rtl';if(e.key==='Home')n=0;else if(e.key==='End')n=list.length-1;else if(e.key===(orientation==='vertical'?'ArrowDown':rtl?'ArrowLeft':'ArrowRight'))n++;else if(e.key===(orientation==='vertical'?'ArrowUp':rtl?'ArrowRight':'ArrowLeft'))n--;else return;e.preventDefault();n=wrap?(n+list.length)%list.length:Math.max(0,Math.min(list.length-1,n));sync(list[n]);list[n].focus();}
    function focus(e){if(items().includes(e.target))sync(e.target);}
    root.addEventListener('keydown',key);root.addEventListener('focusin',focus);refresh();
    return {refresh,destroy(){root.removeEventListener('keydown',key);root.removeEventListener('focusin',focus);for(const [e,v] of originals)v===null?e.removeAttribute('tabindex'):e.setAttribute('tabindex',v);}};
}
