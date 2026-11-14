"use server";

import { redirect } from "next/navigation";
import {
  adminConfigured,
  clearAdminCookie,
  credentialsMatch,
  setAdminCookie,
} from "@/lib/admin/auth";

export type LoginState = { error?: string; username?: string } | null;

export async function loginAction(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!adminConfigured()) {
    return {
      username,
      error:
        "Admin credentials are not configured. Add ADMIN_USERNAME, ADMIN_PASSWORD and ADMIN_SESSION_SECRET to .env.local, then restart the server.",
    };
  }

  if (!credentialsMatch(username, password)) {
    return { username, error: "That username and password do not match. Try again." };
  }

  await setAdminCookie(username);
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await clearAdminCookie();
  redirect("/admin/login");
}
