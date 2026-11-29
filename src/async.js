/** Wait until calls stop for `delay` ms. Useful for search and autosave.
 * Preserves arguments and receiver. Cancel when the component unmounts.
 * Do not debounce keyboard feedback or critical submissions. */
export function debounce(fn, delay = 250) {
    let timer, args, receiver;
    function cancel() { clearTimeout(timer); timer = undefined; args = receiver = undefined; }
    function flush() {
        if (timer === undefined) return;
        const a = args, r = receiver;
        cancel();
        return fn.apply(r, a);
    }
    function run(...next) {
        cancel(); args = next; receiver = this;
        timer = setTimeout(flush, delay);
    }
    return Object.assign(run, { cancel, flush });
}

/** Latest request wins, even if the request ignores AbortSignal.
 * task(signal, ...args) must return data; render only a successful result.
 * Example: const search = latestRequest((signal,q) => fetch(url,{signal})); */
export function latestRequest(task) {
    let controller, generation = 0;
    function cancel() { generation++; controller?.abort(); }
    async function run(...args) {
        cancel();
        const id = generation;
        controller = new AbortController();
        try {
            const value = await task(controller.signal, ...args);
            return id === generation ? { status: 'success', value } : { status: 'stale' };
        } catch (error) {
            return id === generation ? { status: 'error', error } : { status: 'stale' };
        }
    }
    return { run, cancel, destroy: cancel };
}

/** Block concurrent submissions. Server-side idempotency is still required
 * for payments, orders, and other irreversible writes. */
export function singleFlight(task) {
    let busy = false;
    return { get busy() { return busy; }, async run(...args) {
        if (busy) return { status: 'busy' };
        busy = true;
        try { return { status: 'success', value: await task(...args) }; }
        finally { busy = false; }
    }};
}

/** Avoid spinner flashes for short requests, but keep a displayed spinner
 * visible for at least minVisible ms. Use one instance per loading region.
 * aria-busy should reflect actual request state, not this visual delay. */
export function loadingIndicator(render, { delay = 200, minVisible = 300 } = {}) {
    let timer, visible = false, started = 0, destroyed = false;
    function set(value) { if (visible === value) return; visible = value; if (value) started = Date.now(); render(value); }
    return {
        start() { if (destroyed) return; clearTimeout(timer); if (!visible) timer = setTimeout(() => set(true), delay); },
        stop() { if (destroyed) return; clearTimeout(timer); if (visible) timer = setTimeout(() => set(false), Math.max(0, minVisible - (Date.now() - started))); },
        destroy() { destroyed = true; clearTimeout(timer); set(false); }
    };
}
