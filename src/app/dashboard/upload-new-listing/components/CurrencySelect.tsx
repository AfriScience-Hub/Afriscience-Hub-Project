'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { ALL_CURRENCIES } from './primary-secondary-listing/data';

/** Returns the narrow currency symbol, falling back to the currency code. */
function getSymbol(code: string): string {
  try {
    const parts = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
      currencyDisplay: 'narrowSymbol',
    }).formatToParts(0);
    return parts.find((part) => part.type === 'currency')?.value || code;
  } catch {
    return code;
  }
}

/** Returns the English currency name (e.g. "Nigerian Naira") so users can search by it. */
function getCurrencyName(code: string): string {
  try {
    const names = new Intl.DisplayNames(['en'], { type: 'currency' });
    return names.of(code) || code;
  } catch {
    return code;
  }
}

const CURRENCY_OPTIONS = [...ALL_CURRENCIES]
  .map((code) => {
    const symbol = getSymbol(code).trim();
    const name = getCurrencyName(code);
    return {
      code,
      symbol,
      name,
      label: symbol && symbol !== code ? `${symbol} ${code}` : code,
    };
  })
  .sort((a, b) => a.code.localeCompare(b.code));

interface CurrencySelectProps {
  value: string;
  onChange: (code: string) => void;
  className?: string;
}

/**
 * Searchable currency picker. It is an input first (type a code like "NGN",
 * a symbol like "₦", or a name like "Naira") and a dropdown second, so users
 * no longer have to scroll through every world currency.
 */
export default function CurrencySelect({ value, onChange, className }: CurrencySelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlight, setHighlight] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  const selected =
    CURRENCY_OPTIONS.find((option) => option.code === value) || {
      code: value,
      symbol: value,
      name: value,
      label: value,
    };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CURRENCY_OPTIONS;
    return CURRENCY_OPTIONS.filter(
      (option) =>
        option.code.toLowerCase().includes(q) ||
        option.name.toLowerCase().includes(q) ||
        option.symbol.toLowerCase().includes(q),
    );
  }, [query]);

  // Close when the user clicks anywhere outside the picker.
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [open]);

  // Keep the highlighted option visible while arrowing through the list.
  useEffect(() => {
    if (!open) return;
    const item = listRef.current?.children[highlight] as HTMLElement | undefined;
    item?.scrollIntoView({ block: 'nearest' });
  }, [highlight, open]);

  const openList = () => {
    setOpen(true);
    setQuery('');
    const index = CURRENCY_OPTIONS.findIndex((option) => option.code === value);
    setHighlight(index >= 0 ? index : 0);
  };

  const select = (code: string) => {
    onChange(code);
    setOpen(false);
    setQuery('');
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        openList();
        return;
      }
      setHighlight((current) => (current + 1) % Math.max(filtered.length, 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        openList();
        return;
      }
      setHighlight((current) =>
        (current - 1 + Math.max(filtered.length, 1)) % Math.max(filtered.length, 1),
      );
    } else if (event.key === 'Enter') {
      if (open && filtered[highlight]) {
        event.preventDefault();
        select(filtered[highlight].code);
      }
    } else if (event.key === 'Escape') {
      if (open) {
        event.preventDefault();
        setOpen(false);
        setQuery('');
      }
    } else if (event.key === 'Tab') {
      setOpen(false);
      setQuery('');
    }
  };

  const activeCode = open ? filtered[highlight]?.code : undefined;

  return (
    <div ref={rootRef} className="relative">
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-label="Currency"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={activeCode ? `${listId}-${activeCode}` : undefined}
        autoComplete="off"
        spellCheck={false}
        value={open ? query : selected.label}
        placeholder={selected.label}
        onFocus={openList}
        onClick={() => {
          if (!open) openList();
        }}
        onChange={(event) => {
          const raw = event.target.value;
          // If the user starts typing while the closed input is showing the
          // selected label ("₦ NGN"), search only for the newly typed part.
          const nextQuery =
            !open && raw.startsWith(selected.label)
              ? raw.slice(selected.label.length)
              : raw;
          setQuery(nextQuery);
          setHighlight(0);
          if (!open) setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        className={`${className ?? ''} pr-9`}
      />
      <ChevronDown
        aria-hidden="true"
        className={`pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-gray-medium transition-transform ${
          open ? 'rotate-180' : ''
        }`}
      />

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label="Currencies"
          className="absolute left-0 right-0 z-50 mt-1 max-h-64 overflow-y-auto rounded-lg border border-neutral-gray-light bg-white py-1 text-sm shadow-lg"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-2 text-xs text-neutral-gray-medium">No currency found</li>
          ) : (
            filtered.map((option, index) => {
              const isSelected = option.code === value;
              const isHighlighted = index === highlight;
              return (
                <li
                  key={option.code}
                  id={`${listId}-${option.code}`}
                  role="option"
                  aria-selected={isSelected}
                  // Prevent the input from losing focus before the click lands.
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setHighlight(index)}
                  onClick={() => select(option.code)}
                  className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2 ${
                    isHighlighted ? 'bg-brand-red-50 text-brand-red-700' : 'text-neutral-black'
                  } ${isSelected ? 'font-semibold' : ''}`}
                >
                  <span className="whitespace-nowrap">{option.label}</span>
                  {option.name !== option.code && (
                    <span className="truncate text-xs text-neutral-gray-medium">{option.name}</span>
                  )}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
