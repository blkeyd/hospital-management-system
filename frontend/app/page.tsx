import Link from "next/link";
import MyHeader from "@/components/header";
import MyNavigation from "@/components/navigation";

export default function Home() {
  return (
    <>
      <MyHeader name="Home" message="Welcome to the Hospital Management System" />
      <MyNavigation />

      <div role="alert" className="alert alert-info mb-8">
        <span>Hospital Management System — Administration Portal</span>
      </div>

      <h1 className="mb-2 text-3xl font-bold">Admin Portal</h1>
      <p className="mb-8 max-w-prose opacity-70">
        Manage staff accounts, departments and permissions from one place.
      </p>

      <ul className="menu w-full max-w-md rounded-box bg-base-100 shadow">
        <li><Link href="/login">Log in as admin</Link></li>
        <li><Link href="/about">Meet the team</Link></li>
      </ul>
    </>
  );
}