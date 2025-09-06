// src/services/auth.ts
import { api } from "./api";

export type AuthUser = { id: string; email: string; name?: string };
export type AuthResponse = { token: string; user: AuthUser };

export const login  = (email: string, password: string) =>
  api<AuthResponse>("/auth/login",  { method: "POST", body: { email, password } });

export const signup = (name: string, email: string, password: string) =>
  api<AuthResponse>("/auth/signup", { method: "POST", body: { name, email, password } });
