"use client"

import Link from "next/link";
import { useState, useEffect } from "react";
import api, { getErrorMessage } from "@/lib/api";

export default function ReceptionDashboard() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    getData();
  }, []);

  async function getData() {
    try {
      const apptRes = await api.get("/appointments");
      setAppointments(apptRes.data);

      const docRes = await api.get("/doctors");
      setDoctors(docRes.data);

      const patRes = await api.get("/patients");
      setPatients(patRes.data);
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  const today = new Date().toDateString();

  const todays = appointments.filter(
    (a) => new Date(a.appointmentDate).toDateString() === today,
  );

  const pending = appointments.filter((a) => a.status === "pending");

  return (
    <>
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Reception desk
          </h1>
          <p className="mt-1 text-sm text-base-content/60">
            Today is {new Date().toLocaleDateString()}.
          </p>
        </div>
        <Link href="/reception/book" className="btn btn-primary btn-sm">
          Book appointment
        </Link>
      </div>

      {serverError && (
        <div role="alert" className="alert alert-error mb-6">
          <span>{serverError}</span>
        </div>
      )}

      <div className="mb-8 grid gap-4 sm:grid-cols-4">
        <div className="border border-base-300 bg-base-100 p-4">
          <p className="text-xs uppercase tracking-wide text-base-content/50">
            Today
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {todays.length}
          </p>
        </div>
        <div className="border border-base-300 bg-base-100 p-4">
          <p className="text-xs uppercase tracking-wide text-base-content/50">
            Awaiting confirmation
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {pending.length}
          </p>
        </div>
        <div className="border border-base-300 bg-base-100 p-4">
          <p className="text-xs uppercase tracking-wide text-base-content/50">
            Doctors
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {doctors.length}
          </p>
        </div>
        <div className="border border-base-300 bg-base-100 p-4">
          <p className="text-xs uppercase tracking-wide text-base-content/50">
            Patients
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {patients.length}
          </p>
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-sm font-semibold">
          Today&apos;s schedule ({todays.length})
        </h2>
        <div className="overflow-x-auto border border-base-300 bg-base-100">
          <table className="table table-sm">
            <thead>
              <tr>
                <th>Time</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {todays
                .sort(
                  (a, b) =>
                    new Date(a.appointmentDate).getTime() -
                    new Date(b.appointmentDate).getTime(),
                )
                .map((appt, index) => (
                  <tr key={index}>
                    <td className="whitespace-nowrap tabular-nums">
                      {new Date(appt.appointmentDate).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td>{appt.patient ? appt.patient.user.name : "—"}</td>
                    <td>{appt.doctor ? "Dr " + appt.doctor.user.name : "—"}</td>
                    <td>
                      <span className="badge badge-outline badge-sm">
                        {appt.status}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
          {todays.length === 0 && (
            <p className="px-4 py-6 text-sm text-base-content/60">
              Nothing booked for today.
            </p>
          )}
        </div>
      </section>
    </>
  );
}