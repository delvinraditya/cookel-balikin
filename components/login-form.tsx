"use client";

import { useActionState } from "react";
import { login } from "@/app/actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="grid gap-4">
      <div>
        <label htmlFor="username" className="mb-1 block text-sm font-semibold">
          Username
        </label>
        <input
          id="username"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          required
          aria-describedby="login-error"
          className="input"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-semibold">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-describedby="login-error"
          className="input"
        />
      </div>
      <p id="login-error" role="alert" className="min-h-[1lh] text-sm font-semibold text-error">
        {error}
      </p>
      <button type="submit" className="btn btn--primary" disabled={pending} aria-busy={pending}>
        Masuk
      </button>
    </form>
  );
}
