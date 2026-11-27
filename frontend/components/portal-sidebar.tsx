"use client"

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";

const linksByRole: Record<string, { href: string; label: string }[]> = {
  admin: [
    { href: "/admin", label: "Overview" },
    { href: "/admin/users", label: "Users" },
    { href: "/admin/departments", label: "Departments" },
    { href: "/admin/permissions", label: "Permissions" },
  ],
  doctor: [
    { href: "/doctor", label: "Overview" },
    { href: "/doctor/appointments", label: "Appointments" },
    { href: "/doctor/patients", label: "My patients" },
    { href: "/doctor/records", label: "Medical records" },
    { href: "/doctor/profile", label: "Profile" },
  ],
  patient: [
    { href: "/patient", label: "Overview" },
    { href: "/patient/appointments", label: "My appointments" },
    { href: "/patient/records", label: "My records" },
    { href: "/patient/profile", label: "Profile" },
  ],
  receptionist: [
    { href: "/receptionist", label: "Dashboard" },
    { href: "/receptionist/appointments", label: "Appointments" },
    { href: "/receptionist/book", label: "Book appointment" },
    { href: "/receptionist/profile", label: "Profile" },
  ],
};

const titleByRole: Record<string, string> = {
  admin: "Administration",
  doctor: "Doctor portal",
  patient: "Patient portal",
  receptionist: "Reception desk",
};

export default function PortalSidebar(props: { role: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [name, setName] = useState("");

  useEffect(() => {
    setName(localStorage.getItem("name") || "User");
  }, []);

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("name");
    localStorage.removeItem("role");
    router.push("/login");
  }

  const links = linksByRole[props.role] || [];
  const root = links.length > 0 ? links[0].href : "/";

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-base-300 bg-base-100">
      <div className="border-b border-base-300 px-5 py-5">
        <p className="text-sm font-semibold leading-tight">Hospital</p>
        <p className="text-sm leading-tight text-base-content/50">
          {titleByRole[props.role] || "Portal"}
        </p>
      </div>

      <nav className="flex-1 py-3">
        {links.map((link, index) => {
          const active =
            link.href === root
              ? pathname === root
              : pathname.startsWith(link.href);
          return (
            <Link
              key={index}
              href={link.href}
              className={
                "block px-5 py-2.5 text-sm " +
                (active
                  ? "bg-base-200 font-medium text-primary shadow-[inset_3px_0_0_var(--color-primary)]"
                  : "text-base-content/70 hover:bg-base-200")
              }
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-base-300 px-5 pb-6 pt-4">
        <p className="truncate text-sm font-medium">{name}</p>
        <button
          onClick={logout}
          className="mt-1 text-xs text-base-content/50 hover:text-error"
        >
          Log out
        </button>
      </div>
    </aside>
  );
}