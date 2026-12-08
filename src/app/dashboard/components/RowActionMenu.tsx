'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, MoreVertical } from 'lucide-react';

export interface RowActionItem {
  label: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  /** Nested actions (e.g. Contact Client → Call / Message). */
  children?: RowActionItem[];
}

interface RowActionMenuProps {
  items: RowActionItem[];
  label?: string;
}

/**
 * Compact action dropdown for the user-side listings/submissions tables.
 * Rendered in a portal so the table's horizontal scroll container cannot clip it.
 */
export default function RowActionMenu({ items, label = 'Row actions' }: RowActionMenuProps) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const updatePosition = () => {
    if (!btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const menuWidth = 208;
    const estimatedHeight = items.length * 40 + (expanded ? 320 : 8);
    let top = rect.bottom + 6;
    let left = rect.right - menuWidth;
    if (top + estimatedHeight > window.innerHeight) top = Math.max(8, rect.top - estimatedHeight - 6);
    if (left < 8) left = 8;
    if (top < 8) top = 8;
    setPos({ top, left });
  };

  useEffect(() => {
    if (!open) return;
    updatePosition();
    const onDown = (event: MouseEvent) => {
      if (btnRef.current?.contains(event.target as Node)) return;
      if (menuRef.current?.contains(event.target as Node)) return;
      setOpen(false);
    };
    const close = () => setOpen(false);
    document.addEventListener('mousedown', onDown);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open, items.length]);

  const closeMenu = () => {
    setOpen(false);
    setExpanded(null);
  };

  const renderItem = (item: RowActionItem) => {
    const hasChildren = Boolean(item.children?.length);
    const isExpanded = expanded === item.label;

    return (
      <div key={item.label}>
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            if (hasChildren) {
              setExpanded(isExpanded ? null : item.label);
              return;
            }
            closeMenu();
            item.onClick?.();
          }}
          className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-xs font-medium text-neutral-black transition-colors hover:bg-brand-red-50 hover:text-brand-red-700"
        >
          {item.icon}
          <span className="flex-1">{item.label}</span>
          {hasChildren && (
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
          )}
        </button>
        {hasChildren && isExpanded && (
          <div className="border-y border-neutral-gray-light bg-neutral-bg-light/60 py-1">
            {item.children?.map((child) => renderItem(child))}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(event) => {
          event.stopPropagation();
          updatePosition();
          setOpen((value) => !value);
        }}
        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-transparent text-neutral-gray-dark transition-colors hover:border-brand-red-100 hover:bg-brand-red-50 hover:text-brand-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-red-200"
      >
        <MoreVertical className="h-4 w-4" />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{ top: pos.top, left: pos.left }}
            className="fixed z-[9999] max-h-80 w-52 overflow-y-auto rounded-xl border border-neutral-gray-light bg-white py-1 shadow-xl"
          >
            {items.map((item) => renderItem(item))}
          </div>,
          document.body
        )}
    </>
  );
}
