"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/(admin)/admin/session-actions";
import { SubmitButton } from "@/components/admin/SubmitButton";

export function LoginForm({ configured }: { configured: boolean }) {
  const [state, formAction] = useActionState<LoginState, FormData>(loginAction, null);

  return (
    <form action={formAction} className="admin-login-form">
      <h2>Sign in</h2>
      <p className="admin-login-hint">
        Credentials come from <code>.env.local</code>.
      </p>

      {!configured && (
        <div className="admin-notice admin-notice--warn" role="alert">
          <p>
            Add <code>ADMIN_USERNAME</code>, <code>ADMIN_PASSWORD</code> and{" "}
            <code>ADMIN_SESSION_SECRET</code> to <code>.env.local</code>, then restart.
          </p>
        </div>
      )}

      <div className="admin-field">
        <label className="admin-label" htmlFor="username">
          Username
        </label>
        <input
          className="admin-input"
          id="username"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          defaultValue={state?.username ?? ""}
          required
        />
      </div>

      <div className="admin-field">
        <label className="admin-label" htmlFor="password">
          Password
        </label>
        <input
          className="admin-input"
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>

      {state?.error && (
        <div className="admin-notice admin-notice--error admin-login-error" role="alert">
          <p>{state.error}</p>
        </div>
      )}

      <SubmitButton pendingLabel="Signing in…">Enter control room</SubmitButton>

      <Link href="/" className="admin-login-back">
        ← Back to storefront
      </Link>
    </form>
  );
}
