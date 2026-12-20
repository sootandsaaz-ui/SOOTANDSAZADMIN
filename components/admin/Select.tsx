"use client";

import { useEffect, useId, useRef, useState } from "react";

export interface Option {
  value: string;
  label: string;
}

interface Props {
  options: Option[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Sends the choice with the form under this name. */
  name?: string;
  required?: boolean;
  placeholder?: string;
  "aria-label"?: string;
  /** Small version for tables. */
  small?: boolean;
}

/** The admin's dropdown. Works with the mouse, and with arrows, Enter, Escape or typing the first letters. */
export default function Select({ options, value, defaultValue = "", onChange, name, required, placeholder = "Choose…", small, ...rest }: Props) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [own, setOwn] = useState(defaultValue);
  const [at, setAt] = useState(0);
  // Where to draw the list. It floats above everything, so tables and cards can't cut it off.
  const [box, setBox] = useState<React.CSSProperties | null>(null);
  const current = value ?? own;
  const chosen = options.find((o) => o.value === current);
  const open = !!box;

  const show = () => {
    const r = button.current!.getBoundingClientRect();
    const below = innerHeight - r.bottom - 14;
    const up = below < 200 && r.top > below;
    setAt(Math.max(0, options.findIndex((o) => o.value === current)));
    setBox({ left: r.left, minWidth: r.width, maxWidth: innerWidth - r.left - 8, maxHeight: Math.min(280, up ? r.top - 14 : below), ...(up ? { bottom: innerHeight - r.top + 6 } : { top: r.bottom + 6 }) });
  };
  const hide = () => setBox(null);
  const pick = (o?: Option) => {
    if (!o) return;
    setOwn(o.value);
    onChange?.(o.value);
    hide();
  };

  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      const t = e.target as Node;
      if (!list.current?.contains(t) && !button.current?.contains(t)) hide();
    };
    document.addEventListener("mousedown", outside);
    document.addEventListener("scroll", outside, true);
    addEventListener("resize", hide);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("scroll", outside, true);
      removeEventListener("resize", hide);
    };
  }, [open]);

  // Keep the highlighted row in view.
  useEffect(() => {
    const ul = list.current;
    const li = ul?.children[at] as HTMLElement | undefined;
    if (!ul || !li) return;
    if (li.offsetTop < ul.scrollTop) ul.scrollTop = li.offsetTop;
    else if (li.offsetTop + li.offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = li.offsetTop + li.offsetHeight - ul.clientHeight;
  }, [at, open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      if (!open) show();
      else setAt((i) => (i + step + options.length) % options.length);
    } else if (open && (e.key === "Enter" || (e.key === " " && !typed.current.text))) {
      e.preventDefault();
      pick(options[at]);
    } else if (open && e.key === "Escape") {
      e.stopPropagation();
      hide();
    } else if (e.key === "Tab") {
      hide();
    } else if (e.key.length === 1 && e.key !== " " && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : "") + e.key.toLowerCase(), at: now };
      const i = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (i >= 0) {
        if (!open) show();
        setAt(i);
      }
      setTimeout(() => Date.now() - typed.current.at >= 700 && (typed.current.text = ""), 720);
    }
  };

  return (
    <span className={small ? "select select-small" : "select"}>
      <button
        ref={button}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${at}` : undefined}
        className={chosen ? "select-btn" : "select-btn is-empty"}
        onClick={() => (open ? hide() : show())}
        onKeyDown={onKeyDown}
        {...rest}
      >
        <span>{chosen?.label ?? placeholder}</span>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2.5 5l4.5 4.5L11.5 5" />
        </svg>
      </button>
      {name && <input className="select-value" name={name} value={current} required={required} onChange={() => {}} onFocus={() => button.current?.focus()} tabIndex={-1} aria-hidden="true" />}
      {box && (
        // preventDefault: inside a <label>, a click on a choice would otherwise also click the button and open the list again.
        <ul className="select-list" id={`${id}-list`} role="listbox" ref={list} style={box} onMouseDown={(e) => e.preventDefault()} onClick={(e) => e.preventDefault()}>
          {options.map((o, i) => (
            <li key={o.value} id={`${id}-${i}`} role="option" aria-selected={o.value === current} className={i === at ? "is-at" : ""} onMouseMove={() => setAt(i)} onClick={() => pick(o)}>
              {o.label}
              {o.value === current && (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2 7.5l3.5 3.5L12 3.5" />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}
    </span>
  );
}
