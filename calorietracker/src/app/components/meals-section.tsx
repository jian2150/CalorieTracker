"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera, Plus, RefreshCw } from "lucide-react";
import { useAuth } from "../firebase/authContext";
import { useEffect, useState, useCallback } from "react";
import { collection, query, where, getDocs, Timestamp, orderBy } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import AddForm from "./addForm";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addDoc } from "firebase/firestore";

interface MealEntry {
  id: string;
  name: string;
  calories: number;
  time?: string;
  createdAt: Date;
}

interface MealsSectionProps {
  onMealAdded?: () => void;
  selectedDate?: Date;
}

export function MealsSection({ onMealAdded, selectedDate }: MealsSectionProps) {
  const { user, loading: authLoading } = useAuth();
  const [meals, setMeals] = useState<MealEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [manualDialogOpen, setManualDialogOpen] = useState(false);
  const [manualFormData, setManualFormData] = useState({
    name: "",
    calories: "",
    time: "",
  });
  const [submitting, setSubmitting] = useState(false);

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

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const fetchTodayMeals = useCallback(async () => {
    if (authLoading || !user) {
      setMeals([]);
      return;
    }

    setLoading(true);
    try {
      const dateToFetch = selectedDate || new Date();
      const startOfDate = getStartOfDate(dateToFetch);
      const endOfDate = getEndOfDate(dateToFetch);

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

      const mealsData: MealEntry[] = [];

      snapshot.forEach((doc) => {
        const data = doc.data();
        const createdAt = data.createdAt?.toDate
          ? data.createdAt.toDate()
          : data.createdAt
          ? new Date(data.createdAt)
          : new Date();

        mealsData.push({
          id: doc.id,
          name: data.name || "Untitled Meal",
          calories: typeof data.calories === "number" ? data.calories : Number(data.calories || 0),
          time: data.time || formatTime(createdAt),
          createdAt,
        });
      });

      // Sort by createdAt descending if we didn't use orderBy
      mealsData.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      setMeals(mealsData);
    } catch (error) {
      console.error("Error fetching meals:", error);
      setMeals([]);
    } finally {
      setLoading(false);
    }
  }, [user, authLoading, selectedDate]);

  const getMealType = (date: Date) => {
    const hour = date.getHours();
    if (hour >= 5 && hour < 11) return "Breakfast";
    if (hour >= 11 && hour < 15) return "Lunch";
    if (hour >= 15 && hour < 20) return "Dinner";
    return "Snack";
  };

  const handleManualSubmit = async () => {
    if (!user) {
      alert("You must be signed in.");
      return;
    }

    if (!manualFormData.name || !manualFormData.calories || !manualFormData.time) {
      alert("Please fill in all fields.");
      return;
    }

    const calories = Number(manualFormData.calories);
    if (isNaN(calories) || calories <= 0) {
      alert("Calories must be a positive number.");
      return;
    }

    try {
      setSubmitting(true);

      // Create a date object from the time string
      const [hours, minutes] = manualFormData.time.split(":").map(Number);
      const mealDate = new Date();
      mealDate.setHours(hours, minutes, 0, 0);

      await addDoc(collection(db, "calorie_entries"), {
        uid: user.uid,
        name: manualFormData.name,
        calories: calories,
        time: manualFormData.time,
        createdAt: Timestamp.fromDate(mealDate),
      });

      setManualFormData({ name: "", calories: "", time: "" });
      setManualDialogOpen(false);
      await fetchTodayMeals();
      // Notify parent that a meal was added
      if (onMealAdded) {
        onMealAdded();
      }
    } catch (error) {
      console.error("Error adding manual meal:", error);
      alert("Failed to add meal. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleMealAdded = () => {
    fetchTodayMeals();
    if (onMealAdded) {
      onMealAdded();
    }
  };

  useEffect(() => {
    fetchTodayMeals();
  }, [fetchTodayMeals]);

  // Refresh when user changes
  useEffect(() => {
    if (!authLoading && user) {
      fetchTodayMeals();
    }
  }, [user?.uid, authLoading, fetchTodayMeals]);

  const groupedMeals = meals.reduce((acc, meal) => {
    const type = getMealType(meal.createdAt);
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push(meal);
    return acc;
  }, {} as Record<string, MealEntry[]>);

  const mealOrder = ["Breakfast", "Lunch", "Dinner", "Snack"];

  return (
    <div className="space-y-6">
      {/* Action Buttons */}
      <div className="flex gap-3">
        <AddForm
          onSuccess={handleMealAdded}
          trigger={
            <Button className="flex-1 bg-green-500 hover:bg-green-600 text-white rounded-full h-12 text-base font-medium">
              <Camera className="w-5 h-5 mr-2" />
              Upload Food Photo
            </Button>
          }
        />

        <Button
          variant="ghost"
          size="sm"
          onClick={fetchTodayMeals}
          disabled={loading}
          className="h-12 w-12 p-0"
        >
          <RefreshCw className={`h-5 w-5 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {/* Recently Logged Meals */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">
            {(() => {
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              const compareDate = selectedDate ? new Date(selectedDate) : today;
              compareDate.setHours(0, 0, 0, 0);
              return compareDate.getTime() !== today.getTime() ? "Meals" : "Today's Meals";
            })()}
          </h2>
          <span className="text-sm text-gray-500">
            {meals.length} {meals.length === 1 ? "meal" : "meals"}
          </span>
        </div>

        {loading && meals.length === 0 ? (
          <div className="text-center py-8 text-gray-500">Loading meals...</div>
        ) : meals.length === 0 ? (
          <Card className="bg-white rounded-xl shadow-sm border-2 border-dashed border-green-300">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">
                {(() => {
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const compareDate = selectedDate ? new Date(selectedDate) : today;
                  compareDate.setHours(0, 0, 0, 0);
                  return compareDate.getTime() !== today.getTime()
                    ? "No meals logged for this day"
                    : "No meals logged today";
                })()}
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                {(() => {
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const compareDate = selectedDate ? new Date(selectedDate) : today;
                  compareDate.setHours(0, 0, 0, 0);
                  return compareDate.getTime() !== today.getTime()
                    ? "No meals were logged on this date."
                    : "Start tracking your nutrition by adding your first meal!";
                })()}
              </p>
              <Dialog open={manualDialogOpen} onOpenChange={setManualDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-green-500 hover:bg-green-600 text-white rounded-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Meal Manually
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Meal Manually</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="meal-name">Meal Name</Label>
                      <Input
                        id="meal-name"
                        value={manualFormData.name}
                        onChange={(e) =>
                          setManualFormData({ ...manualFormData, name: e.target.value })
                        }
                        placeholder="e.g., Grilled Chicken Salad"
                      />
                    </div>
                    <div>
                      <Label htmlFor="meal-calories">Calories</Label>
                      <Input
                        id="meal-calories"
                        type="number"
                        value={manualFormData.calories}
                        onChange={(e) =>
                          setManualFormData({ ...manualFormData, calories: e.target.value })
                        }
                        placeholder="e.g., 450"
                      />
                    </div>
                    <div>
                      <Label htmlFor="meal-time">Time</Label>
                      <Input
                        id="meal-time"
                        type="time"
                        value={manualFormData.time}
                        onChange={(e) =>
                          setManualFormData({ ...manualFormData, time: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button
                      onClick={handleManualSubmit}
                      disabled={submitting}
                      className="bg-green-500 hover:bg-green-600"
                    >
                      {submitting ? "Adding..." : "Add Meal"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {mealOrder.map((mealType) => {
              const typeMeals = groupedMeals[mealType] || [];
              if (typeMeals.length === 0) return null;

              return (
                <div key={mealType} className="space-y-3">
                  <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
                    {mealType}
                  </h3>
                  {typeMeals.map((meal) => (
                    <Card key={meal.id} className="bg-white rounded-xl shadow-sm border-0">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                            <div className="w-12 h-12 bg-gray-300 rounded-lg"></div>
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold text-gray-800">{meal.name}</div>
                            <div className="text-sm font-semibold text-green-500">
                              {meal.calories} kcal
                            </div>
                          </div>
                          <div className="text-sm text-gray-500">{meal.time}</div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              );
            })}

            {/* Add Meal Button */}
            <Dialog open={manualDialogOpen} onOpenChange={setManualDialogOpen}>
              <DialogTrigger asChild>
                <Card className="bg-white rounded-xl shadow-sm border-2 border-dashed border-green-300 cursor-pointer hover:border-green-400 transition-colors">
                  <CardContent className="p-6 text-center">
                    <Button
                      variant="ghost"
                      className="bg-green-500 hover:bg-green-600 text-white rounded-full w-full"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Meal Manually
                    </Button>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Meal Manually</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="meal-name">Meal Name</Label>
                    <Input
                      id="meal-name"
                      value={manualFormData.name}
                      onChange={(e) =>
                        setManualFormData({ ...manualFormData, name: e.target.value })
                      }
                      placeholder="e.g., Grilled Chicken Salad"
                    />
                  </div>
                  <div>
                    <Label htmlFor="meal-calories">Calories</Label>
                    <Input
                      id="meal-calories"
                      type="number"
                      value={manualFormData.calories}
                      onChange={(e) =>
                        setManualFormData({ ...manualFormData, calories: e.target.value })
                      }
                      placeholder="e.g., 450"
                    />
                  </div>
                  <div>
                    <Label htmlFor="meal-time">Time</Label>
                    <Input
                      id="meal-time"
                      type="time"
                      value={manualFormData.time}
                      onChange={(e) =>
                        setManualFormData({ ...manualFormData, time: e.target.value })
                      }
                    />
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button
                    onClick={handleManualSubmit}
                    disabled={submitting}
                    className="bg-green-500 hover:bg-green-600"
                  >
                    {submitting ? "Adding..." : "Add Meal"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>
    </div>
  );
}

