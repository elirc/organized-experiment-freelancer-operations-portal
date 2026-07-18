import { clearSession } from "@/lib/auth/session";
import { errorResponse, successResponse } from "@/lib/api/responses";

export async function POST() {
  try {
    await clearSession();
    return successResponse({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
