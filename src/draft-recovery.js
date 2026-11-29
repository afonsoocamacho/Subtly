/** Explicit allowlist of non-sensitive draft fields. Session storage is tab-scoped.
 * Never store passwords, access codes, tokens, attendee data or payment details.
 * Use a user/form-specific key; clear after successful save or logout. */
export function draftRecovery(key,{fields=[],ttl=86400000,delay=300,version=1}={}){
    const storageKey=`intently:draft:${key}`;let timer,pending;
    function flush(){clearTimeout(timer);if(!pending)return;try{sessionStorage.setItem(storageKey,JSON.stringify(pending));}catch{/* Storage may be unavailable. */}pending=null;}
    function clear(){clearTimeout(timer);pending=null;try{sessionStorage.removeItem(storageKey);}catch{}}
    function load(){try{const d=JSON.parse(sessionStorage.getItem(storageKey));if(!d)return null;if(d.version!==version||Date.now()-d.savedAt>ttl){clear();return null;}return Object.fromEntries(fields.filter(k=>Object.hasOwn(d.data,k)).map(k=>[k,d.data[k]]));}catch{return null;}}
    window.addEventListener('pagehide',flush);
    return {load,save(data){pending={version,savedAt:Date.now(),data:Object.fromEntries(fields.filter(k=>Object.hasOwn(data,k)).map(k=>[k,data[k]]))};clearTimeout(timer);timer=setTimeout(flush,delay);},flush,clear,destroy(){flush();window.removeEventListener('pagehide',flush);}};
}
