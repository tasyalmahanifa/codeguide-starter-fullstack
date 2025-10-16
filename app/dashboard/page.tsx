import { SpendingCategoryBreakdownCard } from "@/components/spending-category-breakdown-card"
import { SpendingReportProvider } from "@/components/spending-report-provider"
import { SpendingTrendsCard } from "@/components/spending-trends-card"
import { DataTable } from "@/components/data-table"
import { SectionCards } from "@/components/section-cards"
import data from "@/app/dashboard/data.json"

export default function Page() {
  return (
    <SpendingReportProvider>
      <div className="@container/main flex flex-1 flex-col">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <SectionCards />
          <div className="grid gap-4 px-4 lg:px-6 xl:grid-cols-3">
            <SpendingTrendsCard className="xl:col-span-2" />
            <SpendingCategoryBreakdownCard />
          </div>
          <div className="px-4 lg:px-6">
            <DataTable data={data} />
          </div>
        </div>
      </div>
    </SpendingReportProvider>
  )
}
