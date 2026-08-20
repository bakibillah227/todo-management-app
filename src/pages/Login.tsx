import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface LoginProps {
  onNavigateRegister?: () => void;
  onNavigateHome?: () => void;
  onSuccess?: () => void;
}

export const Login: React.FC<LoginProps> = ({
  onNavigateRegister,
  onNavigateHome,
  onSuccess,
}) => {
  const { login } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage('Please enter your email address.');
      return;
    }

    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      await login(trimmedEmail, password);
      showToast('Welcome back. Successfully signed in.', 'success');
      if (onSuccess) onSuccess();
    } catch (err: any) {
      let msg = 'Unable to sign in. Please verify your email and password.';
      if (err.message && !err.message.includes('object Object')) {
        msg = err.message;
      }
      setErrorMessage(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFBFA] flex flex-col justify-between py-8 px-4 sm:px-6 selection:bg-neutral-900 selection:text-white font-sans antialiased">
      {/* Top back navigation */}
      <div className="w-full max-w-sm mx-auto flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>

        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-neutral-900 text-white rounded flex items-center justify-center text-[10px] font-bold">
            <Check className="w-3 h-3 stroke-[2.5]" />
          </div>
          <span className="text-xs font-medium text-neutral-900">TaskFlow</span>
        </div>
      </div>

      {/* Main Login Card */}
      <div className="w-full max-w-sm mx-auto my-auto py-6">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="bg-white p-7 sm:p-8 rounded-xl border border-neutral-200/80 shadow-xs"
        >
          {/* Header */}
          <div className="space-y-1 mb-6">
            <h1 className="text-lg font-semibold tracking-tight text-neutral-900">
              Sign in to TaskFlow
            </h1>
            <p className="text-xs text-neutral-500 font-normal">
              Enter your email and password to access your workspace.
            </p>
          </div>

          {/* Error banner */}
          {errorMessage && (
            <div className="mb-5 p-3 rounded-lg bg-rose-50 border border-rose-200/80 text-rose-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div className="font-normal leading-relaxed">{errorMessage}</div>
            </div>
          )}

          {/* Form */}
          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            {/* Email Field */}
            <div>
              <label
                htmlFor="login-email-input"
                className="block text-xs font-normal text-neutral-700 mb-1"
              >
                Email
              </label>
              <input
                id="login-email-input"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3 py-2 bg-neutral-50/50 border border-neutral-200/80 rounded-lg text-xs font-normal text-neutral-900 placeholder:text-neutral-400 transition-colors focus:bg-white focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none"
              />
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="login-password-input"
                  className="block text-xs font-normal text-neutral-700"
                >
                  Password
                </label>
              </div>
              <div className="relative">
                <input
                  id="login-password-input"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-3 pr-9 py-2 bg-neutral-50/50 border border-neutral-200/80 rounded-lg text-xs font-normal text-neutral-900 placeholder:text-neutral-400 transition-colors focus:bg-white focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 transition-colors cursor-pointer"
                  title={showPassword ? 'Hide password' : 'Show password'}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember Me Checkbox */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-xs text-neutral-600 font-normal cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-neutral-300 text-neutral-900 focus:ring-0 focus:outline-none cursor-pointer"
                />
                <span>Remember this device</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              id="login-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 px-4 rounded-lg text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-800 transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 shadow-xs focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none"
            >
              {loading ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          {/* Switch to Register link */}
          <div className="mt-6 pt-4 border-t border-neutral-100 text-center text-xs text-neutral-500 font-normal">
            Don't have an account?{' '}
            <button
              id="goto-register-btn"
              type="button"
              onClick={onNavigateRegister}
              className="font-medium text-neutral-900 hover:underline cursor-pointer"
            >
              Create an account
            </button>
          </div>
        </motion.div>
      </div>

      {/* Bottom Minimal Footer / Privacy assurance */}
      <div className="w-full max-w-sm mx-auto text-center text-[11px] text-neutral-400 font-normal flex items-center justify-center gap-1.5 pb-2">
        <ShieldCheck className="w-3.5 h-3.5 text-neutral-400" />
        <span>Secure JWT session & isolated tenant storage</span>
      </div>
    </div>
  );
};

export default Login;
