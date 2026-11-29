# your project interaction toolkit

Copy this directory into `resources/js/interactions`. Install `npm install @floating-ui/dom` if using floating.js (or the barrel index.js). Import individual modules to avoid unnecessary dependencies. These are opt-in helpers, not replacements for accessible Sheaf UI components. Do not attach two controllers to the same behaviour. All browser helpers should be initialized after mounting and cleaned up before removal, including Livewire navigation and Alpine destroy().

## menu-aim.js
Use for sibling submenu switching, not as the only mechanism keeping a floating panel open. On active trigger pointermove call `aim.remember(event)`. On competing trigger pointerenter AND pointermove call `aim.request(event, activePanel, () => active = item.id, 'right', item.id)`. Pass the actual placement side after flipping. Cancel when entering the panel, leaving the menu, clicking or navigating with keyboard. Call `aim.destroy()` on removal. Use a shared wrapper or separate close delay to bridge gaps. The stable item ID prevents repeated moves restarting the timer.

## hover-intent.js
Use for optional hover cards or mega-menu opening. Attach to a wrapper containing trigger and panel where possible.
```js
const cleanup = hoverIntent(wrapper, {
    onEnter: () => open = true,
    onLeave: () => open = false,
    delay: 150,
});
// On removal: cleanup();
```
Provide independent click and keyboard access. Avoid hover-only essential content.

## tooltip-group.js
Create one `const group = tooltipGroup()` per toolbar. On mouse enter call `group.enter(id, show, hide)`; on focus call with fourth argument `{ immediate: true }`. On leave/blur call `group.leave(id)` when neither hover nor focus remains. Escape should also dismiss. Destroy on removal. Keep tooltips noninteractive; use popovers for interactive content.

## floating.js
```js
const stop = floating(trigger, panel, {
    placement: 'bottom-start', gap: 8,
    onPlacement: placement => console.log(placement),
});
// On close: stop();
```
Set panel CSS `position: fixed; top: 0; left: 0; width: max-content; overflow: auto;` before opening. Use a portal outside clipping/transformed ancestors if needed. Positioning alone does not provide dismissal or accessibility. Do not combine with Sheaf's own positioning.

## focus.js
`const restore = captureFocus()` before opening a dialog; call `restore()` after closing. `const navigation = rovingFocus(toolbar, {orientation:'horizontal'})` gives arrow/Home/End navigation to elements marked `data-roving-item`. Call `navigation.refresh()` after changing items and `navigation.destroy()` on removal. Use only in appropriate composite widgets, not ordinary links or form fields. This is not a focus trap or a full ARIA menu implementation.

## scroll-lock.js
`const unlock = lockScroll()` when opening a custom modal; call `unlock()` when closing or destroying it. Nested locks are reference-counted. Add `overscroll-behavior: contain` to the scrollable panel. Avoid other body-style changes while locked because original inline styles are restored on release. Test on iOS Safari.

## prefetch.js
`const stop = intentPrefetch(document)` and mark safe public links with `data-prefetch`. Use for cacheable event listings or documentation, not sensitive or state-changing URLs. Browser support and caching policies determine actual benefit. Call stop on teardown. No Livewire-specific navigation integration is assumed.

## optimistic.js
```js
const favorite = optimistic({
    read: () => saved,
    write: value => { saved = value; },
    request: async value => {
        const response = await fetch('/your-favorite-endpoint', {
            method: 'PUT',
            headers: {'Content-Type':'application/json', 'X-CSRF-TOKEN': csrfToken},
            body: JSON.stringify({saved:value}),
        });
        if (!response.ok) throw new Error('Save failed');
        return response;
    },
    onError: () => showError('Could not save favorite'),
});
await favorite.run(!saved);
```
Endpoint and callbacks are illustrative. Disable repeated clicks while busy. Server authorization remains mandatory. Never optimistically confirm payment, ticket issuance, admission or destructive irreversible actions. Network failure can leave server state uncertain; reconcile with server if necessary.

## draft-recovery.js
```js
const draft = draftRecovery(`event-description:${userId}:${eventId}`, {
    fields: ['title', 'description'],
});
Object.assign(form, draft.load() ?? {});
// On input: draft.save(form);
// After confirmed save: draft.clear();
// On teardown: draft.destroy();
```
Only opt in non-sensitive content. Storage is tab-scoped, expires on read and is not encrypted. Clear relevant keys on logout. Never restore drafts over newer server changes without asking. Do not use for checkout or authentication.

## motion.js
`const motion = motionPreference()`; use `motion.duration(180)` for durations and `motion.destroy()` on teardown. For custom transitions use `const transition = interruptibleMotion(panel)` then `transition.to({opacity:'1',transform:'scale(1)'})` and reverse with `transition.to({opacity:'0',transform:'scale(.98)'})`. Call `transition.destroy()` when removing. Avoid combining with CSS transitions on the same properties. Prefer CSS for simple animations and ensure hidden content is not focusable.

## input-modality.js
`const modality = inputModality(value => console.log(value))` tracks keyboard, mouse, touch and pen. Call `modality.destroy()` on teardown. Do not use it to disable keyboard access or remove focus indicators; prefer CSS `:focus-visible`.

## Alpine lifecycle example
```js
import { hoverIntent } from './interactions/hover-intent.js';
Alpine.data('intentCard', () => ({
    open: false,
    cleanup: null,
    init() {
        this.cleanup = hoverIntent(this.$el, {
            onEnter: () => { this.open = true; },
            onLeave: () => { this.open = false; },
        });
    },
    destroy() { this.cleanup?.(); },
}));
```
Register with your existing Alpine instance before it starts; do not start a second instance alongside Livewire. This example only handles hover, so add accessible click/focus and dismissal behaviour to the markup.

## Verification
All modules passed Node JavaScript syntax checks. Browser integration, Floating UI dependency resolution and Sheaf UI compatibility have not been tested against your repository. Verify keyboard navigation, touch, RTL, nested menus, viewport edges, zoom, reduced motion, slow networks and repeated mount/unmount before shipping. Timing defaults are starting points, not universal UX rules.
