'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

import { toast } from 'sonner';

const SignUpPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { signUp, signInWithGoogle, user, loading: authLoading } = useAuth();
  const router = useRouter();

  // Redirect if already authenticated and not currently performing a sign-up action
  useEffect(() => {
    if (!authLoading && user && !loading) {
      router.push('/sorting');
    }
  }, [user, authLoading, router, loading]);

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (password !== confirmPassword) {
      const msg = 'Passwords do not match';
      setError(msg);
      toast.error(msg);
      setLoading(false);
      return;
    }

    try {
      await signUp(email, password, displayName);
      toast.success('Account created! Welcome to the Academy.');

      // Redirect to sorting is safe here as it's always a new account
      router.push('/sorting');
    } catch (error: any) {
      const errorMsg = error.message || 'Account creation failed.';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setTimeout(() => setLoading(false), 500);
    }
  };

  const handleGoogleSignUp = async () => {
    setLoading(true);
    setError('');

    try {
      const { isNewUser } = await signInWithGoogle();
      toast.success(isNewUser ? 'Welcome! Let us find your house.' : 'Welcome back!');

      if (isNewUser) {
        router.push('/sorting');
      } else {
        // Redirect for existing users handled by useEffect
      }
    } catch (error: any) {
      toast.error(error.message || 'Google Sign-Up failed.');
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
              Create Account
            </h1>
            <p className="text-gray-500 font-medium">
              Join us and start your learning journey today.
            </p>
          </div>

          <form onSubmit={handleEmailSignUp} className="space-y-6">
            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-100 animate-in fade-in zoom-in-95 duration-300">
                <p className="text-sm text-red-600 font-medium">{error}</p>
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-gray-50/50 text-slate-900 placeholder:text-slate-400"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                />
              </div>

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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-1">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    placeholder="Create password"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-gray-50/50 text-slate-900 placeholder:text-slate-400"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-1">
                    Confirm <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    placeholder="Repeat password"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-gray-50/50 text-slate-900 placeholder:text-slate-400"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full py-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-lg shadow-lg shadow-indigo-200 transition-all transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
            >
              {loading ? 'Creating account...' : 'Sign Up'}
            </Button>

            <div className="relative flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-100"></div>
              </div>
              <span className="relative px-4 bg-white text-xs font-bold text-gray-400 uppercase tracking-widest">Or, Join with</span>
            </div>

            <Button
              type="button"
              variant="ghost"
              onClick={handleGoogleSignUp}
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
              Already have an account?{' '}
              <Link href="/sign-in" className="text-indigo-600 hover:text-indigo-700 hover:underline">
                Log in here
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
          {/* Geometric shapes identical to Sign In for consistency */}
          <div className="col-start-1 col-span-2 row-start-1 row-span-2 bg-indigo-800 rounded-br-[100px] m-1 overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-24 h-24 border-[16px] border-indigo-700 rounded-full border-t-transparent animate-spin duration-[10s] linear"></div>
            </div>
          </div>

          <div className="col-start-5 col-span-2 row-start-1 row-span-2 bg-indigo-900/50 m-1 rounded-bl-[100px] flex items-center justify-center">
            <div className="grid grid-cols-4 gap-2">
              {[...Array(16)].map((_, i) => (
                <div key={i} className="w-3 h-3 bg-indigo-400 rounded-full opacity-50"></div>
              ))}
            </div>
          </div>

          <div className="col-start-1 row-start-3 m-1 flex flex-col gap-2 items-center justify-center">
            <div className="w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-b-[40px] border-b-blue-400 rotate-180"></div>
            <div className="w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-b-[40px] border-b-blue-400"></div>
          </div>

          <div className="col-start-2 col-span-4 row-start-2 row-span-4 relative flex items-center justify-center">
            <div className="w-80 h-80 rounded-full border-[20px] border-indigo-700/30 flex items-center justify-center p-8 bg-indigo-900/10 backdrop-blur-sm">
              <div className="w-full h-full border-[10px] border-indigo-500/40 rounded-full flex items-center justify-center">
                <div className="w-32 h-32 bg-indigo-500 rounded-2xl rotate-45 shadow-2xl shadow-indigo-500/20"></div>
              </div>
            </div>
            <div className="absolute top-1/4 left-1/4 w-12 h-12 bg-yellow-400 rounded-lg animate-bounce duration-[3s] rotate-12"></div>
            <div className="absolute bottom-1/4 right-1/4 w-8 h-8 bg-cyan-400 rounded-full animate-pulse"></div>
            <div className="absolute top-1/3 right-1/4 w-10 h-10 border-4 border-indigo-400 rounded-full animate-ping duration-[4s]"></div>
          </div>

          <div className="col-start-5 col-span-2 row-start-5 row-span-2 bg-cyan-500/80 m-1 rounded-tl-[100px] p-8 flex items-end justify-end">
            <div className="w-full h-full border border-white/20 rounded-full"></div>
          </div>

          <div className="col-start-1 col-span-2 row-start-6 m-1 bg-indigo-700/50 rounded-tr-full"></div>
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-indigo-950/80 via-transparent to-transparent"></div>

        <div className="absolute bottom-12 left-12 p-6 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 animate-in slide-in-from-bottom-8 duration-1000 delay-300">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-500 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <p className="text-white font-bold text-lg">Secure & Personalized</p>
              <p className="text-indigo-200 text-sm">Join the next generation of learners</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;
