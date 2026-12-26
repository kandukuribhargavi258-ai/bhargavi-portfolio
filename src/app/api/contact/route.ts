import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { handleApiError } from "@/lib/api-utils";
import { getRepo } from "@/lib/db";
import { contactMessageSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = contactMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Please review your message fields." },
        { status: 400 }
      );
    }

    const repo = getRepo();
    const created = await repo.createMessage(parsed.data);
    return NextResponse.json(
      { ok: true, id: created.id, message: "Thank you for reaching out! Your message has been sent." },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
