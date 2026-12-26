import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-utils";
import { getRepo } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const repo = getRepo();
    const data = await repo.getPublicPortfolio();
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
