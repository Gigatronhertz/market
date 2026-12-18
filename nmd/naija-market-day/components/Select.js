'use client';
import { Children, Fragment, isValidElement, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// Styled dropdown in the V1 design, used everywhere in place of the browser's <select>.
// Takes the same props and <option> children as a <select>, and calls onChange with an event-like
// object, so `onChange={(e) => set(e.target.value)}` keeps working. With `name`, a hidden field carries
// the value into a form (FormData, `required`). With `multiple`, it shows a list of tick boxes instead.

const text = (node) => {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(text).join('');
  if (isValidElement(node)) return text(node.props.children);
  return '';
};

function readOptions(children, out = []) {
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    if (child.type === Fragment) { readOptions(child.props.children, out); return; }
    if (child.type === 'option') {
      const label = text(child.props.children);
      out.push({ value: child.props.value !== undefined ? String(child.props.value) : label, label, disabled: !!child.props.disabled });
    } else if (child.type === 'optgroup') {
      readOptions(child.props.children, out);
    }
  });
  return out;
}

// Only layout from a style prop reaches the wrapper; the look comes from the design's CSS.
const LAYOUT = ['width', 'minWidth', 'maxWidth', 'flex', 'margin', 'marginTop', 'marginBottom', 'alignSelf', 'gridColumn'];
const layoutOf = (style) => Object.fromEntries(Object.entries(style || {}).filter(([k]) => LAYOUT.includes(k)));

