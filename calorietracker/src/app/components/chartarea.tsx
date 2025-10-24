
"use client";

import * as React from "react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { collection, query, where, orderBy, getDocs } from "firebase/firestore";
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
    color: "var(--primary)",
  },
} satisfies ChartConfig;

// export function ChartAreaInteractive() {
//   const { user } = useAuth(); 
//   const [data, setData] = React.useState<{ date: string; calories: number }[]>([]);

//   React.useEffect(() => {
//     const fetchCalories = async () => {
//       if (!user) return;

//       const q = query(
//         collection(db, "calorie_entries"),
//         where("uid", "==", user.uid),
//         orderBy("createdAt", "asc")
//       );

//       const snap = await getDocs(q);
//       const result: { [date: string]: number } = {};

//       snap.forEach((doc) => {
//         const d = doc.data();
//         const date = d.createdAt?.toDate
//           ? d.createdAt.toDate().toLocaleDateString("en-CA") 
//           : "Unknown";

//         if (typeof d.calories === "number") {
//           result[date] = (result[date] || 0) + d.calories;
//         }
//       });

//       const formatted = Object.entries(result)
//         .map(([date, calories]) => ({ date, calories }))
//         .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

//       setData(formatted);
//     };

//     fetchCalories();
//   }, [user]);

//   return (
//     <Card className="@container/card">
//       <CardHeader>
//         <CardTitle>Calories Over Time</CardTitle>
//       </CardHeader>

//       <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
//         <ChartContainer
//           config={chartConfig}
//           className="aspect-auto h-[250px] w-full"
//         >
//           <AreaChart data={data}>
//             <defs>
//               <linearGradient id="fillCalories" x1="0" y1="0" x2="0" y2="1">
//                 <stop offset="5%" stopColor="var(--color-calories)" stopOpacity={0.8} />
//                 <stop offset="95%" stopColor="var(--color-calories)" stopOpacity={0.1} />
//               </linearGradient>
//             </defs>
//             <CartesianGrid vertical={false} />
//             <XAxis
//               dataKey="date"
//               tickLine={false}
//               axisLine={false}
//               tickMargin={8}
//               minTickGap={32}
//               tickFormatter={(value) => {
//                 const date = new Date(value);
//                 return date.toLocaleDateString("en-US", {
//                   month: "short",
//                   day: "numeric",
//                 });
//               }}
//             />
//             <ChartTooltip
//               cursor={false}
//               content={
//                 <ChartTooltipContent
//                   labelFormatter={(value) =>
//                     new Date(value).toLocaleDateString("en-US", {
//                       month: "short",
//                       day: "numeric",
//                     })
//                   }
//                   indicator="dot"
//                 />
//               }
//             />
//             <Area
//               dataKey="calories"
//               type="monotone"
//               fill="url(#fillCalories)"
//               stroke="var(--color-calories)"
//               strokeWidth={2}
//             />
//           </AreaChart>
//         </ChartContainer>
//       </CardContent>
//     </Card>
//   );
// }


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

      const q = query(
        collection(db, "calorie_entries"),
        where("uid", "==", user.uid),
        where("createdAt", ">=", cutoff),
        orderBy("createdAt", "asc")
      );

      const snap = await getDocs(q);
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
    <Card className="@container/card">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Calories Over Time</CardTitle>
          <div className="flex gap-2">
            {[
              { label: "7D", value: "7d" },
              { label: "1M", value: "1m" },
              { label: "3M", value: "3m" },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setRange(opt.value as "7d" | "1m" | "3m")}
                className={`px-2 py-1 rounded-md text-sm border ${
                  range === opt.value ? "bg-primary text-white" : "bg-muted"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="fillCalories" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-calories)" stopOpacity={0.8} />
                <stop offset="95%" stopColor="var(--color-calories)" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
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
              stroke="var(--color-calories)"
              strokeWidth={2}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
