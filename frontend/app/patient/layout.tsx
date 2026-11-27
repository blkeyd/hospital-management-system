import PortalShell from "@/components/portal-shell";

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PortalShell role="patient">{children}</PortalShell>;
}