"use client"

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import api, { getErrorMessage } from "@/lib/api";

const bookingSchema = z
  .object({
    patientId: z.string().min(1, "Select a patient"),
    doctorId: z.string().min(1, "Select a doctor"),
    appointmentDate: z.string().min(1, "Pick a date and time"),
    reason: z.string().min(5, "Give at least 5 characters of detail"),
  })
  .refine((data) => new Date(data.appointmentDate) > new Date(), {
    message: "The appointment must be in the future",
    path: ["appointmentDate"],
  });

type BookingData = z.infer<typeof bookingSchema>;

export default function BookAppointment() {
  const router = useRouter();
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [serverError, setServerError] = useState("");
  const [message, setMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookingData>({
    resolver: zodResolver(bookingSchema),
  });

  useEffect(() => {
    getLists();
  }, []);

  async function getLists() {
    try {
      const patRes = await api.get("/patients");
      setPatients(patRes.data);

      const docRes = await api.get("/doctors");
      setDoctors(docRes.data);
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  async function onSubmit(data: BookingData) {
    try {
      setServerError("");
      setMessage("");

      await api.post("/appointments", {
        patientId: data.patientId,
        doctorId: data.doctorId,
        appointmentDate: new Date(data.appointmentDate).toISOString(),
        reason: data.reason,
      });

      setMessage("Appointment booked. The patient has been emailed.");
      reset();
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">
          Book an appointment
        </h1>
        <p className="mt-1 text-sm text-base-content/60">
          Slots are 30 minutes. A doctor cannot be double-booked inside one.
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

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="card max-w-xl bg-base-100 shadow"
      >
        <div className="card-body">
          <label className="label">Patient</label>
          <select className="select w-full" {...register("patientId")}>
            <option value="">Select a patient</option>
            {patients.map((p, index) => (
              <option key={index} value={p.id}>
                {p.user ? p.user.name : p.name}
              </option>
            ))}
          </select>
          {errors.patientId && (
            <p className="mt-1 text-sm text-error">
              {errors.patientId.message}
            </p>
          )}

          <label className="label">Doctor</label>
          <select className="select w-full" {...register("doctorId")}>
            <option value="">Select a doctor</option>
            {doctors.map((d, index) => (
              <option key={index} value={d.id}>
                Dr {d.name}
                {d.department ? " — " + d.department.name : ""}
              </option>
            ))}
          </select>
          {errors.doctorId && (
            <p className="mt-1 text-sm text-error">{errors.doctorId.message}</p>
          )}

          <label className="label">Date &amp; time</label>
          <input
            type="datetime-local"
            className="input w-full"
            {...register("appointmentDate")}
          />
          {errors.appointmentDate && (
            <p className="mt-1 text-sm text-error">
              {errors.appointmentDate.message}
            </p>
          )}

          <label className="label">Reason for visit</label>
          <textarea
            className="textarea w-full"
            rows={3}
            {...register("reason")}
          />
          {errors.reason && (
            <p className="mt-1 text-sm text-error">{errors.reason.message}</p>
          )}

          <div className="card-actions mt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary btn-sm"
            >
              {isSubmitting ? "Booking…" : "Book appointment"}
            </button>
            <button
              type="button"
              onClick={() => router.push("/reception/appointments")}
              className="btn btn-ghost btn-sm"
            >
              View all
            </button>
          </div>
        </div>
      </form>
    </>
  );
}