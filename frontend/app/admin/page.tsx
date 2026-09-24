"use client"

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function AdminOverview() {
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [permissions, setPermissions] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);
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
      const config = { headers: { Authorization: "Bearer " + token } };
      const base = process.env.NEXT_PUBLIC_API_ENDPOINT;

      const userRes = await axios.get(base + "/admin/users", config);
      setUsers(userRes.data);

      const deptRes = await axios.get(base + "/departments", config);
      setDepartments(deptRes.data);

      const permRes = await axios.get(base + "/admin/permissions", config);
      setPermissions(permRes.data);

      const apptRes = await axios.get(base + "/admin/overview/appointments-today", config);
      setAppointments(apptRes.data);

      const docRes = await axios.get(base + "/admin/overview/doctors-on-duty", config);
      setDoctors(docRes.data);

      setLoaded(true);
    } catch (error: any) {
      setServerError(error.response ? error.response.data.message : "Cannot reach the server");
    }
  }

  const active = users.filter((u) => u.isActive);
  const inactive = users.filter((u) => !u.isActive);

  const roles = [
    { key: "admin", label: "Admins" },
    { key: "doctor", label: "Doctors" },
    { key: "receptionist", label: "Receptionists" },
    { key: "patient", label: "Patients" },
  ];

  return (
    <>
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
          <p className="mt-1 text-sm text-base-content/60">
            Current state of the hospital system.
          </p>
        </div>
        <Link href="/admin/register" className="btn btn-primary btn-sm">
          Register a user
        </Link>
      </div>

      {serverError && (
        <div role="alert" className="alert alert-error mb-6">
          <span>{serverError}</span>
        </div>
      )}

      {loaded && (
        <>
          <div className="mb-8 grid grid-cols-2 gap-px border border-base-300 bg-base-300 lg:grid-cols-5">
            <div className="bg-base-100 px-5 py-4">
              <p className="text-3xl font-semibold tabular-nums">{users.length}</p>
              <p className="mt-0.5 text-sm text-base-content/60">Accounts</p>
            </div>
            <div className="bg-base-100 px-5 py-4">
              <p className="text-3xl font-semibold tabular-nums text-primary">{active.length}</p>
              <p className="mt-0.5 text-sm text-base-content/60">Active</p>
            </div>
            <div className="bg-base-100 px-5 py-4">
              <p className={"text-3xl font-semibold tabular-nums " + (inactive.length > 0 ? "text-warning" : "")}>
                {inactive.length}
              </p>
              <p className="mt-0.5 text-sm text-base-content/60">Inactive</p>
            </div>
            <div className="bg-base-100 px-5 py-4">
              <p className="text-3xl font-semibold tabular-nums">{departments.length}</p>
              <p className="mt-0.5 text-sm text-base-content/60">Departments</p>
            </div>
            <div className="bg-base-100 px-5 py-4">
              <p className="text-3xl font-semibold tabular-nums">{appointments.length}</p>
              <p className="mt-0.5 text-sm text-base-content/60">Appointments today</p>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            <section>
              <h2 className="mb-3 text-sm font-semibold">Accounts by role</h2>
              <div className="border border-base-300 bg-base-100">
                {roles.map((role, index) => {
                  const count = users.filter((u) => u.role === role.key).length;
                  return (
                    <div
                      key={index}
                      className={"flex items-center justify-between border-b border-base-300 px-4 py-3 last:border-b-0 spine-" + role.key}
                    >
                      <span className="text-sm">{role.label}</span>
                      <span className="text-sm font-medium tabular-nums">{count}</span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 text-sm text-base-content/60">
                {permissions.length} permission{permissions.length === 1 ? "" : "s"} defined.{" "}
                <Link href="/admin/permissions" className="link link-primary">Manage</Link>
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-sm font-semibold">Recently added</h2>
              <div className="border border-base-300 bg-base-100">
                {users.slice(0, 5).map((user, index) => (
                  <Link
                    key={index}
                    href={"/admin/users/" + user.id}
                    className={"flex items-center justify-between border-b border-base-300 px-4 py-3 last:border-b-0 hover:bg-base-200 " + (user.isActive ? "spine-" + user.role : "spine-off")}
                  >
                    <span className="text-sm font-medium">{user.name}</span>
                    <span className="text-xs capitalize text-base-content/50">{user.role}</span>
                  </Link>
                ))}
                {users.length === 0 && (
                  <p className="px-4 py-6 text-sm text-base-content/60">
                    No accounts yet.{" "}
                    <Link href="/admin/register" className="link link-primary">Register the first one</Link>.
                  </p>
                )}
              </div>
            </section>
          </div>

          <section className="mt-8 grid gap-8 lg:grid-cols-2">
            <div>
              <h2 className="mb-3 text-sm font-semibold">Today&apos;s appointments</h2>
              <div className="border border-base-300 bg-base-100">
                {appointments.map((appt, index) => (
                  <div key={index} className="flex items-center justify-between border-b border-base-300 px-4 py-3 last:border-b-0">
                    <div>
                      <p className="text-sm font-medium">{appt.patientName}</p>
                      <p className="text-xs text-base-content/50">with {appt.doctorName}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm tabular-nums">
                        {new Date(appt.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                      <p className="text-xs capitalize text-base-content/50">{appt.status}</p>
                    </div>
                  </div>
                ))}
                {appointments.length === 0 && (
                  <p className="px-4 py-6 text-sm text-base-content/60">
                    Nothing scheduled for today.
                  </p>
                )}
              </div>
            </div>

            <div>
              <h2 className="mb-3 text-sm font-semibold">Doctors on duty</h2>
              <div className="border border-base-300 bg-base-100">
                {doctors.map((doc, index) => (
                  <div key={index} className="flex items-center justify-between border-b border-base-300 px-4 py-3 last:border-b-0 spine-doctor">
                    <div>
                      <p className="text-sm font-medium">{doc.name}</p>
                      <p className="text-xs text-base-content/50">
                        {doc.specialization}
                        {doc.department ? " · " + doc.department : ""}
                      </p>
                    </div>
                    <span className="text-sm tabular-nums text-base-content/60">
                      {doc.appointmentsToday}
                    </span>
                  </div>
                ))}
                {doctors.length === 0 && (
                  <p className="px-4 py-6 text-sm text-base-content/60">
                    No doctors registered yet.
                  </p>
                )}
              </div>
            </div>
          </section>

          {inactive.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-3 text-sm font-semibold">Deactivated accounts</h2>
              <div className="border border-warning/40 bg-base-100">
                {inactive.map((user, index) => (
                  <Link
                    key={index}
                    href={"/admin/users/" + user.id}
                    className="flex items-center justify-between border-b border-base-300 px-4 py-3 last:border-b-0 hover:bg-base-200"
                  >
                    <span className="text-sm font-medium">{user.name}</span>
                    <span className="text-xs text-base-content/50">{user.email}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
}