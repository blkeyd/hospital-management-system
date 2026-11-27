"use client"

import Link from "next/link";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import api, { getErrorMessage } from "@/lib/api";

export default function EditUser() {
  const params = useParams();
  const [user, setUser] = useState<any>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [newPassword, setNewPassword] = useState("");
  const [serverError, setServerError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    getUser();
  }, []);

  async function getUser() {
    try {
      const res = await api.get("/admin/users/" + params.id);
      setUser(res.data);
      setForm({
        name: res.data.name || "",
        email: res.data.email || "",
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
      await api.put("/admin/users/" + params.id, form);
      setMessage("Details updated");
      getUser();
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  async function resetPassword() {
    try {
      setServerError("");
      setMessage("");
      const res = await api.patch("/admin/users/" + params.id + "/password", {
        password: newPassword,
      });
      setMessage(res.data.message);
      setNewPassword("");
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
        <h1 className="text-2xl font-semibold tracking-tight">
          {user ? user.name : "User"}
        </h1>
        <p className="mt-1 text-sm text-base-content/60">
          {user ? user.role + " account" : ""}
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
            <h2 className="card-title">Personal details</h2>

            <label className="label">Full name</label>
            <input
              className="input w-full"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
            />

            <label className="label">Email</label>
            <input
              type="email"
              className="input w-full"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
            />

            <label className="label">Phone</label>
            <input
              className="input w-full"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
            />

            <div className="card-actions mt-3">
              <button onClick={save} className="btn btn-primary btn-sm">
                Save changes
              </button>
            </div>
          </div>
        </div>

        <div className="card bg-base-100 shadow">
          <div className="card-body">
            <h2 className="card-title">Reset password</h2>
            <p className="text-sm opacity-70">
              The user is emailed their new password.
            </p>

            <label className="label">New password</label>
            <input
              className="input w-full"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            <div className="card-actions mt-3">
              <button onClick={resetPassword} className="btn btn-sm">
                Reset password
              </button>
            </div>

            <div className="divider"></div>

            <p className="text-sm">
              <span className="opacity-60">Role:</span>{" "}
              {user ? user.role : "—"}
            </p>
            <p className="text-xs opacity-60">
              Roles cannot be changed — a doctor&apos;s records and a
              patient&apos;s appointments are tied to their role. Deactivate
              and create a new account instead.
            </p>
          </div>
        </div>
      </div>

      <Link href="/admin/users" className="btn btn-ghost btn-sm mt-6">
        Back to users
      </Link>
    </>
  );
}