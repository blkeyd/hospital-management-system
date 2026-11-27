import PortalShell from "@/components/portal-shell";

export default function ReceptionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PortalShell role="receptionist">{children}</PortalShell>;
}