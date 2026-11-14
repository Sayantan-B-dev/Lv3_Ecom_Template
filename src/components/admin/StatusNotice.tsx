type Tone = "ok" | "warn" | "error";

const notices: Record<string, { tone: Tone; text: string }> = {
  created: { tone: "ok", text: "Created. The storefront has been refreshed." },
  updated: { tone: "ok", text: "Changes saved." },
  deleted: { tone: "ok", text: "Entry removed." },
  featured: { tone: "ok", text: "Featured flag updated." },
  toggled: { tone: "ok", text: "Visibility updated." },
  invalid: { tone: "error", text: "That entry could not be saved. Check the text and try again." },
  "in-use": {
    tone: "warn",
    text: "That category still has products. Reassign them before deleting it.",
  },
};

export function StatusNotice({ status, count }: { status?: string; count?: string }) {
  if (!status) return null;
  const notice = notices[status];
  if (!notice) return null;

  return (
    <div className={`admin-notice admin-notice--${notice.tone}`} role="status">
      <p>
        {notice.text}
        {status === "in-use" && count ? ` (${count} products)` : ""}
      </p>
    </div>
  );
}
