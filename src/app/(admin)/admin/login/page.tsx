import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { adminConfigured, isAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = {
  title: "Sign in - Control Room",
};

export default async function AdminLoginPage() {
  if (await isAdmin()) {
    redirect("/admin");
  }

  return (
    <div className="admin-login">
      <aside className="admin-login-aside">
        <div className="admin-login-mark">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
          Meridian / Control Room
        </div>
        <div>
          <h1 className="admin-login-title">
            The control <em>room.</em>
          </h1>
          <p className="admin-login-copy">
            A private desk for the catalog. Add products, shape departments and write the ticker
            without touching a single component.
          </p>
        </div>
        <div className="admin-login-foot">
          <span className="admin-led" aria-hidden="true" />
          Local only · JSON backed · No tracking
        </div>
      </aside>
      <div className="admin-login-panel">
        <LoginForm configured={adminConfigured()} />
      </div>
    </div>
  );
}
