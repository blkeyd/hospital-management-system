"use client"

import Link from "next/link";
import MyHeader from "@/components/header";
import MyNavigation from "@/components/navigation";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";

export default function DepartmentDetails() {
  const params = useParams();
  const router = useRouter();
  const [department, setDepartment] = useState<any>(null);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    getData();
  }, []);

  async function getData() {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }
      const response = await axios.get(
        process.env.NEXT_PUBLIC_API_ENDPOINT + "/departments/" + params.id,
        { headers: { Authorization: "Bearer " + token } }
      );
      setDepartment(response.data);
    } catch (error: any) {
      setServerError(error.response ? error.response.data.message : "Cannot reach the server");
    }
  }

  return (
    <>
      <MyHeader name="Department" message="Department details and staff" />
      <MyNavigation />

      <h1 className="mb-6 text-3xl font-bold">Department Details</h1>

      {serverError && (
        <div role="alert" className="alert alert-error mb-6">
          <span>{serverError}</span>
        </div>
      )}

      {department != null && (
        <>
          <div className="card mb-6 w-full max-w-xl bg-base-100 shadow">
            <div className="card-body">
              <h2 className="card-title">{department.name}</h2>
              <p className="opacity-70">{department.description || "No description"}</p>
              <p className="text-xs opacity-50">ID: {department.id}</p>
            </div>
          </div>

          <h2 className="mb-3 text-lg font-semibold">Doctors in this department</h2>
          {department.doctors && department.doctors.length > 0 ? (
            <div className="overflow-x-auto rounded-box bg-base-100 shadow">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Specialization</th>
                    <th>Experience</th>
                  </tr>
                </thead>
                <tbody>
                  {department.doctors.map((doc: any, index: number) => (
                    <tr key={index}>
                      <td className="font-medium">{doc.user ? doc.user.name : "—"}</td>
                      <td>{doc.specialization}</td>
                      <td>{doc.experience} years</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="opacity-70">No doctors assigned to this department yet.</p>
          )}
        </>
      )}

      <div className="mt-8">
        <Link href="/admin/departments" className="btn btn-ghost btn-sm">
          Back to departments
        </Link>
      </div>
    </>
  );
}