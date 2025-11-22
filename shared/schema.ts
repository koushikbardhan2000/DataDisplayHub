import { z } from "zod";

export interface Contact {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  file_path: string | null;
  submitted_at: Date;
}

export const insertContactSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Invalid email address").max(100),
  phone: z.string().max(20).nullable().optional(),
  message: z.string().min(1, "Message is required"),
  file_path: z.string().max(255).nullable().optional(),
});

export type InsertContact = z.infer<typeof insertContactSchema>;
