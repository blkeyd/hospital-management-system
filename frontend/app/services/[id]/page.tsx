import Link from "next/link";
import axios from "axios";
import { notFound } from "next/navigation";
import MyHeader from "@/components/header";

type Doctor = {
  id: string;
  name: string;
  specialization: string;
  experience: number;
  availableTime: string;
};

type Department = {
  id: string;
  name: string;
  description: string;
  doctors: Doctor[];
};

async function getDepartment(id: string): Promise<Department | null> {
  try {
    const response = await axios.get(
      process.env.API_ENDPOINT + "/public/departments/" + id,
      { timeout: 5000 }
    );
    return response.data;
  } catch (error) {
    return null;
  }
}

export default async function ServiceDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const department = await getDepartment(id);

  if (!department) {
    notFound();
  }

  return (
    <>
      <MyHeader name={department.name} message="Department and specialists" />

      <h1 className="mb-2 text-3xl font-bold">{department.name}</h1>
      <p className="mb-8 max-w-prose opacity-70">
        {department.description || "General medical services"}
      </p>

      <h2 className="mb-3 text-lg font-semibold">Our specialists</h2>

      {department.doctors && department.doctors.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {department.doctors.map((doc, index) => (
            <div key={index} className="card bg-base-100 shadow">
              <div className="card-body">
                <h3 className="card-title text-base">{doc.name}</h3>
                <p className="text-sm opacity-70">{doc.specialization}</p>
                <p className="text-sm">
                  <span className="font-medium">Experience: </span>
                  <span className="opacity-70">{doc.experience} years</span>
                </p>
                <p className="text-sm">
                  <span className="font-medium">Available: </span>
                  <span className="opacity-70">
                    {doc.availableTime || "Contact reception"}
                  </span>
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="opacity-70">
          No doctors are currently listed for this department.
        </p>
      )}

      <div className="mt-8">
        <Link href="/services" className="btn btn-ghost btn-sm">
          Back to all services
        </Link>
      </div>
    </>
  );
}