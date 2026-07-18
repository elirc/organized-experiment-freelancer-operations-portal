import { errorResponse, successResponse } from "@/lib/api/responses";
import { assertPermission } from "@/lib/auth/permissions";
import { requireSession } from "@/lib/auth/session";
import { dashboardService } from "@/modules/dashboard/service";

export async function GET() {
  try {
    const session = await requireSession();
    assertPermission(session.user.role, "dashboard.read");

    const overview = await dashboardService.getOverview();
    return successResponse(overview);
  } catch (error) {
    return errorResponse(error);
  }
}
