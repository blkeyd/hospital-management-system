import MyNavigation from "@/components/navigation";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-5xl px-5 pb-24">
      <MyNavigation />
      {children}
    </div>
  );
}