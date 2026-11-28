'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';

type GooglePromptNotification = {
  isNotDisplayed: () => boolean;
  isSkippedMoment: () => boolean;
  isDismissedMoment: () => boolean;
};

type GoogleAccountsId = {
  initialize: (config: Record<string, unknown>) => void;
  renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
  prompt: (momentListener?: (notification: GooglePromptNotification) => void) => void;
};

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleAccountsId } };
  }
}

const GSI_SRC = 'https://accounts.google.com/gsi/client';

// One shared loader so navigating between /login and /signup never injects a
// second script or removes the one that is still loading. This also avoids the
// React Strict Mode cleanup bug that used to leave the page without GIS.
let gsiLoader: Promise<void> | null = null;

function loadGsi(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Identity Services requires a browser.'));
  }
  if (window.google?.accounts?.id) return Promise.resolve();
  if (gsiLoader) return gsiLoader;

  gsiLoader = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GSI_SRC}"]`);
    const settle = () => {
      if (window.google?.accounts?.id) resolve();
      else reject(new Error('Google Identity Services loaded without the accounts API.'));
    };

    if (existing) {
      existing.addEventListener('load', settle, { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Failed to load Google Identity Services.')),
        { once: true },
      );
      return;
    }

    const script = document.createElement('script');
    script.src = GSI_SRC;
    script.async = true;
    script.defer = true;
    script.addEventListener('load', settle, { once: true });
    script.addEventListener(
      'error',
      () => {
        gsiLoader = null;
        reject(new Error('Failed to load Google Identity Services.'));
      },
      { once: true },
    );
    document.head.appendChild(script);
  });

  return gsiLoader;
}

interface GoogleSignInButtonProps {
  clientId: string | null;
  onCredential: (credential: string) => void;
  disabled?: boolean;
}

/**
 * Official "Continue with Google" button rendered through Google Identity
 * Services. Unlike a custom button that only called `prompt()` (One Tap), this
 * button still works when FedCM / third-party sign-in is disabled, because the
 * browser shows Google's own account chooser for the button flow.
 */
export default function GoogleSignInButton({
  clientId,
  onCredential,
  disabled = false,
}: GoogleSignInButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const credentialRef = useRef(onCredential);
  credentialRef.current = onCredential;
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;
    setState('loading');

    loadGsi()
      .then(() => {
        if (cancelled) return;
        const gsi = window.google?.accounts?.id;
        const container = containerRef.current;
        if (!gsi || !container) {
          setState('error');
          return;
        }

        container.innerHTML = '';
        gsi.initialize({
          client_id: clientId,
          callback: (response: { credential?: string }) => {
            if (response?.credential) credentialRef.current(response.credential);
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        const width = Math.min(Math.max(container.clientWidth || 384, 240), 400);
        gsi.renderButton(container, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          logo_alignment: 'left',
          width,
        });
        setState('ready');

        // One Tap is only an enhancement now. If Chrome suppresses it (FedCM
        // off, previously dismissed, no Google session) the button above is
        // still the supported sign-in path.
        try {
          gsi.prompt((notification) => {
            if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
              // Nothing to do: the rendered button remains available.
            }
          });
        } catch {
          /* One Tap is optional. */
        }
      })
      .catch(() => {
        if (!cancelled) setState('error');
      });

    return () => {
      cancelled = true;
    };
  }, [clientId]);

  return (
    <div className={`w-full ${disabled ? 'pointer-events-none opacity-60' : ''}`}>
      <div className="relative w-full">
        <div
          ref={containerRef}
          className={`flex w-full items-center justify-center ${
            state === 'error' ? 'hidden' : 'min-h-[40px]'
          }`}
        />
        {(state === 'idle' || state === 'loading') && (
          <div className="absolute inset-0 flex items-center justify-center gap-2 text-xs text-neutral-gray-medium">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading Google sign-in…
          </div>
        )}
      </div>

      {state === 'error' && (
        <button
          type="button"
          disabled
          className="flex w-full cursor-not-allowed items-center justify-center rounded-md border border-neutral-gray-light bg-neutral-bg-light px-4 py-2.5 text-sm font-medium text-neutral-gray-medium"
        >
          Google sign-in unavailable — use email &amp; password
        </button>
      )}
    </div>
  );
}
