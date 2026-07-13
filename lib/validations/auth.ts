import { z } from "zod";

export const signUpSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const onboardingSchema = z.object({
  orgName: z.string().trim().min(1, "Organization name is required"),
  storeName: z.string().trim().min(1, "Store name is required"),
  vertical: z.enum(["pharmacy", "grocery"]).default("pharmacy"),
  address: z.string().trim().optional(),
});

export const inviteSchema = z.object({
  storeId: z.string().uuid(),
  email: z.string().trim().email("Enter a valid email address"),
  role: z.enum(["owner", "staff"]).default("staff"),
});
