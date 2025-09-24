
// "use client";

// import {
//   CircularProgressbarWithChildren,
//   buildStyles,
// } from "react-circular-progressbar";
// import "react-circular-progressbar/dist/styles.css";

// import { useEffect, useMemo, useState } from "react";
// import { collection, query, where, getDocs, Timestamp } from "firebase/firestore";
// import { auth, db } from "../firebase/firebaseConfig";
// import { Button } from "@/components/ui/button";

// export function CalorieGauge() {
//   const [currentCalories, setCurrentCalories] = useState(0);
//   const [maxCalories, setMaxCalories] = useState(2800);
//   const [selectedDate, setSelectedDate] = useState<Date>(() => {
//     const d = new Date();
//     d.setHours(0, 0, 0, 0);
//     return d;
//   });
//   const [loading, setLoading] = useState(false);
//   const [err, setErr] = useState<string | null>(null);

//   const user = auth.currentUser;

//   const percentage =
//     maxCalories > 0 ? Math.min((currentCalories / maxCalories) * 100, 100) : 0;

//   const getColorFromPercentage = (percent: number) => {
//     const hue = (1 - percent / 100) * 120;
//     return `hsl(${hue}, 100%, 45%)`;
//   };

//   const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const val = parseInt(e.target.value);
//     setMaxCalories(isNaN(val) || val <= 0 ? 1 : val);
//   };

//   const { startOfDay, endOfDay } = useMemo(() => {
//     const start = new Date(selectedDate);
//     start.setHours(0, 0, 0, 0);
//     const end = new Date(start);
//     end.setDate(end.getDate() + 1);
//     return { startOfDay: start, endOfDay: end };
//   }, [selectedDate]);

//   useEffect(() => {
//     const fetchCalories = async () => {
//       const u = auth.currentUser;
//       if (!u) return;

//       setLoading(true);
//       setErr(null);

//       try {
//         const qRef = query(
//           collection(db, "calorie_entries"),
//           where("uid", "==", u.uid),
//           where("createdAt", ">=", Timestamp.fromDate(startOfDay)),
//           where("createdAt", "<", Timestamp.fromDate(endOfDay))
//         );

//         const querySnapshot = await getDocs(qRef);
//         let total = 0;

//         querySnapshot.forEach((doc) => {
//           const data = doc.data();
//           if (typeof data.calories === "number") {
//             total += data.calories;
//           }
//         });

//         setCurrentCalories(total);
//       } catch (e: any) {
//         console.error(e);
//         setErr("Failed to load calories for that date.");
//         setCurrentCalories(0);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchCalories();
//   }, [startOfDay, endOfDay]);

//   const goPrevDay = () =>
//     setSelectedDate((d) => {
//       const nd = new Date(d);
//       nd.setDate(nd.getDate() - 1);
//       return nd;
//     });

//   const goNextDay = () =>
//     setSelectedDate((d) => {
//       const nd = new Date(d);
//       nd.setDate(nd.getDate() + 1);
//       return nd;
//     });

//   const goToday = () =>
//     setSelectedDate(() => {
//       const t = new Date();
//       t.setHours(0, 0, 0, 0);
//       return t;
//     });

//   const toInputValue = (d: Date) =>
//     `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
//       d.getDate()
//     ).padStart(2, "0")}`;

//   return (
//     <div className="w-full max-w-md mx-auto space-y-6">
//       <div className="flex items-center justify-center gap-2">
//         <Button variant="outline" onClick={goPrevDay} aria-label="Previous day">
//           ←
//         </Button>
//         <input
//           type="date"
//           value={toInputValue(selectedDate)}
//           onChange={(e) => {
//             const [yyyy, mm, dd] = e.target.value.split("-").map(Number);
//             const nd = new Date(yyyy, (mm ?? 1) - 1, dd ?? 1);
//             nd.setHours(0, 0, 0, 0);
//             setSelectedDate(nd);
//           }}
//           className="border rounded px-3 py-1.5"
//         />
//         <Button variant="outline" onClick={goNextDay} aria-label="Next day">
//           →
//         </Button>
//         <Button onClick={goToday} variant="secondary">
//           Today
//         </Button>
//       </div>

//       <div className="w-64 h-32 mx-auto">
//         <CircularProgressbarWithChildren
//           value={percentage}
//           maxValue={100}
//           circleRatio={0.5}
//           styles={buildStyles({
//             rotation: 0.75,
//             strokeLinecap: "butt",
//             trailColor: "#eeeeee",
//             pathColor: getColorFromPercentage(percentage),
//           })}
//         >
//           <div className="mt-4 text-center">
//             <p className="text-sm text-muted-foreground">
//               Calories ({selectedDate.toLocaleDateString()})
//             </p>
//             <p className="text-lg font-bold">
//               {loading ? "…" : currentCalories} / {maxCalories} kcal
//             </p>
//             {err && (
//               <p className="mt-1 text-xs text-red-600">
//                 {err}
//               </p>
//             )}
//           </div>
//         </CircularProgressbarWithChildren>
//       </div>

