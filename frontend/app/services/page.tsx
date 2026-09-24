import Link from "next/link";
import axios from "axios";
import MyHeader from "@/components/header";

type Department = {
  id: string;
  name: string;
  description: string;
};

async function getDepartments(): Promise<Department[]> {
  try {
    const response = await axios.get(
      process.env.API_ENDPOINT + "/public/departments",
      { timeout: 5000 }
    );
    return response.data;
  } catch (error) {
    console.log("Could not load departments");
    return [];
  }
}

export default async function Services() {
  const departments = await getDepartments();

  return (
    <>
      <MyHeader name="Our Services" message="Departments and specialities" />

      <h1 className="mb-2 text-3xl font-bold">Our Services</h1>
      <p className="mb-8 max-w-prose opacity-70">
        Browse the departments available at our hospital. Select one to see the
        doctors practising there.
      </p>

      {departments.length === 0 && (
        <div role="alert" className="alert mb-6">
          <span>Service information is unavailable at the moment.</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {departments.map((dept, index) => (
          <div key={index} className="card bg-base-100 shadow">
            <div className="card-body">
              <h2 className="card-title">{dept.name}</h2>
              <p className="opacity-70">
                {dept.description || "General medical services"}
              </p>
              <div className="card-actions mt-2">
                <Link
                  href={"/services/" + dept.id}
                  className="btn btn-ghost btn-sm"
                >
                  View doctors
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}