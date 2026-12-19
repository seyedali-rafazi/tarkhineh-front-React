import { NextRequest, NextResponse } from "next/server";
import { runRestaurantCrawler } from "../../../../lib/crawler";
import { crawlCustomRestaurantUrl } from "../../../../lib/crawler/sources";
import { addCustomRestaurant } from "../../../../lib/crawler/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const refresh = req.nextUrl.searchParams.get("refresh") === "true";
    const source = req.nextUrl.searchParams.get("source") || undefined;

    const result = await runRestaurantCrawler({ refresh, source });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "خطا در دریافت اطلاعات از کرالر",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      url?: string;
      refresh?: boolean;
    };

    if (typeof body.url === "string" && body.url.trim().length > 0) {
      const restaurant = await crawlCustomRestaurantUrl(body.url);
      addCustomRestaurant(restaurant);
      const result = await runRestaurantCrawler({ refresh: false });
      return NextResponse.json({
        ...result,
        added: restaurant,
      });
    }

    const result = await runRestaurantCrawler({ refresh: true });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "خطا در کرال کردن سایت مورد نظر",
      },
      { status: 400 }
    );
  }
}
