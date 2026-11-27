import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  usePasswordLoginMutation,
  useRequestOtpMutation,
  useResetPasswordMutation,
  useVerifyOtpMutation,
  useVerifyResetOtpMutation,
} from '@/api/authApi';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { selectIsAuthenticated, setCredentials } from '@/features/auth/authSlice';
import { getErrorMessage } from '@/lib/errors';
import { useToast } from '@/components/toast/ToastProvider';
import type { AuthUser } from '@/storefront/types';
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  HeadsetIcon,
  MailIcon,
  RefreshIcon,
  ShieldIcon,
  UserIcon,
} from '@/storefront/components/icons';

const identifierField = z
  .string()
  .trim()
  .min(3, 'Enter your mobile number or email address')
  .refine(
    (value) => /^\+?[0-9]{7,15}$/u.test(value) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value),
    'Enter a valid mobile number or email address',
  );

const loginSchema = z.object({
  fullName: z.string().trim().max(120, 'That name is too long').optional(),
  identifier: identifierField,
});

const passwordLoginSchema = z.object({
  identifier: identifierField,
  password: z.string().min(1, 'Enter your password'),
});

const identifierSchema = z.object({ identifier: identifierField });

const otpSchema = z.object({
  code: z.string().trim().regex(/^[0-9]{6}$/u, 'Enter the 6-digit code we sent you'),
});

const resetSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Use at least 8 characters')
      .regex(/[A-Za-z]/u, 'Include at least one letter')
      .regex(/[0-9]/u, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Re-enter your new password'),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type LoginValues = z.infer<typeof loginSchema>;
type PasswordLoginValues = z.infer<typeof passwordLoginSchema>;
type IdentifierValues = z.infer<typeof identifierSchema>;
type OtpValues = z.infer<typeof otpSchema>;
type ResetValues = z.infer<typeof resetSchema>;

type Step = 'login' | 'otp' | 'password' | 'forgot' | 'reset-otp' | 'reset';

const inputClasses =
  'h-11 w-full rounded-lg border border-surface-border bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100';

const primaryButton =
  'inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200 disabled:opacity-60';

const secondaryButton =
  'inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-surface-border bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200 disabled:opacity-60';

const linkButton =
  'inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition hover:text-brand-700';

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs font-medium text-rose-600">{message}</p>;
}

function Notice({ tone, children }: { tone: 'success' | 'info'; children: ReactNode }) {
  const toneClasses =
    tone === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : 'border-brand-100 bg-brand-50 text-brand-800';
  return <div className={`rounded-lg border px-3 py-2 text-xs font-medium ${toneClasses}`}>{children}</div>;
}

