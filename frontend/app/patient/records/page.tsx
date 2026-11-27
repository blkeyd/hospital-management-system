"use client"

import { useState, useEffect } from "react";
import api, { getErrorMessage } from "@/lib/api";

export default function PatientRecords() {
  const [records, setRecords] = useState<any[]>([]);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    getRecords();
  }, []);

  async function getRecords() {
    try {
      const res = await api.get("/patients/me/records");
      setRecords(res.data);
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">
          Medical records
        </h1>
        <p className="mt-1 text-sm text-base-content/60">
          Written by your doctors after each visit. Read-only.
        </p>
      </div>

      {serverError && (
        <div role="alert" className="alert alert-error mb-6">
          <span>{serverError}</span>
        </div>
      )}

      <div className="space-y-4">
        {records.map((rec, index) => (
          <div key={index} className="border border-base-300 bg-base-100 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium">{rec.diagnosis}</p>
                <p className="mt-1 text-xs text-base-content/50">
                  {rec.doctor ? "Dr " + rec.doctor.user.name : "Doctor"}
                  {" · "}
                  {new Date(rec.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {rec.prescription && (
              <div className="mt-3">
                <p className="text-xs uppercase tracking-wide text-base-content/50">
                  Prescription
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm">
                  {rec.prescription}
                </p>
              </div>
            )}

            {rec.notes && (
              <div className="mt-3">
                <p className="text-xs uppercase tracking-wide text-base-content/50">
                  Notes
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm">{rec.notes}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {records.length === 0 && !serverError && (
        <div className="border border-base-300 bg-base-100 px-4 py-6">
          <p className="text-sm text-base-content/60">
            No records yet. One is added after a doctor completes your visit.
          </p>
        </div>
      )}
    </>
  );
}