import { z } from 'zod';

export const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});
export type RegisterInput = z.infer<typeof RegisterSchema>;

export const LoginSchema = RegisterSchema;

export const SubmitResponseSchema = z.object({
  surveyId: z.string(),
  answers: z.array(z.object({
    questionId: z.string(),
    value: z.union([z.string(), z.number(), z.array(z.string())])
  }))
});
export type SubmitResponseInput = z.infer<typeof SubmitResponseSchema>;
