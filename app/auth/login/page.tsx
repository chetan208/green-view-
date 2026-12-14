"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { authApi } from "@/services/erpApi";

type Mode = "login" | "setup" | "reset";
const inputStyle = "mt-1 block w-full rounded-xl border border-slate-300 px-4 py-3 text-base focus:outline-brand-green";
const linkStyle = "text-sm font-semibold text-brand-green hover:underline disabled:opacity-50";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [deadline, setDeadline] = useState(0);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!deadline) return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(remaining);
      if (!remaining) window.clearInterval(timer);
    }, 250);
    return () => window.clearInterval(timer);
  }, [deadline]);

  function changeMode(next: Mode) {
    setMode(next);
    setShowPassword(false);
    setPassword("");
    setConfirmation("");
    setCode("");
    setCodeSent(false);
    setDeadline(0);
    setSeconds(0);
    setMessage("");
    setError("");
  }

  async function requestCode() {
    if (mode === "login") return;
    const result = await authApi.sendOtp(email.trim(), mode);
    if (typeof result.retryAfter === "number") {
      setDeadline(Date.now() + result.retryAfter * 1000);
      setSeconds(result.retryAfter);
      setCodeSent(true);
    }
    if (!result.success) throw new Error(result.message || "Unable to send code.");
    setCodeSent(true);
    setCode("");
    setMessage(result.message);
  }

  async function submit(event: FormEvent, resend = false) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (mode === "login") {
        const result = await authApi.login(email.trim(), password);
        if (!result.success) throw new Error(result.message || "Unable to sign in.");
        localStorage.setItem("erp_token", result.token);
        localStorage.setItem("erp_user", JSON.stringify(result.user));
        const access = result.user.accessLevel;
        router.replace(["admin", "superadmin", "super_admin"].includes(access || "") ? "/erp" : "/erp?module=profile");
      } else if (!codeSent || resend) {
        await requestCode();
      } else {
        if (password !== confirmation) throw new Error("Passwords do not match.");
        const result = await authApi.savePassword(email.trim(), code, password, mode);
        if (!result.success) throw new Error(result.message || "Unable to save password.");
        changeMode("login");
        setMessage(result.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to reach the server.");
    } finally {
      setBusy(false);
    }
  }

  const login = mode === "login";
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <img src="/images/logo.png" alt="Green View School" className="mx-auto mb-4 h-20 w-20 object-contain" />
        <h1 className="mb-6 text-center text-2xl font-semibold text-brand-navy">
          {login ? "Portal login" : mode === "setup" ? "Set up your password" : "Reset your password"}
        </h1>
        {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="mb-4 text-sm text-brand-green">{message}</p>}
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-medium">Registered email address
            <input type="email" required autoComplete="username" placeholder="name@example.com" value={email}
              readOnly={codeSent || busy} onChange={e => setEmail(e.target.value)} className={inputStyle} />
          </label>
          {codeSent && <label className="block text-sm font-medium">Email verification code
            <input required autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6}
              value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ""))} className={inputStyle} />
          </label>}
          {(login || codeSent) && <div className="text-sm font-medium">
            <label htmlFor="portal-password">{login ? "Password" : "New password (at least 8 characters)"}</label>
            <div className="relative">
              <input id="portal-password" type={login && showPassword ? "text" : "password"} required
                autoComplete={login ? "current-password" : "new-password"} minLength={login ? 1 : 8} maxLength={128}
                value={password} onChange={e => setPassword(e.target.value)} className={inputStyle + (login ? " pr-12" : "")} />
              {login && <button type="button" aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(visible => !visible)}
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-xl text-slate-600 hover:text-brand-green">
                {showPassword ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
              </button>}
            </div>
          </div>}
          {codeSent && <label className="block text-sm font-medium">Confirm new password
            <input type="password" required autoComplete="new-password" value={confirmation}
              onChange={e => setConfirmation(e.target.value)} className={inputStyle} />
          </label>}
          <button disabled={busy} className="w-full rounded-xl bg-brand-green py-3 font-semibold text-white disabled:opacity-50">
            {busy ? "Please wait…" : login ? "Sign in" : codeSent ? "Save password" : "Send email code"}
          </button>
        </form>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          {login ? <>
            <button disabled={busy} className={linkStyle} onClick={() => changeMode("setup")}>First time? Set up password</button>
            <button disabled={busy} className={linkStyle} onClick={() => changeMode("reset")}>Forgot password?</button>
          </> : <>
            <button disabled={busy} className={linkStyle} onClick={() => changeMode("login")}>Back to sign in</button>
            {codeSent && <button disabled={busy || seconds > 0} className={linkStyle} onClick={e => submit(e, true)}>
              {seconds > 0 ? `Resend code in ${seconds}s` : "Resend code"}
            </button>}
          </>}
        </div>
      </section>
    </main>
  );
}
