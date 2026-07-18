import { z } from "zod";

import { errorResponse, successResponse } from "@/lib/api/responses";
import { parseJsonBody } from "@/lib/api/route-helpers";
import { authService } from "@/modules/auth/service";

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

export async function POST(request: Request) {
  try {
    const input = await parseJsonBody(request, loginSchema);
    const session = await authService.login(input.email, input.password);
    return successResponse(session);
  } catch (error) {
    return errorResponse(error);
  }
}
