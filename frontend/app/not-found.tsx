import Link from "next/link";
import MyHeader from "@/components/header";
import MyNavigation from "@/components/navigation";

export default function NotFound() {
  return (
    <>
      <MyHeader name="Page Not Found" message="That page does not exist" />
      <MyNavigation />

      <div className="card w-full max-w-md bg-base-100 shadow">
        <div className="card-body items-center text-center">
          <h1 className="text-5xl font-bold text-primary">404</h1>
          <h2 className="card-title mt-2">Page not found</h2>
          <p className="opacity-70">
            The page you are looking for does not exist or has been moved.
          </p>
          <div className="card-actions mt-4">
            <Link href="/" className="btn btn-primary btn-sm">Go home</Link>
            <Link href="/admin" className="btn btn-ghost btn-sm">Dashboard</Link>
          </div>
        </div>
      </div>
    </>
  );
}