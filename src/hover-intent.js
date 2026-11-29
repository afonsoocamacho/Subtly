/** Delay hover activation until pointer movement settles. Touch uses click instead.
 * Returns cleanup; call it from Alpine destroy(). */
export function hoverIntent(element, {onEnter, onLeave, delay=150, closeDelay=120, distance=6}={}) {
    let timer, active=false, origin;
    const clear=()=>clearTimeout(timer);
    function schedule(e){ clear(); origin={x:e.clientX,y:e.clientY}; timer=setTimeout(()=>{active=true;onEnter?.(e);},delay); }
    function enter(e){if(e.pointerType!=='mouse')return;clear();if(!active)schedule(e);}
    function move(e){if(e.pointerType==='mouse'&&!active&&origin&&Math.hypot(e.clientX-origin.x,e.clientY-origin.y)>distance)schedule(e);}
    function leave(e){if(e.pointerType!=='mouse')return;clear();origin=null;if(active)timer=setTimeout(()=>{active=false;onLeave?.(e);},closeDelay);}
    element.addEventListener('pointerenter',enter);element.addEventListener('pointermove',move);element.addEventListener('pointerleave',leave);
    return ()=>{clear();element.removeEventListener('pointerenter',enter);element.removeEventListener('pointermove',move);element.removeEventListener('pointerleave',leave);};
}
