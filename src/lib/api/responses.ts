import { NextResponse } from "next/server";

import { AppError } from "@/lib/api/errors";

export function successResponse<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function errorResponse(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        error: {
          details: error.details,
          message: error.message,
        },
      },
      { status: error.statusCode },
    );
  }

  return NextResponse.json(
    {
      error: {
        message: "An unexpected error occurred.",
      },
    },
    { status: 500 },
  );
}
