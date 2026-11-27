import PortalShell from "@/components/portal-shell";

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PortalShell role="doctor">{children}</PortalShell>;
}