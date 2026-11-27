"use client"

import { useState, useEffect } from "react";
import Link from "next/link";
import api, { getErrorMessage } from "@/lib/api";

const STATUSES = ["pending", "confirmed", "completed", "cancelled"];

export default function ReceptionAppointments() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [serverError, setServerError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    getAppointments();
  }, []);

  async function getAppointments() {
    try {
      const res = await api.get("/appointments");
      setAppointments(res.data);
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  async function changeStatus(id: string, status: string) {
    try {
      setServerError("");
      setMessage("");
      await api.patch("/appointments/" + id + "/status", { status: status });
      setMessage("Status updated to " + status);
      getAppointments();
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
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            All appointments
          </h1>
          <p className="mt-1 text-sm text-base-content/60">
            {appointments.length} total.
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
      {message && (
        <div role="alert" className="alert alert-success mb-6">
          <span>{message}</span>
        </div>
      )}

      <div className="mb-4 flex gap-2">
        {["all"].concat(STATUSES).map((status, index) => (
          <button
            key={index}
            onClick={() => setFilter(status)}
            className={
              filter === status ? "btn btn-sm btn-primary" : "btn btn-sm"
            }
          >
            {status}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto border border-base-300 bg-base-100">
        <table className="table table-sm">
          <thead>
            <tr>
              <th>Date &amp; time</th>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Change to</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((appt, index) => (
              <tr key={index}>
                <td className="whitespace-nowrap">
                  {new Date(appt.appointmentDate).toLocaleString()}
                </td>
                <td>{appt.patient ? appt.patient.user.name : "—"}</td>
                <td>{appt.doctor ? "Dr " + appt.doctor.user.name : "—"}</td>
                <td className="max-w-xs truncate">{appt.reason || "—"}</td>
                <td>
                  <span className="badge badge-outline badge-sm">
                    {appt.status}
                  </span>
                </td>
                <td>
                  <select
                    className="select select-sm"
                    value=""
                    onChange={(e) => changeStatus(appt.id, e.target.value)}
                  >
                    <option value="">—</option>
                    {STATUSES.filter((s) => s !== appt.status).map(
                      (s, i) => (
                        <option key={i} value={s}>
                          {s}
                        </option>
                      ),
                    )}
                  </select>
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