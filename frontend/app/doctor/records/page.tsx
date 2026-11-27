"use client"

import { useState, useEffect } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import api, { getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import MyField from "@/components/field";

const recordSchema = z.object({
  patientId: z.string().nonempty("Please select a patient"),
  diagnosis: z
    .string()
    .nonempty("Diagnosis is required")
    .min(3, "Diagnosis must be at least 3 characters"),
  prescription: z.string().optional(),
  report: z.string().optional(),
});

type RecordFormData = z.infer<typeof recordSchema>;

export default function DoctorRecords() {
  const [records, setRecords] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [editingId, setEditingId] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [serverError, setServerError] = useState("");
  const [message, setMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<RecordFormData>({
    resolver: zodResolver(recordSchema),
  });

  useEffect(() => {
    getData();
  }, []);

  async function getData() {
    try {
      const recRes = await api.get("/medical-records");
      setRecords(recRes.data);

      const patRes = await api.get("/doctors/me/patients");
      setPatients(patRes.data);

      setLoaded(true);
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  async function onSubmit(data: RecordFormData) {
    console.log("SENDING:", data);
    try {
      setServerError("");

      if (editingId) {
        await api.put("/medical-records/" + editingId, {
          diagnosis: data.diagnosis,
          prescription: data.prescription,
          report: data.report,
        });
        setMessage("Record updated");
        setEditingId("");
      } else {
        await api.post("/medical-records", data);
        setMessage("Record created");
      }

      reset();
      getData();
    } catch (error: any) {
      console.log("ERROR BODY:", error.response?.data);
      setServerError(getErrorMessage(error));
    }
  }

  function startEdit(rec: any) {
    setEditingId(rec.id);
    setValue("patientId", rec.patientId);
    setValue("diagnosis", rec.diagnosis);
    setValue("prescription", rec.prescription || "");
    setValue("report", rec.report || "");
    setMessage("");
  }

  function cancelEdit() {
    setEditingId("");
    reset();
  }

  async function deleteRecord(id: string) {
    try {
      await api.delete("/medical-records/" + id);
      setMessage("Record deleted");
      getData();
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Medical records</h1>
        <p className="mt-1 text-sm text-base-content/60">
          Records you have written. You can only edit your own.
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

      <div className="card mb-8 w-full max-w-lg bg-base-100 shadow">
        <div className="card-body">
          <h2 className="card-title">{editingId ? "Edit record" : "New record"}</h2>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <MyField label="Patient" error={errors.patientId?.message}>
              <select
                className="select w-full"
                disabled={editingId !== ""}
                {...register("patientId")}
              >
                <option value="">Select a patient</option>
                {patients.map((p, index) => (
                  <option key={index} value={p.id}>{p.name}</option>
                ))}
              </select>
            </MyField>

            <MyField label="Diagnosis" error={errors.diagnosis?.message}>
              <input type="text" className="input w-full" {...register("diagnosis")} />
            </MyField>

            <MyField label="Prescription" error={errors.prescription?.message}>
              <textarea className="textarea w-full" rows={2} {...register("prescription")} />
            </MyField>

            <MyField label="Report" error={errors.report?.message}>
              <textarea className="textarea w-full" rows={3} {...register("report")} />
            </MyField>

            <div className="flex gap-2">
              <button type="submit" className="btn btn-primary flex-1">
                {editingId ? "Save changes" : "Create record"}
              </button>
              {editingId && (
                <button type="button" onClick={cancelEdit} className="btn btn-ghost">
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {loaded && (
        <div className="space-y-4">
          {records.map((rec, index) => (
            <div key={index} className="card bg-base-100 shadow">
              <div className="card-body">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="card-title text-base">{rec.diagnosis}</h3>
                    <p className="text-sm text-base-content/60">{rec.patientName}</p>
                  </div>
                  <span className="text-xs tabular-nums text-base-content/50">
                    {formatDate(rec.createdAt)}
                  </span>
                </div>
                {rec.prescription && (
                  <p className="text-sm opacity-70">{rec.prescription}</p>
                )}
                <div className="card-actions mt-2">
                  <button onClick={() => startEdit(rec)} className="btn btn-ghost btn-xs">
                    Edit
                  </button>
                  <button
                    onClick={() => deleteRecord(rec.id)}
                    className="btn btn-ghost btn-xs text-error"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
          {records.length === 0 && (
            <p className="text-sm text-base-content/60">
              No records written yet.
            </p>
          )}
        </div>
      )}
    </>
  );
}