//       <div className="flex flex-col items-center mt-10">
//         <label htmlFor="maxCalories" className="text-sm font-medium mb-2">
//           Max Calories
//         </label>
//         <input
//           id="maxCalories"
//           type="number"
//           value={maxCalories}
//           onChange={handleMaxChange}
//           className="w-40 px-3 py-1.5 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
//         />
//       </div>

//       <div className="flex gap-2 justify-center">
//         <Button onClick={() => console.log(user ? user.uid : "No user signed in")}>
//           UID Checker
//         </Button>
//         <Button onClick={() => console.log(currentCalories)}>
//           Calorie Checker
//         </Button>
//       </div>
//     </div>
//   );
// }
"use client";

import {
  CircularProgressbarWithChildren,
  buildStyles,
} from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

import { useEffect, useMemo, useState } from "react";
import { collection, query, where, getDocs, Timestamp } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";     
import { Button } from "@/components/ui/button";
import { useAuth } from "../firebase/authContext";

export function CalorieGauge() {
  const { user, loading: authLoading } = useAuth(); 

  const [currentCalories, setCurrentCalories] = useState(0);
  const [maxCalories, setMaxCalories] = useState(2800);
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const percentage =
    maxCalories > 0 ? Math.min((currentCalories / maxCalories) * 100, 100) : 0;

  const getColorFromPercentage = (percent: number) => {
    const hue = (1 - percent / 100) * 120;
    return `hsl(${hue}, 100%, 45%)`;
  };

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value);
    setMaxCalories(isNaN(val) || val <= 0 ? 1 : val);
  };

  const { startOfDay, endOfDay } = useMemo(() => {
    const start = new Date(selectedDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return { startOfDay: start, endOfDay: end };
  }, [selectedDate]);

  useEffect(() => {
    const fetchCalories = async () => {
      if (!user || authLoading) return; 
      setLoading(true);
      setErr(null);

      try {
        const qRef = query(
          collection(db, "calorie_entries"),
          where("uid", "==", user.uid),
          where("createdAt", ">=", Timestamp.fromDate(startOfDay)),
          where("createdAt", "<", Timestamp.fromDate(endOfDay))
        );

        const querySnapshot = await getDocs(qRef);
        let total = 0;

        querySnapshot.forEach((doc) => {
          const data = doc.data();
          if (typeof data.calories === "number") {
            total += data.calories;
          }
        });

        setCurrentCalories(total);
      } catch (e: any) {
        console.error(e);
        setErr("Failed to load calories for that date.");
        setCurrentCalories(0);
      } finally {
        setLoading(false);
      }
    };

    fetchCalories();
  }, [user, authLoading, startOfDay, endOfDay]);

  const goPrevDay = () =>
    setSelectedDate((d) => {
      const nd = new Date(d);
      nd.setDate(nd.getDate() - 1);
      return nd;
    });

  const goNextDay = () =>
    setSelectedDate((d) => {
      const nd = new Date(d);
      nd.setDate(nd.getDate() + 1);
      return nd;
    });

  const goToday = () => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    setSelectedDate(t);
  };

  const toInputValue = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      <div className="flex items-center justify-center gap-2">
        <Button variant="outline" onClick={goPrevDay} aria-label="Previous day">
          ←
        </Button>
        <input
          type="date"
          value={toInputValue(selectedDate)}
          onChange={(e) => {
            const [yyyy, mm, dd] = e.target.value.split("-").map(Number);
            const nd = new Date(yyyy, (mm ?? 1) - 1, dd ?? 1);
            nd.setHours(0, 0, 0, 0);
            setSelectedDate(nd);
          }}
          className="border rounded px-3 py-1.5"
        />
        <Button variant="outline" onClick={goNextDay} aria-label="Next day">
          →
        </Button>
        <Button onClick={goToday} variant="secondary">
          Today
        </Button>
      </div>

      <div className="w-64 h-32 mx-auto">
        <CircularProgressbarWithChildren
          value={percentage}
          maxValue={100}
          circleRatio={0.5}
          styles={buildStyles({
            rotation: 0.75,
            strokeLinecap: "butt",
            trailColor: "#eeeeee",
            pathColor: getColorFromPercentage(percentage),
          })}
        >
          <div className="mt-4 text-center">
            <p className="text-sm text-muted-foreground">
              Calories ({selectedDate.toLocaleDateString()})
            </p>
            <p className="text-lg font-bold">
              {loading ? "…" : currentCalories} / {maxCalories} kcal
            </p>
            {err && (
              <p className="mt-1 text-xs text-red-600">
                {err}
              </p>
            )}
          </div>
        </CircularProgressbarWithChildren>
      </div>

      <div className="flex flex-col items-center mt-10">
        <label htmlFor="maxCalories" className="text-sm font-medium mb-2">
          Max Calories
        </label>
        <input
          id="maxCalories"
          type="number"
          value={maxCalories}
          onChange={handleMaxChange}
          className="w-40 px-3 py-1.5 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="flex gap-2 justify-center">
        <Button onClick={() => console.log(user ? user.uid : "No user signed in")}>
          UID Checker
        </Button>
        <Button onClick={() => console.log(currentCalories)}>
          Calorie Checker
        </Button>
      </div>
    </div>
  );
}
