"use client"

import { useState, useEffect } from "react";
import api, { getErrorMessage } from "@/lib/api";

export default function ReceptionistProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [form, setForm] = useState({ name: "", phone: "" });
  const [serverError, setServerError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    getProfile();
  }, []);

  async function getProfile() {
    try {
      const res = await api.get("/auth/me");
      setProfile(res.data);
      setForm({
        name: res.data.name || "",
        phone: res.data.phone || "",
      });
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  async function save() {
    try {
      setServerError("");
      setMessage("");
      const res = await api.put("/auth/me", form);
      setMessage("Profile updated");
      localStorage.setItem("name", res.data.name);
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
          Update your own contact details.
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

      <div className="card max-w-md bg-base-100 shadow">
        <div className="card-body">
          <h2 className="card-title">Account</h2>

          <label className="label">Full name</label>
          <input
            className="input w-full"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
          />

          <label className="label">Phone</label>
          <input
            className="input w-full"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
          />

          <label className="label">Email</label>
          <input
            className="input w-full"
            value={profile ? profile.email : ""}
            disabled
          />
          <p className="text-xs opacity-60">
            Email is your login — an administrator can change it.
          </p>

          <div className="card-actions mt-4">
            <button onClick={save} className="btn btn-primary btn-sm">
              Save changes
            </button>
          </div>
        </div>
      </div>
    </>
  );
}