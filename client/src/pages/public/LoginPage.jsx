import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Sparkles,
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  RotateCcw,
  ArrowLeft
} from 'lucide-react';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const [loginMode, setLoginMode] = useState('password'); // 'password' | 'otp'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // OTP Flow States
  const [otpStep, setOtpStep] = useState('request'); // 'request' | 'verify'
  const [otp, setOtp] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [otpNotice, setOtpNotice] = useState('');
  const [demoCodeHint, setDemoCodeHint] = useState('');
  
  // Form Status States
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const passwordInputRef = useRef(null);
  const otpInputRef = useRef(null);

  const { login, loginWithOtp, sendOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/student/dashboard';

  // Countdown timer for OTP resend
  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  // Focus OTP input when switching to verify step
  useEffect(() => {
    if (otpStep === 'verify') {
      setTimeout(() => otpInputRef.current?.focus(), 150);
    }
  }, [otpStep]);

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => {
      const nextState = !prev;
      if (passwordInputRef.current) {
        passwordInputRef.current.type = nextState ? 'text' : 'password';
      }
      return nextState;
    });
  };

  // Standard Password Login
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!email || !password) {
      setFormError('Please enter both your email and password.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);

    if (result.success) {
      if (result.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate(from, { replace: true });
      }
    } else {
      setFormError(result.message || 'Login failed. Please verify your credentials.');
    }
  };

  // Step 1: Send OTP to Email
  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setFormError('');
    setOtpNotice('');

    if (!email || !email.includes('@')) {
      setFormError('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    const res = await sendOtp(email);
    setIsSubmitting(false);

    if (res.success) {
      setOtpStep('verify');
      setCountdown(60);
      setOtpNotice(res.message || `Verification code sent to ${email}`);
      if (res.demoOtp) {
        setDemoCodeHint(res.demoOtp);
      }
    } else {
      setFormError(res.message || 'Unable to send OTP. Please check your email.');
    }
  };

  // Step 2: Verify OTP and Login
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setFormError('');

    const cleanOtp = otp.trim();
    if (!cleanOtp || cleanOtp.length < 6) {
      setFormError('Please enter the complete 6-digit OTP code.');
      return;
    }

    setIsSubmitting(true);
    const result = await loginWithOtp(email, cleanOtp);
    setIsSubmitting(false);

    if (result.success) {
      if (result.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate(from, { replace: true });
      }
    } else {
      setFormError(result.message || 'Invalid or expired OTP code.');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Skill<span className="text-brand-600 dark:text-brand-400">Bridge</span>
            </span>
          </Link>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Sign in to Your Account
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Access your personalized learning roadmap, assessments, and placement drives.
          </p>
        </div>

        {/* Login Card */}
        <Card padding="lg" className="shadow-lg border-slate-200 dark:border-slate-800">
          {/* Mode Switch Tabs (Password vs OTP) */}
          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1 mb-6 border border-slate-200 dark:border-slate-700/50">
            <button
              type="button"
              onClick={() => {
                setLoginMode('password');
                setFormError('');
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                loginMode === 'password'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Password Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMode('otp');
                setFormError('');
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                loginMode === 'otp'
                  ? 'bg-white dark:bg-slate-900 text-amber-500 dark:text-amber-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Email OTP Login</span>
            </button>
          </div>

          {/* Error Banner */}
          {formError && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500 dark:text-rose-400" />
              <span>{formError}</span>
            </div>
          )}

          {/* Success / Notice Banner */}
          {otpNotice && loginMode === 'otp' && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-xs flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-500 dark:text-emerald-400 mt-0.5" />
              <div className="flex-1">
                <div className="font-medium">{otpNotice}</div>
                {demoCodeHint ? (
                  <div className="mt-2 flex items-center justify-between p-2 rounded-lg bg-emerald-900/50 border border-emerald-600/40">
                    <span className="text-[11px] font-semibold text-emerald-300">Verification Code:</span>
                    <button
                      type="button"
                      onClick={() => setOtp(demoCodeHint)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-emerald-800/80 hover:bg-emerald-700 text-emerald-100 font-mono font-bold tracking-widest text-xs transition-colors cursor-pointer border border-emerald-500/30"
                      title="Click to auto-fill code"
                    >
                      <span>{demoCodeHint}</span>
                      <span className="text-[10px] text-emerald-300/80 font-sans font-normal">(Click to Fill)</span>
                    </button>
                  </div>
                ) : (
                  <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-0.5">
                    Please check your Gmail inbox and spam folder.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODE 1: Standard Password Form */}
          {loginMode === 'password' && (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    placeholder="student@college.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginMode('otp');
                      setOtpStep('request');
                      setFormError('');
                    }}
                    className="text-[11px] font-semibold text-amber-500 dark:text-amber-400 hover:underline cursor-pointer"
                  >
                    Forgot Password? Login with OTP
                  </button>
                </div>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none z-10" />
                  <input
                    ref={passwordInputRef}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-12 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
                    required
                  />
                  <button
                    type="button"
                    onClick={togglePasswordVisibility}
                    className={`absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg z-30 transition-all cursor-pointer ${
                      showPassword
                        ? 'text-amber-400 bg-amber-400/15 border border-amber-400/30'
                        : 'text-slate-400 hover:text-white hover:bg-white/[0.08]'
                    }`}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4 pointer-events-none" />
                    ) : (
                      <Eye className="w-4 h-4 pointer-events-none" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                className="w-full justify-center mt-2"
                disabled={isSubmitting}
                icon={ArrowRight}
                iconPosition="right"
              >
                {isSubmitting ? 'Verifying...' : 'Sign In'}
              </Button>
            </form>
          )}

          {/* MODE 2: Email OTP Form */}
          {loginMode === 'otp' && (
            <div className="space-y-4">
              {/* OTP STEP 1: Enter Email & Request OTP */}
              {otpStep === 'request' && (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                      Registered Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="email"
                        placeholder="yourname@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                        required
                        autoFocus
                      />
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                      We'll send a 6-digit one-time verification code to this email.
                    </p>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    className="w-full justify-center bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold hover:brightness-110 shadow-lg shadow-orange-500/20"
                    disabled={isSubmitting}
                    icon={KeyRound}
                    iconPosition="right"
                  >
                    {isSubmitting ? 'Sending Code...' : 'Send Verification OTP'}
                  </Button>
                </form>
              )}

              {/* OTP STEP 2: Enter 6-Digit OTP & Verify */}
              {otpStep === 'verify' && (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        6-Digit OTP Code
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setOtpStep('request');
                          setFormError('');
                          setOtp('');
                        }}
                        className="text-[11px] font-semibold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        <ArrowLeft className="w-3 h-3" />
                        <span>Change Email</span>
                      </button>
                    </div>

                    <div className="relative">
                      <ShieldCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                      <input
                        ref={otpInputRef}
                        type="text"
                        maxLength="6"
                        placeholder="123456"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-amber-400/50 dark:border-amber-500/50 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-base tracking-[0.35em] font-mono font-bold text-center focus:outline-none focus:ring-2 focus:ring-amber-500"
                        required
                      />
                    </div>
                    <div className="flex items-center justify-between mt-2 text-[11px]">
                      <span className="text-slate-500 dark:text-slate-400">
                        Code sent to: <strong className="text-slate-300">{email}</strong>
                      </span>
                      {countdown > 0 ? (
                        <span className="text-slate-500 font-mono">
                          Resend in {countdown}s
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSendOtp()}
                          disabled={isSubmitting}
                          className="font-bold text-amber-500 dark:text-amber-400 hover:underline cursor-pointer"
                        >
                          Resend OTP
                        </button>
                      )}
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    className="w-full justify-center bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold hover:brightness-110 shadow-lg shadow-orange-500/20"
                    disabled={isSubmitting || otp.length < 6}
                    icon={ArrowRight}
                    iconPosition="right"
                  >
                    {isSubmitting ? 'Verifying Code...' : 'Verify OTP & Sign In'}
                  </Button>
                </form>
              )}
            </div>
          )}
        </Card>

        {/* Link to Register */}
        <div className="text-center text-xs text-slate-500 dark:text-slate-400">
          Don't have an account yet?{' '}
          <Link to="/register" className="font-bold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300">
            Create Student Account
          </Link>
        </div>
      </div>
    </div>
  );
}