const Chevron = () => (
  <svg className="nmd-select-chev" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Tick = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function Select({
  value, defaultValue, onChange, name, id, children, disabled, required, multiple,
  className = '', style, placeholder, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledby, size, ...rest
}) {
  const options = useMemo(() => readOptions(children), [children]);
  const controlled = value !== undefined;
  const firstEnabled = options.find((o) => !o.disabled);
  const [inner, setInner] = useState(() => {
    if (multiple) return (defaultValue || []).map(String);
    return defaultValue !== undefined ? String(defaultValue) : (firstEnabled ? firstEnabled.value : '');
  });
  const current = multiple
    ? (controlled ? (value || []).map(String) : inner)
    : (controlled ? String(value ?? '') : inner);

  const emit = (next) => {
    if (!controlled) setInner(next);
    if (!onChange) return;
    const target = multiple
      ? { name, value: next, selectedOptions: next.map((v) => ({ value: v, label: options.find((o) => o.value === v)?.label || v })) }
      : { name, value: next, selectedOptions: [{ value: next }] };
    onChange({ target, currentTarget: target, preventDefault() {}, stopPropagation() {} });
  };

  if (multiple) return <MultiSelect {...{ options, current, emit, name, id, disabled, required, className, style, ariaLabel, ariaLabelledby, rest }} />;

  return <SingleSelect {...{ options, current, emit, name, id, disabled, required, className, style, placeholder, ariaLabel, ariaLabelledby, rest }} />;
}

function SingleSelect({ options, current, emit, name, id, disabled, required, className, style, placeholder, ariaLabel, ariaLabelledby, rest }) {
  const autoId = useId();
  const btnId = id || 'sel' + autoId.replace(/[^a-zA-Z0-9]/g, '');
  const listId = btnId + '-list';
  const btnRef = useRef(null);
  const listRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [pos, setPos] = useState(null);
  const [mounted, setMounted] = useState(false);
  const typed = useRef({ text: '', at: 0 });
  useEffect(() => setMounted(true), []);

  const selectedIndex = options.findIndex((o) => o.value === current);
  const selected = options[selectedIndex];
  const shown = selected ? selected.label : (placeholder || (options[0] ? options[0].label : ''));

  const place = useCallback(() => {
    const b = btnRef.current;
    if (!b) return;
    const r = b.getBoundingClientRect();
    const below = window.innerHeight - r.bottom;
    const want = Math.min(320, options.length * 44 + 12);
    const up = below < want + 12 && r.top > below;
    setPos({ left: r.left, width: r.width, top: up ? undefined : r.bottom + 6, bottom: up ? window.innerHeight - r.top + 6 : undefined, max: Math.max(160, (up ? r.top : below) - 18) });
  }, [options.length]);

  const openList = (startAt) => {
    if (disabled) return;
    place();
    setActive(startAt ?? (selectedIndex >= 0 ? selectedIndex : options.findIndex((o) => !o.disabled)));
    setOpen(true);
  };
  const close = (refocus = true) => { setOpen(false); if (refocus) btnRef.current?.focus(); };
  const choose = (i) => {
    const o = options[i];
    if (!o || o.disabled) return;
    if (o.value !== current) emit(o.value);
    close();
  };

  useLayoutEffect(() => {
    if (!open) return;
    const onScroll = (e) => { if (listRef.current && listRef.current.contains(e.target)) return; place(); };
    window.addEventListener('resize', place);
    window.addEventListener('scroll', onScroll, true);
    const onDown = (e) => {
      if (btnRef.current?.contains(e.target) || listRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', onScroll, true);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open, place]);

  useEffect(() => {
    if (!open || active < 0) return;
    const el = listRef.current?.querySelector(`[data-i="${active}"]`);
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const step = (from, dir) => {
    let i = from;
    for (let n = 0; n < options.length; n++) {
      i = (i + dir + options.length) % options.length;
      if (!options[i].disabled) return i;
    }
    return from;
  };

  const typeAhead = (key) => {
    const now = Date.now();
    typed.current.text = (now - typed.current.at > 700 ? '' : typed.current.text) + key.toLowerCase();
    typed.current.at = now;
    const start = open ? active : selectedIndex;
    const order = options.map((_, k) => (start + 1 + k) % options.length);
    const hit = order.find((k) => !options[k].disabled && options[k].label.toLowerCase().startsWith(typed.current.text));
    if (hit === undefined) return;
    if (open) setActive(hit); else if (options[hit].value !== current) emit(options[hit].value);
  };

  const onKeyDown = (e) => {
    if (disabled) return;
    const k = e.key;
    if (!open) {
      if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter' || k === ' ' || (k === 'ArrowDown' && e.altKey)) { e.preventDefault(); openList(); return; }
      if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) typeAhead(k);
      return;
    }
    if (k === 'Escape') { e.preventDefault(); close(); return; }
    if (k === 'Tab') { setOpen(false); return; }
    if (k === 'ArrowDown') { e.preventDefault(); setActive((a) => step(a < 0 ? -1 : a, 1)); return; }
    if (k === 'ArrowUp') { e.preventDefault(); setActive((a) => step(a < 0 ? options.length : a, -1)); return; }
    if (k === 'Home') { e.preventDefault(); setActive(step(-1, 1)); return; }
    if (k === 'End') { e.preventDefault(); setActive(step(options.length, -1)); return; }
    if (k === 'Enter' || k === ' ') { e.preventDefault(); choose(active); return; }
    if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) typeAhead(k);
  };

  const list = open && pos && mounted ? createPortal(
    <ul
      ref={listRef}
      id={listId}
      role="listbox"
      aria-labelledby={btnId}
      className="nmd-select-menu"
      style={{ left: pos.left, minWidth: pos.width, top: pos.top, bottom: pos.bottom, maxHeight: Math.min(320, pos.max) }}
      onMouseDown={(e) => e.preventDefault()}
    >
      {options.map((o, i) => (
        <li
          key={o.value + ':' + i}
          id={`${btnId}-o${i}`}
          data-i={i}
          role="option"
          aria-selected={o.value === current}
          aria-disabled={o.disabled || undefined}
          className={'nmd-select-opt' + (i === active ? ' is-active' : '') + (o.value === current ? ' is-on' : '')}
          onMouseEnter={() => !o.disabled && setActive(i)}
          onClick={() => choose(i)}
        >
          <span className="nmd-select-tick">{o.value === current ? <Tick /> : null}</span>
          <span>{o.label || '\u00a0'}</span>
        </li>
      ))}
    </ul>,
    document.body,
  ) : null;

  return (
    <span className={'nmd-select' + (open ? ' is-open' : '') + (disabled ? ' is-disabled' : '') + (className ? ' ' + className : '')} style={layoutOf(style)}>
      <button
        {...rest}
        ref={btnRef}
        id={btnId}
        type="button"
        className="nmd-select-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && active >= 0 ? `${btnId}-o${active}` : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-required={required || undefined}
        disabled={disabled}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onKeyDown}
      >
        <span className={'nmd-select-value' + (!selected && placeholder ? ' is-placeholder' : '')}>{shown || '\u00a0'}</span>
        <Chevron />
      </button>
      {(name || required) && (
        <input
          className="nmd-select-native"
          tabIndex={-1}
          aria-hidden="true"
          name={name}
          value={current}
          required={required}
          disabled={disabled}
          onChange={() => {}}
          onFocus={() => btnRef.current?.focus()}
        />
      )}
      {list}
    </span>
  );
}

// Several choices at once: a list of tick boxes in the same card style (replaces <select multiple>).
function MultiSelect({ options, current, emit, name, id, disabled, className, style, ariaLabel, ariaLabelledby, rest }) {
  const toggle = (v) => emit(current.includes(v) ? current.filter((x) => x !== v) : [...current, v]);
  return (
    <span
      {...rest}
      id={id}
      role="group"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      className={'nmd-multi' + (disabled ? ' is-disabled' : '') + (className ? ' ' + className : '')}
      style={layoutOf(style)}
    >
      {options.length === 0 && <span className="muted" style={{ fontSize: 13 }}>Nothing to choose yet.</span>}
      {options.map((o) => (
        <label key={o.value} className={'nmd-multi-opt' + (current.includes(o.value) ? ' is-on' : '')}>
          <input type="checkbox" checked={current.includes(o.value)} disabled={disabled || o.disabled} onChange={() => toggle(o.value)} />
          <span>{o.label}</span>
        </label>
      ))}
      {name && current.map((v) => <input key={v} type="hidden" name={name} value={v} />)}
    </span>
  );
}
