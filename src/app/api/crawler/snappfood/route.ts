import { NextRequest, NextResponse } from "next/server";
import { loadMoreSnappfood } from "../../../../lib/crawler";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const pageParam = Number(req.nextUrl.searchParams.get("page") || "0");
    const pageSizeParam = Number(
      req.nextUrl.searchParams.get("pageSize") || "12"
    );

    const page = Number.isFinite(pageParam) && pageParam >= 0 ? pageParam : 0;
    const pageSize =
      Number.isFinite(pageSizeParam) && pageSizeParam >= 1
        ? Math.min(24, pageSizeParam)
        : 12;

    const result = await loadMoreSnappfood({ page, pageSize });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "خطا در دریافت صفحه جدید از اسنپ‌فود",
      },
      { status: 500 }
    );
  }
}
