"use client"
import { AppSidebar } from "../components/appsidebar"
import { SiteHeader } from "../components/header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { ProgressCards } from "../components/progress-cards"
import { MealsSection } from "../components/meals-section"
import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react"

export default function Page() {
  const progressCardsRef = useRef<{ refresh: () => void }>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const handleMealAdded = () => {
    // Refresh progress cards when a meal is added
    if (progressCardsRef.current) {
      progressCardsRef.current.refresh();
    }
  };

  const goToPreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setSelectedDate(newDate);
  };

  const goToNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    setSelectedDate(newDate);
  };

  const goToToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    setSelectedDate(today);
  };

  const formatDateForInput = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const [year, month, day] = e.target.value.split("-").map(Number);
    const newDate = new Date(year, month - 1, day);
    newDate.setHours(0, 0, 0, 0);
    
    // Don't allow selecting future dates
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (newDate > today) {
      setSelectedDate(today);
      return;
    }
    
    setSelectedDate(newDate);
  };

  const isToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selectedDate.getTime() === today.getTime();
  };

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
        <div className="flex flex-1 flex-col bg-gray-50">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-6 py-6 md:gap-8 md:py-8">
              <div className="px-4 lg:px-6">
                {/* Date Selection Header */}
                <div className="mb-6 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-gray-600" />
                    <h1 className="text-2xl font-bold text-gray-800">Daily Progress</h1>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={goToPreviousDay}
                      className="h-9 w-9 p-0"
                      aria-label="Previous day"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <div className="relative">
                      <input
                        type="date"
                        value={formatDateForInput(selectedDate)}
                        onChange={handleDateChange}
                        max={formatDateForInput(new Date())}
                        className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={goToNextDay}
                      className="h-9 w-9 p-0"
                      aria-label="Next day"
                      disabled={isToday()}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                    {!isToday() && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={goToToday}
                        className="h-9"
                      >
                        Today
                      </Button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Column - Progress Cards */}
                  <div className="lg:col-span-1">
                    <ProgressCards ref={progressCardsRef} selectedDate={selectedDate} />
                  </div>
                  
                  {/* Right Column - Meals Section */}
                  <div className="lg:col-span-2">
                    <MealsSection onMealAdded={handleMealAdded} selectedDate={selectedDate} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </SidebarInset>
     </SidebarProvider>
  )
}
