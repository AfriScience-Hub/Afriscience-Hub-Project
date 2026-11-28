'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, Phone, Loader2 } from 'lucide-react';
import littleLogo from "../../assets/littleLogo.png";
import { Button } from '../components/ui/Button';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { useAuth } from '../context/AuthContext';
import { useAppDispatch } from '@/store/hooks';
import { fetchGoogleClientId } from '@/store/authSlice';
import { toast } from 'sonner';

function LoginContent() {
  // --- All hooks first, before any early return ---
  const [showPassword, setShowPassword] = useState(false);
  const [usePhone, setUsePhone] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const rememberRef = useRef(false);
  rememberRef.current = remember;
  const [googleClientId, setGoogleClientId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login, googleLogin, isAuthenticated } = useAuth();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('from') || '/dashboard';
  const reason = searchParams.get('reason');

  // Session expired toast
  useEffect(() => {
    if (reason === 'session_expired') {
      toast.error('Your session has expired. Please sign in again.');
    }
  }, [reason]);

  // Redirect if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [isAuthenticated, router, redirectTo]);

  // Fetch Google client ID on mount.
  useEffect(() => {
    dispatch(fetchGoogleClientId()).then((res: any) => {
      const data = res?.payload?.data ?? res?.payload ?? null;
      // console.log('=== GOOGLE CLIENT ID RESPONSE ===', data);
      const id =
        data?.CLIENT_ID ??
        data?.clientId ??
        data?.client_id ??
        data?.googleClientId ??
        data?.client ??
        data?.id ??
        data?.google_client_id ??
        data?.details?.CLIENT_ID ??
        data?.details?.clientId ??
        data?.details?.client_id ??
        null;
      if (id) {
        setGoogleClientId(id);
      } else {
        console.warn('No client ID field found in response. Full response:', data);
        toast.error("We couldn't start Google sign-in right now. Please try again or use your email/phone.");
      }
    });
  }, [dispatch]);

  // --- Early returns AFTER all hooks ---
  if (isAuthenticated) {
    return null;
  }

  const handleGoogleResponse = async (token: string) => {
    setLoading(true);
    try {
      await googleLogin(token, rememberRef.current);
      toast.success('Signed in with Google!');
      router.push(redirectTo);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Google sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      toast.error('Please enter your email or phone number.');
      return;
    }
    if (!password.trim()) {
      toast.error('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      await login(identifier, password, remember);
      toast.success('Welcome back! You are now logged in.');
      router.push(redirectTo);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-neutral-bg-light py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 bg-white p-8 rounded-2xl shadow-sm border border-neutral-gray-light">
        <div className="text-center flex flex-col items-center">
          <Link href="/" className="mb-6">
            <Image src={littleLogo.src} alt="AFRISCIENCE HUB" width={0} height={0} sizes="100vw" className="h-12 w-auto" />
          </Link>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-neutral-black">
            Welcome back
          </h2>
          <p className="mt-2 text-sm text-neutral-gray-dark">
            Sign in to access your dashboard and connect with the ecosystem.
          </p>
        </div>

        <div className="mt-8 space-y-6">
          <GoogleSignInButton
            clientId={googleClientId}
            onCredential={handleGoogleResponse}
            disabled={loading}
          />

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-gray-light" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-white px-2 text-neutral-gray-medium">Or continue with</span>
            </div>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="identifier" className="block text-xs lg:text-sm font-medium text-neutral-black">
                    {usePhone ? 'Phone Number' : 'Email Address'}
                  </label>
                  <button
                    type="button"
                    onClick={() => setUsePhone(!usePhone)}
                    className="text-xs text-brand-red-600 hover:text-brand-red-700 font-medium cursor-pointer"
                  >
                    Use {usePhone ? 'Email' : 'Phone'} instead
                  </button>
                </div>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    {usePhone ? (
                      <Phone className="h-5 w-5 text-neutral-gray-medium" />
                    ) : (
                      <Mail className="h-5 w-5 text-neutral-gray-medium" />
                    )}
                  </div>
                  <input
                    id="identifier"
                    name="identifier"
                    type={usePhone ? "tel" : "email"}
                    autoComplete={usePhone ? "tel" : "email"}
                    value={identifier}
                    onChange={e => setIdentifier(e.target.value)}
                    className="block w-full rounded-md border-neutral-gray-light pl-10 focus:border-brand-red-600 focus:ring-brand-red-600 sm:text-sm py-2.5 border"
                    placeholder={usePhone ? "+254 700 000 000" : "you@example.com"}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-xs lg:text-sm font-medium text-neutral-black">
                  Password
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Lock className="h-5 w-5 text-neutral-gray-medium" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="block w-full rounded-md border-neutral-gray-light pl-10 pr-10 focus:border-brand-red-600 focus:ring-brand-red-600 sm:text-sm py-2.5 border"
                    placeholder="Enter password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-gray-medium hover:text-neutral-gray-dark cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-gray-light text-brand-red-600 focus:ring-brand-red-600"
                />
                <label htmlFor="remember-me" className="ml-2 block text-xs lg:text-sm text-neutral-gray-dark">
                  Remember me
                </label>
              </div>
              <div className="text-sm">
                <a href="#" className="font-medium text-brand-red-600 hover:text-brand-red-700">
                  Forgot your password?
                </a>
              </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full bg-brand-navy-900 hover:bg-brand-navy-800 flex items-center justify-center gap-2">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          <p className="text-center text-sm text-neutral-gray-dark">
            Don't have an account?{' '}
            <Link href="/signup" className="font-medium text-brand-red-600 hover:text-brand-red-700">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Login() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-neutral-bg-light">
        <Loader2 className="h-8 w-8 animate-spin text-brand-red-600" />
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}
