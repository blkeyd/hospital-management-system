"use client"

import { useState, useEffect } from "react";
import api, { getErrorMessage } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import StatusBadge from "@/components/status-badge";

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [loaded, setLoaded] = useState(false);
  const [serverError, setServerError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    getData();
  }, []);

  async function getData() {
    try {
      const response = await api.get("/doctors/me/appointments");
      setAppointments(response.data);
      setLoaded(true);
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  async function changeStatus(id: string, status: string) {
    try {
      setServerError("");
      await api.patch("/doctors/me/appointments/" + id, { status });
      setMessage("Appointment marked as " + status);
      getData();
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  const shown =
    filter === "all" ? appointments : appointments.filter((a) => a.status === filter);

  const filters = ["all", "pending", "confirmed", "completed", "cancelled"];

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Appointments</h1>
        <p className="mt-1 text-sm text-base-content/60">
          Confirm, complete or cancel your bookings.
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

      <div className="mb-5 flex flex-wrap gap-2">
        {filters.map((f, index) => (
          <button
            key={index}
            onClick={() => setFilter(f)}
            className={"btn btn-sm capitalize " + (filter === f ? "btn-primary" : "btn-ghost")}
          >
            {f}
          </button>
        ))}
      </div>

      {loaded && (
        <div className="overflow-x-auto rounded-box bg-base-100 shadow">
          <table className="table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>When</th>
                <th>Reason</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((appt, index) => (
                <tr key={index}>
                  <td className="font-medium">{appt.patientName}</td>
                  <td className="tabular-nums">{formatDateTime(appt.appointmentDate)}</td>
                  <td className="opacity-70">{appt.reason || "—"}</td>
                  <td><StatusBadge status={appt.status} /></td>
                  <td className="flex flex-wrap gap-1">
                    {appt.status === "pending" && (
                      <button
                        onClick={() => changeStatus(appt.id, "confirmed")}
                        className="btn btn-ghost btn-xs"
                      >
                        Confirm
                      </button>
                    )}
                    {appt.status === "confirmed" && (
                      <button
                        onClick={() => changeStatus(appt.id, "completed")}
                        className="btn btn-ghost btn-xs"
                      >
                        Complete
                      </button>
                    )}
                    {appt.status !== "cancelled" && appt.status !== "completed" && (
                      <button
                        onClick={() => changeStatus(appt.id, "cancelled")}
                        className="btn btn-ghost btn-xs text-error"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && (
            <p className="px-4 py-6 text-sm text-base-content/60">
              No {filter === "all" ? "" : filter} appointments.
            </p>
          )}
        </div>
      )}
    </>
  );
}