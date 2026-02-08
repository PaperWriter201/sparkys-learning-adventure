
import React, { useState } from 'react';
import { Heart, Mail, Lock, User, LogIn } from 'lucide-react';

interface LoginPageProps {
  onGoogleSignIn: () => void;
  onEmailSignIn: (email: string, password: string) => void;
  onEmailSignUp: (email: string, password: string) => void;
  onGuestContinue: () => void;
  error: string | null;
  clearError: () => void;
}

const DONATE_URL = 'https://buy.stripe.com/fZubJ3eAt2cl1728EV3gk00';

const LoginPage: React.FC<LoginPageProps> = ({
  onGoogleSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onGuestContinue,
  error,
  clearError,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSignUp) {
      onEmailSignUp(email, password);
    } else {
      onEmailSignIn(email, password);
    }
  };

  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center p-6">
      <div className="max-w-xl w-full bg-white rounded-[3rem] shadow-2xl p-10 text-center border-b-8 border-gray-100">
        <div className="w-24 h-24 bg-yellow-400 rounded-3xl mx-auto mb-6 flex items-center justify-center text-5xl shadow-lg kids-shadow">
          🚀
        </div>
        <h1 className="text-4xl font-black text-blue-600 mb-2">Sparky's World</h1>
        <p className="text-xl text-gray-500 mb-8 font-medium italic">Your Awesome Learning Adventure Awaits!</p>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-2xl text-red-600 font-medium text-sm">
            {error}
            <button onClick={clearError} className="ml-2 text-red-400 hover:text-red-600 font-bold">&times;</button>
          </div>
        )}

        {/* Google Sign In */}
        <button
          onClick={onGoogleSignIn}
          className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-white border-4 border-gray-100 rounded-2xl text-lg font-bold text-gray-700 hover:border-blue-400 hover:shadow-lg transition-all mb-4"
        >
          <svg width="24" height="24" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Sign in with Google
        </button>

        {/* Divider */}
        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-sm font-bold text-gray-400 uppercase">or</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        {/* Email Form */}
        <form onSubmit={handleSubmit} className="space-y-4 mb-6">
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              required
              className="w-full pl-12 pr-4 py-4 bg-gray-50 border-4 border-gray-100 rounded-2xl text-lg text-blue-600 font-bold focus:outline-none focus:border-yellow-400 transition-colors"
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              minLength={6}
              className="w-full pl-12 pr-4 py-4 bg-gray-50 border-4 border-gray-100 rounded-2xl text-lg text-blue-600 font-bold focus:outline-none focus:border-yellow-400 transition-colors"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-500 hover:bg-blue-600 text-white text-xl font-black px-6 py-4 rounded-2xl kids-shadow transition-all flex items-center justify-center gap-2"
          >
            <LogIn size={22} />
            {isSignUp ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <button
          onClick={() => { setIsSignUp(!isSignUp); clearError(); }}
          className="text-blue-500 font-bold hover:underline mb-6 block mx-auto"
        >
          {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
        </button>

        {/* Divider */}
        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-sm font-bold text-gray-400 uppercase">or</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        {/* Guest */}
        <button
          onClick={onGuestContinue}
          className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gray-50 border-4 border-gray-200 rounded-2xl text-lg font-bold text-gray-500 hover:border-green-400 hover:text-green-600 hover:bg-green-50 transition-all"
        >
          <User size={20} />
          Continue as Guest
        </button>
        <p className="text-xs text-gray-400 mt-2">Guest progress is saved locally and won't sync across devices</p>

        {/* Donate */}
        <div className="mt-8 pt-6 border-t-2 border-gray-100">
          <a
            href={DONATE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-pink-50 text-pink-500 rounded-2xl font-bold hover:bg-pink-100 transition-colors border-2 border-pink-200"
          >
            <Heart size={18} /> Support Sparky — Keep Learning Free!
          </a>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
