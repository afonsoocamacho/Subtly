/** Share one instance across neighbouring tooltip triggers. Focus should open immediately.
 * show() and hide() are callbacks controlling your existing tooltip component. */
export function tooltipGroup({delay=500, cooldown=300}={}) {
    let timer, current, warmUntil=0;
    function close(){if(current){current.hide();current=null;warmUntil=performance.now()+cooldown;}}
    return {
        enter(key,show,hide,{immediate=false}={}){clearTimeout(timer);if(current?.key===key)return;close();timer=setTimeout(()=>{current={key,hide};show();},immediate||performance.now()<warmUntil?0:delay);},
        leave(key){clearTimeout(timer);if(current?.key===key)close();},
        destroy(){clearTimeout(timer);close();warmUntil=0;}
    };
}
