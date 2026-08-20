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

interface RegisterProps {
  onNavigateLogin?: () => void;
  onNavigateHome?: () => void;
  onSuccess?: () => void;
}

export const Register: React.FC<RegisterProps> = ({
  onNavigateLogin,
  onNavigateHome,
  onSuccess,
}) => {
  const { register } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setErrorMessage('Please enter your full name.');
      return;
    }

    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify.');
      return;
    }

    setLoading(true);
    try {
      await register(trimmedName, trimmedEmail, password);
      showToast(`Welcome, ${trimmedName}! Your workspace is ready.`, 'success');
      if (onSuccess) onSuccess();
    } catch (err: any) {
      let msg = 'Registration failed. An account with this email may already exist.';
      if (err.message && !err.message.includes('object Object')) {
        msg = err.message;
      }
      setErrorMessage(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const passwordsMatch = password.length > 0 && password === confirmPassword;
  const passwordHasMinLength = password.length >= 6;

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

      {/* Main Register Card */}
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
              Create your account
            </h1>
            <p className="text-xs text-neutral-500 font-normal">
              Get started with a free, private TaskFlow workspace.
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
          <form className="space-y-3.5" onSubmit={handleSubmit} noValidate>
            {/* Full Name */}
            <div>
              <label
                htmlFor="register-name-input"
                className="block text-xs font-normal text-neutral-700 mb-1"
              >
                Full Name
              </label>
              <input
                id="register-name-input"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Maya Lin"
                className="w-full px-3 py-2 bg-neutral-50/50 border border-neutral-200/80 rounded-lg text-xs font-normal text-neutral-900 placeholder:text-neutral-400 transition-colors focus:bg-white focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none"
              />
            </div>

            {/* Email Field */}
            <div>
              <label
                htmlFor="register-email-input"
                className="block text-xs font-normal text-neutral-700 mb-1"
              >
                Email
              </label>
              <input
                id="register-email-input"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="maya@example.com"
                className="w-full px-3 py-2 bg-neutral-50/50 border border-neutral-200/80 rounded-lg text-xs font-normal text-neutral-900 placeholder:text-neutral-400 transition-colors focus:bg-white focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none"
              />
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="register-password-input"
                  className="block text-xs font-normal text-neutral-700"
                >
                  Password
                </label>
                <span className="text-[10px] text-neutral-400 font-normal">
                  {passwordHasMinLength ? '✓ 6+ chars' : 'Min 6 chars'}
                </span>
              </div>
              <div className="relative">
                <input
                  id="register-password-input"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={6}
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

            {/* Confirm Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="register-confirm-password-input"
                  className="block text-xs font-normal text-neutral-700"
                >
                  Confirm Password
                </label>
                {confirmPassword && (
                  <span
                    className={`text-[10px] font-normal ${
                      passwordsMatch ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {passwordsMatch ? '✓ Matches' : 'Mismatch'}
                  </span>
                )}
              </div>
              <input
                id="register-confirm-password-input"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full px-3 py-2 bg-neutral-50/50 border rounded-lg text-xs font-normal text-neutral-900 placeholder:text-neutral-400 transition-colors focus:bg-white focus:outline-none ${
                  confirmPassword && !passwordsMatch
                    ? 'border-rose-300 focus:border-rose-600 focus:ring-1 focus:ring-rose-600'
                    : 'border-neutral-200/80 focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900'
                }`}
              />
            </div>

            {/* Submit Button */}
            <button
              id="register-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 px-4 rounded-lg text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-800 transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 shadow-xs focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none"
            >
              {loading ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>Create Workspace</span>
              )}
            </button>
          </form>

          {/* Switch to Login link */}
          <div className="mt-6 pt-4 border-t border-neutral-100 text-center text-xs text-neutral-500 font-normal">
            Already have an account?{' '}
            <button
              id="goto-login-btn"
              type="button"
              onClick={onNavigateLogin}
              className="font-medium text-neutral-900 hover:underline cursor-pointer"
            >
              Sign in
            </button>
          </div>
        </motion.div>
      </div>

      {/* Bottom Minimal Footer / Privacy assurance */}
      <div className="w-full max-w-sm mx-auto text-center text-[11px] text-neutral-400 font-normal flex items-center justify-center gap-1.5 pb-2">
        <ShieldCheck className="w-3.5 h-3.5 text-neutral-400" />
        <span>Bcrypt salted password encryption & isolated tenant DB</span>
      </div>
    </div>
  );
};

export default Register;
