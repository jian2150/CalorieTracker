"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "../firebase/authContext";
import { useEffect, useState, useCallback } from "react";
import { collection, query, where, getDocs, Timestamp, orderBy } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { forwardRef, useImperativeHandle } from "react";

export interface ProgressCardsRef {
  refresh: () => void;
}

interface ProgressCardsProps {
  selectedDate?: Date;
}

export const ProgressCards = forwardRef<ProgressCardsRef, ProgressCardsProps>(({ selectedDate }, ref) => {
  const { user, loading: authLoading } = useAuth();
  const [caloriesConsumed, setCaloriesConsumed] = useState(0);
  const [caloriesTarget, setCaloriesTarget] = useState(2000);
  const [protein, setProtein] = useState(0);
  const [proteinTarget, setProteinTarget] = useState(150);
  const [carbs, setCarbs] = useState(0);
  const [carbsTarget, setCarbsTarget] = useState(215);
  const [fats, setFats] = useState(0);
  const [fatsTarget, setFatsTarget] = useState(65);
  const [waterGlasses, setWaterGlasses] = useState(0);
  const [waterTarget, setWaterTarget] = useState(8);
  const [exerciseCalories, setExerciseCalories] = useState(0);
  const [loading, setLoading] = useState(false);

  const caloriesPercentage = caloriesTarget > 0 ? (caloriesConsumed / caloriesTarget) * 100 : 0;
  const proteinPercentage = proteinTarget > 0 ? (protein / proteinTarget) * 100 : 0;
  const carbsPercentage = carbsTarget > 0 ? (carbs / carbsTarget) * 100 : 0;
  const fatsPercentage = fatsTarget > 0 ? (fats / fatsTarget) * 100 : 0;
  const waterPercentage = waterTarget > 0 ? (waterGlasses / waterTarget) * 100 : 0;

  // Use selectedDate or default to today
  const displayDate = selectedDate || new Date();
  const dayName = displayDate.toLocaleDateString('en-US', { weekday: 'long' });
  const monthName = displayDate.toLocaleDateString('en-US', { month: 'long' });
  const dayNumber = displayDate.getDate();

  const getStartOfDate = (date: Date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const getEndOfDate = (date: Date) => {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
  };

  const fetchTodayData = useCallback(async () => {
    if (authLoading || !user) {
      setCaloriesConsumed(0);
      setProtein(0);
      setCarbs(0);
      setFats(0);
      setWaterGlasses(0);
      setExerciseCalories(0);
      return;
    }

    setLoading(true);
    try {
      const dateToFetch = selectedDate || new Date();
      const startOfDate = getStartOfDate(dateToFetch);
      const endOfDate = getEndOfDate(dateToFetch);

      // Fetch calorie entries for today
      // Try with orderBy first, fallback to without if index is missing
      let snapshot;
      try {
        const q = query(
          collection(db, "calorie_entries"),
          where("uid", "==", user.uid),
          where("createdAt", ">=", Timestamp.fromDate(startOfDate)),
          where("createdAt", "<=", Timestamp.fromDate(endOfDate)),
          orderBy("createdAt", "desc")
        );
        snapshot = await getDocs(q);
      } catch (indexError: any) {
        // If composite index is missing, try without orderBy
        if (indexError?.code === "failed-precondition") {
          console.warn("Composite index missing, fetching without orderBy");
          const q = query(
            collection(db, "calorie_entries"),
            where("uid", "==", user.uid),
            where("createdAt", ">=", Timestamp.fromDate(startOfDate)),
            where("createdAt", "<=", Timestamp.fromDate(endOfDate))
          );
          snapshot = await getDocs(q);
        } else {
          throw indexError;
        }
      }

      let totalCalories = 0;
      let totalProtein = 0;
      let totalCarbs = 0;
      let totalFats = 0;

      snapshot.forEach((doc) => {
        const data = doc.data();
        if (typeof data.calories === "number") {
          totalCalories += data.calories;
        }
        // If macronutrients are stored in the entry, add them
        if (typeof data.protein === "number") {
          totalProtein += data.protein;
        }
        if (typeof data.carbs === "number") {
          totalCarbs += data.carbs;
        }
        if (typeof data.fats === "number") {
          totalFats += data.fats;
        }
      });

      setCaloriesConsumed(totalCalories);
      setProtein(totalProtein);
      setCarbs(totalCarbs);
      setFats(totalFats);

      // Fetch water intake and exercise (if they exist in a separate collection)
      // For now, these remain at 0 or defaults
      // TODO: Add water and exercise tracking collections if needed

    } catch (error) {
      console.error("Error fetching today's data:", error);
      // Reset to 0 on error to show no data rather than stale data
      setCaloriesConsumed(0);
      setProtein(0);
      setCarbs(0);
      setFats(0);
    } finally {
      setLoading(false);
    }
  }, [user, authLoading, selectedDate]);

  useEffect(() => {
    fetchTodayData();
  }, [fetchTodayData]);

  // Refresh data when user changes
  useEffect(() => {
    if (!authLoading && user) {
      fetchTodayData();
    }
  }, [user?.uid, authLoading, fetchTodayData]);

  // Expose refresh function via ref
  useImperativeHandle(ref, () => ({
    refresh: fetchTodayData,
  }));

  return (
    <div className="space-y-6">
      {/* Progress Header */}
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-gray-800">
            {(() => {
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              const compareDate = selectedDate ? new Date(selectedDate) : today;
              compareDate.setHours(0, 0, 0, 0);
              return compareDate.getTime() !== today.getTime() ? "Progress" : "Today's Progress";
            })()}
          </h2>
          <p className="text-gray-600">{dayName}, {monthName} {dayNumber}</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={fetchTodayData}
          disabled={loading}
          className="h-8 w-8 p-0"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {/* Calories Consumed Card */}
      <Card className="bg-white rounded-xl shadow-sm border-0">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-gray-800">Calories Consumed</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-800">{caloriesConsumed.toLocaleString()}</span>
            <span className="text-lg text-gray-500">/ {caloriesTarget.toLocaleString()}</span>
          </div>
          <div className="text-sm text-gray-600">kcal</div>
          <Progress 
            value={caloriesPercentage} 
            className="h-2 bg-gray-200"
            style={{
              background: `linear-gradient(to right, #10b981 0%, #10b981 ${caloriesPercentage}%, #e5e7eb ${caloriesPercentage}%, #e5e7eb 100%)`
            }}
          />
        </CardContent>
      </Card>

      {/* Macronutrients Card */}
      <Card className="bg-white rounded-xl shadow-sm border-0">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-gray-800">Macronutrients</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Protein */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-800">Protein</span>
              <span className="text-sm text-gray-600">
                {protein.toFixed(0)}g / {proteinTarget}g
                {protein === 0 && <span className="text-xs text-gray-400 ml-1">(not tracked)</span>}
              </span>
            </div>
            <Progress 
              value={proteinPercentage} 
              className="h-2"
              style={{
                background: `linear-gradient(to right, #f97316 0%, #f97316 ${proteinPercentage}%, #e5e7eb ${proteinPercentage}%, #e5e7eb 100%)`
              }}
            />
          </div>

          {/* Carbs */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-800">Carbs</span>
              <span className="text-sm text-gray-600">
                {carbs.toFixed(0)}g / {carbsTarget}g
                {carbs === 0 && <span className="text-xs text-gray-400 ml-1">(not tracked)</span>}
              </span>
            </div>
            <Progress 
              value={carbsPercentage} 
              className="h-2"
              style={{
                background: `linear-gradient(to right, #eab308 0%, #eab308 ${carbsPercentage}%, #e5e7eb ${carbsPercentage}%, #e5e7eb 100%)`
              }}
            />
          </div>

          {/* Fats */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-800">Fats</span>
              <span className="text-sm text-gray-600">
                {fats.toFixed(0)}g / {fatsTarget}g
                {fats === 0 && <span className="text-xs text-gray-400 ml-1">(not tracked)</span>}
              </span>
            </div>
            <Progress 
              value={fatsPercentage} 
              className="h-2"
              style={{
                background: `linear-gradient(to right, #a855f7 0%, #a855f7 ${fatsPercentage}%, #e5e7eb ${fatsPercentage}%, #e5e7eb 100%)`
              }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Daily Summary Card */}
      <Card className="bg-white rounded-xl shadow-sm border-0">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-gray-800">Daily Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Water Intake */}
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 bg-blue-200 rounded-full flex items-center justify-center">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium text-gray-800">Water Intake</div>
              <div className="text-sm text-gray-600">
                {waterGlasses} / {waterTarget} glasses
                {waterGlasses === 0 && <span className="text-xs text-gray-400 ml-1">(not tracked)</span>}
              </div>
            </div>
          </div>

          {/* Exercise */}
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 bg-red-200 rounded-full flex items-center justify-center">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium text-gray-800">Exercise</div>
              <div className="text-sm text-gray-600">
                {exerciseCalories} kcal
                {exerciseCalories === 0 && <span className="text-xs text-gray-400 ml-1">(not tracked)</span>}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
});

ProgressCards.displayName = "ProgressCards";

