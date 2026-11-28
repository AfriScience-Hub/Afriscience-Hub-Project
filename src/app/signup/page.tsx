'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, Phone, User, ArrowRight, Loader2 } from 'lucide-react';
import logoImg from "../../assets/logo.png";
import { Button } from '../components/ui/Button';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { useAuth } from '../context/AuthContext';
import { useAppDispatch } from '@/store/hooks';
import { fetchGoogleClientId } from '@/store/authSlice';
import { toast } from 'sonner';

export default function SignUp() {
  // --- All hooks first, before any early return ---
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [googleClientId, setGoogleClientId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { signup, googleLogin, isAuthenticated } = useAuth();
  const dispatch = useAppDispatch();
  const router = useRouter();

  // Redirect if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, router]);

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
        toast.error("We couldn't start Google sign-up right now. Please try again or use the form below.");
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
      await googleLogin(token, true);
      toast.success('Signed in with Google!');
      router.push('/dashboard');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Google sign-up failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast.error('Please enter your full name.');
      return;
    }
    if (!email.trim()) {
      toast.error('Please enter your email address.');
      return;
    }
    if (!phone.trim()) {
      toast.error('Please enter your phone number.');
      return;
    }
    if (!password.trim()) {
      toast.error('Please enter a password.');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);
    try {
      await signup(fullName, email, phone, password);
      toast.success('Account created! Please verify your email.');
      router.push(`/verify-email?email=${encodeURIComponent(email)}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-neutral-bg-light py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 bg-white p-8 rounded-2xl shadow-sm border border-neutral-gray-light">
        <div className="text-center flex flex-col items-center">
          <Link href="/" className="mb-6">
            <Image src={logoImg.src} alt="AFRISCIENCE HUB" width={0} height={0} sizes="100vw" className="h-12 w-auto" />
          </Link>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-neutral-black">
            Create an account
          </h2>
          <p className="mt-2 text-sm text-neutral-gray-dark">
            Join the African science and innovation ecosystem today.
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
              <span className="bg-white px-2 text-neutral-gray-medium">Or sign up with</span>
            </div>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-neutral-black">
                Full Name
              </label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <User className="h-5 w-5 text-neutral-gray-medium" />
                </div>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className="block w-full rounded-md border-neutral-gray-light pl-10 focus:border-brand-red-600 focus:ring-brand-red-600 sm:text-sm py-2.5 border"
                  placeholder="John Doe"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-neutral-black">
                Email Address
              </label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Mail className="h-5 w-5 text-neutral-gray-medium" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="block w-full rounded-md border-neutral-gray-light pl-10 focus:border-brand-red-600 focus:ring-brand-red-600 sm:text-sm py-2.5 border"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-neutral-black">
                Phone Number
              </label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Phone className="h-5 w-5 text-neutral-gray-medium" />
                </div>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="block w-full rounded-md border-neutral-gray-light pl-10 focus:border-brand-red-600 focus:ring-brand-red-600 sm:text-sm py-2.5 border"
                  placeholder="+254 700 000 000"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-neutral-black">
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
                  autoComplete="new-password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="block w-full rounded-md border-neutral-gray-light pl-10 pr-10 focus:border-brand-red-600 focus:ring-brand-red-600 sm:text-sm py-2.5 border"
                  placeholder="Min. 8 characters"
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

            <div>
              <label htmlFor="confirm-password" className="block text-sm font-medium text-neutral-black">
                Confirm Password
              </label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Lock className="h-5 w-5 text-neutral-gray-medium" />
                </div>
                <input
                  id="confirm-password"
                  name="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  className="block w-full rounded-md border-neutral-gray-light pl-10 pr-10 focus:border-brand-red-600 focus:ring-brand-red-600 sm:text-sm py-2.5 border"
                  placeholder="Re-enter password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-gray-medium hover:text-neutral-gray-dark cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 bg-brand-navy-900 hover:bg-brand-navy-800">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              {loading ? 'Creating account...' : 'Sign Up'}
            </Button>
            
            <p className="text-xs text-center text-neutral-gray-medium mt-4">
              By clicking "Sign Up", you agree to our <Link href="/terms" className="underline hover:text-brand-red-600">Terms of Service</Link> and <Link href="/privacy" className="underline hover:text-brand-red-600">Privacy Policy</Link>.
            </p>
          </form>

          <p className="text-center text-sm text-neutral-gray-dark">
            Already have an account?{' '}
            <Link href="/login" className="font-medium text-brand-red-600 hover:text-brand-red-700">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
