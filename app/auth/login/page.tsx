"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Mail, KeyRound, Edit2, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { authApi } from "@/services/erpApi";

export default function UnifiedLoginPage() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"EMAIL" | "OTP">("EMAIL");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [resendAt, setResendAt] = useState(0);
  useEffect(() => {
    if (!resendAt) return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((resendAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (!remaining) window.clearInterval(timer);
    }, 250);
    return () => window.clearInterval(timer);
  }, [resendAt]);
  const router = useRouter();

  const handleSendOtp = async () => {
    if (sending || isLoading) return;
    setError("");
    setSuccess("");

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError("Please enter a registered email address.");
      return;
    }

    setSending(true);

    try {
      const res = await authApi.sendOtp(cleanEmail);
      if (typeof res.retryAfter === "number") {
        setSecondsLeft(res.retryAfter);
        setResendAt(Date.now() + res.retryAfter * 1000);
        setStep("OTP");
      }
      if (res.success) {
        setOtp("");
        setStep("OTP");
        setSuccess(res.message || `OTP sent to ${cleanEmail}.`);
      } else {
        setError(res.message || "Failed to send OTP.");
      }
    } catch (err: any) {
      setError(err.message || "Unable to connect to server.");
    } finally {
      setSending(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!/^\d{6}$/.test(otp.trim())) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    setIsLoading(true);

    try {
      const cleanEmail = email.trim().toLowerCase();
      const res = await authApi.verifyOtp(cleanEmail, otp.trim());
      
      if (res.success && res.token && res.user) {
        setSuccess("Login successful! Redirecting...");
        localStorage.setItem('erp_token', res.token);
        localStorage.setItem('erp_user', JSON.stringify(res.user));
        
        setTimeout(() => {
          
          const accessLevel = res.user.accessLevel;

          if (res.user.role === 'user') {
            if (accessLevel === 'superadmin') {
              router.push('/erp');
            } else if (accessLevel === 'admin') {
              router.push('/admin');
            } else {
              router.push('/erp?module=profile');
            }
          } else {
             router.push('/');
          }
        }, 800);
      } else {
        setError(res.message || "Invalid OTP. Please try again.");
      }
    } catch (err: any) {
      setError(err.message || "Verification failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditEmail = () => {
    setStep("EMAIL");
    setOtp("");
    setError("");
    setSuccess("");
  };

  return (
    <div className="w-full min-h-screen bg-[#f9fafb] flex flex-col justify-center items-center py-10 px-4 relative">
      
      {/* Screen Title */}
      <h1 className="text-2xl md:text-3xl font-semibold text-slate-800 text-center mb-8 mt-12 md:mt-0 tracking-tight">
        Welcome Back! Log in to Green View
      </h1>

      {/* Main card */}
      <div className="w-full max-w-[460px] bg-white border border-slate-100/80 rounded-3xl p-8 md:p-10 shadow-[0_15px_45px_rgba(0,0,0,0.015)] flex flex-col gap-6 relative">
        
        {/* School Crest Logo */}
        <div className="flex justify-center mb-2">
          <img 
            src="/images/logo.png" 
            alt="Green View Logo" 
            className="w-20 h-20 object-contain" 
          />
        </div>

        {/* Card Header Title */}
        <div className="text-center flex flex-col items-center">
          <h2 className="text-2xl font-semibold tracking-tight">
            <span className="text-brand-green">Portal </span>
            <span className="text-brand-navy">Login</span>
          </h2>
          <p className="text-slate-400 text-[11px] font-medium mt-2.5 leading-relaxed max-w-[310px]">
            {step === "EMAIL" 
              ? "Enter your registered email address to receive an OTP." 
              : `Enter the verification code sent to ${email}.`}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 rounded-xl p-3 flex items-start gap-2 text-red-700 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex items-start gap-2 text-brand-green text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-brand-green mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        {/* STEP 1: EMAIL ENTRY */}
        {step === "EMAIL" ? (
          <form onSubmit={e => { e.preventDefault(); void handleSendOtp(); }} className="flex flex-col gap-4">
            <div className="flex flex-col">
              <label className="text-xs font-medium text-slate-500 mb-2">
                Registered email address
              </label>
              <div className="flex items-center rounded-xl border border-slate-200 overflow-hidden bg-white focus-within:border-brand-green focus-within:ring-1 focus-within:ring-brand-green/20 transition-all">
                <span className="px-3.5 py-3 text-xs md:text-sm font-semibold text-slate-500 bg-slate-50 border-r border-slate-200 flex items-center gap-1.5 shrink-0">
                  <Mail className="w-3.5 h-3.5 text-brand-green" />
                </span>
                <input 
                  type="email" 
                  autoComplete="email" required
                  placeholder="teacher@example.com"
                  value={email}
                  disabled={sending}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 outline-none text-xs md:text-sm font-medium placeholder:text-slate-400 text-slate-800 bg-transparent"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={sending || !email.trim()}
              className="w-full bg-brand-green hover:bg-brand-green-dark text-white rounded-xl py-3.5 font-semibold text-xs md:text-sm transition-all shadow-md shadow-emerald-500/10 cursor-pointer flex items-center justify-center gap-2 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sending ? "Sending OTP..." : "Get OTP to Login"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          /* STEP 2: OTP VERIFICATION */
          <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
            <div className="flex flex-col">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-medium text-slate-500">
                  Enter OTP
                </label>
                <button
                  type="button"
                  onClick={handleEditEmail}
                  disabled={sending || isLoading}
                  className="text-[11px] font-semibold text-brand-navy hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Edit2 className="w-3 h-3" /> Change email
                </button>
              </div>

              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-slate-400">
                  <KeyRound className="w-4 h-4 text-brand-green" />
                </span>
                <input 
                  type="text" 
                  autoComplete="one-time-code" inputMode="numeric" maxLength={6}
                  placeholder="Enter OTP code" 
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 outline-none text-xs md:text-sm font-semibold tracking-widest text-slate-800 bg-white focus:border-brand-green focus:ring-1 focus:ring-brand-green/20 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={sending || isLoading || otp.length !== 6}
              className="w-full bg-brand-green hover:bg-brand-green-dark text-white rounded-xl py-3.5 font-semibold text-xs md:text-sm transition-all shadow-md shadow-emerald-500/10 cursor-pointer flex items-center justify-center gap-2 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Verifying OTP..." : "Verify & Login"}
            </button>
            <button type="button" onClick={handleSendOtp} disabled={sending || isLoading || secondsLeft > 0}
              className="self-center py-2 text-sm font-semibold text-brand-green hover:underline disabled:text-slate-500 disabled:no-underline">
              {sending ? "Sending code…" : secondsLeft > 0 ? `Resend code in ${secondsLeft}s` : "Resend code"}
            </button>
          </form>
        )}
      </div>

    </div>
  );
}
