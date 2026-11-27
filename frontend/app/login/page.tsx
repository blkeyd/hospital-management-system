"use client"

import MyHeader from "@/components/header";
import MyField from "@/components/field";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import api, { getErrorMessage } from "@/lib/api";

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

const homeByRole: Record<string, string> = {
  admin: "/admin",
  doctor: "/doctor",
  patient: "/patient",
  receptionist: "/receptionist",
};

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
      setServerError("");
      const response = await api.post("/auth/login", data);

      const { accessToken, user } = response.data;
      localStorage.setItem("token", accessToken);
      localStorage.setItem("name", user.name);
      localStorage.setItem("role", user.role);

      router.push(homeByRole[user.role] || "/");
    } catch (error: any) {
      console.log(error);
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <>
      <MyHeader name="Log in" message="Access your hospital account" />

      <h1 className="mb-2 text-3xl font-bold">Log in</h1>
      <p className="mb-8 opacity-70">
        Staff and patients use the same login. You will be taken to the right
        portal automatically.
      </p>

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

            <button type="submit" className="btn btn-primary w-full">
              Log in
            </button>
          </form>
        </div>
      </div>

      <p className="mt-8 text-sm">
        New patient?{" "}
        <Link href="/register" className="link link-primary">
          Create an account
        </Link>
      </p>
    </>
  );
}