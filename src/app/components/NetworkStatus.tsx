'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { WifiOff, TriangleAlert } from 'lucide-react';

type NetworkState = 'offline' | 'slow' | 'unreachable' | null;

/**
 * Connection indicator.
 *
 * - "Offline" is always shown, because the browser knows it without a request.
 * - "Slow" and "unreachable" only come from real API requests (see lib/api.ts),
 *   so an idle, already-loaded page stays quiet even on a shaky connection.
 */
export default function NetworkStatus() {
  const [state, setState] = useState<NetworkState>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const clearTimer = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const showTemporarily = (next: NetworkState, duration = 6000) => {
      clearTimer();
      setState(next);
      timerRef.current = setTimeout(() => setState(null), duration);
    };

    const handleOffline = () => {
      clearTimer();
      setState('offline');
    };

    // Recovering from offline needs no toast of its own: the offline pill simply
    // disappears. This keeps idle pages silent as requested.
    const handleOnline = () => {
      clearTimer();
      setState(null);
    };

    const handleSlow = () => showTemporarily('slow');
    const handleUnreachable = () => {
      if (navigator.onLine === false) {
        clearTimer();
        setState('offline');
        return;
      }
      showTemporarily('unreachable');
    };

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setState('offline');
    }

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    window.addEventListener('app:network-slow', handleSlow);
    window.addEventListener('app:network-unreachable', handleUnreachable);

    return () => {
      clearTimer();
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('app:network-slow', handleSlow);
      window.removeEventListener('app:network-unreachable', handleUnreachable);
    };
  }, []);

  if (!state) return null;

  const config = {
    offline: {
      icon: WifiOff,
      text: "You're offline. Check your internet connection.",
      tone: 'bg-slate-900 text-white',
    },
    slow: {
      icon: TriangleAlert,
      text: 'Your connection is slow. This request may take longer.',
      tone: 'bg-amber-500 text-white',
    },
    unreachable: {
      icon: WifiOff,
      text: "Can't reach the server. Check your connection and try again.",
      tone: 'bg-slate-900 text-white',
    },
  }[state];

  const Icon = config.icon;

  // On public pages the feedback button lives in the bottom-right corner, so
  // stack above it on mobile and sit beside it on larger screens.
  const placement = pathname.startsWith('/admin')
    ? 'bottom-6 right-4 sm:right-6'
    : 'bottom-24 right-4 sm:bottom-6 sm:right-24';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed z-[100] flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full px-4 py-2 text-xs font-medium shadow-lg ${placement} ${config.tone}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{config.text}</span>
    </div>
  );
}
