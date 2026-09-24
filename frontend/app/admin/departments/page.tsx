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

const departmentSchema = z.object({
  name: z
    .string()
    .nonempty("Department name is required")
    .min(2, "Name must be at least 2 characters"),

  description: z.string(),
});

type DepartmentFormData = z.infer<typeof departmentSchema>;

export default function Departments() {
  const router = useRouter();
  const [departments, setDepartments] = useState(null);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DepartmentFormData>({
    resolver: zodResolver(departmentSchema),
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
        process.env.NEXT_PUBLIC_API_ENDPOINT + "/departments",
        getConfig()
      );
      setDepartments(response.data);
    } catch (error: any) {
      setServerError(error.response ? error.response.data.message : "Cannot reach the server");
    }
  }

  async function onSubmit(data: DepartmentFormData) {
    try {
      setServerError("");
      await axios.post(
        process.env.NEXT_PUBLIC_API_ENDPOINT + "/departments",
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

  async function deleteDepartment(id: string) {
    try {
      await axios.delete(
        process.env.NEXT_PUBLIC_API_ENDPOINT + "/departments/" + id,
        getConfig()
      );
      getData();
    } catch (error: any) {
      setServerError(error.response ? error.response.data.message : "Cannot reach the server");
    }
  }

  return (
    <>
      <MyHeader name="Departments" message="Organise the hospital into departments" />
      <MyNavigation />

      <h1 className="mb-2 text-3xl font-bold">Departments</h1>
      <p className="mb-8 opacity-70">Create departments and view the doctors assigned to each.</p>

      <div className="card mb-8 w-full max-w-md bg-base-100 shadow">
        <div className="card-body">
          <h2 className="card-title">New department</h2>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <MyField label="Name" error={errors.name?.message}>
              <input type="text" className="input w-full" placeholder="Cardiology" {...register("name")} />
            </MyField>

            <MyField label="Description" error={errors.description?.message}>
              <input type="text" className="input w-full" {...register("description")} />
            </MyField>

            {serverError && (
              <div role="alert" className="alert alert-error mb-4">
                <span>{serverError}</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary w-full">Create department</button>
          </form>
        </div>
      </div>

      {departments != null && (
        <div className="overflow-x-auto rounded-box bg-base-100 shadow">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(departments) &&
                departments.map((item: any, index: number) => (
                  <tr key={index}>
                    <td className="font-medium">{item.name}</td>
                    <td className="opacity-70">{item.description || "—"}</td>
                    <td className="flex gap-1">
                      <Link href={"/admin/departments/" + item.id} className="btn btn-ghost btn-xs">
                        View
                      </Link>
                      <button
                        onClick={() => deleteDepartment(item.id)}
                        className="btn btn-ghost btn-xs text-error"
                      >
                        Delete
                      </button>
                    </td>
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