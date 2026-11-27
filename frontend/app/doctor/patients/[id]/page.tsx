"use client"

import Link from "next/link";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import api, { getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";

export default function PatientRecords() {
  const params = useParams();
  const [patient, setPatient] = useState<any>(null);
  const [records, setRecords] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    getData();
  }, []);

  async function getData() {
    try {
      const patRes = await api.get("/patients/" + params.id);
      setPatient(patRes.data);

      const recRes = await api.get("/medical-records/patient/" + params.id);
      setRecords(recRes.data);

      setLoaded(true);
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">
          {patient ? patient.name : "Patient"}
        </h1>
        <p className="mt-1 text-sm text-base-content/60">Medical history</p>
      </div>

      {serverError && (
        <div role="alert" className="alert alert-error mb-6">
          <span>{serverError}</span>
        </div>
      )}

      {loaded && patient && (
        <>
          <div className="mb-8 grid grid-cols-2 gap-px border border-base-300 bg-base-300 lg:grid-cols-4">
            <div className="bg-base-100 px-5 py-4">
              <p className="text-sm font-medium">{patient.gender || "—"}</p>
              <p className="mt-0.5 text-xs text-base-content/60">Gender</p>
            </div>
            <div className="bg-base-100 px-5 py-4">
              <p className="text-sm font-medium">{patient.bloodGroup || "—"}</p>
              <p className="mt-0.5 text-xs text-base-content/60">Blood group</p>
            </div>
            <div className="bg-base-100 px-5 py-4">
              <p className="text-sm font-medium">{formatDate(patient.dateOfBirth)}</p>
              <p className="mt-0.5 text-xs text-base-content/60">Date of birth</p>
            </div>
            <div className="bg-base-100 px-5 py-4">
              <p className="text-sm font-medium">{patient.phone || "—"}</p>
              <p className="mt-0.5 text-xs text-base-content/60">Phone</p>
            </div>
          </div>

          <h2 className="mb-3 text-sm font-semibold">Records</h2>
          <div className="space-y-4">
            {records.map((rec, index) => (
              <div key={index} className="card bg-base-100 shadow">
                <div className="card-body">
                  <div className="flex items-start justify-between">
                    <h3 className="card-title text-base">{rec.diagnosis}</h3>
                    <span className="text-xs tabular-nums text-base-content/50">
                      {formatDate(rec.createdAt)}
                    </span>
                  </div>
                  {rec.prescription && (
                    <p className="text-sm">
                      <span className="font-medium">Prescription: </span>
                      <span className="opacity-70">{rec.prescription}</span>
                    </p>
                  )}
                  {rec.report && (
                    <p className="text-sm">
                      <span className="font-medium">Report: </span>
                      <span className="opacity-70">{rec.report}</span>
                    </p>
                  )}
                  <p className="text-xs text-base-content/50">By {rec.doctorName}</p>
                </div>
              </div>
            ))}
            {records.length === 0 && (
              <p className="text-sm text-base-content/60">
                No records for this patient yet.
              </p>
            )}
          </div>
        </>
      )}

      <div className="mt-8 flex gap-2">
        <Link href="/doctor/patients" className="btn btn-ghost btn-sm">
          Back to patients
        </Link>
        <Link href="/doctor/records" className="btn btn-primary btn-sm">
          Add a record
        </Link>
      </div>
    </>
  );
}