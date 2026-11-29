/** Collision-aware positioning using Floating UI's DOM package (not React).
 * npm install @floating-ui/dom
 * Panel must be mounted, visible and positioned fixed before calling.
 * Returns cleanup. Reopen by creating a new instance. */
import {autoUpdate,computePosition,offset,flip,shift,size} from '@floating-ui/dom';
export function floating(trigger,panel,{placement='bottom-start',gap=8,padding=8,onPlacement}={}) {
    let disposed=false, version=0;
    const stop=autoUpdate(trigger,panel,async()=>{
        const id=++version;
        const result=await computePosition(trigger,panel,{strategy:'fixed',placement,middleware:[offset(gap),flip({padding}),shift({padding}),size({padding,apply({availableHeight,availableWidth}){if(!disposed&&id===version)Object.assign(panel.style,{maxHeight:`${Math.max(0,availableHeight)}px`,maxWidth:`${Math.max(0,availableWidth)}px`});}})]});
        if(disposed||id!==version)return;
        Object.assign(panel.style,{position:'fixed',left:`${result.x}px`,top:`${result.y}px`});
        onPlacement?.(result.placement);
    });
    return ()=>{disposed=true;stop();};
}
