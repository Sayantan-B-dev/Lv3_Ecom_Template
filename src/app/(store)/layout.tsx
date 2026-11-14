import ui from "ui";
import { ScrollMotion } from "@/ui/shared/motion/ScrollMotion";

export const dynamic = "force-dynamic";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  const Shell = ui.Shell;

  return (
    <Shell>
      {children}
      <ScrollMotion />
    </Shell>
  );
}
