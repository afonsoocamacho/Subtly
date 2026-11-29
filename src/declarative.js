import { hoverIntent } from './hover-intent.js';
import { menuAim } from './menu-aim.js';
import { intentPrefetch } from './prefetch.js';
import { rovingFocus } from './focus.js';
import { fieldValidation } from './forms.js';
import { tooltipGroup } from './tooltip-group.js';

// Read an optional numeric attribute, preserving an explicit zero.
function number(el, name, fallback) {
    const raw = el.getAttribute(`data-ix-${name}`);
    const value = Number(raw);
    return raw !== null && raw.trim() && Number.isFinite(value) && value >= 0 ? value : fallback;
}
function emit(el, name, detail = {}) {
    el.dispatchEvent(new CustomEvent(`ix:${name}`, { bubbles: true, detail }));
}
// Delegate visual state to the host component. Events also work with Alpine,
// Vue and native listeners; no markup is injected or interpreted as HTML.
const builtins = {
    'hover-intent': el => { const cleanup = hoverIntent(el, {
        delay: number(el, 'hover-delay', 150), closeDelay: number(el, 'close-delay', 120),
        onEnter: () => { el.setAttribute('data-ix-hovered', ''); emit(el, 'hover-enter'); },
        onLeave: () => { el.removeAttribute('data-ix-hovered'); emit(el, 'hover-leave'); },
    }); return () => { cleanup(); el.removeAttribute('data-ix-hovered'); }; },
    prefetch: el => intentPrefetch(el, { selector: 'a[data-ix-prefetch]', delay: number(el, 'delay', 120) }),
    'roving-focus': el => {
        const api = rovingFocus(el, { selector: '[data-ix-roving-item]', orientation: el.dataset.ixOrientation === 'horizontal' ? 'horizontal' : 'vertical' });
        return () => api.destroy();
    },
    validation: el => {
        const api = fieldValidation(el, { validate: () => el.validity.valid ? '' : el.validationMessage,
            render: message => { el.toggleAttribute('data-ix-invalid', !!message); emit(el, 'validation', { message }); } });
        return () => api.destroy();
    },
    'tooltip-group': el => {
        const group = tooltipGroup({ delay: number(el, 'delay', 500) });
        const controller = new AbortController();
        const on = (name, fn) => el.addEventListener(name, fn, { signal: controller.signal });
        const target = e => e.target.closest?.('[data-ix-tooltip]');
        const enter = (e, immediate) => { const t = target(e); if (!t || !el.contains(t) || t.contains(e.relatedTarget)) return;
            group.enter(t, () => emit(t, 'tooltip-show', { text: t.dataset.ixTooltip }), () => emit(t, 'tooltip-hide'), { immediate }); };
        const leave = e => { const t = target(e); if (t && !t.contains(e.relatedTarget)) group.leave(t); };
        on('pointerover', e => { if (e.pointerType === 'mouse') enter(e, false); });
        on('pointerout', e => { if (e.pointerType === 'mouse') leave(e); });
        on('focusin', e => enter(e, true)); on('focusout', leave);
        on('keydown', e => { if (e.key === 'Escape') group.destroy(); });
        return () => { controller.abort(); group.destroy(); };
    },
    'menu-aim': el => {
        const aim = menuAim({ delay: number(el, 'delay', 300) });
        const controller = new AbortController();
        const on = (name, fn) => el.addEventListener(name, fn, { signal: controller.signal });
        const trigger = e => e.target.closest?.('[data-ix-menu-trigger]');
        const owned = node => node && node.closest('[data-ix~="menu-aim"]') === el;
        let active = null;
        function activate(t) { active = t.dataset.ixMenuTrigger; el.dataset.ixActive = active; emit(el, 'menu-change', { key: active, trigger: t }); }
        on('pointermove', e => {
            if (e.pointerType !== 'mouse') return;
            const t = trigger(e);
            if (!owned(t)) { aim.cancel(); return; }
            if (t.dataset.ixMenuTrigger === active) { aim.remember(e); return; }
            const panel = [...el.querySelectorAll('[data-ix-menu-panel]')].find(p => owned(p) && p.dataset.ixMenuPanel === active && p.getClientRects().length);
            if (!panel) { aim.cancel(); activate(t); aim.remember(e); return; }
            aim.request(e, panel, () => { activate(t); aim.remember(e); }, el.dataset.ixSide || 'right', t);
        });
        on('pointerleave', () => aim.destroy());
        on('click', e => { const t = trigger(e); if (owned(t)) { aim.cancel(); activate(t); } });
        return () => { controller.abort(); aim.destroy(); delete el.dataset.ixActive; };
    },
};

/** Create a scoped, opt-in runtime. No DOM access until start().
 * Each behaviour returns a cleanup function. MutationObserver reconciles
 * added/removed elements, including DOM morphs by frontend frameworks.
 * Custom behaviours may override builtins or add additional names.
 */
export function createInteractions({ root, behaviors = {}, onError = console.error } = {}) {
    const registry = { ...builtins, ...behaviors };
    const mounted = new Map();
    let observer, scope;
    function dispose(cleanup) { try { cleanup?.(); } catch (error) { onError(error); } }
    function refresh() {
        if (!scope) return;
        const elements = [...scope.querySelectorAll('[data-ix]')];
        if (scope.matches?.('[data-ix]')) elements.unshift(scope);
        const present = new Set(elements);
        for (const [el, entries] of mounted) {
            const desired = new Set((el.getAttribute('data-ix') || '').split(/\s+/));
            for (const [name, cleanup] of entries) if (!present.has(el) || !desired.has(name)) { dispose(cleanup); entries.delete(name); }
            if (!entries.size) mounted.delete(el);
        }
        for (const el of elements) {
            const entries = mounted.get(el) || new Map();
            for (const name of new Set(el.getAttribute('data-ix').split(/\s+/))) {
                if (!Object.hasOwn(registry, name) || entries.has(name)) continue;
                try { entries.set(name, registry[name](el)); } catch (error) { onError(error); }
            }
            if (entries.size) mounted.set(el, entries);
        }
    }
    return {
        start() {
            if (observer) return;
            scope = root || document;
            refresh();
            observer = new MutationObserver(refresh);
            observer.observe(scope, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-ix'] });
        },
        refresh,
        stop() { observer?.disconnect(); observer = undefined; scope = undefined; for (const entries of mounted.values()) for (const cleanup of entries.values()) dispose(cleanup); mounted.clear(); },
    };
}
