

"use client";

import {
  CircularProgressbarWithChildren,
  buildStyles,
} from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "../firebase/firebaseConfig";
import { Button } from "@/components/ui/button";

export function CalorieGauge() {
  const [currentCalories, setCurrentCalories] = useState(0);
  const [maxCalories, setMaxCalories] = useState(2800);

  const percentage = maxCalories > 0
    ? Math.min((currentCalories / maxCalories) * 100, 100)
    : 0;

  const getColorFromPercentage = (percent: number) => {
    const hue = (1 - percent / 100) * 120;
    return `hsl(${hue}, 100%, 45%)`;
  };

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value);
    setMaxCalories(isNaN(val) || val <= 0 ? 1 : val);
  };
      const user = auth.currentUser;

      useEffect(() => {
    const fetchCalories = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const q = query(
        collection(db, "calorie_entries"),
        where("uid", "==", user.uid)
      );

      const querySnapshot = await getDocs(q);
      let total = 0;

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (typeof data.calories === "number") {
          total += data.calories;
        }
      });

      setCurrentCalories(total);
    };

    fetchCalories();
  }, []);

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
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
            <p className="text-sm text-muted-foreground">Calories</p>
            <p className="text-lg font-bold">
              {currentCalories} / {maxCalories} kcal
            </p>
          </div>
        </CircularProgressbarWithChildren>
      </div>

      <div className="flex flex-col items-center mt-10">
        <label htmlFor="maxCalories" className="text-sm font-medium mb-15">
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
              <Button onClick={() => console.log(user ? user.uid : 'No user signed in')}>
          UID Checker
        </Button>
        <Button onClick={() => console.log(currentCalories)}>
          calorie Checker
        </Button>

        
    </div>
    
  );
}
