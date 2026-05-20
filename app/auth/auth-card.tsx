"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";

type Mode = "signin" | "signup";

type FieldErrors = {
  email?: string;
  password?: string;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(
  mode: Mode,
  email: string,
  password: string
): FieldErrors {
  const errors: FieldErrors = {};
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (!password) {
    errors.password = "Password is required";
  } else if (mode === "signup" && password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (password.length > 128) {
    errors.password = "Password must be at most 128 characters";
  }
  return errors;
}

function AuthCardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode: Mode =
    searchParams.get("mode") === "signup" ? "signup" : "signin";

  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const copy = useMemo(
    () =>
      mode === "signin"
        ? {
            heading: "Welcome back",
            subheading: "Access your shared expenses instantly.",
            submitLabel: "LOG IN TO ACCOUNT",
            submittingLabel: "SIGNING IN…",
            endpoint: "/api/auth/signin",
          }
        : {
            heading: "Create your account",
            subheading: "Start splitting expenses with your group.",
            submitLabel: "CREATE ACCOUNT",
            submittingLabel: "CREATING ACCOUNT…",
            endpoint: "/api/auth/signup",
          },
    [mode]
  );

  function switchMode(next: Mode) {
    if (next === mode) return;
    setMode(next);
    setFieldErrors({});
    setFormError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const errors = validate(mode, email, password);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const response = await fetch(copy.endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      if (response.ok) {
        router.push("/dashboard");
        router.refresh();
        return;
      }

      if (response.status === 422) {
        const data = (await response.json().catch(() => null)) as
          | { fields?: Record<string, string[] | undefined> }
          | null;
        const next: FieldErrors = {};
        const emailMsg = data?.fields?.email?.[0];
        const passwordMsg = data?.fields?.password?.[0];
        if (emailMsg) next.email = emailMsg;
        if (passwordMsg) next.password = passwordMsg;
        setFieldErrors(next);
        if (!emailMsg && !passwordMsg) {
          setFormError("Please check your details and try again.");
        }
        return;
      }

      if (response.status === 429) {
        setFormError("Too many attempts. Please wait a moment and try again.");
        return;
      }

      const data = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;
      setFormError(
        data?.error ??
          (mode === "signin"
            ? "Invalid email or password"
            : "Unable to create account")
      );
    } catch {
      setFormError(
        "Network error. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="flex flex-col items-center mb-8">
        <h1 className="text-4xl font-extrabold text-emerald-800 tracking-tight">
          SplitEase
        </h1>
        <p className="mt-1 text-xs tracking-[0.25em] text-gray-500 font-medium">
          FINANCIAL TRANSPARENCY
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Authentication mode"
        className="grid grid-cols-2 rounded-lg bg-gray-100 p-1 mb-6"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signin"}
          onClick={() => switchMode("signin")}
          className={`py-2.5 text-sm font-semibold tracking-wider rounded-md transition-colors ${
            mode === "signin"
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          LOG IN
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signup"}
          onClick={() => switchMode("signup")}
          className={`py-2.5 text-sm font-semibold tracking-wider rounded-md transition-colors ${
            mode === "signup"
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          SIGN UP
        </button>
      </div>

      <section className="rounded-2xl bg-white border border-gray-200 shadow-sm p-6 sm:p-8">
        <header className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">{copy.heading}</h2>
          <p className="mt-1 text-sm text-gray-600">{copy.subheading}</p>
        </header>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="email"
              className="text-xs font-semibold tracking-wider text-gray-700"
            >
              EMAIL ADDRESS
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
              className={`w-full rounded-md bg-gray-100 border px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:opacity-60 ${
                fieldErrors.email ? "border-red-400" : "border-gray-200"
              }`}
            />
            {fieldErrors.email ? (
              <p id="email-error" className="text-xs text-red-600 mt-0.5">
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="text-xs font-semibold tracking-wider text-gray-700"
              >
                PASSWORD
              </label>
              {mode === "signin" ? (
                <button
                  type="button"
                  disabled
                  className="text-xs font-semibold tracking-wider text-emerald-700 opacity-60 cursor-not-allowed"
                  aria-label="Forgot password (coming soon)"
                >
                  FORGOT?
                </button>
              ) : null}
            </div>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={
                mode === "signin" ? "current-password" : "new-password"
              }
              placeholder={
                mode === "signup" ? "At least 8 characters" : "••••••••"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "password-error" : undefined
              }
              className={`w-full rounded-md bg-gray-100 border px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:opacity-60 ${
                fieldErrors.password ? "border-red-400" : "border-gray-200"
              }`}
            />
            {fieldErrors.password ? (
              <p id="password-error" className="text-xs text-red-600 mt-0.5">
                {fieldErrors.password}
              </p>
            ) : null}
          </div>

          {formError ? (
            <div
              role="alert"
              className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700"
            >
              {formError}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full rounded-md bg-emerald-700 hover:bg-emerald-800 text-white font-semibold tracking-wider py-3 text-sm transition-colors disabled:bg-emerald-700/60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <span
                  aria-hidden
                  className="inline-block h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin"
                />
                {copy.submittingLabel}
              </>
            ) : (
              copy.submitLabel
            )}
          </button>

          <p className="mt-2 text-xs text-gray-500 text-center leading-relaxed">
            By continuing, you agree to SplitEase&apos;s{" "}
            <span className="underline">Terms of Service</span> and{" "}
            <span className="underline">Privacy Policy</span>.
          </p>
        </form>
      </section>

      <p className="mt-6 text-center text-sm text-gray-600">
        <span aria-hidden className="mr-1.5">
          ⓘ
        </span>
        Need help accessing your account?
      </p>
    </div>
  );
}

export function AuthCard() {
  return (
    <Suspense fallback={<div className="w-full max-w-md h-96" aria-hidden />}>
      <AuthCardInner />
    </Suspense>
  );
}
