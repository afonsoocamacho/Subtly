// All demos call actual package APIs; network writes are simulated.
import * as kit from './kit/index.js';
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const mounts={
menuAim(el,status,signal){
const nav = el.querySelector('nav');
// The adapter emits intent. This component controls visibility.
nav.addEventListener('ix:menu-change', ({ detail }) => {
  for (const panel of nav.querySelectorAll('[data-ix-menu-panel]')) {
    panel.hidden = panel.dataset.ixMenuPanel !== detail.key;
  }
  for (const trigger of nav.querySelectorAll('[data-ix-menu-trigger]')) {
    trigger.setAttribute('aria-expanded', String(trigger.dataset.ixMenuTrigger === detail.key));
  }
  status(detail.key + ' selected');
}, { signal });
},
hoverIntent(el,status,signal){
const trigger = el.querySelector('button');
        const preview = el.querySelector('.project-preview');
        function show(open) {
          preview.hidden = !open;
          trigger.setAttribute('aria-expanded', String(open));
          status(open ? 'Project preview open' : 'Project preview closed');
        }
        const stop = kit.hoverIntent(trigger, {
          delay: 150,
          onEnter: () => show(true),
          onLeave: () => { if (document.activeElement !== trigger) show(false); }
        });
        trigger.addEventListener('focus', () => show(true), { signal });
        trigger.addEventListener('blur', () => show(false), { signal });
        trigger.addEventListener('click', () => show(true), { signal });
        trigger.addEventListener('keydown', event => {
          if (event.key === 'Escape') show(false);
        }, { signal });
        return stop;
},
tooltipGroup(el,status,signal){
const group = kit.tooltipGroup({ delay: 500, cooldown: 300 });
        for (const [key, wrapper] of [...el.querySelectorAll('.hint-wrap')].entries()) {
          const button = wrapper.querySelector('button');
          const tooltip = wrapper.querySelector('[role="tooltip"]');
          const hide = () => { tooltip.hidden = true; };
          const enter = immediate => group.enter(key, () => {
            tooltip.hidden = false;
            status(tooltip.textContent);
          }, hide, { immediate });
          button.addEventListener('pointerenter', e => {
            if (e.pointerType === 'mouse') enter(false);
          }, { signal });
          button.addEventListener('pointerleave', () => {
            if (document.activeElement !== button) group.leave(key);
          }, { signal });
          button.addEventListener('focus', () => enter(true), { signal });
          button.addEventListener('blur', () => group.leave(key), { signal });
          button.addEventListener('keydown', e => {
            if (e.key === 'Escape') group.leave(key);
          }, { signal });
          button.addEventListener('click', () => status(button.textContent + ' selected (demo)'), { signal });
        }
        return () => group.destroy();
},
rovingFocus(el,status,signal){
const buttons = [...el.querySelectorAll('[data-align]')];
        for (const button of buttons) button.addEventListener('click', () => {
          for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
          el.querySelector('[data-document]').style.textAlign = button.dataset.align;
          status(button.textContent + ' alignment selected.');
        }, { signal });
        // data-ix="roving-focus" is initialized by createInteractions().
},
fieldValidation(el,status,signal){
const form = el.querySelector('form');
        const input = el.querySelector('input');
        const error = el.querySelector('.field-error');
        const validation = kit.fieldValidation(input, {
          validate(value, field) {
            if (!value.trim()) return 'Enter your email address.';
            return field.validity.typeMismatch ? 'Use an email like you@example.com.' : '';
          },
          render(message, field) {
            error.textContent = message;
            field.setAttribute('aria-invalid', String(Boolean(message)));
          }
        });
        form.addEventListener('submit', event => {
          event.preventDefault();
          if (validation.check()) status('Email accepted in this local example. Nothing was sent.');
          else { input.focus(); status('Check your email address.'); }
        }, { signal });
        return () => validation.destroy();
},
debounce(el,status,signal){
const input = el.querySelector('input');
        const articles = [...el.querySelectorAll('li')];
        let runs = 0;
        const filter = kit.debounce(query => {
          runs++;
          for (const article of articles) {
            article.hidden = !article.textContent.toLowerCase().includes(query.toLowerCase());
          }
          const count = articles.filter(article => !article.hidden).length;
          status(`${count} articles · ${runs} filter runs`);
        }, 300);
        input.addEventListener('input', () => filter(input.value), { signal });
        return () => filter.cancel();
},
latestRequest(el,status,signal){
const panel = el.querySelector('.data-preview');
        const request = kit.latestRequest(async (_signal, team, delay) => {
          // This mock deliberately ignores cancellation to demonstrate race protection.
          await wait(delay);
          return team;
        });
        for (const button of el.querySelectorAll('button')) {
          button.addEventListener('click', async () => {
            panel.setAttribute('aria-busy', 'true');
            status('Loading ' + button.dataset.team + '…');
            const result = await request.run(button.dataset.team, Number(button.dataset.ms));
            if (signal.aborted || result.status === 'stale') return;
            panel.setAttribute('aria-busy', 'false');
            if (result.status === 'success') {
              el.querySelector('[data-result]').textContent = result.value;
              status(result.value + ' loaded. Earlier responses are ignored.');
            } else status('Could not load this team. Try again.');
          }, { signal });
        }
        return () => request.destroy();
},
singleFlight(el,status,signal){
let calls = 0;
        const state = el.querySelector('[data-state]');
        const save = kit.singleFlight(async () => {
          el.querySelector('[data-count]').textContent = String(++calls);
          state.textContent = 'Saving';
          await wait(1000); // Replace with your authenticated request.
        });
        el.querySelector('button').addEventListener('click', async () => {
          try {
            const result = await save.run();
            if (signal.aborted) return;
            if (result.status === 'busy') { status('The existing save is still running.'); return; }
            state.textContent = 'Saved';
            status('Preferences saved. Only one request ran at a time.');
          } catch {
            state.textContent = 'Failed';
            status('Save failed. Please try again.');
          }
        }, { signal });
},
loadingIndicator(el,status,signal){
const report = el.querySelector('.report-preview');
        const buttons = [...el.querySelectorAll('button')];
        const loader = kit.loadingIndicator(visible => {
          el.querySelector('.spinner').hidden = !visible;
        }, { delay: 200, minVisible: 300 });
        for (const button of buttons) button.addEventListener('click', async () => {
          buttons.forEach(button => { button.disabled = true; });
          report.setAttribute('aria-busy', 'true');
          status('Loading report…');
          loader.start();
          await wait(Number(button.dataset.ms));
          if (signal.aborted) return;
          loader.stop();
          report.setAttribute('aria-busy', 'false');
          buttons.forEach(button => { button.disabled = false; });
          status('Report loaded in ' + button.dataset.ms + ' ms.');
        }, { signal });
        return () => loader.destroy();
},
optimistic(el,status,signal){
let saved = false;
        const button = el.querySelector('button');
        const task = kit.optimistic({
          read: () => saved,
          write(value) {
            saved = value;
            button.textContent = value ? 'Article saved' : 'Save article';
            button.setAttribute('aria-pressed', String(value));
          },
          async request() {
            await wait(900);
            if (el.querySelector('input').checked) throw new Error('Simulated failure');
          },
          onError: () => status('Save failed. The previous article state was restored.')
        });
        button.addEventListener('click', async () => {
          if (task.busy) return;
          status('Saving in the background…');
          button.disabled = true;
          const result = await task.run(!saved);
          if (signal.aborted) return;
          button.disabled = false;
          if (result.status === 'success') status(saved ? 'Saved and confirmed.' : 'Removed from saved articles.');
        }, { signal });
},
undoAction(el,status,signal){
let action;
        const item = el.querySelector('[data-item]');
        const empty = el.querySelector('.empty-task');
        const remove = el.querySelector('[data-remove]');
        const undo = el.querySelector('[data-undo]');
        const reset = el.querySelector('[data-reset]');
        function restore() {
          item.hidden = false; empty.hidden = true;
          remove.disabled = false; undo.disabled = true; reset.hidden = true;
          status('Task restored.');
        }
        remove.addEventListener('click', () => {
          action = kit.undoAction({
            duration: 5000,
            apply() {
              item.hidden = true; empty.hidden = false;
              remove.disabled = true; undo.disabled = false;
              status('Task archived. You have 5 seconds to undo.');
            },
            revert: restore,
            commit() {
              undo.disabled = true; reset.hidden = false;
              status('Archive confirmed in this demo.');
            }
          });
          action.start(() => status('Could not archive. Task restored.'));
        }, { signal });
        undo.addEventListener('click', () => action?.undo(), { signal });
        reset.addEventListener('click', restore, { signal });
        return () => action?.destroy();
},
normalize(el,status,signal){
const input = el.querySelector('input');
        const format = el.querySelector('select');
        const samples = { whitespace: '  A small    idea  ', email: '  HELLO@EXAMPLE.COM  ', phone: '+31 (0) 6 1234 5678' };
        format.addEventListener('change', () => { input.value = samples[format.value]; }, { signal });
        el.querySelector('button').addEventListener('click', () => {
          el.querySelector('output').textContent = kit.normalize[format.value](input.value);
          status('Formatting cleaned. Validate this value separately before using it.');
        }, { signal });
},
captureFocus(el,status,signal){
const dialog = el.querySelector('dialog');
        let restore;
        el.querySelector('[data-open]').addEventListener('click', () => {
          restore = kit.captureFocus();
          dialog.showModal();
        }, { signal });
        el.querySelector('[data-close]').addEventListener('click', () => dialog.close(), { signal });
        dialog.addEventListener('close', () => {
          restore?.(); status('Dialog closed. Focus returned to Open project settings.');
        }, { signal });
        return () => { if (dialog.open) dialog.close(); };
},
outsidePress(el,status,signal){
const trigger = el.querySelector('button');
        const panel = el.querySelector('section');
        function open(value) {
          panel.hidden = !value;
          trigger.setAttribute('aria-expanded', String(value));
          status(value ? 'Filters open. Interact inside or click elsewhere.' : 'Filters closed.');
        }
        trigger.addEventListener('click', () => open(panel.hidden), { signal });
        el.addEventListener('keydown', event => {
          if (event.key === 'Escape' && !panel.hidden) { open(false); trigger.focus(); }
        }, { signal });
        return kit.outsidePress(() => [trigger, panel], () => {
          if (!panel.hidden) open(false);
        });
},
inputModality(el,status,signal){
const card = el.querySelector('.input-device');
        const modality = kit.inputModality(value => {
          card.dataset.device = value;
          el.querySelector('[data-value]').textContent = value;
          status('Latest input: ' + value);
        });
        el.querySelector('button').addEventListener('click', () => status('Activated using ' + modality.current), { signal });
        return () => modality.destroy();
},
dragIntent(el,status,signal){
const handle = el.querySelector('button');
        let x = 0, y = 0, startX = 0, startY = 0;
        function move(nextX, nextY) {
          x = Math.max(-55, Math.min(55, nextX));
          y = Math.max(-35, Math.min(35, nextY));
          handle.style.transform = `translate(${x}px, ${y}px)`;
        }
        const stop = kit.dragIntent(handle, {
          threshold: 8,
          onStart() { startX = x; startY = y; status('Dragging the task.'); },
          onMove({ dx, dy }) { move(startX + dx, startY + dy); },
          onEnd() { status(`Task position: ${x}px across, ${y}px down.`); }
        });
        handle.addEventListener('keydown', event => {
          const delta = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[event.key];
          if (!delta) return;
          event.preventDefault(); move(x + delta[0], y + delta[1]);
          status(`Task moved with keyboard: ${x}px across, ${y}px down.`);
        }, { signal });
        return stop;
},
motionPreference(el,status,signal){
const preference = kit.motionPreference(update);
        function update(reduced) {
          el.querySelector('[data-preference]').textContent = reduced ? 'Reduced motion' : 'Standard motion';
          el.querySelector('[data-duration]').textContent = reduced ? '0 ms' : '600 ms';
        }
        update(preference.reduced);
        let animation;
        el.querySelector('button').addEventListener('click', () => {
          animation?.cancel();
          animation = el.querySelector('.motion-dot').animate(
            [{ transform: 'translateX(0)' }, { transform: 'translateX(100px)' }],
            { duration: preference.duration(600), fill: 'forwards' }
          );
          status(preference.reduced ? 'Position updated without animation.' : 'Transition played over 600 ms.');
        }, { signal });
        return () => { animation?.cancel(); preference.destroy(); };
},
interruptibleMotion(el,status,signal){
const motion = kit.interruptibleMotion(el.querySelector('.motion-box'));
        const button = el.querySelector('button');
        let expanded = false;
        button.addEventListener('click', () => {
          expanded = !expanded;
          button.textContent = expanded ? 'Collapse bar' : 'Expand bar';
          button.setAttribute('aria-pressed', String(expanded));
          motion.to({ width: expanded ? '100%' : '25%' }, { duration: 700 });
          status(expanded ? 'Expanding from the current width.' : 'Collapsing from the current width.');
        }, { signal });
        return () => motion.destroy();
},
navigationMemory(el,status,signal){
const memory = kit.navigationMemory();
        const list = el.querySelector('.list-demo');
        el.querySelector('[data-save]').addEventListener('click', () => {
          memory.save('projects', list);
          status('Remembered position: ' + Math.round(list.scrollTop) + ' px. Scroll elsewhere now.');
        }, { signal });
        el.querySelector('[data-restore]').addEventListener('click', () => {
          status(memory.restore('projects', list) ? 'List returned to its saved position.' : 'Remember a position first.');
        }, { signal });
        return () => memory.clear();
},
staleCache(el,status,signal){
const cache = kit.staleCache({ ttl: 2000 });
        let calls = 0;
        el.querySelector('button').addEventListener('click', async () => {
          status('Reading project summary…');
          try {
            await cache.read('project-summary', async () => {
              el.querySelector('[data-count]').textContent = String(++calls);
              await wait(800);
              return 'Website redesign · version ' + calls;
            }, (value, meta) => {
              el.querySelector('[data-value]').textContent = value;
              el.querySelector('[data-freshness]').textContent = meta.stale ? 'Cached copy visible. Refreshing…' : 'Current copy. Available from cache for 2 seconds.';
              status(meta.stale ? 'Showing previous data while a new version loads.' : 'Summary ready.');
            });
          } catch { status('Could not refresh. Try again.'); }
        }, { signal });
        return () => cache.clear();
},
draftRecovery(el,status,signal){
const draft = kit.draftRecovery('docs:project-note:v2', {
          fields: ['title', 'note'], version: 1
        });
        const title = el.querySelector('[name="title"]');
        const note = el.querySelector('[name="note"]');
        el.querySelector('[data-save]').addEventListener('click', () => {
          draft.save({ title: title.value, note: note.value });
          draft.flush();
          status(draft.load() ? 'Draft saved in this tab.' : 'Storage unavailable. Draft could not be saved.');
        }, { signal });
        el.querySelector('[data-empty]').addEventListener('click', () => {
          title.value = ''; note.value = '';
          status('Editor cleared. Your saved draft is still available.');
        }, { signal });
        el.querySelector('[data-load]').addEventListener('click', () => {
          const value = draft.load();
          if (value) { title.value = value.title; note.value = value.note; }
          status(value ? 'Saved draft restored.' : 'No saved draft. Save one first.');
        }, { signal });
        el.querySelector('[data-clear]').addEventListener('click', () => {
          draft.clear(); status('Stored draft deleted. Editor text is unchanged.');
        }, { signal });
        return () => draft.destroy();
},
liveAnnouncer(el,status,signal){
const announcer = kit.liveAnnouncer({ parent: el });
        let count = 0;
        el.querySelector('button').addEventListener('click', () => {
          count++;
          const message = `Notebook added. Basket contains ${count} ${count === 1 ? 'item' : 'items'}.`;
          el.querySelector('[data-count]').textContent = count + (count === 1 ? ' item' : ' items');
          status(message);
          announcer.announce(message);
        }, { signal });
        return () => announcer.destroy();
},
floating(el,status,signal){
const trigger = el.querySelector('.floating-trigger');
const panel = el.querySelector('.floating-panel');
const placement = el.querySelector('select');
const floatingReady=import('./floating-demo.js');
let stop, closed = true;
function close() {
  closed = true;
  stop?.(); stop = undefined;
  panel.hidden = true;
  trigger.setAttribute('aria-expanded', 'false');
  trigger.focus(); status('Panel closed');
}
function open() {
  closed = false;
  panel.hidden = false;
  trigger.setAttribute('aria-expanded', 'true');
  floatingReady.then(({ floating }) => {
    if (closed || signal.aborted) return;
    stop?.();
    stop = floating(trigger, panel, {
      placement: placement.value, gap: 8, padding: 12,
      onPlacement: value => status('Panel open · placed ' + value)
    });
  }).catch(() => status('The positioning module could not load.'));
}
trigger.addEventListener('click', () => panel.hidden ? open() : close(), { signal });
el.querySelector('.floating-close').addEventListener('click', close, { signal });
placement.addEventListener('change', () => { if (!panel.hidden) open(); }, { signal });
el.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !panel.hidden) close();
}, { signal });
return () => { closed = true; stop?.(); };
},
focusInvalid(el,status,signal){
const form = el.querySelector('form');
        form.addEventListener('submit', event => {
          event.preventDefault();
          for (const field of form.querySelectorAll('input')) {
            const invalid = !field.validity.valid;
            field.setAttribute('aria-invalid', String(invalid));
            const error = el.querySelector('#' + field.getAttribute('aria-describedby'));
            error.textContent = invalid ? (field.validity.valueMissing ? 'Complete this field.' : 'Enter a valid email address.') : '';
          }
          if (!form.checkValidity()) {
            kit.focusInvalid(form); status('Focus moved to the first field that needs attention.');
          } else status('Sample project is valid. No data was submitted.');
        }, { signal });
},
unsavedChanges(el,status,signal){
const guard = kit.unsavedChanges();
        const note = el.querySelector('textarea');
        const state = el.querySelector('[data-state]');
        let saved = note.value;
        function update() {
          const dirty = note.value !== saved;
          guard.set(dirty);
          state.textContent = dirty ? 'Unsaved changes' : 'All changes saved';
          state.dataset.dirty = String(dirty);
          status(dirty ? 'Guard enabled. Try the test link or save first.' : 'The navigation guard is off.');
        }
        note.addEventListener('input', update, { signal });
        el.querySelector('[data-save]').addEventListener('click', () => {
          // In production, update the baseline only after a successful server save.
          saved = note.value; update(); status('Note saved locally for this demonstration.');
        }, { signal });
        return () => guard.destroy();
},
typeahead(el,status,signal){
const list = el.querySelector('[role="toolbar"]');
        const focus = kit.rovingFocus(list, { selector: 'button', orientation: 'vertical' });
        const stop = kit.typeahead(list, { items: () => list.querySelectorAll('button') });
        list.addEventListener('focusin', event => status(event.target.textContent + ' focused'), { signal });
        list.addEventListener('click', event => {
          if (event.target.matches('button')) status(event.target.textContent + ' selected (demo)');
        }, { signal });
        return () => { stop(); focus.destroy(); };
},
nearViewport(el,status,signal){
return kit.nearViewport(el.querySelector('[data-deferred]'), () => {
          el.querySelector('[data-title]').textContent = 'Report initialized';
          el.querySelector('.report-bars').hidden = false;
          status('Report initialized once when it entered the visible region.');
        }, { rootMargin: '0px' });
},
lockScroll(el,status,signal){
const dialog = el.querySelector('dialog');
        let release;
        function unlock() {
          release?.(); release = undefined;
          status('Dialog closed. Page scrolling restored.');
        }
        el.querySelector('[data-open]').addEventListener('click', () => {
          release = kit.lockScroll();
          dialog.showModal();
          status('Dialog open. Page scrolling locked.');
        }, { signal });
        el.querySelector('[data-close]').addEventListener('click', () => dialog.close(), { signal });
        dialog.addEventListener('close', unlock, { signal });
        return () => { if (dialog.open) dialog.close(); unlock(); };
},
intentPrefetch(el,status,signal){
const link = el.querySelector('a');
        const observer = new MutationObserver(() => {
          const added = [...document.head.querySelectorAll('link[rel="prefetch"]')]
            .some(hint => hint.href === link.href);
          if (added) {
            el.querySelector('[data-hint]').textContent = 'Added';
            status('Same-origin hint added. The browser decides whether to fetch.');
          }
        });
        observer.observe(document.head, { childList: true });
        const stop = kit.intentPrefetch(el.querySelector('nav'), { delay: 120 });
        return () => { stop(); observer.disconnect(); };
},
};
const cleanups=[];
for(const el of document.querySelectorAll('[data-demo]')){const status=text=>{const node=el.querySelector('.demo-status');if(node)node.textContent=text;};try{const listeners=new AbortController();const cleanup=mounts[el.dataset.demo]?.(el,status,listeners.signal);cleanups.push(()=>{listeners.abort();cleanup?.();});}catch(error){status('Demo could not initialize');console.error(error);}}
const ix=kit.createInteractions();ix.start();
// Static pages are destroyed by navigation; preserve BFCache functionality.
window.addEventListener('pagehide',e=>{if(!e.persisted){ix.stop();for(const cleanup of cleanups)cleanup();}});
