"use client"

import MyHeader from "@/components/header";
import MyNavigation from "@/components/navigation";
import MyField from "@/components/field";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const registerSchema = z
  .object({
    name: z
      .string()
      .nonempty("Name is required")
      .min(3, "Name must be at least 3 characters"),

    email: z
      .string()
      .nonempty("Email is required")
      .email("Invalid email address"),

    phone: z
      .string()
      .nonempty("Phone is required")
      .min(6, "Phone must be at least 6 characters"),

    role: z.enum(["admin", "doctor", "patient", "receptionist"], {
      message: "Please select a role",
    }),

    password: z
      .string()
      .nonempty("Password is required")
      .min(6, "Password must be at least 6 characters"),

    confirmPassword: z.string().nonempty("Confirm Password is required"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords does not match",
    path: ["confirmPassword"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function Register() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  async function onSubmit(data: RegisterFormData) {
    try {
      const userData = {
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role,
        password: data.password,
      };
      const token = localStorage.getItem("token");
      await axios.post(
        process.env.NEXT_PUBLIC_API_ENDPOINT + "/admin/users",
        userData,
        { headers: { Authorization: "Bearer " + token } }
      );
      router.push("/admin/users");
    } catch (error: any) {
      console.log(error);
      if (error.response) {
        const message = error.response.data.message;
        if (Array.isArray(message)) {
          setServerError(message.join(", "));
        } else {
          setServerError(message);
        }
      } else {
        setServerError("Cannot reach the server");
      }
    }
  }

  return (
    <>
      <MyHeader name="Register New Account" message="Create a new hospital account" />
      <MyNavigation />

      <h1 className="mb-2 text-3xl font-bold">Register New Account</h1>
      <p className="mb-8 opacity-70">Fill in the details to add a staff member or patient.</p>

      <div className="card w-full max-w-md bg-base-100 shadow">
        <div className="card-body">
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <MyField label="Full name" error={errors.name?.message}>
              <input type="text" className="input w-full" {...register("name")} />
            </MyField>

            <MyField label="Email" error={errors.email?.message}>
              <input type="email" className="input w-full" {...register("email")} />
            </MyField>

            <MyField label="Phone" error={errors.phone?.message}>
              <input type="text" className="input w-full" {...register("phone")} />
            </MyField>

            <MyField label="Role" error={errors.role?.message}>
              <select className="select w-full" {...register("role")}>
                <option value="">Select a role</option>
                <option value="admin">Admin</option>
                <option value="doctor">Doctor</option>
                <option value="patient">Patient</option>
                <option value="receptionist">Receptionist</option>
              </select>
            </MyField>

            <MyField label="Password" error={errors.password?.message}>
              <input type="password" className="input w-full" {...register("password")} />
            </MyField>

            <MyField label="Confirm password" error={errors.confirmPassword?.message}>
              <input type="password" className="input w-full" {...register("confirmPassword")} />
            </MyField>

            {serverError && (
              <div role="alert" className="alert alert-error mb-4">
                <span>{serverError}</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary w-full">Create account</button>
          </form>
        </div>
      </div>

      <div className="mt-8">
        <Link href="/admin" className="btn btn-ghost btn-sm">Back to dashboard</Link>
      </div>
    </>
  );
}