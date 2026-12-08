'use client';

import { useMemo, useState } from 'react';
import { Eye, EyeOff, ShieldCheck, Save, Loader2 } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { api } from '@/lib/api';
import { friendlyErrorMessage } from '@/lib/errors';
import { ActiveSessionsSection } from './ActiveSessionsSection';
import { toast } from 'sonner';

const SECURITY_PREFS_KEY = 'afrisciencehub_security_question';

function formatDate(value?: string | null, withTime = false): string {
  if (!value) return '\u2014';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '\u2014';
  return d.toLocaleDateString('en-US', withTime
    ? { month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { month: 'long', day: 'numeric', year: 'numeric' });
}

/** Turns an enum-like role into readable text (e.g. SUPER_ADMIN → Super admin). */
function roleLabel(role?: string | null): string {
  if (!role) return '\u2014';
  const text = role.toLowerCase().replace(/_/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

interface SystemSecurityTabProps {
  govIdCode: string;
  oldPassword: string;
  onOldPasswordChange: (v: string) => void;
  newPassword: string;
  onNewPasswordChange: (v: string) => void;
  showOldPassword: boolean;
  onShowOldPasswordChange: (v: boolean) => void;
  showNewPassword: boolean;
  onShowNewPasswordChange: (v: boolean) => void;
  securityQuestion: string;
  onSecurityQuestionChange: (v: string) => void;
  securityAnswer: string;
  onSecurityAnswerChange: (v: string) => void;
}

export function SystemSecurityTab(props: SystemSecurityTabProps) {
  const { sessions, user } = useAppSelector(s => s.auth);
  const [saving, setSaving] = useState(false);

  // The most recent session is the latest successful login.
  const lastLogin = useMemo(() => {
    const times = sessions
      .map(s => new Date(s.createdAt || s.lastActive || '').getTime())
      .filter(t => Number.isFinite(t) && t > 0);
    if (times.length > 0) return new Date(Math.max(...times)).toISOString();
    return user?.updatedAt || null;
  }, [sessions, user?.updatedAt]);

  const handleSave = async () => {
    if (!!props.oldPassword !== !!props.newPassword) {
      toast.error('Enter both your current password and a new password.');
      return;
    }
    if (props.newPassword && props.newPassword.length < 8) {
      toast.error('Your new password must be at least 8 characters long.');
      return;
    }
    if (!props.newPassword && !props.securityAnswer.trim()) {
      toast.error('Enter a new password or a security answer to save.');
      return;
    }

    setSaving(true);
    try {
      if (props.oldPassword && props.newPassword) {
        await api.post('/auth/change-password', {
          oldPassword: props.oldPassword,
          newPassword: props.newPassword,
        });
      }
      if (props.securityAnswer.trim()) {
        localStorage.setItem(SECURITY_PREFS_KEY, JSON.stringify({
          question: props.securityQuestion,
          answer: props.securityAnswer.trim(),
        }));
      }
      toast.success(props.newPassword
        ? 'Password and security settings updated.'
        : 'Security settings updated.');
      props.onOldPasswordChange('');
      props.onNewPasswordChange('');
      props.onSecurityAnswerChange('');
    } catch (error) {
      toast.error(friendlyErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-bold text-neutral-black">System-Generated Information</h3>

      <div className="rounded-lg bg-neutral-bg-light border border-neutral-gray-light p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-neutral-gray-medium mb-1">Role</p>
            <p className="text-sm font-medium text-neutral-black">{roleLabel(user?.role)}</p>
          </div>
          <div>
            <p className="text-xs text-neutral-gray-medium mb-1">Account Creation Date</p>
            <p className="text-sm font-medium text-neutral-black">{formatDate(user?.createdAt)}</p>
          </div>
          <div>
            <p className="text-xs text-neutral-gray-medium mb-1">Last Login Date</p>
            <p className="text-sm font-medium text-neutral-black">{formatDate(lastLogin, true)}</p>
          </div>
        </div>
      </div>

      <ActiveSessionsSection />

      <h3 className="text-lg font-bold text-neutral-black pt-2">Security Settings</h3>
      <div className="rounded-xl border border-neutral-gray-light bg-white p-5 space-y-4">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-green-100 text-green-700">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-bold text-neutral-black">Password &amp; account security</p>
            <p className="text-[11px] text-neutral-gray-medium">Update your password and security question below.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-neutral-gray-dark mb-2">Old Password</label>
            <div className="relative">
              <input type={props.showOldPassword ? 'text' : 'password'} value={props.oldPassword} onChange={e => props.onOldPasswordChange(e.target.value)} placeholder="Enter old password" className="w-full px-3 py-2 pr-10 rounded-lg border border-neutral-gray-light bg-white focus:outline-none focus:border-brand-navy-900" />
              <button type="button" onClick={() => props.onShowOldPasswordChange(!props.showOldPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-gray-medium hover:text-neutral-black cursor-pointer">
                {props.showOldPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-gray-dark mb-2">New Password</label>
            <div className="relative">
              <input type={props.showNewPassword ? 'text' : 'password'} value={props.newPassword} onChange={e => props.onNewPasswordChange(e.target.value)} placeholder="Enter new password" className="w-full px-3 py-2 pr-10 rounded-lg border border-neutral-gray-light bg-white focus:outline-none focus:border-brand-navy-900" />
              <button type="button" onClick={() => props.onShowNewPasswordChange(!props.showNewPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-gray-medium hover:text-neutral-black cursor-pointer">
                {props.showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-neutral-gray-dark mb-2">Security Question</label>
            <select value={props.securityQuestion} onChange={e => props.onSecurityQuestionChange(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-neutral-gray-light bg-white focus:outline-none focus:border-brand-navy-900">
              <option value="What is your mother's maiden name?">What is your mother&apos;s maiden name?</option>
              <option value="What was the name of your first pet?">What was the name of your first pet?</option>
              <option value="What city were you born in?">What city were you born in?</option>
              <option value="What is your favorite book?">What is your favorite book?</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-gray-dark mb-2">Security Answer</label>
            <input type="text" value={props.securityAnswer} onChange={e => props.onSecurityAnswerChange(e.target.value)} placeholder="Your answer" className="w-full px-3 py-2 rounded-lg border border-neutral-gray-light bg-white focus:outline-none focus:border-brand-navy-900" />
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#453DD8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#372fb5] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save security settings
          </button>
        </div>
      </div>
    </div>
  );
}
