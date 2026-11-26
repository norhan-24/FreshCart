
"use client";

import { FaSpinner } from "react-icons/fa6";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import {
  FaEnvelope,
  FaLock,
  FaShieldAlt,
  FaKey,
  FaCheck,
} from "react-icons/fa";
import {
  FiArrowLeft,
  FiEye,
  FiEyeOff,
  FiAlertCircle,
  FiCheckCircle,
} from "react-icons/fi";
import {
  forgotPassword,
  verifyResetCode,
  resetPassword,
} from "@/lib/password";
import { clearAuth } from "@/lib/auth";

const inputClass =
  "h-[52px] w-full rounded-xl border-2 border-gray-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:ring-2 focus:ring-green-100 disabled:opacity-60";

const buttonClass =
  "flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#16a34a] text-base font-semibold text-white shadow-lg shadow-gray-200 transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60";

function Illustration() {
  return (
    <section className="hidden min-w-0 text-center md:block">
      <div className="relative flex aspect-[1.6] w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#ecfdf3] via-[#eefbf4] to-[#f1f2f4] shadow-lg">
        <span className="absolute left-[7%] top-[8%] h-[25%] aspect-square rounded-full bg-[#dcf9e9]/80" />

        <span className="absolute right-[17%] top-[21%] h-[17%] aspect-square rounded-full bg-[#d6f8e6]/80" />

        <span className="absolute bottom-[12%] right-[8%] h-[33%] aspect-square rounded-full bg-[#dcf9e9]/70" />

        <div className="relative z-10">
          <div className="flex items-center justify-center gap-3 lg:gap-4">
            <div className="flex h-12 w-12 -rotate-12 items-center justify-center rounded-xl bg-white text-[#22c55e] shadow-lg lg:h-14 lg:w-14">
              <FaEnvelope size={21} />
            </div>

            <div className="rotate-3 rounded-[26px] bg-white p-4 shadow-xl">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#d5f8e3] text-[#16a34a] lg:h-20 lg:w-20">
                <FaLock size={36} />
              </div>
            </div>

            <div className="flex h-12 w-12 rotate-12 items-center justify-center rounded-xl bg-white text-[#00c950] shadow-lg lg:h-14 lg:w-14">
              <FaShieldAlt size={21} />
            </div>
          </div>

          <div className="mt-6 flex justify-center gap-3">
            <span className="h-3 w-3 rounded-full bg-green-400" />
            <span className="h-3 w-3 rounded-full bg-green-500" />
            <span className="h-3 w-3 rounded-full bg-green-600" />
          </div>
        </div>
      </div>

      <h2 className="mt-6 text-2xl font-bold tracking-tight text-[#1e293b] lg:text-[30px]">
        Reset Your Password
      </h2>

      <p className="mx-auto mt-4 max-w-[540px] text-sm leading-7 text-slate-600 lg:text-base">
        Don&apos;t worry, it happens to the best of us.
        We&apos;ll help you get back into your account in no time.
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-xs text-slate-500 lg:text-sm">
        <span className="flex items-center gap-2">
          <FaEnvelope className="text-green-600" />
          Email Verification
        </span>

        <span className="flex items-center gap-2">
          <FaShieldAlt className="text-green-600" />
          Secure Reset
        </span>

        <span className="flex items-center gap-2">
          <FaLock className="text-green-600" />
          Encrypted
        </span>
      </div>
    </section>
  );
}

