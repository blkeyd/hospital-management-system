"use client"

import Link from "next/link";
import { useState, useEffect } from "react";
import api, { getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";

export default function DoctorPatients() {
  const [patients, setPatients] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    getData();
  }, []);

  async function getData() {
    try {
      const response = await api.get("/doctors/me/patients");
      setPatients(response.data);
      setLoaded(true);
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  const shown = patients.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">My patients</h1>
        <p className="mt-1 text-sm text-base-content/60">
          Everyone who has had an appointment with you.
        </p>
      </div>

      {serverError && (
        <div role="alert" className="alert alert-error mb-6">
          <span>{serverError}</span>
        </div>
      )}

      <input
        type="text"
        placeholder="Search by name"
        className="input mb-5 w-full max-w-xs"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loaded && (
        <div className="overflow-x-auto rounded-box bg-base-100 shadow">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact</th>
                <th>Blood group</th>
                <th>Last visit</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p, index) => (
                <tr key={index}>
                  <td className="font-medium">{p.name}</td>
                  <td className="opacity-70">{p.phone || p.email}</td>
                  <td>
                    <span className="badge badge-outline badge-sm">{p.bloodGroup || "—"}</span>
                  </td>
                  <td className="tabular-nums">{formatDate(p.lastVisit)}</td>
                  <td>
                    <Link href={"/doctor/patients/" + p.id} className="btn btn-ghost btn-xs">
                      Records
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && (
            <p className="px-4 py-6 text-sm text-base-content/60">
              {patients.length === 0
                ? "No patients yet."
                : "No patients match that search."}
            </p>
          )}
        </div>
      )}
    </>
  );
}