"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
} from "react";
import { flushSync } from "react-dom";

import { Check, ChevronDown, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

import { Input } from "./field";

type ComboboxProps = Omit<
  ComponentProps<"input">,
  "value" | "defaultValue" | "onSelect" | "list" | "type"
> & {
  /** Suggestions; free text is still allowed. */
  options: readonly string[];
  defaultValue?: string;
  /** Fires when an option is picked from the list (not while typing). */
  onSelect?: (value: string) => void;
  icon?: LucideIcon;
  invalid?: boolean;
};

/** Lowercase, without accents: "Batería" matches "bateria". */
function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/**
 * Text input with a styled suggestion list (ARIA combobox pattern). Replaces
 * `<datalist>`, whose popup is drawn by the browser and can't be styled.
 */
export function Combobox({
  options,
  defaultValue = "",
  onSelect,
  icon: Icon,
  invalid,
  className,
  id,
  onBlur,
  onChange,
  onKeyDown,
  ...inputProps
}: ComboboxProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const listId = `${inputId}-listbox`;

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  // Follow `defaultValue` when the parent resets it (e.g. "Limpiar filtros",
  // or the form repopulating after a failed submit).
  const [syncedDefault, setSyncedDefault] = useState(defaultValue);
  if (syncedDefault !== defaultValue) {
    setSyncedDefault(defaultValue);
    setValue(defaultValue);
  }

  const query = normalize(value.trim());
  const exactMatch = options.some((option) => normalize(option) === query);
  // An exact match (e.g. right after picking) shows the whole list again.
  const filtered =
    query && !exactMatch
      ? options.filter((option) => normalize(option).includes(query))
      : options;

  const expanded = open && filtered.length > 0;

  useEffect(() => {
    if (activeIndex < 0) return;
    listRef.current
      ?.querySelector(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  function select(option: string) {
    // Flush so the DOM input already holds the value when `onSelect` reads the form.
    flushSync(() => {
      setValue(option);
      setOpen(false);
      setActiveIndex(-1);
    });
    onSelect?.(option);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setOpen(true);
        setActiveIndex((i) => (i + 1) % Math.max(filtered.length, 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setOpen(true);
        setActiveIndex((i) => (i <= 0 ? filtered.length - 1 : i - 1));
        break;
      case "Enter":
        if (expanded && activeIndex >= 0 && filtered[activeIndex]) {
          event.preventDefault();
          select(filtered[activeIndex]);
        }
        break;
      case "Escape":
        if (expanded) {
          event.preventDefault();
          setOpen(false);
          setActiveIndex(-1);
        }
        break;
    }
  }

  return (
    <div className="relative">
      {Icon ? (
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-soft"
          strokeWidth={1.75}
        />
      ) : null}

      <Input
        ref={inputRef}
        id={inputId}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-activedescendant={
          expanded && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
        }
        autoComplete="off"
        value={value}
        invalid={invalid}
        className={cn("pr-10", Icon && "pl-10", className)}
        onChange={(event) => {
          setValue(event.target.value);
          setOpen(true);
          setActiveIndex(-1);
          onChange?.(event);
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onBlur={(event) => {
          setOpen(false);
          setActiveIndex(-1);
          onBlur?.(event);
        }}
        onKeyDown={handleKeyDown}
        {...inputProps}
      />

      <button
        type="button"
        tabIndex={-1}
        aria-label={expanded ? "Ocultar sugerencias" : "Ver sugerencias"}
        // mousedown would blur the input before the click lands.
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          inputRef.current?.focus();
          setOpen((o) => !o);
        }}
        className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-surface hover:text-ink"
      >
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-4 transition-transform duration-150",
            expanded && "rotate-180",
          )}
        />
      </button>

      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        hidden={!expanded}
        className="absolute inset-x-0 top-full z-30 mt-1.5 max-h-64 overflow-y-auto overscroll-contain rounded-xl border border-line bg-card p-1 shadow-card-hover"
      >
        {filtered.map((option, index) => {
          const selected = normalize(option) === query;
          const active = index === activeIndex;
          return (
            <li
              key={option}
              id={`${listId}-${index}`}
              data-index={index}
              role="option"
              aria-selected={selected}
              onMouseDown={(event) => event.preventDefault()}
              onMouseMove={() => setActiveIndex(index)}
              onClick={() => select(option)}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm",
                active ? "bg-surface text-ink" : "text-ink-soft",
                selected && "font-medium text-ink",
              )}
            >
              <span className="truncate">{option}</span>
              {selected ? (
                <Check aria-hidden="true" className="size-4 shrink-0 text-busco" />
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
