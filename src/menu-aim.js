/** Safe triangle for sibling submenu switching. All coordinates are viewport pixels.
 * Call remember() while over the active trigger; call request() on competing hover.
 * Call cancel() on entering the panel or leaving the menu. Keyboard/click bypass it.
 */
export function menuAim({ delay = 300, tolerance = 8 } = {}) {
    let anchor, timer, pending;
    const cross = (a,b,p) => (b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);
    function cancel() { clearTimeout(timer); timer = undefined; pending = undefined; }
    function remember(e) { cancel(); anchor = {x:e.clientX,y:e.clientY}; }
    function request(e, panel, activate, side = 'right', key = activate) {
        const p = {x:e.clientX,y:e.clientY};
        const r = panel.getBoundingClientRect(), t = tolerance;
        // Use the edge facing the trigger, including a small tolerance.
        const edges = {right:[{x:r.left,y:r.top-t},{x:r.left,y:r.bottom+t}],left:[{x:r.right,y:r.top-t},{x:r.right,y:r.bottom+t}],bottom:[{x:r.left-t,y:r.top},{x:r.right+t,y:r.top}],top:[{x:r.left-t,y:r.bottom},{x:r.right+t,y:r.bottom}]};
        const [b,c] = edges[side] ?? edges.right;
        const toward = anchor && ({right:p.x>anchor.x,left:p.x<anchor.x,bottom:p.y>anchor.y,top:p.y<anchor.y}[side]);
        const signs = anchor ? [cross(anchor,b,p),cross(b,c,p),cross(c,anchor,p)] : [];
        const safe = e.pointerType === 'mouse' && toward && Math.abs(cross(anchor,b,c))>0 && !(signs.some(v=>v<0)&&signs.some(v=>v>0));
        if (!safe) { cancel(); activate(); return; }
        // Do not restart the deadline on every pointermove.
        if (pending === key) return;
        cancel(); pending = key;
        timer = setTimeout(()=>{cancel(); activate();},delay);
    }
    return {remember,request,cancel,destroy(){cancel();anchor=undefined;}};
}
