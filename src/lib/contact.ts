import { z } from "zod";
export const contactSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(100),
  email: z.string().trim().email("Enter a valid email address").max(254),
  message: z.string().trim().min(1, "Enter a message").max(5000),
  website: z.string().max(500).optional(),
});
