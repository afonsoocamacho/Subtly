/** Typeahead for a custom menu/listbox. Pass visible enabled items only.
 * Repeated letters cycle matching items; multi-letter input matches prefixes.
 * Does not assign ARIA roles or selection; your widget owns those semantics. */
export function typeahead(root, { items, label = e => e.textContent.trim(), timeout = 600 } = {}) {
    let buffer = '', last = 0;
    function key(e) {
        if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.key === ' ' || e.target.closest('input,textarea,[contenteditable]')) return;
        const now = Date.now(), char = e.key.toLocaleLowerCase();
        buffer = now - last > timeout ? char : buffer + char; last = now;
        const repeated = [...buffer].every(c => c === char);
        const query = repeated ? char : buffer;
        const list = [...items()]; if (!list.length) return;
        const index = list.indexOf(document.activeElement);
        const start = repeated ? index + 1 : Math.max(0,index);
        for (let n = 0; n < list.length; n++) {
            const item = list[(start+n)%list.length];
            if (label(item).toLocaleLowerCase().startsWith(query)) { e.preventDefault(); item.focus(); break; }
        }
    }
    root.addEventListener('keydown', key);
    return () => root.removeEventListener('keydown', key);
}

/** Dismiss an overlay when pointer starts AND ends outside it.
 * Include trigger and portalled descendants in `inside()`.
 * Keyboard Escape is intentionally separate: only the topmost overlay
 * should handle it. Use your framework's overlay stack if available. */
export function outsidePress(inside, dismiss, doc = document) {
    let outside = false, pointer = null;
    const isOutside = e => !inside().some(el => e.composedPath().includes(el));
    function down(e) { if (!e.isPrimary || e.button !== 0) return; pointer = e.pointerId; outside = isOutside(e); }
    function up(e) { if (pointer !== e.pointerId) return; const close = outside && isOutside(e); pointer = null; outside = false; if (close) dismiss(e); }
    function cancel() { pointer = null; outside = false; }
    doc.addEventListener('pointerdown',down,true); doc.addEventListener('pointerup',up,true); doc.addEventListener('pointercancel',cancel,true);
    return () => { doc.removeEventListener('pointerdown',down,true); doc.removeEventListener('pointerup',up,true); doc.removeEventListener('pointercancel',cancel,true); };
}

/** Save/restore list scroll position and optional filter state.
 * Call restore AFTER content is rendered; key by route and list identity.
 * Memory-only by default: no sensitive search terms persisted to storage. */
export function navigationMemory({ max = 30 } = {}) {
    const cache = new Map();
    return {
        save(key, element, state = {}) { cache.delete(key); cache.set(key,{ top:element.scrollTop,left:element.scrollLeft,state:structuredClone(state) }); while(cache.size>max) cache.delete(cache.keys().next().value); },
        read(key) { const value=cache.get(key); return value ? structuredClone(value.state) : null; },
        restore(key,element) { const value=cache.get(key); if(value) element.scrollTo({top:value.top,left:value.left,behavior:'instant'}); return Boolean(value); },
        clear() { cache.clear(); }
    };
}
