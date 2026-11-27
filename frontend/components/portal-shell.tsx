"use client"

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import PortalSidebar from "./portal-sidebar";

export default function PortalShell(props: {
  role: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedRole = localStorage.getItem("role");

    if (!token || storedRole !== props.role) {
      router.push("/login");
      return;
    }
    setReady(true);
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-base-200">
      <PortalSidebar role={props.role} />
      <main className="flex-1 overflow-x-auto px-8 py-8">{props.children}</main>
    </div>
  );
}