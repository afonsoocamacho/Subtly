/** Validate after first blur/submission, then immediately while correcting.
 * validate(value, field) returns an error string or empty string.
 * render(message, field) owns error text, aria-invalid and aria-describedby.
 * Never replace server validation. Use explicit submit validation as well. */
export function fieldValidation(field, { validate, render }) {
    let touched = false;
    function check() { const message = validate(field.value, field) || ''; render(message, field); return !message; }
    function blur() { touched = true; check(); }
    function input(event) { if (touched && !event.isComposing) check(); }
    field.addEventListener('blur', blur);
    field.addEventListener('input', input);
    field.addEventListener('compositionend', input);
    return { check() { touched = true; return check(); }, reset() { touched = false; render('', field); }, destroy() {
        field.removeEventListener('blur', blur); field.removeEventListener('input', input); field.removeEventListener('compositionend', input);
    }};
}

/** Pure normalization helpers. Use on blur or server submission, not on
 * every keystroke (which can break caret position and IME input).
 * Email local parts are intentionally not lowercased. */
export const normalize = {
    whitespace: value => value.trim().replace(/\s+/gu, ' '),
    email(value) { const s = value.trim(), i = s.lastIndexOf('@'); return i < 0 ? s : s.slice(0,i+1) + s.slice(i+1).toLowerCase(); },
    phone(value) { return value.trim().replace(/[\s().-]/g, ''); }
};

/** Focus first invalid field after submission; avoids focusing hidden inputs.
 * For custom widgets, supply a selector matching their focusable trigger. */
export function focusInvalid(form, selector = '[aria-invalid="true"], :invalid') {
    const field = [...form.querySelectorAll(selector)].find(e => typeof e.focus === 'function' && e.getClientRects().length && !e.disabled && !e.closest('[inert]'));
    field?.focus();
    return field || null;
}

/** Warn on browser navigation only while a form has unsaved edits.
 * SPA/Livewire route guards need separate integration. Browsers control
 * the warning text and may suppress it, especially on mobile. */
export function unsavedChanges() {
    let dirty = false;
    function warn(e) { e.preventDefault(); e.returnValue = true; }
    function set(value) { if (dirty === Boolean(value)) return; dirty = Boolean(value); if (dirty) window.addEventListener('beforeunload', warn); else window.removeEventListener('beforeunload', warn); }
    return { set, get dirty() { return dirty; }, destroy() { set(false); } };
}
