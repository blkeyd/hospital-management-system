import Link from "next/link";
import MyHeader from "@/components/header";
import MyNavigation from "@/components/navigation";

type Member = {
  slug: string;
  name: string;
  role: string;
  module: string;
};

async function getMembers(): Promise<Member[]> {

  await new Promise((resolve) => setTimeout(resolve, 800));

  return [
    { slug: "sayed", name: "Sayed Hasan", role: "Backend & Frontend", module: "Admin Module" },
    { slug: "arafat", name: "Arafat Hossain", role: "Backend & Frontend", module: "Patient Module" },
    { slug: "rahman", name: "Rahman Ali", role: "Backend & Frontend", module: "Doctor Module" },
  ];
}

export default async function About() {
  const members = await getMembers();

  return (
    <>
      <MyHeader name="About Us" message="Meet our team" />
      <MyNavigation />

      <h1 className="mb-2 text-3xl font-bold">About Our Members</h1>
      <p className="mb-8 opacity-70">
        This page is server-side rendered. The data is fetched on the server before
        the HTML reaches your browser.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        {members.map((member, index) => (
          <div key={index} className="card bg-base-100 shadow">
            <div className="card-body">
              <h2 className="card-title">{member.name}</h2>
              <p className="opacity-70">{member.role}</p>
              <span className="badge badge-outline">{member.module}</span>
              <div className="card-actions mt-2">
                <Link href={"/about/" + member.slug} className="btn btn-ghost btn-sm">
                  View profile
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}