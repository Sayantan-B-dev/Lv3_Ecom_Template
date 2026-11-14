import ui from "ui";
import "./globals.css";

export const metadata = ui.metadata;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={ui.locale} className={ui.fontClassName}>
      <body className="site-body">{children}</body>
    </html>
  );
}
