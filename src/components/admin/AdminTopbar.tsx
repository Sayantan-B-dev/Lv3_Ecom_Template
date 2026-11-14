"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

function crumbFor(pathname: string): string {
  if (pathname === "/admin") return "Overview";
  if (pathname === "/admin/products/new") return "New product";
  if (pathname.startsWith("/admin/products/")) return "Edit product";
  if (pathname.startsWith("/admin/products")) return "Products";
  if (pathname.startsWith("/admin/categories")) return "Categories";
  if (pathname.startsWith("/admin/announcements")) return "Announcements";
  return "Control";
}

export function AdminTopbar() {
  const pathname = usePathname();
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () => {
      setTime(
        new Intl.DateTimeFormat("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date()),
      );
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <header className="admin-topbar">
      <div className="admin-crumbs">
        <span>Control</span>
        <span className="admin-crumb-sep" aria-hidden="true">
          /
        </span>
        <span>{crumbFor(pathname)}</span>
      </div>
      <div className="admin-topbar-right">
        <span className="admin-clock" aria-label="Local time">
          {time || "--:--:--"}
        </span>
        <span className="admin-badge admin-badge--accent">
          <span className="admin-led" aria-hidden="true" />
          Local draft
        </span>
      </div>
    </header>
  );
}
