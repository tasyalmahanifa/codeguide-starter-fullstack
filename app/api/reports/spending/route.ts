import { NextResponse } from "next/server"

import { getSpendingReport } from "@/lib/reports/spending"

export async function GET() {
  try {
    const report = getSpendingReport()

    return NextResponse.json(report)
  } catch (error) {
    return NextResponse.json(
      {
        message: "Unable to load spending report.",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    )
  }
}
