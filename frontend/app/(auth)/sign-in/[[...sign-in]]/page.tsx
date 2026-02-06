'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import Link from 'next/link';

import { toast } from 'sonner';

const SignInPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetEmailSent, setResetEmailSent] = useState(false);

  const { signIn, signInWithGoogle, user, loading: authLoading } = useAuth();
  const router = useRouter();

  // Redirect if already authenticated and not currently performing a sign-in action
  useEffect(() => {
    if (!authLoading && user && !loading) {
      router.push('/courses');
    }
  }, [user, authLoading, router, loading]);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password.trim()) {
      const msg = 'Please enter both email and password.';
      setError(msg);
      toast.error(msg);
      setLoading(false);
      return;
    }

    try {
      await signIn(trimmedEmail, password);
      toast.success('Login successful! Redirecting...');
      // The useEffect above will handle redirection to /courses once loading is false
    } catch (signInError: any) {
      console.error('Sign-in error:', signInError);
      const errorMessage = signInError.message || 'Authentication failed.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      // Small delay to ensure AuthContext has updated before we stop loading
      setTimeout(() => setLoading(false), 500);
    }
  };

  const handlePasswordReset = async () => {
    if (!email.trim()) {
      toast.error('Please enter your email address first.');
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email.trim().toLowerCase());
      setResetEmailSent(true);
      toast.success('Reset email sent! Please check your inbox.');
    } catch (error: any) {
      toast.error('Failed to send reset email. Please try again.');
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');

    try {
      const { isNewUser } = await signInWithGoogle();
      toast.success(isNewUser ? 'Account created! Welcome.' : 'Welcome back!');

      if (isNewUser) {
        router.push('/sorting');
      } else {
        // Redirection for existing users handled by useEffect
      }
    } catch (error: any) {
      toast.error('Google Sign-In failed. Please try again.');
    } finally {
      setTimeout(() => setLoading(false), 500);
    }
  };

  return (
    <div className="flex min-h-screen font-sans bg-white overflow-hidden">
      {/* Left Side - Form */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-12 lg:px-24 xl:px-32 animate-in fade-in slide-in-from-left-4 duration-1000 text-slate-900">
        <div className="max-w-md w-full mx-auto space-y-10">
          <div>
            <div className="flex items-center gap-2 mb-8">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center transform rotate-12">
                <span className="text-white font-bold text-xl">T</span>
              </div>
              <span className="text-xl font-bold text-gray-900 tracking-tight">AI-Tutor</span>
            </div>
            <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-3">
              Welcome back !
            </h1>
            <p className="text-gray-500 font-medium">
              Enter to get unlimited access to data & information.
            </p>
          </div>

          <form onSubmit={handleEmailSignIn} className="space-y-6">
            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-100 animate-in fade-in zoom-in-95 duration-300">
                <p className="text-sm text-red-600 font-medium">{error}</p>
              </div>
            )}

            {resetEmailSent && (
              <div className="p-4 rounded-xl bg-green-50 border border-green-100 animate-in fade-in zoom-in-95 duration-300">
                <p className="text-sm text-green-600 font-medium">
                  Password reset email sent! Check your inbox.
                </p>
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-1">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  placeholder="Enter your mail address"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-gray-50/50 text-slate-900 placeholder:text-slate-400"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-1">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="Enter password"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-gray-50/50 text-slate-900 placeholder:text-slate-400"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 transition-colors cursor-pointer" />
                <span className="text-sm font-medium text-gray-600">Remember me</span>
              </label>
              <button
                type="button"
                onClick={handlePasswordReset}
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors hover:underline"
              >
                Forgot your password?
              </button>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full py-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-lg shadow-lg shadow-indigo-200 transition-all transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Log In'}
            </Button>

            <div className="relative flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-100"></div>
              </div>
              <span className="relative px-4 bg-white text-xs font-bold text-gray-400 uppercase tracking-widest">Or, Login with</span>
            </div>

            <Button
              type="button"
              variant="ghost"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full py-6 rounded-xl border border-gray-200 hover:bg-gray-50 flex items-center justify-center gap-3 font-semibold text-gray-700 transition-all"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Sign up with google
            </Button>

            <p className="text-center text-sm font-semibold text-gray-900 mt-8">
              Don't have an account?{' '}
              <Link href="/sign-up" className="text-indigo-600 hover:text-indigo-700 hover:underline">
                Register here
              </Link>
            </p>
          </form>
        </div>
      </div>

      {/* Right Side - Geometric Decoration */}
      <div className="hidden lg:block lg:flex-1 bg-indigo-950 relative overflow-hidden animate-in fade-in duration-1000">
        {/* Animated Background Gradients */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-500/20 rounded-full blur-[120px] -mr-96 -mt-96"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[100px] -ml-40 -mb-40"></div>

        {/* Geometric Shapes Grid */}
        <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 opacity-40">
          {/* Top Left - Purple Shape */}
          <div className="col-start-1 col-span-2 row-start-1 row-span-2 bg-indigo-800 rounded-br-[100px] m-1 overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-24 h-24 border-[16px] border-indigo-700 rounded-full border-t-transparent animate-spin duration-[10s] linear"></div>
            </div>
          </div>

          {/* Top Right - Pattern */}
          <div className="col-start-5 col-span-2 row-start-1 row-span-2 bg-indigo-900/50 m-1 rounded-bl-[100px] flex items-center justify-center">
            <div className="grid grid-cols-4 gap-2">
              {[...Array(16)].map((_, i) => (
                <div key={i} className="w-3 h-3 bg-indigo-400 rounded-full opacity-50"></div>
              ))}
            </div>
          </div>

          {/* Middle Left - Abstract Triangles */}
          <div className="col-start-1 row-start-3 m-1 flex flex-col gap-2 items-center justify-center">
            <div className="w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-b-[40px] border-b-blue-400 rotate-180"></div>
            <div className="w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-b-[40px] border-b-blue-400"></div>
          </div>

          {/* Center - Large Geometric Art */}
          <div className="col-start-2 col-span-4 row-start-2 row-span-4 relative flex items-center justify-center">
            <div className="w-80 h-80 rounded-full border-[20px] border-indigo-700/30 flex items-center justify-center p-8 bg-indigo-900/10 backdrop-blur-sm">
              <div className="w-full h-full border-[10px] border-indigo-500/40 rounded-full flex items-center justify-center">
                <div className="w-32 h-32 bg-indigo-500 rounded-2xl rotate-45 shadow-2xl shadow-indigo-500/20"></div>
              </div>
            </div>
            {/* Floating Decorative Elements */}
            <div className="absolute top-1/4 left-1/4 w-12 h-12 bg-yellow-400 rounded-lg animate-bounce duration-[3s] rotate-12"></div>
            <div className="absolute bottom-1/4 right-1/4 w-8 h-8 bg-cyan-400 rounded-full animate-pulse"></div>
            <div className="absolute top-1/3 right-1/4 w-10 h-10 border-4 border-indigo-400 rounded-full animate-ping duration-[4s]"></div>
          </div>

          {/* Bottom Right - Solid Teal Shape */}
          <div className="col-start-5 col-span-2 row-start-5 row-span-2 bg-cyan-500/80 m-1 rounded-tl-[100px] p-8 flex items-end justify-end">
            <div className="w-full h-full border border-white/20 rounded-full"></div>
          </div>

          {/* Bottom Left - Circle Segment */}
          <div className="col-start-1 col-span-2 row-start-6 m-1 bg-indigo-700/50 rounded-tr-full"></div>
        </div>

        {/* Overlay with subtle glassmorphism */}
        <div className="absolute inset-0 bg-gradient-to-t from-indigo-950/80 via-transparent to-transparent"></div>

        {/* Floating Premium Badge or Stat (Optional) */}
        <div className="absolute bottom-12 left-12 p-6 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 animate-in slide-in-from-bottom-8 duration-1000 delay-300">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-500 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <p className="text-white font-bold text-lg">AI-Powered Learning</p>
              <p className="text-indigo-200 text-sm">Join over 10,000 students today</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignInPage;