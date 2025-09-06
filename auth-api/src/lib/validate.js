import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(4)
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4)
});

export function parseOrThrow(schema, data) {
  const r = schema.safeParse(data);
  if (!r.success) {
    const msg = r.error.errors.map(e => e.message).join(", ");
    const err = new Error(msg);
    err.status = 400;
    throw err;
  }
  return r.data;
}
