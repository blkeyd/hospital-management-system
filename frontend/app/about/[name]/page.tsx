import Link from "next/link";
import { notFound } from "next/navigation";
import MyHeader from "@/components/header";
import MyNavigation from "@/components/navigation";

type Member = {
  slug: string;
  name: string;
  role: string;
  module: string;
  bio: string;
};

const members: Member[] = [
  {
    slug: "sayed",
    name: "Sayed Hasan",
    role: "Backend & Frontend",
    module: "Admin Module",
    bio: "Built the admin module: user management, departments, permissions, JWT authentication and the mailer service.",
  },
  {
    slug: "arafat",
    name: "Arafat Hossain",
    role: "Backend & Frontend",
    module: "Patient Module",
    bio: "Built the patient module: registration, appointments and medical history.",
  },
  {
    slug: "rahman",
    name: "Rahman Ali",
    role: "Backend & Frontend",
    module: "Doctor Module",
    bio: "Built the doctor module: profiles, assigned patients and medical records.",
  },
];

export default async function AboutThisPerson({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const { name } = await params;
  const member = members.find((m) => m.slug === name);

  if (!member) {
    notFound();
  }

  return (
    <>
      <MyHeader name={member.name} message={member.module} />
      <MyNavigation />

      <h1 className="mb-6 text-3xl font-bold">Team Member</h1>

      <div className="card w-full max-w-xl bg-base-100 shadow">
        <div className="card-body">
          <h2 className="card-title">{member.name}</h2>
          <div className="flex gap-2">
            <span className="badge badge-primary">{member.module}</span>
            <span className="badge badge-outline">{member.role}</span>
          </div>
          <p className="mt-3 opacity-80">{member.bio}</p>
        </div>
      </div>

      <div className="mt-8">
        <Link href="/about" className="btn btn-ghost btn-sm">Back to all members</Link>
      </div>
    </>
  );
}