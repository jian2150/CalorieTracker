
"use client";

import * as React from "react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { collection, query, where, orderBy, getDocs, Timestamp } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { useAuth } from "../firebase/authContext";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartConfig = {
  calories: {
    label: "Calories",
    color: "#000000",
  },
} satisfies ChartConfig;


export function ChartAreaInteractive() {
  const { user } = useAuth();
  const [data, setData] = React.useState<{ date: string; calories: number }[]>([]);
  const [range, setRange] = React.useState<"7d" | "1m" | "3m">("7d");

  React.useEffect(() => {
    const fetchCalories = async () => {
      if (!user) return;

      const cutoff = new Date();
      if (range === "7d") cutoff.setDate(cutoff.getDate() - 7);
      else if (range === "1m") cutoff.setMonth(cutoff.getMonth() - 1);
      else if (range === "3m") cutoff.setMonth(cutoff.getMonth() - 3);

      let snap;
      try {
        const q = query(
          collection(db, "calorie_entries"),
          where("uid", "==", user.uid),
          where("createdAt", ">=", Timestamp.fromDate(cutoff)),
          orderBy("createdAt", "asc")
        );
        snap = await getDocs(q);
      } catch (indexError: any) {
        // If composite index is missing, try without orderBy
        if (indexError?.code === "failed-precondition") {
          console.warn("Composite index missing, fetching without orderBy");
          const q = query(
            collection(db, "calorie_entries"),
            where("uid", "==", user.uid),
            where("createdAt", ">=", Timestamp.fromDate(cutoff))
          );
          snap = await getDocs(q);
        } else {
          console.error("Error fetching calories:", indexError);
          setData([]);
          return;
        }
      }

      const result: { [date: string]: number } = {};

      snap.forEach((doc) => {
        const d = doc.data();
        const date = d.createdAt?.toDate
          ? d.createdAt.toDate().toLocaleDateString("en-CA")
          : "Unknown";

        if (typeof d.calories === "number") {
          result[date] = (result[date] || 0) + d.calories;
        }
      });

      const formatted = Object.entries(result)
        .map(([date, calories]) => ({ date, calories }))
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      setData(formatted);
    };

    fetchCalories();
  }, [user, range]);

  return (
    <Card className="@container/card bg-white shadow-sm border border-gray-200">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-xl font-semibold text-gray-900">Calories Over Time</CardTitle>
          <div className="flex gap-2">
            {[
              { label: "7D", value: "7d" },
              { label: "1M", value: "1m" },
              { label: "3M", value: "3m" },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setRange(opt.value as "7d" | "1m" | "3m")}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  range === opt.value
                    ? "bg-black text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6 pb-6">
        <ChartContainer config={chartConfig} className="aspect-auto h-[400px] w-full">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="fillCalories" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4B5563" stopOpacity={0.3} />
                <stop offset="50%" stopColor="#6B7280" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#9CA3AF" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tick={{ fill: "#6B7280", fontSize: 12 }}
              tickFormatter={(value) =>
                new Date(value).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              }
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) =>
                    new Date(value).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })
                  }
                  indicator="dot"
                />
              }
            />
            <Area
              dataKey="calories"
              type="monotone"
              fill="url(#fillCalories)"
              stroke="#000000"
              strokeWidth={2}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
