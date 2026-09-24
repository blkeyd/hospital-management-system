"use client"

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/departments", label: "Departments" },
  { href: "/admin/permissions", label: "Permissions" },
];

export default function MySidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [name, setName] = useState("");

  useEffect(() => {
    setName(localStorage.getItem("name") || "Admin");
  }, []);

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("name");
    router.push("/login");
  }

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-base-300 bg-base-100">
      <div className="border-b border-base-300 px-5 py-5">
        <p className="text-sm font-semibold leading-tight">Hospital</p>
        <p className="text-sm leading-tight text-base-content/50">Administration</p>
      </div>

      <nav className="flex-1 py-3">
        {links.map((link, index) => {
          const active =
            link.href === "/admin"
              ? pathname === "/admin"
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

      <div className="border-t border-base-300 px-5 py-4">
        <p className="truncate text-sm font-medium">{name}</p>
        <button onClick={logout} className="mt-1 text-xs text-base-content/50 hover:text-error">
          Log out
        </button>
      </div>
    </aside>
  );
}