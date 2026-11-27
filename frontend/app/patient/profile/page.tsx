"use client"

import { useState, useEffect } from "react";
import api, { getErrorMessage } from "@/lib/api";

export default function PatientProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [form, setForm] = useState<any>({
    dateOfBirth: "",
    gender: "",
    bloodGroup: "",
    address: "",
  });
  const [serverError, setServerError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    getProfile();
  }, []);

  async function getProfile() {
    try {
      const res = await api.get("/patients/me");
      setProfile(res.data);
      setForm({
        dateOfBirth: res.data.dateOfBirth
          ? res.data.dateOfBirth.substring(0, 10)
          : "",
        gender: res.data.gender || "",
        bloodGroup: res.data.bloodGroup || "",
        address: res.data.address || "",
      });
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  async function save() {
    try {
      setServerError("");
      setMessage("");
      await api.put("/patients/me", form);
      setMessage("Profile updated");
      getProfile();
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  function update(field: string, value: string) {
    setForm({ ...form, [field]: value });
  }

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">My profile</h1>
        <p className="mt-1 text-sm text-base-content/60">
          Name, email and phone are managed by the hospital.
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

      <div className="grid max-w-3xl gap-6 md:grid-cols-2">
        <div className="card bg-base-100 shadow">
          <div className="card-body">
            <h2 className="card-title">Account</h2>
            <p className="text-sm">
              <span className="opacity-60">Name:</span>{" "}
              {profile ? profile.name : "—"}
            </p>
            <p className="text-sm">
              <span className="opacity-60">Email:</span>{" "}
              {profile ? profile.email : "—"}
            </p>
            <p className="text-sm">
              <span className="opacity-60">Phone:</span>{" "}
              {profile && profile.phone ? profile.phone : "—"}
            </p>
          </div>
        </div>

        <div className="card bg-base-100 shadow">
          <div className="card-body">
            <h2 className="card-title">Medical details</h2>

            <label className="label">Date of birth</label>
            <input
              type="date"
              className="input w-full"
              value={form.dateOfBirth}
              onChange={(e) => update("dateOfBirth", e.target.value)}
            />

            <label className="label">Gender</label>
            <select
              className="select w-full"
              value={form.gender}
              onChange={(e) => update("gender", e.target.value)}
            >
              <option value="">Not specified</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>

            <label className="label">Blood group</label>
            <select
              className="select w-full"
              value={form.bloodGroup}
              onChange={(e) => update("bloodGroup", e.target.value)}
            >
              <option value="">Not specified</option>
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                (bg, index) => (
                  <option key={index} value={bg}>
                    {bg}
                  </option>
                ),
              )}
            </select>

            <label className="label">Address</label>
            <textarea
              className="textarea w-full"
              rows={3}
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
            />

            <div className="card-actions mt-3">
              <button onClick={save} className="btn btn-primary btn-sm">
                Save changes
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}