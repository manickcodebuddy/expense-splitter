"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type FieldErrors = {
  name?: string;
  context?: string;
};

export function CreateGroupForm({ onSuccess }: { onSuccess?: () => void }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [context, setContext] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const trimmedName = name.trim();
    if (!trimmedName) {
      setFieldErrors({ name: "Group name is required" });
      return;
    }

    const trimmedContext = context.trim();
    const payload: { name: string; context?: string } = { name: trimmedName };
    if (trimmedContext) payload.context = trimmedContext;

    setSubmitting(true);
    try {
      const response = await fetch("/api/groups", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.status === 201) {
        setName("");
        setContext("");
        onSuccess?.();
        router.refresh();
        return;
      }

      if (response.status === 400) {
        const data = (await response.json().catch(() => null)) as
          | { fieldErrors?: Record<string, string>; error?: string }
          | null;
        if (data?.fieldErrors) {
          setFieldErrors({
            name: data.fieldErrors.name,
            context: data.fieldErrors.context,
          });
        }
        if (!data?.fieldErrors?.name && !data?.fieldErrors?.context) {
          setFormError(data?.error ?? "Please check the form and try again.");
        }
        return;
      }

      if (response.status === 401) {
        setFormError("Your session has expired. Please sign in again.");
        return;
      }

      setFormError("Something went wrong. Please try again.");
    } catch {
      setFormError(
        "Network error. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-4"
      aria-label="Create a new group"
    >
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="group-name"
          className="text-xs font-semibold tracking-wider text-gray-700"
        >
          GROUP NAME
        </label>
        <input
          id="group-name"
          name="name"
          type="text"
          placeholder="e.g. Goa Trip, Roommates, Office Lunch"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={submitting}
          maxLength={100}
          aria-invalid={Boolean(fieldErrors.name)}
          aria-describedby={fieldErrors.name ? "group-name-error" : undefined}
          className={`w-full rounded-md bg-gray-100 border px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:opacity-60 ${
            fieldErrors.name ? "border-red-400" : "border-gray-200"
          }`}
        />
        {fieldErrors.name ? (
          <p id="group-name-error" className="text-xs text-red-600 mt-0.5">
            {fieldErrors.name}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="group-context"
          className="text-xs font-semibold tracking-wider text-gray-700"
        >
          CONTEXT <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <input
          id="group-context"
          name="context"
          type="text"
          placeholder="trip, household, event…"
          value={context}
          onChange={(e) => setContext(e.target.value)}
          disabled={submitting}
          maxLength={255}
          aria-invalid={Boolean(fieldErrors.context)}
          aria-describedby={
            fieldErrors.context ? "group-context-error" : undefined
          }
          className={`w-full rounded-md bg-gray-100 border px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:opacity-60 ${
            fieldErrors.context ? "border-red-400" : "border-gray-200"
          }`}
        />
        {fieldErrors.context ? (
          <p id="group-context-error" className="text-xs text-red-600 mt-0.5">
            {fieldErrors.context}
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
        className="w-full rounded-md bg-emerald-700 hover:bg-emerald-800 text-white font-semibold tracking-wider py-3 text-sm transition-colors disabled:bg-emerald-700/60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {submitting ? (
          <>
            <span
              aria-hidden
              className="inline-block h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin"
            />
            CREATING GROUP…
          </>
        ) : (
          "CREATE GROUP"
        )}
      </button>
    </form>
  );
}
