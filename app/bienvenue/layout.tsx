import type { ReactNode } from "react";
import { ProfileProvider } from "@/components/ProfileProvider";

export default function BienvenueLayout({ children }: { children: ReactNode }) {
  return <ProfileProvider>{children}</ProfileProvider>;
}
