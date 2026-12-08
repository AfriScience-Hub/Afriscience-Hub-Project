'use client';

import { useEffect, useState } from 'react';
import { Wallet, Plus, RefreshCw, Loader2, AlertTriangle, Coins, Landmark } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchWalletBalance, fetchWalletHistory } from '@/store/walletSlice';
import { AshWalletTopupModal } from './AshWalletTopupModal';
import { TransactionHistory } from './TransactionHistory';
import { PayoutMethodSection } from './PayoutMethodSection';

// All wallet money is USD-denominated, regardless of the user's profile country.
const CURRENCY = 'USD';

type WalletSection = 'wallet' | 'payout';

/**
 * Balances are ASH coins, so they are rendered as a plain figure next to a
 * coin icon — never with a currency symbol. Top-ups remain USD-denominated.
 */
function formatCoins(value: number | undefined | null): string {
  return new Intl.NumberFormat('en', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value ?? 0) || 0);
}

export function WalletTab() {
  const dispatch = useAppDispatch();
  const { wallet, walletLoading, walletError, historyPagination } = useAppSelector((s) => s.wallet);
  const [topupOpen, setTopupOpen] = useState(false);
  const [section, setSection] = useState<WalletSection>('wallet');

  useEffect(() => {
    dispatch(fetchWalletBalance());
    dispatch(fetchWalletHistory({ page: 1 }));
  }, [dispatch]);

  const refresh = () => {
    dispatch(fetchWalletBalance());
    dispatch(fetchWalletHistory({ page: historyPagination?.page ?? 1 }));
  };

  const sections: { id: WalletSection; label: string; icon: typeof Wallet }[] = [
    { id: 'wallet', label: 'ASH Wallet', icon: Wallet },
    { id: 'payout', label: 'Payout Method', icon: Landmark },
  ];

  return (
    <div className="space-y-6">
      <div className="inline-flex rounded-xl border border-neutral-gray-light bg-neutral-bg-light p-1">
        {sections.map((item) => {
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-white text-brand-navy-900 shadow-sm'
                  : 'text-neutral-gray-medium hover:text-neutral-black'
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {section === 'wallet' ? (
        <>
          <div className="rounded-xl border border-neutral-gray-light bg-white p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-sm font-bold text-neutral-black flex items-center gap-2">
                <Wallet className="h-4 w-4 text-brand-navy-900" /> ASH Wallet
              </h4>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={refresh}
                  title="Refresh wallet"
                  className="p-2 text-neutral-gray-dark hover:text-brand-navy-900 rounded-lg hover:bg-neutral-bg-light cursor-pointer transition-colors"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setTopupOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-brand-navy-900 rounded-lg hover:bg-brand-navy-700 cursor-pointer transition-colors"
                >
                  <Plus className="h-4 w-4" /> Top Up
                </button>
              </div>
            </div>

            {walletLoading && !wallet ? (
              <div className="flex items-center gap-3 py-6">
                <Loader2 className="h-5 w-5 text-brand-navy-900 animate-spin" />
                <p className="text-sm text-neutral-gray-medium">Loading wallet&hellip;</p>
              </div>
            ) : wallet ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-gradient-to-br from-brand-navy-900 to-brand-navy-700 p-6 text-white">
                  <p className="text-xs text-neutral-200 mb-1">Available Balance</p>
                  <p className="flex items-center gap-2 text-3xl font-bold">
                    <Coins className="h-7 w-7 text-amber-300" />
                    {formatCoins(wallet.balance)}
                  </p>
                </div>
                <div className="rounded-xl bg-gradient-to-br from-amber-700 to-amber-500 p-6 text-white">
                  <p className="text-xs text-amber-100 mb-1">Reserved Balance</p>
                  <p className="flex items-center gap-2 text-3xl font-bold">
                    <Coins className="h-7 w-7 text-amber-100" />
                    {formatCoins(wallet.reservedBalance)}
                  </p>
                  <p className="text-[11px] text-amber-100/90 mt-2">Held while a listing is pending review. Refunded if rejected.</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
                <p className="text-sm text-amber-800">{walletError || 'Your wallet is not available yet.'}</p>
              </div>
            )}
          </div>

          <TransactionHistory filter="wallet" />
        </>
      ) : (
        <PayoutMethodSection />
      )}

      <AshWalletTopupModal open={topupOpen} currency={CURRENCY} onClose={() => setTopupOpen(false)} />
    </div>
  );
}
