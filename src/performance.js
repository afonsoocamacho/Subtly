/** In-memory stale-while-revalidate for non-sensitive GET data.
 * read(key, fetcher, onValue) delivers cached data first, then fresh data.
 * Deduplicates requests per key. Scope instance to user/session; clear on
 * logout. Fetcher must reject on HTTP errors. No persistent storage. */
export function staleCache({ttl=30000,max=50}={}) {
    const cache=new Map(),pending=new Map();let generation=0;
    async function read(key,fetcher,onValue) {
        const epoch=generation, cached=cache.get(key);
        if(cached){onValue?.(cached.value,{stale:Date.now()-cached.at>=ttl});if(Date.now()-cached.at<ttl)return cached.value;}
        if(!pending.has(key)) {
            const promise=Promise.resolve().then(fetcher).then(value=>{if(epoch===generation){cache.delete(key);cache.set(key,{value,at:Date.now()});while(cache.size>max)cache.delete(cache.keys().next().value);}return value;}).finally(()=>{if(pending.get(key)===promise)pending.delete(key);});pending.set(key,promise);
        }
        const value=await pending.get(key);if(epoch===generation)onValue?.(value,{stale:false});return epoch===generation?value:undefined;
    }
    return {read,clear(){generation++;cache.clear();pending.clear();}};
}

/** Lazy initialize secondary content once it approaches the viewport.
 * Essential content should not depend on intersection observation. */
export function nearViewport(element, initialize, {rootMargin='200px'}={}) {
    if(!('IntersectionObserver' in globalThis)){initialize();return ()=>{};}
    const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();initialize();}},{rootMargin});observer.observe(element);return ()=>observer.disconnect();
}
