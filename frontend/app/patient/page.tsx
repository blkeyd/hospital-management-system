"use client"

import Link from "next/link";
import { useState, useEffect } from "react";
import api, { getErrorMessage } from "@/lib/api";

export default function PatientDashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [records, setRecords] = useState<any[]>([]);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    getData();
  }, []);

  async function getData() {
    try {
      const profileRes = await api.get("/patients/me");
      setProfile(profileRes.data);

      const apptRes = await api.get("/patients/me/appointments");
      setAppointments(apptRes.data);

      const recordRes = await api.get("/patients/me/records");
      setRecords(recordRes.data);
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  const now = new Date();

  const upcoming = appointments
    .filter(
      (a) => new Date(a.appointmentDate) >= now && a.status !== "cancelled",
    )
    .sort(
      (a, b) =>
        new Date(a.appointmentDate).getTime() -
        new Date(b.appointmentDate).getTime(),
    );

  const next = upcoming.length > 0 ? upcoming[0] : null;

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">
          {profile ? "Welcome, " + profile.name : "Welcome"}
        </h1>
        <p className="mt-1 text-sm text-base-content/60">
          Your appointments and medical history.
        </p>
      </div>

      {serverError && (
        <div role="alert" className="alert alert-error mb-6">
          <span>{serverError}</span>
        </div>
      )}

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="border border-base-300 bg-base-100 p-4">
          <p className="text-xs uppercase tracking-wide text-base-content/50">
            Upcoming
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {upcoming.length}
          </p>
        </div>
        <div className="border border-base-300 bg-base-100 p-4">
          <p className="text-xs uppercase tracking-wide text-base-content/50">
            Total visits
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {appointments.length}
          </p>
        </div>
        <div className="border border-base-300 bg-base-100 p-4">
          <p className="text-xs uppercase tracking-wide text-base-content/50">
            Medical records
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {records.length}
          </p>
        </div>
      </div>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold">Next appointment</h2>
        <div className="border border-base-300 bg-base-100 p-4">
          {next ? (
            <>
              <p className="text-sm font-medium">
                {new Date(next.appointmentDate).toLocaleString()}
              </p>
              <p className="mt-1 text-sm text-base-content/60">
                {next.doctor ? "Dr " + next.doctor.user.name : "Doctor"}
                {next.doctor && next.doctor.department
                  ? " — " + next.doctor.department.name
                  : ""}
              </p>
              <span className="badge badge-outline badge-sm mt-2">
                {next.status}
              </span>
            </>
          ) : (
            <p className="text-sm text-base-content/60">
              Nothing scheduled. Contact reception to book a visit.
            </p>
          )}
        </div>
      </section>

      <div className="flex gap-2">
        <Link href="/patient/appointments" className="btn btn-sm">
          All appointments
        </Link>
        <Link href="/patient/records" className="btn btn-sm">
          Medical records
        </Link>
      </div>
    </>
  );
}