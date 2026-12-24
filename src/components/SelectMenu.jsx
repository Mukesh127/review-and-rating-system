import { useState, useRef, useEffect, useCallback, useId } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check } from 'lucide-react';
import styles from './SelectMenu.module.css';

/**
 * Accessible replacement for a native <select>.
 *
 * Why this exists: the native option list is drawn by the browser/OS. It
 * cannot be styled, its text does not follow our type scale, and Chrome
 * mis-anchors it (rendering it tiny in the top-left corner) when an ancestor
 * establishes a containing block via transform / backdrop-filter — which the
 * app shell and the off-canvas drawer both do.
 *
 * Implements the ARIA listbox pattern: roving aria-activedescendant, arrow /
 * Home / End / Enter / Escape keys, type-ahead, and click-outside dismissal.
 * The list is portaled to <body> so no ancestor can clip or re-anchor it.
 * Under 640px it presents as a bottom sheet.
 *
 * @param {{value:string,label:string}[]} options
 */
const SelectMenu = ({
  value,
  onChange,
  options = [],
  label,
  id,
  className = '',
  variant = 'default',
  placeholder = 'Select…',
}) => {
  const reactId = useId();
  const listId = `${id || reactId}-listbox`;

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [rect, setRect] = useState(null);

  const triggerRef = useRef(null);
  const listRef = useRef(null);
  const rootRef = useRef(null);   // portal root: wraps scrim + list
  const typeAhead = useRef({ buffer: '', timer: null });

  const selectedIndex = options.findIndex(o => o.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;

  const isSheet = () =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches;

  const measure = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setRect({ top: r.bottom, bottom: r.top, left: r.left, width: r.width });
  }, []);

  const openMenu = useCallback(() => {
    measure();
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  }, [measure, selectedIndex]);

  const closeMenu = useCallback((refocus = true) => {
    setOpen(false);
    setActiveIndex(-1);
    if (refocus) triggerRef.current?.focus();
  }, []);

  const commit = useCallback((index) => {
    const opt = options[index];
    if (opt) onChange(opt.value);
    closeMenu();
  }, [options, onChange, closeMenu]);

  // Keep the popover glued to its trigger while the page moves beneath it.
  // Capture phase so scrolling of inner panes (main, drawer) is caught too.
  useEffect(() => {
    if (!open || isSheet()) return;
    const onMove = () => measure();
    window.addEventListener('scroll', onMove, true);
    window.addEventListener('resize', onMove);
    return () => {
      window.removeEventListener('scroll', onMove, true);
      window.removeEventListener('resize', onMove);
    };
  }, [open, measure]);

  /*
    Dismissal is handled by the scrim's own click, NOT by a document-level
    pointerdown. Closing on pointerdown unmounts the scrim before the click
    completes, so the browser retargets that click to whatever sits
    underneath — tapping "outside" to dismiss was opening the article behind
    the sheet. Letting the scrim receive the click keeps it absorbed.

    This listener stays only as a safety net for the case where the pointer
    goes down somewhere the scrim does not cover (it covers the viewport, so
    in practice it returns early every time).
  */
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (triggerRef.current?.contains(e.target)) return;
      if (rootRef.current?.contains(e.target)) return;
      closeMenu(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, closeMenu]);

  // Lock background scroll while the sheet is up
  useEffect(() => {
    if (!open || !isSheet()) return;
    document.body.classList.add('no-scroll');
    return () => document.body.classList.remove('no-scroll');
  }, [open]);

  // Keep the active option in view
  useEffect(() => {
    if (!open || activeIndex < 0) return;
    listRef.current
      ?.querySelector(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  const moveTo = (next) => {
    if (options.length === 0) return;
    const clamped = (next + options.length) % options.length;
    setActiveIndex(clamped);
  };

  const onKeyDown = (e) => {
    if (!open) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        openMenu();
      }
      return;
    }

    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        closeMenu();
        break;
      case 'Tab':
        closeMenu(false);
        break;
      case 'ArrowDown':
        e.preventDefault();
        moveTo(activeIndex + 1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        moveTo(activeIndex - 1);
        break;
      case 'Home':
        e.preventDefault();
        moveTo(0);
        break;
      case 'End':
        e.preventDefault();
        moveTo(options.length - 1);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        commit(activeIndex);
        break;
      default: {
        // Type-ahead: jump to the first option starting with what was typed
        if (e.key.length !== 1) return;
        const t = typeAhead.current;
        clearTimeout(t.timer);
        t.buffer += e.key.toLowerCase();
        t.timer = setTimeout(() => { t.buffer = ''; }, 600);
        const hit = options.findIndex(o => o.label.toLowerCase().startsWith(t.buffer));
        if (hit >= 0) setActiveIndex(hit);
      }
    }
  };

  const sheet = open && isSheet();

  /*
    React replays events from a portal up the *component* tree, not the DOM
    tree. Without stopping propagation here, choosing an option inside a modal
    (e.g. Role in Add User) would bubble to that modal's click-to-close overlay
    and dismiss the whole dialog.
  */
  const stopBubble = (e) => e.stopPropagation();

  const list = open && (
    <div ref={rootRef}>
      {/*
        Always rendered, in both modes. On a phone it dims the page; on
        desktop it is invisible but still present, because its real job is to
        catch the dismissing click so it cannot fall through to the UI behind.
      */}
      <span
        className={`${styles.scrim} ${sheet ? styles.scrimSheet : ''}`}
        onClick={(e) => { stopBubble(e); closeMenu(false); }}
        onPointerDown={stopBubble}
        aria-hidden="true"
      />
      <div
        ref={listRef}
        onClick={stopBubble}
        id={listId}
        role="listbox"
        aria-label={label}
        aria-activedescendant={activeIndex >= 0 ? `${listId}-opt-${activeIndex}` : undefined}
        tabIndex={-1}
        className={`${styles.list} ${sheet ? styles.listSheet : styles.listPopover}`}
        style={
          sheet || !rect
            ? undefined
            : {
                // Flip above the trigger when there isn't room below
                top:
                  rect.top + 260 > window.innerHeight && rect.bottom > 280
                    ? undefined
                    : rect.top + 6,
                bottom:
                  rect.top + 260 > window.innerHeight && rect.bottom > 280
                    ? window.innerHeight - rect.bottom + 6
                    : undefined,
                left: rect.left,
                minWidth: rect.width,
              }
        }
        onKeyDown={onKeyDown}
      >
        {sheet && (
          <div className={styles.sheetHeader}>
            <span className={styles.sheetTitle}>{label || 'Select an option'}</span>
          </div>
        )}

        <div className={styles.options}>
          {options.map((opt, i) => {
            const isSelected = opt.value === value;
            return (
              <div
                key={opt.value}
                id={`${listId}-opt-${i}`}
                data-index={i}
                role="option"
                aria-selected={isSelected}
                className={`${styles.option} ${i === activeIndex ? styles.optionActive : ''} ${isSelected ? styles.optionSelected : ''}`}
                onPointerEnter={() => setActiveIndex(i)}
                onClick={() => commit(i)}
              >
                <span className={styles.optionLabel}>{opt.label}</span>
                {isSelected && <Check size={16} className={styles.optionCheck} />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button
        type="button"
        ref={triggerRef}
        id={id}
        className={`${styles.trigger} ${variant === 'dark' ? styles.dark : ''} ${className}`}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={onKeyDown}
        role="combobox"
        aria-controls={listId}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={label}
      >
        <span className={styles.triggerLabel}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown size={15} className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`} />
      </button>

      {list && createPortal(list, document.body)}
    </>
  );
};

export default SelectMenu;
