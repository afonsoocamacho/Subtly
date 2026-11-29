/** Drag threshold and pointer capture. Attach to a dedicated drag handle.
 * Provide keyboard move controls separately; set touch-action on handle
 * intentionally (none blocks scrolling). Callbacks receive viewport deltas.
 * onEnd receives cancelled=true on lost capture or pointer cancellation. */
export function dragIntent(handle,{threshold=5,onStart,onMove,onEnd}={}) {
    let session;
    function down(e) { if(session || !e.isPrimary || e.button!==0) return; session={id:e.pointerId,x:e.clientX,y:e.clientY,active:false}; handle.setPointerCapture(e.pointerId); }
    function move(e) { if(session?.id!==e.pointerId)return; const dx=e.clientX-session.x,dy=e.clientY-session.y; if(!session.active && Math.hypot(dx,dy)>=threshold){session.active=true;onStart?.(e);} if(session.active)onMove?.({dx,dy,event:e}); }
    function end(e) { if(session?.id!==e.pointerId)return; const old=session;session=null;if(handle.hasPointerCapture(old.id))handle.releasePointerCapture(old.id);if(old.active)onEnd?.({cancelled:e.type!=='pointerup',event:e}); }
    const events={pointerdown:down,pointermove:move,pointerup:end,pointercancel:end,lostpointercapture:end};
    for(const [name,fn] of Object.entries(events))handle.addEventListener(name,fn);
    return ()=>{for(const [name,fn] of Object.entries(events))handle.removeEventListener(name,fn);if(session){const old=session;session=null;if(handle.hasPointerCapture(old.id))handle.releasePointerCapture(old.id);if(old.active)onEnd?.({cancelled:true});}};
}
