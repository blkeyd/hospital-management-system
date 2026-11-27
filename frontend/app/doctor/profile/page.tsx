"use client"

import { useState, useEffect } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import api, { getErrorMessage } from "@/lib/api";
import MyField from "@/components/field";

const profileSchema = z.object({
  specialization: z
    .string()
    .nonempty("Specialization is required")
    .min(2, "Specialization must be at least 2 characters"),
  experience: z.coerce
    .number()
    .min(0, "Experience cannot be negative")
    .max(70, "Experience cannot exceed 70 years"),
  availableTime: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function DoctorProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [departments, setDepartments] = useState<any[]>([]);
  const [covered, setCovered] = useState<string[]>([]);
  const [serverError, setServerError] = useState("");
  const [message, setMessage] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    getData();
  }, []);

  async function getData() {
    try {
      const profRes = await api.get("/doctors/me");
      const data = profRes.data;
      setProfile(data);
      setValue("specialization", data.specialization || "");
      setValue("experience", data.experience || 0);
      setValue("availableTime", data.availableTime || "");
      setCovered((data.coveredDepartments || []).map((d: any) => d.id));

      const deptRes = await api.get("/public/departments");
      setDepartments(deptRes.data);
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  async function onSubmit(data: ProfileFormData) {
    try {
      setServerError("");
      await api.put("/doctors/me", data);
      setMessage("Profile updated");
      getData();
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  function toggleDepartment(id: string) {
    if (covered.includes(id)) {
      setCovered(covered.filter((d) => d !== id));
    } else {
      setCovered([...covered, id]);
    }
  }

  async function saveCovered() {
    console.log("DOCTOR ID:", profile.id);
    console.log("DEPT IDS:", covered);
    try {
      setServerError("");
      await api.put("/doctors/" + profile.id + "/covered-departments", {
        departmentIds: covered,
      });
      setMessage("Covered departments updated");
      getData();
    } catch (error: any) {
      console.log("ERROR BODY:", error.response?.data);
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
        <p className="mt-1 text-sm text-base-content/60">
          Your details as patients see them.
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

      {profile && (
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="card bg-base-100 shadow">
            <div className="card-body">
              <h2 className="card-title">{profile.name}</h2>
              <p className="text-sm opacity-70">{profile.email}</p>
              <p className="mb-2 text-sm opacity-70">
                Primary department: {profile.department ? profile.department.name : "Not assigned"}
              </p>

              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <MyField label="Specialization" error={errors.specialization?.message}>
                  <input type="text" className="input w-full" {...register("specialization")} />
                </MyField>

                <MyField label="Years of experience" error={errors.experience?.message}>
                  <input type="number" className="input w-full" {...register("experience")} />
                </MyField>

                <MyField label="Available time" error={errors.availableTime?.message}>
                  <input
                    type="text"
                    className="input w-full"
                    placeholder="Sun-Thu 9:00 AM - 5:00 PM"
                    {...register("availableTime")}
                  />
                </MyField>

                <button type="submit" className="btn btn-primary w-full">
                  Save profile
                </button>
              </form>
            </div>
          </div>

          <div className="card bg-base-100 shadow">
            <div className="card-body">
              <h2 className="card-title">Additional departments</h2>
              <p className="text-sm opacity-70">
                Your primary department is{" "}
                <span className="font-medium">
                  {profile.department ? profile.department.name : "not assigned"}
                </span>
                , set by an administrator. Tick any others you also work in.
              </p>

              {departments
                .filter((d) => !profile.department || d.id !== profile.department.id)
                .map((dept, index) => (
                  <label key={index} className="label cursor-pointer justify-start gap-3">
                    <input
                      type="checkbox"
                      className="checkbox checkbox-sm"
                      checked={covered.includes(dept.id)}
                      onChange={() => toggleDepartment(dept.id)}
                    />
                    <span>{dept.name}</span>
                  </label>
                ))}

              <div className="card-actions mt-3">
                <button onClick={saveCovered} className="btn btn-primary btn-sm">
                  Save departments
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}