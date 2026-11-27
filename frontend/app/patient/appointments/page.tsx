"use client"

import { useState, useEffect } from "react";
import api, { getErrorMessage } from "@/lib/api";

export default function PatientAppointments() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    getAppointments();
  }, []);

  async function getAppointments() {
    try {
      const res = await api.get("/patients/me/appointments");
      setAppointments(res.data);
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  const visible =
    filter === "all"
      ? appointments
      : appointments.filter((a) => a.status === filter);

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">
          My appointments
        </h1>
        <p className="mt-1 text-sm text-base-content/60">
          Every visit booked for you, newest first.
        </p>
      </div>

      {serverError && (
        <div role="alert" className="alert alert-error mb-6">
          <span>{serverError}</span>
        </div>
      )}

      <div className="mb-4 flex gap-2">
        {["all", "pending", "confirmed", "completed", "cancelled"].map(
          (status, index) => (
            <button
              key={index}
              onClick={() => setFilter(status)}
              className={
                filter === status ? "btn btn-sm btn-primary" : "btn btn-sm"
              }
            >
              {status}
            </button>
          ),
        )}
      </div>

      <div className="overflow-x-auto border border-base-300 bg-base-100">
        <table className="table table-sm">
          <thead>
            <tr>
              <th>Date &amp; time</th>
              <th>Doctor</th>
              <th>Department</th>
              <th>Reason</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((appt, index) => (
              <tr key={index}>
                <td className="whitespace-nowrap">
                  {new Date(appt.appointmentDate).toLocaleString()}
                </td>
                <td>{appt.doctor ? "Dr " + appt.doctor.user.name : "—"}</td>
                <td>
                  {appt.doctor && appt.doctor.department
                    ? appt.doctor.department.name
                    : "—"}
                </td>
                <td className="max-w-xs truncate">{appt.reason || "—"}</td>
                <td>
                  <span className="badge badge-outline badge-sm">
                    {appt.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 && (
          <p className="px-4 py-6 text-sm text-base-content/60">
            No appointments with that status.
          </p>
        )}
      </div>
    </>
  );
}