/** Reference-counted body scroll lock. Each caller must release its own lock.
 * Use only when the modal library does not already lock scrolling. */
let count=0, restore;
export function lockScroll(){
    if(count++===0){const body=document.body;const old=body.style.cssText;const x=window.scrollX,y=window.scrollY;const gap=window.innerWidth-document.documentElement.clientWidth;const padding=parseFloat(getComputedStyle(body).paddingRight)||0;
        Object.assign(body.style,{position:'fixed',top:`-${y}px`,left:`-${x}px`,width:'100%',boxSizing:'border-box',overflow:'hidden',paddingRight:`${padding+gap}px`});
        restore=()=>{body.style.cssText=old;window.scrollTo({left:x,top:y,behavior:'instant'});};
    }
    let released=false;return ()=>{if(released)return;released=true;if(--count===0){restore?.();restore=undefined;}};
}