export function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const [requestOtp, { isLoading: requesting }] = useRequestOtpMutation();
  const [verifyOtp, { isLoading: verifying }] = useVerifyOtpMutation();
  const [verifyResetOtp, { isLoading: verifyingReset }] = useVerifyResetOtpMutation();
  const [passwordLogin, { isLoading: signingIn }] = usePasswordLoginMutation();
  const [resetPassword, { isLoading: resetting }] = useResetPasswordMutation();

  const [step, setStep] = useState<Step>('login');
  const [identifier, setIdentifier] = useState('');
  const [fullName, setFullName] = useState('');
  const [devCode, setDevCode] = useState<string | undefined>(undefined);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);
  const [greeting, setGreeting] = useState<AuthUser | null>(null);

  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { fullName: '', identifier: '' },
  });
  const passwordForm = useForm<PasswordLoginValues>({
    resolver: zodResolver(passwordLoginSchema),
    defaultValues: { identifier: '', password: '' },
  });
  const forgotForm = useForm<IdentifierValues>({
    resolver: zodResolver(identifierSchema),
    defaultValues: { identifier: '' },
  });
  const otpForm = useForm<OtpValues>({ resolver: zodResolver(otpSchema), defaultValues: { code: '' } });
  const resetOtpForm = useForm<OtpValues>({ resolver: zodResolver(otpSchema), defaultValues: { code: '' } });
  const resetForm = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  // Resend countdown ticker.
  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setTimeout(() => setResendIn((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendIn]);

  if (greeting) {
    const name = greeting.name ?? greeting.email ?? greeting.phone ?? 'there';
    return (
      <div className="mx-auto w-full max-w-md px-4 py-12 sm:px-6 lg:py-16">
        <div className="rounded-2xl border border-surface-border bg-white p-6 text-center sm:p-8">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircleIcon className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">Hii, {name}!</h1>
          <p className="mt-2 text-sm text-slate-500">You are signed in. Happy shopping!</p>
          <button type="button" onClick={() => navigate(from, { replace: true })} className={`${primaryButton} mt-6`}>
            Continue
          </button>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const startLoginOtp = async (values: LoginValues) => {
    const submitted = values.identifier.trim();
    const name = values.fullName?.trim();
    try {
      const result = await requestOtp({ identifier: submitted, purpose: 'login', name: name || undefined }).unwrap();
      setIdentifier(result.identifier);
      setFullName(name ?? '');
      setDevCode(result.devCode);
      setResendIn(result.resendAfterSeconds);
      setNotice(null);
      otpForm.reset({ code: '' });
      setStep('otp');
      toast.success(`We sent a 6-digit code to ${result.identifier}.`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const startPasswordLogin = async (values: PasswordLoginValues) => {
    try {
      const session = await passwordLogin({ identifier: values.identifier.trim(), password: values.password }).unwrap();
      dispatch(setCredentials(session));
      setGreeting(session.user);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const startReset = async (values: IdentifierValues) => {
    try {
      const result = await requestOtp({ identifier: values.identifier.trim(), purpose: 'reset' }).unwrap();
      setIdentifier(result.identifier);
      setDevCode(result.devCode);
      setResendIn(result.resendAfterSeconds);
      setNotice(null);
      resetOtpForm.reset({ code: '' });
      setStep('reset-otp');
      toast.success(`We sent a reset code to ${result.identifier}.`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const resend = async (purpose: 'login' | 'reset') => {
    try {
      const result = await requestOtp({ identifier, purpose }).unwrap();
      setDevCode(result.devCode);
      setResendIn(result.resendAfterSeconds);
      toast.success('A new code is on its way.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const submitLoginOtp = async (values: OtpValues) => {
    try {
      const session = await verifyOtp({ identifier, code: values.code.trim(), name: fullName || undefined }).unwrap();
      dispatch(setCredentials(session));
      setGreeting(session.user);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const submitResetOtp = async (values: OtpValues) => {
    try {
      const challenge = await verifyResetOtp({ identifier, code: values.code.trim() }).unwrap();
      setResetToken(challenge.resetToken);
      resetForm.reset({ password: '', confirmPassword: '' });
      setStep('reset');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const submitReset = async (values: ResetValues) => {
    if (!resetToken) return;
    try {
      const result = await resetPassword({
        resetToken,
        password: values.password,
        confirmPassword: values.confirmPassword,
      }).unwrap();
      setResetToken(null);
      setDevCode(undefined);
      setNotice(result.message);
      loginForm.reset({ fullName: '', identifier });
      setStep('login');
      toast.success('Password reset successful.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const backToLogin = () => {
    setStep('login');
    setDevCode(undefined);
    setResendIn(0);
    setResetToken(null);
    otpForm.reset({ code: '' });
    resetOtpForm.reset({ code: '' });
  };

  const DevHint = devCode ? (
    <Notice tone="info">
      Dev mode: use code <span className="font-bold tracking-widest">{devCode}</span>
    </Notice>
  ) : null;

  const OtpActions = ({ purpose }: { purpose: 'login' | 'reset' }) => (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => resend(purpose)}
        disabled={requesting || resendIn > 0}
        className={secondaryButton}
      >
        <RefreshIcon className="h-4 w-4" />
        {resendIn > 0 ? `Resend OTP in ${resendIn}s` : 'Resend OTP'}
      </button>
      <button type="button" onClick={backToLogin} className={`${linkButton} mx-auto`}>
        <ArrowLeftIcon className="h-3.5 w-3.5" /> Back to Login
      </button>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 sm:px-6 lg:py-16">
      <div className="rounded-2xl border border-surface-border bg-white p-6 sm:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          {step === 'otp' || step === 'reset-otp' ? (
            <ShieldIcon className="h-6 w-6" />
          ) : step === 'reset' || step === 'password' ? (
            <ShieldIcon className="h-6 w-6" />
          ) : (
            <UserIcon className="h-6 w-6" />
          )}
        </span>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
          {step === 'login' && 'Login'}
          {step === 'otp' && 'Verify OTP'}
          {step === 'password' && 'Sign in with password'}
          {step === 'forgot' && 'Forgot Password?'}
          {step === 'reset-otp' && 'Verify OTP'}
          {step === 'reset' && 'Reset Password'}
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          {step === 'login' &&
            'Enter your registered full name and mobile number or email address, then request a one-time password.'}
          {step === 'otp' && (
            <>
              We sent a 6-digit code to <span className="font-semibold text-slate-700">{identifier}</span>. It expires
              in 5 minutes.
            </>
          )}
          {step === 'password' && 'Enter the mobile number or email address linked to your account and your password.'}
          {step === 'forgot' && 'Enter your registered mobile number or email address and we will send a reset code.'}
          {step === 'reset-otp' && (
            <>
              Enter the reset code sent to <span className="font-semibold text-slate-700">{identifier}</span>.
            </>
          )}
          {step === 'reset' && 'Choose a new password for your account.'}
        </p>

        {notice ? (
          <div className="mt-4">
            <Notice tone="success">{notice}</Notice>
          </div>
        ) : null}

        {step === 'login' ? (
          <form onSubmit={loginForm.handleSubmit(startLoginOtp)} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="fullName">
                Full name <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="fullName"
                autoComplete="name"
                className={inputClasses}
                placeholder="Ganesh Kumar"
                {...loginForm.register('fullName')}
              />
              <FieldError message={loginForm.formState.errors.fullName?.message} />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="identifier">
                Mobile number or email address
              </label>
              <input
                id="identifier"
                autoComplete="username"
                className={inputClasses}
                placeholder="+91 98765 43210 or you@example.com"
                {...loginForm.register('identifier')}
              />
              <FieldError message={loginForm.formState.errors.identifier?.message} />
            </div>

            <button type="submit" disabled={requesting} className={primaryButton}>
              <MailIcon className="h-4 w-4" />
              {requesting ? 'Sending OTP…' : 'Request OTP'}
            </button>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button type="button" onClick={() => setStep('password')} className={linkButton}>
                Login with password
              </button>
              <button type="button" onClick={() => setStep('forgot')} className={linkButton}>
                Forgot Password?
              </button>
            </div>
          </form>
        ) : null}

        {step === 'otp' ? (
          <form onSubmit={otpForm.handleSubmit(submitLoginOtp)} className="mt-6 space-y-4">
            {DevHint}
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="loginCode">
                One-time password (OTP)
              </label>
              <input
                id="loginCode"
                inputMode="numeric"
                maxLength={6}
                autoComplete="one-time-code"
                className={`${inputClasses} tracking-[0.4em]`}
                placeholder="••••••"
                {...otpForm.register('code')}
              />
              <FieldError message={otpForm.formState.errors.code?.message} />
            </div>

            <button type="submit" disabled={verifying} className={primaryButton}>
              {verifying ? 'Verifying…' : 'Verify OTP & Login'}
            </button>

            <OtpActions purpose="login" />
          </form>
        ) : null}

        {step === 'password' ? (
          <form onSubmit={passwordForm.handleSubmit(startPasswordLogin)} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="pwdIdentifier">
                Mobile number or email address
              </label>
              <input
                id="pwdIdentifier"
                autoComplete="username"
                className={inputClasses}
                placeholder="+91 98765 43210 or you@example.com"
                {...passwordForm.register('identifier')}
              />
              <FieldError message={passwordForm.formState.errors.identifier?.message} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="pwdPassword">
                Password
              </label>
              <input
                id="pwdPassword"
                type="password"
                autoComplete="current-password"
                className={inputClasses}
                placeholder="••••••••"
                {...passwordForm.register('password')}
              />
              <FieldError message={passwordForm.formState.errors.password?.message} />
            </div>

            <button type="submit" disabled={signingIn} className={primaryButton}>
              {signingIn ? 'Signing in…' : 'Login'}
            </button>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button type="button" onClick={() => setStep('forgot')} className={linkButton}>
                Forgot Password?
              </button>
              <button type="button" onClick={backToLogin} className={linkButton}>
                Request OTP instead
              </button>
            </div>
          </form>
        ) : null}

        {step === 'forgot' ? (
          <form onSubmit={forgotForm.handleSubmit(startReset)} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="forgotIdentifier">
                Registered mobile number or email address
              </label>
              <input
                id="forgotIdentifier"
                autoComplete="username"
                className={inputClasses}
                placeholder="+91 98765 43210 or you@example.com"
                {...forgotForm.register('identifier')}
              />
              <FieldError message={forgotForm.formState.errors.identifier?.message} />
            </div>

            <button type="submit" disabled={requesting} className={primaryButton}>
              <MailIcon className="h-4 w-4" />
              {requesting ? 'Sending code…' : 'Send reset code'}
            </button>

            <button type="button" onClick={backToLogin} className={`${linkButton} mx-auto`}>
              <ArrowLeftIcon className="h-3.5 w-3.5" /> Back to Login
            </button>
          </form>
        ) : null}

        {step === 'reset-otp' ? (
          <form onSubmit={resetOtpForm.handleSubmit(submitResetOtp)} className="mt-6 space-y-4">
            {DevHint}
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="resetCode">
                Reset code (OTP)
              </label>
              <input
                id="resetCode"
                inputMode="numeric"
                maxLength={6}
                autoComplete="one-time-code"
                className={`${inputClasses} tracking-[0.4em]`}
                placeholder="••••••"
                {...resetOtpForm.register('code')}
              />
              <FieldError message={resetOtpForm.formState.errors.code?.message} />
            </div>

            <button type="submit" disabled={verifyingReset} className={primaryButton}>
              {verifyingReset ? 'Verifying…' : 'Verify OTP'}
            </button>

            <OtpActions purpose="reset" />
          </form>
        ) : null}

        {step === 'reset' ? (
          <form onSubmit={resetForm.handleSubmit(submitReset)} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="newPassword">
                New password
              </label>
              <input
                id="newPassword"
                type="password"
                autoComplete="new-password"
                className={inputClasses}
                placeholder="At least 8 characters"
                {...resetForm.register('password')}
              />
              <FieldError message={resetForm.formState.errors.password?.message} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="confirmPassword">
                Confirm new password
              </label>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                className={inputClasses}
                placeholder="Re-enter your new password"
                {...resetForm.register('confirmPassword')}
              />
              <FieldError message={resetForm.formState.errors.confirmPassword?.message} />
            </div>

            <button type="submit" disabled={resetting} className={primaryButton}>
              {resetting ? 'Saving…' : 'Reset Password'}
            </button>

            <button type="button" onClick={backToLogin} className={`${linkButton} mx-auto`}>
              <ArrowLeftIcon className="h-3.5 w-3.5" /> Back to Login
            </button>
          </form>
        ) : null}

        <div className="mt-6 rounded-xl border border-surface-border bg-surface-muted p-4">
          <p className="flex items-start gap-2 text-xs text-slate-600">
            <HeadsetIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            <span>
              Are you trying to sign in to your customer account, or do you need help with a login issue such as a
              missing OTP, forgotten password, or account access problem?
            </span>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          By continuing you agree to the Marketplace{' '}
          <Link to="/" className="font-semibold text-slate-500 hover:text-brand-700">
            terms of use
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
