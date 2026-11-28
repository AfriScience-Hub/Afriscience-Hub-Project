'use client';

import { useEffect, useRef, useState } from 'react';
import { Wifi, WifiOff, TriangleAlert } from 'lucide-react';

type NetworkState = 'offline' | 'slow' | 'unreachable' | 'online' | null;

const SLOW_CONNECTIONS = new Set(['slow-2g', '2g']);

/**
 * Small, unobtrusive connection indicator. It appears briefly when the browser
 * goes offline, when a request is unusually slow, or when the API cannot be
 * reached — similar to the offline banners in Chrome and GitHub.
 */
export default function NetworkStatus() {
  const [state, setState] = useState<NetworkState>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

    const handleOnline = () => showTemporarily('online', 3000);
    const handleSlow = () => showTemporarily('slow');
    const handleUnreachable = () => {
      if (navigator.onLine === false) {
        setState('offline');
        return;
      }
      showTemporarily('unreachable');
    };

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setState('offline');
    }

    // Data-saver / 2G-style connections can be detected up front on browsers
    // that expose the Network Information API.
    const connection = (navigator as Navigator & {
      connection?: { effectiveType?: string; addEventListener?: (type: string, cb: () => void) => void; removeEventListener?: (type: string, cb: () => void) => void };
    }).connection;

    const checkConnection = () => {
      if (navigator.onLine === false) {
        setState('offline');
        return;
      }
      if (connection?.effectiveType && SLOW_CONNECTIONS.has(connection.effectiveType)) {
        showTemporarily('slow', 5000);
      }
    };

    checkConnection();

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    window.addEventListener('app:network-slow', handleSlow);
    window.addEventListener('app:network-unreachable', handleUnreachable);
    connection?.addEventListener?.('change', checkConnection);

    return () => {
      clearTimer();
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('app:network-slow', handleSlow);
      window.removeEventListener('app:network-unreachable', handleUnreachable);
      connection?.removeEventListener?.('change', checkConnection);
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
      text: 'Your connection seems slow. Some things may take a little longer.',
      tone: 'bg-amber-500 text-white',
    },
    unreachable: {
      icon: WifiOff,
      text: "Can't reach the server. Check your connection and try again.",
      tone: 'bg-slate-900 text-white',
    },
    online: {
      icon: Wifi,
      text: "You're back online.",
      tone: 'bg-emerald-600 text-white',
    },
  }[state];

  const Icon = config.icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-4 right-4 z-[100] flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full px-4 py-2 text-xs font-medium shadow-lg ${config.tone}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{config.text}</span>
    </div>
  );
}
