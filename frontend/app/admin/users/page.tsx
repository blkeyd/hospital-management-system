"use client"

import Link from "next/link";
import MyHeader from "@/components/header";
import MyNavigation from "@/components/navigation";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function ViewUsers() {
  const router = useRouter();
  const [users, setUsers] = useState(null);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    getData();
  }, []);

  async function getData() {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }
      const response = await axios.get(
        process.env.NEXT_PUBLIC_API_ENDPOINT + "/admin/users",
        { headers: { Authorization: "Bearer " + token } }
      );
      setUsers(response.data);
    } catch (error: any) {
      console.log(error);
      if (error.response) {
        setServerError(error.response.data.message);
      } else {
        setServerError("Cannot reach the server");
      }
    }
  }

    async function toggleActive(id: string, current: boolean) {
    try {
      setServerError("");
      await api.patch("/admin/users/" + id + "/status", { isActive: !current });
      getUsers();
    } catch (error: any) {
      setServerError(getErrorMessage(error));
    }
  }

  const printRows = (users: any) => {
    return users.map((item: any, index: number) => (
      <tr key={index}>
        <td className="font-medium">{item.name}</td>
        <td>{item.email}</td>
        <td>
          <span className="badge badge-outline capitalize">{item.role}</span>
        </td>
        <td>
          {item.isActive ? (
            <span className="badge badge-success badge-sm">Active</span>
          ) : (
            <span className="badge badge-error badge-sm">Inactive</span>
          )}
        </td>
        <td>
          <Link href={"/admin/users/" + item.id} className="btn btn-ghost btn-xs">
            View
          </Link>
        </td>
      </tr>
    ));
  };

  return (
    <>
      <MyHeader name="All Users" message="Every account in the system" />
      <MyNavigation />

      <h1 className="mb-2 text-3xl font-bold">All Users</h1>
      <p className="mb-8 opacity-70">Click View to see details and manage a user.</p>

      {serverError && (
        <div role="alert" className="alert alert-error mb-6">
          <span>{serverError}</span>
        </div>
      )}

      {users != null && (
        <div className="overflow-x-auto rounded-box bg-base-100 shadow">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>{Array.isArray(users) ? printRows(users) : null}</tbody>
          </table>
        </div>
      )}

      <div className="mt-8 flex gap-2">
        <Link href="/admin" className="btn btn-ghost btn-sm">Back to dashboard</Link>
        <Link href="/register" className="btn btn-primary btn-sm">Register new user</Link>
      </div>
    </>
  );
}