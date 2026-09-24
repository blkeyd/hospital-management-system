"use client"

import Link from "next/link";
import MyHeader from "@/components/header";
import MyNavigation from "@/components/navigation";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";

export default function UserDetails() {
  const params = useParams();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [permissions, setPermissions] = useState<any>(null);
  const [userPerms, setUserPerms] = useState<string[]>([]);
  const [serverError, setServerError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    getData();
  }, []);

  function getToken() {
    return localStorage.getItem("token");
  }

  async function getData() {
    try {
      const token = getToken();
      if (!token) {
        router.push("/login");
        return;
      }
      const config = { headers: { Authorization: "Bearer " + token } };

      const userRes = await axios.get(
        process.env.NEXT_PUBLIC_API_ENDPOINT + "/admin/users/" + params.id,
        config
      );
      setUser(userRes.data);

      const permRes = await axios.get(
        process.env.NEXT_PUBLIC_API_ENDPOINT + "/admin/permissions",
        config
      );
      setPermissions(permRes.data);

      const userPermRes = await axios.get(
        process.env.NEXT_PUBLIC_API_ENDPOINT + "/admin/users/" + params.id + "/permissions",
        config
      );
      setUserPerms(userPermRes.data.map((p: any) => p.id));
    } catch (error: any) {
      console.log(error);
      if (error.response) {
        setServerError(error.response.data.message);
      } else {
        setServerError("Cannot reach the server");
      }
    }
  }

  async function toggleStatus() {
    try {
      const config = { headers: { Authorization: "Bearer " + getToken() } };
      const response = await axios.patch(
        process.env.NEXT_PUBLIC_API_ENDPOINT + "/admin/users/" + params.id + "/status",
        { isActive: !user.isActive },
        config
      );
      setUser(response.data);
      setMessage("Status updated");
    } catch (error: any) {
      setServerError(error.response ? error.response.data.message : "Cannot reach the server");
    }
  }

  function togglePermission(permId: string) {
    if (userPerms.includes(permId)) {
      setUserPerms(userPerms.filter((id) => id !== permId));
    } else {
      setUserPerms([...userPerms, permId]);
    }
  }

  async function savePermissions() {
    try {
      const config = { headers: { Authorization: "Bearer " + getToken() } };
      await axios.put(
        process.env.NEXT_PUBLIC_API_ENDPOINT + "/admin/users/" + params.id + "/permissions",
        { permissionIds: userPerms },
        config
      );
      setMessage("Permissions saved");
    } catch (error: any) {
      setServerError(error.response ? error.response.data.message : "Cannot reach the server");
    }
  }

  async function deleteUser() {
    try {
      const config = { headers: { Authorization: "Bearer " + getToken() } };
      await axios.delete(
        process.env.NEXT_PUBLIC_API_ENDPOINT + "/admin/users/" + params.id,
        config
      );
      router.push("/admin/users");
    } catch (error: any) {
      setServerError(error.response ? error.response.data.message : "Cannot reach the server");
    }
  }

  return (
    <>
      <MyHeader name="User Details" message="Full account information" />
      <MyNavigation />

      <h1 className="mb-6 text-3xl font-bold">User Details</h1>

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

      {user != null && (
        <>
          <div className="card mb-6 w-full max-w-xl bg-base-100 shadow">
            <div className="card-body">
              <h2 className="card-title">{user.name}</h2>
              <p className="opacity-70">{user.email}</p>
              <div className="mt-2 flex gap-2">
                <span className="badge badge-outline capitalize">{user.role}</span>
                {user.isActive ? (
                  <span className="badge badge-success">Active</span>
                ) : (
                  <span className="badge badge-error">Inactive</span>
                )}
              </div>
              <p className="mt-3 text-sm opacity-70">Phone: {user.phone || "Not set"}</p>
              <p className="text-xs opacity-50">ID: {user.id}</p>

              <div className="card-actions mt-4">
                <button onClick={toggleStatus} className="btn btn-sm btn-outline">
                  {user.isActive ? "Deactivate" : "Activate"}
                </button>
                <button onClick={deleteUser} className="btn btn-sm btn-error btn-outline">
                  Delete user
                </button>
              </div>
            </div>
          </div>

          {permissions != null && (
            <div className="card w-full max-w-xl bg-base-100 shadow">
              <div className="card-body">
                <h2 className="card-title">Permissions</h2>
                {permissions.length === 0 && (
                  <p className="opacity-70">
                    No permissions exist yet.{" "}
                    <Link href="/admin/permissions" className="link">Create one</Link>.
                  </p>
                )}
                {permissions.map((perm: any, index: number) => (
                  <label key={index} className="label cursor-pointer justify-start gap-3">
                    <input
                      type="checkbox"
                      className="checkbox checkbox-sm"
                      checked={userPerms.includes(perm.id)}
                      onChange={() => togglePermission(perm.id)}
                    />
                    <span>{perm.name}</span>
                  </label>
                ))}
                {permissions.length > 0 && (
                  <div className="card-actions mt-3">
                    <button onClick={savePermissions} className="btn btn-primary btn-sm">
                      Save permissions
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      <div className="mt-8">
        <Link href="/admin/users" className="btn btn-ghost btn-sm">Back to all users</Link>
      </div>
    </>
  );
}