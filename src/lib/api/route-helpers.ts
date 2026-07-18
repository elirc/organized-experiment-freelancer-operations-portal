import { ZodSchema } from "zod";

import { AppError } from "@/lib/api/errors";

export async function parseJsonBody<T>(request: Request, schema: ZodSchema<T>) {
  const payload = await request.json().catch(() => {
    throw new AppError("Request body must be valid JSON.", 400);
  });

  return schema.parse(payload);
}
