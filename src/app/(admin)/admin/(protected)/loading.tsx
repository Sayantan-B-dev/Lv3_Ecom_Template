export default function AdminLoading() {
  return (
    <div className="admin-skeleton" aria-busy="true" aria-label="Loading control room data">
      <div className="admin-skeleton-block" />
      <div className="admin-skeleton-block" />
      <div className="admin-skeleton-block admin-skeleton-block--tall" />
    </div>
  );
}
