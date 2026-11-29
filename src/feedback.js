/** Undo window for reversible actions. Apply a local preview immediately;
 * commit only after the deadline. Undo before commit restores the preview.
 * For permanent/critical operations use explicit confirmation instead.
 * Do not use page-exit timers for writes that must reliably complete. */
export function undoAction({ apply, revert, commit, duration = 5000 }) {
    let state = 'idle', timer;
    async function finish() {
        if (state !== 'pending') return false;
        clearTimeout(timer); state = 'committing';
        try { await commit(); state = 'committed'; return true; }
        catch (error) { state = 'failed'; revert(); throw error; }
    }
    return {
        get state() { return state; },
        start(onError = () => {}) { if (state !== 'idle') return false; apply(); state = 'pending'; timer = setTimeout(() => finish().catch(onError),duration); return true; },
        undo() { if (state !== 'pending') return false; clearTimeout(timer); state = 'undone'; revert(); return true; },
        finish,
        destroy() { if(state === 'pending') { clearTimeout(timer); state='cancelled'; revert(); } }
    };
}

/** Accessible announcements. Mount a persistent empty live region once;
 * write updates as text, never HTML. Avoid repeating visible focused errors.
 * Use polite for routine status; assertive only for urgent interruptions. */
export function liveAnnouncer({ priority = 'polite', parent = document.body } = {}) {
    const node = document.createElement('div');
    node.className = 'ix-sr-only'; node.setAttribute('aria-live',priority); node.setAttribute('aria-atomic','true'); parent.append(node);
    let timer;
    return { announce(message) { clearTimeout(timer); node.textContent=''; timer=setTimeout(()=>{node.textContent=String(message);},50); }, destroy() { clearTimeout(timer); node.remove(); } };
}
