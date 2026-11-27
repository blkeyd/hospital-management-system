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

    dateOfBirth: z.string().optional(),

    gender: z.enum(["male", "female", "other"], {
      message: "Please select a gender",
    }),

    bloodGroup: z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"], {
      message: "Please select a blood group",
    }),

    address: z.string().optional(),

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
      setServerError("");

      const payload: any = {
        name: data.name,
        email: data.email,
        phone: data.phone,
        gender: data.gender,
        bloodGroup: data.bloodGroup,
        password: data.password,
      };
      if (data.dateOfBirth) payload.dateOfBirth = data.dateOfBirth;
      if (data.address) payload.address = data.address;

      const response = await api.post("/patient/auth/register", payload);

      const { accessToken, user } = response.data;
      localStorage.setItem("token", accessToken);
      localStorage.setItem("name", user.name);
      localStorage.setItem("role", user.role);

      router.push("/patient");
    } catch (error: any) {
      console.log(error);
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <>
      <MyHeader name="Create an account" message="Register as a patient" />

      <h1 className="mb-2 text-3xl font-bold">Patient registration</h1>
      <p className="mb-8 max-w-prose opacity-70">
        Create an account to book appointments and view your medical history.
        Staff accounts are created by an administrator.
      </p>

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

            <MyField label="Date of birth" error={errors.dateOfBirth?.message}>
              <input type="date" className="input w-full" {...register("dateOfBirth")} />
            </MyField>

            <MyField label="Gender" error={errors.gender?.message}>
              <select className="select w-full" {...register("gender")}>
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </MyField>

            <MyField label="Blood group" error={errors.bloodGroup?.message}>
              <select className="select w-full" {...register("bloodGroup")}>
                <option value="">Select</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </MyField>

            <MyField label="Address" error={errors.address?.message}>
              <input type="text" className="input w-full" {...register("address")} />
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

            <button type="submit" className="btn btn-primary w-full">
              Create account
            </button>
          </form>
        </div>
      </div>

      <p className="mt-8 text-sm">
        Already have an account?{" "}
        <Link href="/login" className="link link-primary">
          Log in
        </Link>
      </p>
    </>
  );
}