import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Lock, Mail, User as UserIcon, LogIn, UserPlus, ShieldCheck, AlertCircle, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useFocusTrap } from '../../hooks/useFocusTrap';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login',
}) => {
  const { login, register } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const dialogRef = useFocusTrap<HTMLDivElement>(isOpen);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      if (mode === 'register') {
        if (!name.trim()) {
          setErrorMessage('Please enter your full name');
          setIsLoading(false);
          return;
        }
        if (!email.trim()) {
          setErrorMessage('Please enter a valid email address');
          setIsLoading(false);
          return;
        }
        if (password.length < 6) {
          setErrorMessage('Password must be at least 6 characters');
          setIsLoading(false);
          return;
        }

        await register(name.trim(), email.trim(), password);
        showToast(`Welcome, ${name.trim()}! Account created successfully.`, 'success');
      } else {
        if (!email.trim() || !password) {
          setErrorMessage('Please enter your email and password');
          setIsLoading(false);
          return;
        }

        await login(email.trim(), password);
        showToast('Signed in successfully!', 'success');
      }

      onClose();
    } catch (err: any) {
      const msg = err.message || err.response?.data?.message || 'Authentication failed. Please check credentials.';
      setErrorMessage(msg);
      showToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs"
          onClick={onClose}
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.96, opacity: 0, y: 8 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 8 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-md bg-white rounded-xl shadow-xl border border-neutral-200/90 overflow-hidden z-10"
          role="dialog"
          aria-modal="true"
          aria-label={mode === 'login' ? 'Sign in to workspace' : 'Create an account'}
          ref={dialogRef}
        >
          {/* Header */}
          <div className="bg-neutral-50/70 border-b border-neutral-100 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 bg-neutral-900 text-white rounded-md flex items-center justify-center">
                <Check className="w-4 h-4 stroke-[2.5]" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-900">
                  {mode === 'login' ? 'Sign In to Workspace' : 'Create an Account'}
                </h3>
                <p className="text-[11px] text-neutral-500 font-normal">
                  Multi-tenant JWT isolation
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-md text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none"
              aria-label="Close dialog"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6">
            {/* Tab switchers */}
            <div className="grid grid-cols-2 p-0.5 bg-neutral-100 rounded-lg mb-5 border border-neutral-200/60">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMessage(null);
                }}
                className={`py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-neutral-900 shadow-2xs font-medium'
                    : 'text-neutral-500 hover:text-neutral-800 font-normal'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMessage(null);
                }}
                className={`py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-neutral-900 shadow-2xs font-medium'
                    : 'text-neutral-500 hover:text-neutral-800 font-normal'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Error banner */}
            {errorMessage && (
              <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200/80 text-rose-700 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span className="font-normal leading-relaxed">{errorMessage}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-normal text-neutral-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Maya Lin"
                    required
                    className="w-full px-3 py-2 bg-neutral-50/50 border border-neutral-200/80 rounded-lg text-xs font-normal text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-normal text-neutral-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="w-full px-3 py-2 bg-neutral-50/50 border border-neutral-200/80 rounded-lg text-xs font-normal text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-normal text-neutral-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className="w-full px-3 py-2 bg-neutral-50/50 border border-neutral-200/80 rounded-lg text-xs font-normal text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-2.5 px-4 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white font-medium text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none"
              >
                {isLoading ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : mode === 'login' ? (
                  <span>Sign In</span>
                ) : (
                  <span>Create Account</span>
                )}
              </button>
            </form>

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AuthModal;
