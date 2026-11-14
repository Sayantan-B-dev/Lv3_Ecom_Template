export function AdminPageHeader({
  eyebrow,
  title,
  lede,
  actions,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lede?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="admin-page-head">
      <div>
        <p className="admin-eyebrow">{eyebrow}</p>
        <h1 className="admin-title">{title}</h1>
        {lede && <p className="admin-lede">{lede}</p>}
      </div>
      {actions && <div className="admin-head-actions">{actions}</div>}
    </div>
  );
}
