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

const loginSchema = z.object({
  email: z
    .string()
    .nonempty("Email is required")
    .email("Invalid email address"),

  password: z
    .string()
    .nonempty("Password is required")
    .min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function Login() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(data: LoginFormData) {
    try {
      const response = await axios.post(
        process.env.NEXT_PUBLIC_API_ENDPOINT + "/admin/login",
        data
      );
      localStorage.setItem("token", response.data.accessToken);
      localStorage.setItem("name", response.data.user.name);
      router.push("/admin");
    } catch (error: any) {
      console.log(error);
      if (error.response) {
        setServerError(error.response.data.message);
      } else {
        setServerError("Cannot reach the server");
      }
    }
  }

  return (
    <>
      <MyHeader name="Admin Login" message="Log in to the admin portal" />
      <MyNavigation />

      <h1 className="mb-2 text-3xl font-bold">Admin Login</h1>
      <p className="mb-8 opacity-70">Use your administrator email and password.</p>

      <div className="card w-full max-w-md bg-base-100 shadow">
        <div className="card-body">
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <MyField label="Email" error={errors.email?.message}>
              <input type="email" className="input w-full" {...register("email")} />
            </MyField>

            <MyField label="Password" error={errors.password?.message}>
              <input type="password" className="input w-full" {...register("password")} />
            </MyField>

            {serverError && (
              <div role="alert" className="alert alert-error mb-4">
                <span>{serverError}</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary w-full">Log in</button>
          </form>
        </div>
      </div>

      <div className="mt-8">
        <Link href="/" className="btn btn-ghost btn-sm">Back to home</Link>
      </div>
    </>
  );
}