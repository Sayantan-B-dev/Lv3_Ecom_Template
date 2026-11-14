import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AnnouncementCreateForm } from "@/components/admin/AnnouncementCreateForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { StatusNotice } from "@/components/admin/StatusNotice";
import { SubmitButton } from "@/components/admin/SubmitButton";
import {
  deleteAnnouncementAction,
  toggleAnnouncementAction,
  updateAnnouncementAction,
} from "@/app/(admin)/admin/actions";
import { getAnnouncements } from "@/lib/catalog";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Announcements - Control Room",
};

export default async function AdminAnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const announcements = getAnnouncements();
  const live = announcements.filter((announcement) => announcement.active).length;

  return (
    <>
      <AdminPageHeader
        eyebrow="Storefront / Ticker"
        title={
          <>
            Words that <em>move.</em>
          </>
        }
        lede="Announcements appear in the scrolling ticker on the storefront home page. Hide one without deleting it."
        actions={
          <Link href="/" className="admin-btn admin-btn--ghost">
            Storefront ↗
          </Link>
        }
      />

      <StatusNotice status={params.status} />

      <section className="admin-panel" aria-labelledby="admin-ticker-title">
        <div className="admin-panel-head">
          <div>
            <h2 className="admin-panel-title" id="admin-ticker-title">
              Ticker
            </h2>
            <p className="admin-panel-note">
              {live} live of {announcements.length}. Active entries join the home page marquee.
            </p>
          </div>
          <span className="admin-chip admin-chip--accent">{live} live</span>
        </div>
        <div className="admin-panel-body">
          <AnnouncementCreateForm />
        </div>
      </section>

      <section className="admin-panel" aria-labelledby="admin-ticker-list-title">
        <div className="admin-panel-head">
          <div>
            <h2 className="admin-panel-title" id="admin-ticker-list-title">
              All announcements
            </h2>
            <p className="admin-panel-note">Newest first.</p>
          </div>
        </div>
        <div className="admin-panel-body">
          {announcements.length === 0 ? (
            <div className="admin-empty">
              <strong>No announcements</strong>
              Add one above to fill the ticker.
            </div>
          ) : (
            <div className="admin-announcements">
              {announcements.map((announcement) => (
                <div className="admin-announcement" key={announcement.id}>
                  <form action={updateAnnouncementAction} className="admin-announcement-form">
                    <input type="hidden" name="id" value={announcement.id} />
                    <input
                      className="admin-input"
                      name="text"
                      defaultValue={announcement.text}
                      maxLength={160}
                      aria-label={`Announcement text, created ${formatDate(announcement.createdAt)}`}
                      required
                    />
                    <label className="admin-check">
                      <input
                        type="checkbox"
                        name="active"
                        defaultChecked={announcement.active}
                      />
                      Visible
                    </label>
                    <SubmitButton
                      className="admin-btn admin-btn--small admin-btn--accent"
                      pendingLabel="Saving…"
                    >
                      Save
                    </SubmitButton>
                  </form>
                  <div className="admin-announcement-actions">
                    <span
                      className={`admin-chip${announcement.active ? " admin-chip--accent" : ""}`}
                    >
                      {announcement.active ? "Live" : "Hidden"}
                    </span>
                    <form action={toggleAnnouncementAction}>
                      <input type="hidden" name="id" value={announcement.id} />
                      <button type="submit" className="admin-btn admin-btn--small admin-btn--ghost">
                        {announcement.active ? "Hide" : "Show"}
                      </button>
                    </form>
                    <form action={deleteAnnouncementAction}>
                      <input type="hidden" name="id" value={announcement.id} />
                      <DeleteButton confirmText="Delete this announcement?">
                        Delete
                      </DeleteButton>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
