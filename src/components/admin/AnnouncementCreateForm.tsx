import { createAnnouncementAction } from "@/app/(admin)/admin/actions";
import { SubmitButton } from "@/components/admin/SubmitButton";

export function AnnouncementCreateForm() {
  return (
    <form action={createAnnouncementAction} className="admin-announcement-form">
      <label className="admin-label" htmlFor="announcement-text" style={{ width: "100%" }}>
        New announcement
      </label>
      <input
        className="admin-input"
        id="announcement-text"
        name="text"
        placeholder="e.g. Complimentary shipping this week"
        maxLength={160}
        required
      />
      <label className="admin-check">
        <input type="checkbox" name="active" defaultChecked />
        Visible in ticker
      </label>
      <SubmitButton
        className="admin-btn admin-btn--accent admin-btn--small"
        pendingLabel="Adding…"
      >
        Add
      </SubmitButton>
    </form>
  );
}
