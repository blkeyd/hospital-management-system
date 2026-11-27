"use client"

import Link from "next/link";
import { useState, useEffect } from "react";
import api, { getErrorMessage } from "@/lib/api";
import { formatTime } from "@/lib/format";
import StatusBadge from "@/components/status-badge";

export default function DoctorOverview() {
  const [profile, setProfile] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    getData();
  }, []);

  async function getData() {
    try {
      const profRes = await api.get("/doctors/me");
      setProfile(profRes.data);

      const apptRes = await api.get("/doctors/me/appointments");
      setAppointments(apptRes.data);

      const patRes = await api.get("/doctors/me/patients");
      setPatients(patRes.data);

      setLoaded(true);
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
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="mt-1 text-sm text-base-content/60">
          {profile ? `${profile.specialization} · ${profile.name}` : "Your day at a glance."}
        </p>
      </div>

      {serverError && (
        <div role="alert" className="alert alert-error mb-6">
          <span>{serverError}</span>
        </div>
      )}

      {loaded && (
        <>
          <div className="mb-8 grid grid-cols-2 gap-px border border-base-300 bg-base-300 lg:grid-cols-4">
            <div className="bg-base-100 px-5 py-4">
              <p className="text-3xl font-semibold tabular-nums text-primary">{todays.length}</p>
              <p className="mt-0.5 text-sm text-base-content/60">Today</p>
            </div>
            <div className="bg-base-100 px-5 py-4">
              <p className={"text-3xl font-semibold tabular-nums " + (pending.length > 0 ? "text-warning" : "")}>
                {pending.length}
              </p>
              <p className="mt-0.5 text-sm text-base-content/60">Awaiting confirmation</p>
            </div>
            <div className="bg-base-100 px-5 py-4">
              <p className="text-3xl font-semibold tabular-nums">{patients.length}</p>
              <p className="mt-0.5 text-sm text-base-content/60">Patients</p>
            </div>
            <div className="bg-base-100 px-5 py-4">
              <p className="text-3xl font-semibold tabular-nums">
                {profile ? profile.experience : 0}
              </p>
              <p className="mt-0.5 text-sm text-base-content/60">Years experience</p>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            <section>
              <h2 className="mb-3 text-sm font-semibold">Today&apos;s schedule</h2>
              <div className="border border-base-300 bg-base-100">
                {todays.map((appt, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between border-b border-base-300 px-4 py-3 last:border-b-0"
                  >
                    <div>
                      <p className="text-sm font-medium">{appt.patientName}</p>
                      <p className="text-xs text-base-content/50">{appt.reason || "No reason given"}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm tabular-nums">{formatTime(appt.appointmentDate)}</p>
                      <StatusBadge status={appt.status} />
                    </div>
                  </div>
                ))}
                {todays.length === 0 && (
                  <p className="px-4 py-6 text-sm text-base-content/60">
                    Nothing scheduled for today.
                  </p>
                )}
              </div>
              <p className="mt-3 text-sm">
                <Link href="/doctor/appointments" className="link link-primary">
                  View all appointments
                </Link>
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-sm font-semibold">Recent patients</h2>
              <div className="border border-base-300 bg-base-100">
                {patients.slice(0, 5).map((p, index) => (
                  <Link
                    key={index}
                    href={"/doctor/patients/" + p.id}
                    className="flex items-center justify-between border-b border-base-300 px-4 py-3 last:border-b-0 hover:bg-base-200"
                  >
                    <span className="text-sm font-medium">{p.name}</span>
                    <span className="text-xs text-base-content/50">{p.bloodGroup || "—"}</span>
                  </Link>
                ))}
                {patients.length === 0 && (
                  <p className="px-4 py-6 text-sm text-base-content/60">
                    No patients yet. They appear here once an appointment is booked.
                  </p>
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </>
  );
}