import Link from "next/link";

export default function MyNavigation() {
  return (
    <header className="mb-12 flex items-center justify-between border-b border-base-300 py-5">
      <Link href="/" className="text-lg font-semibold tracking-tight">
        Hospital Management System
      </Link>
      <nav className="flex items-center gap-6 text-sm">
        <Link href="/services" className="hover:text-primary">Services</Link>
        <Link href="/about" className="hover:text-primary">About</Link>
        <Link href="/register" className="hover:text-primary">Sign up</Link>
        <Link href="/login" className="btn btn-primary btn-sm">Log in</Link>
      </nav>
    </header>
  );
}