function Steps({ step }: { step: number }) {
  const icons = [FaEnvelope, FaKey, FaLock];

  return (
    <div
      aria-label={`Step ${step} of 3`}
      className="mx-auto my-9 flex w-full max-w-[280px] items-center"
    >
      {icons.map((Icon, index) => {
        const number = index + 1;
        const active = step === number;
        const completed = step > number;

        return (
          <div
            key={number}
            className={`flex items-center ${
              index < 2 ? "flex-1" : ""
            }`}
          >
            <span
              aria-current={active ? "step" : undefined}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition ${
                active
                  ? "bg-[#16a34a] text-white ring-4 ring-[#d8f7e4]"
                  : completed
                    ? "bg-[#16a34a] text-white"
                    : "bg-[#f1f2f4] text-gray-400"
              }`}
            >
              {completed ? (
                <FaCheck size={13} />
              ) : (
                <Icon size={13} />
              )}
            </span>

            {index < 2 && (
              <span
                className={`mx-2 h-[2px] flex-1 ${
                  completed
                    ? "bg-[#16a34a]"
                    : "bg-gray-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function PasswordField({
  id,
  label,
  placeholder,
  value,
  onChange,
  disabled,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <div className="relative">
        <FaLock
          size={15}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          required
          minLength={6}
          disabled={disabled}
          autoComplete="new-password"
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${inputClass} pl-12 pr-12`}
        />

        <button
          type="button"
          aria-label={
            visible ? "Hide password" : "Show password"
          }
          aria-pressed={visible}
          onClick={() => setVisible((prev) => !prev)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-green-600"
        >
          {visible ? (
            <FiEyeOff size={18} />
          ) : (
            <FiEye size={18} />
          )}
        </button>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  const busy = useRef(false);

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (seconds <= 0) return;

    const timer = setTimeout(() => {
      setSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [seconds]);

  useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => {
      setSuccess("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [success]);

  async function sendCode(resend = false) {
    if (busy.current || (resend && seconds > 0)) return;

    const value = email.trim().toLowerCase();

    setError("");
    setSuccess("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("Please enter a valid email address.");
      return;
    }

    busy.current = true;
    setLoading(true);

    try {
      await forgotPassword(value);

      setEmail(value);
      setCode("");
      setPassword("");
      setConfirm("");
      setSeconds(60);
      setStep(2);

      if (resend) {
        setSuccess("A new reset code has been sent.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not send reset code."
      );
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  async function verifyCode() {
    if (busy.current) return;

    setError("");
    setSuccess("");

    if (!/^\d{6}$/.test(code)) {
      setError("Please enter the 6-digit verification code.");
      return;
    }

    busy.current = true;
    setLoading(true);

    try {
      await verifyResetCode(code);

      setStep(3);
      setCode("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Invalid or expired verification code."
      );
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  async function savePassword() {
    if (busy.current) return;

    setError("");
    setSuccess("");

    if (password.length < 6) {
      setError(
        "Password must contain at least 6 characters."
      );
      return;
    }

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    busy.current = true;
    setLoading(true);

    try {
      await resetPassword(email, password);

      clearAuth();

      setPassword("");
      setConfirm("");
      setCode("");
      setCompleted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not reset your password."
      );
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (step === 1) {
      await sendCode();
    } else if (step === 2) {
      await verifyCode();
    } else {
      await savePassword();
    }
  }

  function changeEmail() {
    if (busy.current) return;

    setStep(1);
    setCode("");
    setPassword("");
    setConfirm("");
    setError("");
    setSuccess("");
    setSeconds(0);
  }

  const titles = [
    "Forgot Password?",
    "Check Your Email",
    "Create New Password",
  ];

  const subtitles = [
    "No worries, we'll send you a reset code",
    `Enter the 6-digit code sent to ${email}`,
    "Your new password must be different from previous passwords",
  ];

  const buttons = [
    "Send Reset Code",
    "Verify Code",
    "Reset Password",
  ];

  const loadingButtons = [
    "Sending...",
    "Verifying...",
    "Resetting...",
  ];

  return (
    <main className="bg-white">
      <div className="mx-auto grid w-full max-w-[1160px] grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:gap-10 md:py-20 lg:gap-12">
        <Illustration />

        <section className="mx-auto w-full min-w-0 max-w-[560px] rounded-2xl bg-white px-7 py-9 shadow-[0_12px_25px_rgba(0,0,0,0.14)] sm:px-10 sm:py-12 lg:px-12">
          <div className="text-center">
            <Link
              href="/"
              className="inline-block text-[30px] font-extrabold tracking-tight text-[#1e293b]"
            >
              <span className="text-[#16a34a]">
                Fresh
              </span>
              Cart
            </Link>
          </div>

          {completed ? (
            <div className="py-7 text-center">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600">
                <FiCheckCircle size={42} />
              </div>

              <h1 className="text-2xl font-bold text-[#1e293b]">
                Password Reset Successful!
              </h1>

              <p className="mt-4 text-sm leading-6 text-slate-500">
                Your password has been changed successfully.
                You can now sign in using your new password.
              </p>

              <Link
                href="/login"
                className={`${buttonClass} mt-8`}
              >
                Sign In
              </Link>
            </div>
          ) : (
            <>
              <div className="mt-4 text-center">
                <h1 className="text-xl font-bold text-[#1e293b] sm:text-2xl">
                  {titles[step - 1]}
                </h1>

                <p className="mt-3 break-words text-sm leading-6 text-slate-600 sm:text-base">
                  {subtitles[step - 1]}
                </p>
              </div>

              <Steps step={step} />

              <form
                onSubmit={submit}
                className="space-y-6"
              >
                {step === 1 && (
                  <div>
                    <label
                      htmlFor="reset-email"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Email Address
                    </label>

                    <div className="relative">
                      <FaEnvelope
                        size={16}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        id="reset-email"
                        type="email"
                        required
                        disabled={loading}
                        autoComplete="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setError("");
                        }}
                        placeholder="Enter your email address"
                        className={`${inputClass} pl-12`}
                      />
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <label
                      htmlFor="verification-code"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Verification Code
                    </label>

                    <input
                      id="verification-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      required
                      disabled={loading}
                      maxLength={6}
                      pattern="[0-9]{6}"
                      value={code}
                      onChange={(e) => {
                        setCode(
                          e.target.value
                            .replace(/\D/g, "")
                            .slice(0, 6)
                        );
                        setError("");
                      }}
                      placeholder="••••••"
                      className={`${inputClass} h-[60px] text-center text-2xl font-semibold tracking-[0.5em] placeholder:text-gray-400`}
                    />

                    <FaShieldAlt
                      size={15}
                      className="mt-0.5 text-gray-400"
                    />

                    <div className="mt-3 flex flex-wrap items-center justify-center gap-1 text-center text-xs text-slate-500 sm:text-sm">
                      <span>
                        Didn&apos;t receive the code?
                      </span>

                      <button
                        type="button"
                        disabled={seconds > 0 || loading}
                        onClick={() => void sendCode(true)}
                        className="font-medium text-green-600 transition hover:underline disabled:cursor-not-allowed disabled:text-gray-400"
                      >
                        {seconds > 0
                          ? `Resend in ${seconds}s`
                          : "Resend Code"}
                      </button>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <>
                    <PasswordField
                      id="new-password"
                      label="New Password"
                      placeholder="Enter new password"
                      value={password}
                      disabled={loading}
                      onChange={(value) => {
                        setPassword(value);
                        setError("");
                      }}
                    />

                    <PasswordField
                      id="confirm-password"
                      label="Confirm Password"
                      placeholder="Confirm new password"
                      value={confirm}
                      disabled={loading}
                      onChange={(value) => {
                        setConfirm(value);
                        setError("");
                      }}
                    />
                  </>
                )}

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 p-3 text-xs leading-5 text-red-600"
                  >
                    <FiAlertCircle
                      size={16}
                      className="mt-0.5 shrink-0"
                    />

                    {error}
                  </div>
                )}

                {success && (
                  <div
                    role="status"
                    className="flex items-start gap-2 rounded-lg bg-green-50 p-3 text-xs leading-5 text-green-700"
                  >
                    <FiCheckCircle
                      size={16}
                      className="mt-0.5 shrink-0"
                    />

                    {success}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className={buttonClass}
                >
                  {loading && (
                    <FaSpinner size={20} className="animate-spin text-white" />
                  )}

                  {loading
                    ? loadingButtons[step - 1]
                    : buttons[step - 1]}
                </button>
              </form>

              {step === 1 && (
                <>
                  <div className="mt-7 text-center">
                    <Link
                      href="/login"
                      className="inline-flex items-center gap-2 text-sm font-medium text-green-600 transition hover:text-green-700"
                    >
                      <FiArrowLeft size={15} />
                      Back to Sign In
                    </Link>
                  </div>

                  <div className="mt-9 border-t border-gray-100 pt-7 text-center text-sm text-slate-600">
                    Remember your password?{" "}

                    <Link
                      href="/login"
                      className="font-semibold text-green-600 hover:underline"
                    >
                      Sign In
                    </Link>
                  </div>
                </>
              )}

              {step === 2 && (
                <div className="mt-7 text-center">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={changeEmail}
                    className="inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-green-600 disabled:opacity-50"
                  >
                    <FiArrowLeft size={15} />
                    Change email address
                  </button>
                </div>
              )}

              {step === 3 && error && (
                <div className="mt-6 text-center">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={changeEmail}
                    className="text-sm text-green-600 hover:underline"
                  >
                    Start Over
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
