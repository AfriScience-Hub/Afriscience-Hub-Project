'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  CreditCard, Globe2, Landmark, Plus, Send, Trash2, Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { WORLD_COUNTRIES } from '@/app/data/mockData';

interface PayoutMethod {
  id: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PAYOUT_METHODS: PayoutMethod[] = [
  { id: 'bank', label: 'Bank Account', description: 'Direct transfer to your local bank account', icon: Landmark },
  { id: 'wire', label: 'International Wire Transfer', description: 'SWIFT transfer to an international bank', icon: Globe2 },
  { id: 'payoneer', label: 'Payoneer', description: 'Receive funds through your Payoneer balance', icon: CreditCard },
  { id: 'paypal', label: 'PayPal', description: 'Payout to your verified PayPal e-mail', icon: Wallet },
  { id: 'western-union', label: 'Western Union', description: 'Cash pickup or mobile wallet transfer', icon: Send },
];

interface PayoutAccount {
  id: string;
  methodId: string;
  billingCountry: string;
  accountName: string;
  accountNumber: string;
}

const STORAGE_KEY = 'afrisciencehub_payout_accounts';

function readAccounts(): PayoutAccount[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PayoutAccount[]) : [];
  } catch {
    return [];
  }
}

function maskAccountNumber(value: string): string {
  const clean = value.replace(/\s+/g, '');
  if (clean.length <= 4) return clean;
  return `${'•'.repeat(Math.min(clean.length - 4, 8))}${clean.slice(-4)}`;
}

export function PayoutMethodSection() {
  const [selectedMethod, setSelectedMethod] = useState(PAYOUT_METHODS[0].id);
  const [accounts, setAccounts] = useState<PayoutAccount[]>([]);
  const [billingCountry, setBillingCountry] = useState('');
  const [accountName, setAccountName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');

  useEffect(() => {
    setAccounts(readAccounts());
  }, []);

  const persist = (next: PayoutAccount[]) => {
    setAccounts(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
  };

  const method = useMemo(
    () => PAYOUT_METHODS.find((item) => item.id === selectedMethod) ?? PAYOUT_METHODS[0],
    [selectedMethod],
  );
  const methodAccounts = accounts.filter((account) => account.methodId === selectedMethod);

  const canAdd = Boolean(billingCountry && accountName.trim() && accountNumber.trim());

  const handleAdd = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canAdd) return;
    const next: PayoutAccount[] = [
      {
        id: `pm-${Date.now()}`,
        methodId: selectedMethod,
        billingCountry,
        accountName: accountName.trim(),
        accountNumber: accountNumber.trim(),
      },
      ...accounts,
    ];
    persist(next);
    setBillingCountry('');
    setAccountName('');
    setAccountNumber('');
    toast.success(`${method.label} account added.`);
  };

  const removeAccount = (account: PayoutAccount) => {
    persist(accounts.filter((item) => item.id !== account.id));
    toast.success('Payout account removed.');
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-neutral-gray-light bg-white p-5">
        <h4 className="text-sm font-bold text-neutral-black">Payout Method</h4>
        <p className="mt-1 text-xs leading-relaxed text-neutral-gray-medium">
          Setup a convenient payout method that enables you receive funds for services rendered on the
          platform. Payout methods may vary in applicable transaction fees and duration.
        </p>
      </div>

      {/* Method selection */}
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-neutral-gray-dark">
          Choose a payout method
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {PAYOUT_METHODS.map((item) => {
            const active = item.id === selectedMethod;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedMethod(item.id)}
                className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? 'border-brand-navy-900 bg-brand-navy-900 text-white'
                    : 'border-neutral-gray-light bg-white text-neutral-black hover:bg-neutral-bg-light'
                }`}
              >
                <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${active ? 'text-white' : 'text-brand-red-600'}`} />
                <div className="min-w-0">
                  <p className="text-xs font-bold">{item.label}</p>
                  <p className={`mt-0.5 text-[10px] leading-snug ${active ? 'text-white/70' : 'text-neutral-gray-medium'}`}>
                    {item.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Add account form */}
      <form onSubmit={handleAdd} className="rounded-xl border border-neutral-gray-light bg-white p-5">
        <div className="flex items-center gap-2">
          <method.icon className="h-4 w-4 text-brand-navy-900" />
          <h5 className="text-sm font-bold text-neutral-black">Add {method.label} Account</h5>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-neutral-black">
              Billing Country / Region <span className="text-brand-red-600">*</span>
            </label>
            <select
              value={billingCountry}
              onChange={(event) => setBillingCountry(event.target.value)}
              className="w-full rounded-lg border border-neutral-gray-light bg-white px-3 py-2.5 text-xs text-neutral-black outline-none focus:border-brand-navy-900 focus:ring-2 focus:ring-brand-navy-900/20"
            >
              <option value="">Select country / region</option>
              {WORLD_COUNTRIES.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[10px] text-neutral-gray-medium">
              This is the location where the payout method was set up.
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-black">
              Account Name <span className="text-brand-red-600">*</span>
            </label>
            <input
              type="text"
              value={accountName}
              onChange={(event) => setAccountName(event.target.value)}
              placeholder="Name on the account"
              className="w-full rounded-lg border border-neutral-gray-light px-3 py-2.5 text-xs text-neutral-black outline-none focus:border-brand-navy-900 focus:ring-2 focus:ring-brand-navy-900/20"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-black">
              Account Number <span className="text-brand-red-600">*</span>
            </label>
            <input
              type="text"
              value={accountNumber}
              onChange={(event) => setAccountNumber(event.target.value)}
              placeholder="Account or wallet number"
              className="w-full rounded-lg border border-neutral-gray-light px-3 py-2.5 text-xs text-neutral-black outline-none focus:border-brand-navy-900 focus:ring-2 focus:ring-brand-navy-900/20"
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={!canAdd}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand-navy-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-navy-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" /> Add Account
          </button>
        </div>
      </form>

      {/* Saved accounts */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wide text-neutral-gray-dark">
            {method.label} Accounts
          </p>
          <span className="rounded-full bg-neutral-bg-light px-2.5 py-0.5 text-[10px] font-bold text-neutral-gray-dark">
            {methodAccounts.length}
          </span>
        </div>

        {methodAccounts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-neutral-gray-light bg-white p-8 text-center">
            <method.icon className="mx-auto mb-2 h-7 w-7 text-neutral-gray-light" />
            <p className="text-sm font-semibold text-neutral-black">No {method.label} account yet</p>
            <p className="mt-1 text-xs text-neutral-gray-medium">
              Add an account above. You can add multiple accounts for this method.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {methodAccounts.map((account) => (
              <div
                key={account.id}
                className="rounded-xl border border-neutral-gray-light bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-neutral-black">{account.accountName}</p>
                    <p className="mt-0.5 font-mono text-xs text-neutral-gray-dark">
                      {maskAccountNumber(account.accountNumber)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAccount(account)}
                    aria-label={`Remove ${account.accountName} account`}
                    className="cursor-pointer rounded-lg p-1.5 text-neutral-gray-medium transition-colors hover:bg-brand-red-50 hover:text-brand-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-2 text-[11px] text-neutral-gray-medium">
                  Billing Country / Region: {account.billingCountry}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
