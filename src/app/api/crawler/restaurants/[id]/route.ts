import { NextRequest, NextResponse } from "next/server";
import { getRestaurantBySlug } from "../../../../../lib/crawler";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const restaurant = await getRestaurantBySlug(id);

    if (!restaurant) {
      return NextResponse.json(
        { error: "رستوران مورد نظر پیدا نشد" },
        { status: 404 }
      );
    }

    return NextResponse.json({ restaurant });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "خطا در دریافت اطلاعات رستوران",
      },
      { status: 500 }
    );
  }
}
