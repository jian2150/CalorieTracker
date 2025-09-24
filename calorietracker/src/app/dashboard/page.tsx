"use client"
import { AppSidebar } from "../components/appsidebar"
import { SiteHeader } from "../components/header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { CalorieGauge } from "../components/guage"
import { Calorietable } from "../components/datatable"

export default function Page() {

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
     <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="px-4 lg:px-6">
               <CalorieGauge />
              </div>
              <div>
                <Calorietable/>
              </div>
            </div>
          </div>
        </div>

      </SidebarInset>
     </SidebarProvider>
  )
}
