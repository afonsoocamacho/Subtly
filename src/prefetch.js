/** Intent-based same-origin document prefetch. Opt in only safe, cacheable GET URLs.
 * Browser may ignore the hint. Never use for checkout, logout or private token links. */
export function intentPrefetch(root,{selector='a[data-prefetch]',delay=120,max=12}={}){
    const seen=new Set(), links=new Set();let timer;
    function cancel(){clearTimeout(timer);}
    function start(e){const a=e.target.closest?.(selector);if(!a||!root.contains(a)||a.hasAttribute('download')||e.pointerType&&e.pointerType!=='mouse')return;cancel();const url=new URL(a.href,location.href);url.hash='';if(url.origin!==location.origin||url.protocol!==location.protocol||seen.has(url.href)||seen.size>=max||navigator.connection?.saveData||/^(slow-)?2g$/.test(navigator.connection?.effectiveType||''))return;
        timer=setTimeout(()=>{const link=document.createElement('link');link.rel='prefetch';link.href=url.href;seen.add(url.href);links.add(link);document.head.append(link);},delay);}
    root.addEventListener('pointerover',start);root.addEventListener('pointerout',cancel);root.addEventListener('focusin',start);root.addEventListener('focusout',cancel);
    return ()=>{cancel();root.removeEventListener('pointerover',start);root.removeEventListener('pointerout',cancel);root.removeEventListener('focusin',start);root.removeEventListener('focusout',cancel);for(const link of links)link.remove();};
}
