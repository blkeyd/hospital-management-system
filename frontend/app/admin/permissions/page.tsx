"use client"

import Link from "next/link";
import MyHeader from "@/components/header";
import MyNavigation from "@/components/navigation";
import MyField from "@/components/field";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const permissionSchema = z.object({
  name: z
    .string()
    .nonempty("Permission name is required")
    .min(3, "Name must be at least 3 characters"),

  description: z.string(),
});

type PermissionFormData = z.infer<typeof permissionSchema>;

export default function Permissions() {
  const router = useRouter();
  const [permissions, setPermissions] = useState(null);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PermissionFormData>({
    resolver: zodResolver(permissionSchema),
  });

  useEffect(() => {
    getData();
  }, []);

  function getConfig() {
    return { headers: { Authorization: "Bearer " + localStorage.getItem("token") } };
  }

  async function getData() {
    try {
      if (!localStorage.getItem("token")) {
        router.push("/login");
        return;
      }
      const response = await axios.get(
        process.env.NEXT_PUBLIC_API_ENDPOINT + "/admin/permissions",
        getConfig()
      );
      setPermissions(response.data);
    } catch (error: any) {
      setServerError(error.response ? error.response.data.message : "Cannot reach the server");
    }
  }

  async function onSubmit(data: PermissionFormData) {
    try {
      setServerError("");
      await axios.post(
        process.env.NEXT_PUBLIC_API_ENDPOINT + "/admin/permissions",
        data,
        getConfig()
      );
      reset();
      getData();
    } catch (error: any) {
      const message = error.response ? error.response.data.message : "Cannot reach the server";
      setServerError(Array.isArray(message) ? message.join(", ") : message);
    }
  }

  return (
    <>
      
      <h1 className="mb-2 text-3xl font-bold">Permissions</h1>
      <p className="mb-8 opacity-70">Create permissions, then assign them from a user&apos;s page.</p>

      <div className="card mb-8 w-full max-w-md bg-base-100 shadow">
        <div className="card-body">
          <h2 className="card-title">New permission</h2>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <MyField label="Name" error={errors.name?.message}>
              <input type="text" className="input w-full" placeholder="MANAGE_USERS" {...register("name")} />
            </MyField>

            <MyField label="Description" error={errors.description?.message}>
              <input type="text" className="input w-full" {...register("description")} />
            </MyField>

            {serverError && (
              <div role="alert" className="alert alert-error mb-4">
                <span>{serverError}</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary w-full">Create permission</button>
          </form>
        </div>
      </div>

      {permissions != null && (
        <div className="overflow-x-auto rounded-box bg-base-100 shadow">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(permissions) &&
                permissions.map((item: any, index: number) => (
                  <tr key={index}>
                    <td className="font-medium">{item.name}</td>
                    <td className="opacity-70">{item.description || "—"}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-8">
        <Link href="/admin" className="btn btn-ghost btn-sm">Back to dashboard</Link>
      </div>
    </>
  );
}