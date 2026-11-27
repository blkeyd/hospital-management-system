"use client"

import Link from "next/link";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import api, { getErrorMessage } from "@/lib/api";

export default function DepartmentDetails() {
  const params = useParams();
  const router = useRouter();
  const [department, setDepartment] = useState<any>(null);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [selected, setSelected] = useState("");
  const [serverError, setServerError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    getData();
  }, []);

  async function getData() {
    try {
      const deptRes = await api.get("/departments/" + params.id);
      setDepartment(deptRes.data);

      const docRes = await api.get("/doctors");
      setDoctors(docRes.data);
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  async function assignDoctor() {
    if (!selected) {
      setServerError("Select a doctor first");
      return;
    }
    try {
      setServerError("");
      await api.put("/departments/" + params.id + "/doctors/" + selected);
      setMessage("Primary department updated");
      setSelected("");
      getData();
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  const primary = doctors.filter(
    (d) => d.department && d.department.id === params.id,
  );

  const covering = doctors.filter(
    (d) =>
      (d.coveredDepartments || []).some((c: any) => c.id === params.id) &&
      (!d.department || d.department.id !== params.id),
  );

  const assignable = doctors.filter(
    (d) => !d.department || d.department.id !== params.id,
  );

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">
          {department ? department.name : "Department"}
        </h1>
        <p className="mt-1 text-sm text-base-content/60">
          {department ? department.description || "No description" : ""}
        </p>
      </div>

      {serverError && (
        <div role="alert" className="alert alert-error mb-6">
          <span>{serverError}</span>
        </div>
      )}
      {message && (
        <div role="alert" className="alert alert-success mb-6">
          <span>{message}</span>
        </div>
      )}

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold">
          Primary doctors ({primary.length})
        </h2>
        <p className="mb-3 max-w-prose text-sm text-base-content/60">
          This is their main department. A doctor has exactly one.
        </p>
        <div className="border border-base-300 bg-base-100">
          {primary.map((doc, index) => (
            <div
              key={index}
              className="flex items-center justify-between border-b border-base-300 px-4 py-3 last:border-b-0 spine-doctor"
            >
              <div>
                <p className="text-sm font-medium">{doc.name}</p>
                <p className="text-xs text-base-content/50">{doc.specialization}</p>
              </div>
              <span className="text-sm tabular-nums text-base-content/60">
                {doc.experience} yrs
              </span>
            </div>
          ))}
          {primary.length === 0 && (
            <p className="px-4 py-6 text-sm text-base-content/60">
              No doctors assigned to this department yet.
            </p>
          )}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold">
          Also covering ({covering.length})
        </h2>
        <p className="mb-3 max-w-prose text-sm text-base-content/60">
          Doctors based elsewhere who also work here. They set this themselves.
        </p>
        <div className="border border-base-300 bg-base-100">
          {covering.map((doc, index) => (
            <div
              key={index}
              className="flex items-center justify-between border-b border-base-300 px-4 py-3 last:border-b-0"
            >
              <div>
                <p className="text-sm font-medium">{doc.name}</p>
                <p className="text-xs text-base-content/50">{doc.specialization}</p>
              </div>
              <span className="badge badge-outline badge-sm">
                {doc.department ? doc.department.name : "No primary"}
              </span>
            </div>
          ))}
          {covering.length === 0 && (
            <p className="px-4 py-6 text-sm text-base-content/60">
              Nobody is covering this department.
            </p>
          )}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold">Assign a primary doctor</h2>
        <div className="card w-full max-w-md bg-base-100 shadow">
          <div className="card-body">
            <p className="text-sm opacity-70">
              Moving a doctor here replaces their current primary department.
            </p>
            <select
              className="select w-full"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
            >
              <option value="">Select a doctor</option>
              {assignable.map((doc, index) => (
                <option key={index} value={doc.id}>
                  {doc.name}
                  {doc.department ? " — currently " + doc.department.name : ""}
                </option>
              ))}
            </select>
            <div className="card-actions mt-3">
              <button onClick={assignDoctor} className="btn btn-primary btn-sm">
                Assign
              </button>
            </div>
          </div>
        </div>
      </section>

      <Link href="/admin/departments" className="btn btn-ghost btn-sm">
        Back to departments
      </Link>
    </>
  );
}