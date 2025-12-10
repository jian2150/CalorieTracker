"use client";

import React, { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { db } from "../firebase/firebaseConfig";
import { addDoc, collection, Timestamp } from "firebase/firestore";
import { useAuth } from "../firebase/authContext";
import { IconUpload, IconClipboard, IconPlus, IconRefresh } from "@tabler/icons-react";

interface AddFormProps {
  onSuccess?: () => void;
  trigger?: React.ReactNode;
}

export default function AddForm({ onSuccess, trigger }: AddFormProps = {}) {
  const { user, loading: authLoading } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [identifiedFood, setIdentifiedFood] = useState("");
  const [calories, setCalories] = useState("");
  const [mealType, setMealType] = useState("Breakfast");
  const [analyzing, setAnalyzing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  const analyzeImage = async (imageFile: File) => {
    if (!user) {
      alert("You must be signed in.");
      return;
    }

    try {
      setAnalyzing(true);
      const formData = new FormData();
      formData.append("image", imageFile);

      const res = await fetch("/api/openai", { method: "POST", body: formData });
      if (!res.ok) throw new Error(await res.text());

      const data = await res.json();
      setIdentifiedFood(data.name || data.calories ? "Food Item" : "");
      setCalories(data.calories?.toString() || "");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to analyze image");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFileSelect = (file: File) => {
    setPhoto(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    analyzeImage(file);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handlePaste = useCallback(async (e: ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf("image") !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          handleFileSelect(file);
        }
        break;
      }
    }
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      handleFileSelect(file);
    }
  };

  React.useEffect(() => {
    if (dialogOpen) {
      document.addEventListener("paste", handlePaste);
      return () => {
        document.removeEventListener("paste", handlePaste);
      };
    }
  }, [dialogOpen, handlePaste]);

  const handleLogFood = async () => {
    if (!user) {
      alert("You must be signed in.");
      return;
    }
    if (!photo || !identifiedFood || !calories) {
      alert("Please analyze an image first.");
      return;
    }

    try {
      setSubmitting(true);

      const currentTime = new Date();
      const timeString = `${currentTime.getHours().toString().padStart(2, "0")}:${currentTime.getMinutes().toString().padStart(2, "0")}`;

      await addDoc(collection(db, "calorie_entries"), {
        uid: user.uid,
        name: identifiedFood,
        calories: Number(calories),
        time: timeString,
        mealType: mealType,
        createdAt: Timestamp.now(),
      });

      alert(`Entry saved! ${identifiedFood} - ${calories} kcal`);
      
      // Reset form
      setPhoto(null);
      setPhotoPreview(null);
      setIdentifiedFood("");
      setCalories("");
      setMealType("Breakfast");
      setDialogOpen(false);

      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAnalyzeAnother = () => {
    setPhoto(null);
    setPhotoPreview(null);
    setIdentifiedFood("");
    setCalories("");
    setMealType("Breakfast");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <>
      {trigger && (
        <div onClick={() => setDialogOpen(true)} className="cursor-pointer w-full">
          {trigger}
        </div>
      )}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-5xl w-full p-0 bg-[#f5f7f5]">
        <div className="flex flex-col lg:flex-row gap-8 p-8">
          {/* Left Column - Analyze Your Meal */}
          <div className="flex-1 space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Analyze Your Meal</h1>
              <p className="text-gray-600">
                Upload or paste an image to get an estimated calorie count for your food.
              </p>
            </div>

            <div
              ref={dropZoneRef}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center cursor-pointer hover:border-gray-400 transition-colors bg-white"
              onClick={() => fileInputRef.current?.click()}
            >
              {photoPreview ? (
                <div className="space-y-4">
                  <img
                    src={photoPreview}
                    alt="Preview"
                    className="max-w-full max-h-64 mx-auto rounded-lg object-contain"
                  />
                  {analyzing && (
                    <p className="text-gray-600">Analyzing image...</p>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-xl font-semibold text-gray-700">
                    Drag & drop an image here
                  </p>
                  <p className="text-sm text-gray-500">
                    Or click the button below to select a file from your computer.
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-4">
              <Button
                onClick={() => fileInputRef.current?.click()}
                className="bg-green-500 hover:bg-green-600 text-white flex items-center gap-2"
                disabled={analyzing}
              >
                <IconUpload className="size-4" />
                Upload Image
              </Button>
              <Button
                variant="outline"
                className="border-gray-300 bg-white hover:bg-gray-50 flex items-center gap-2"
                onClick={() => {
                  navigator.clipboard.read().then((items) => {
                    for (const item of items) {
                      if (item.types.includes("image/png") || item.types.includes("image/jpeg")) {
                        item.getType("image/png").then((blob) => {
                          const file = new File([blob], "pasted-image.png", { type: "image/png" });
                          handleFileSelect(file);
                        });
                      }
                    }
                  });
                }}
              >
                <IconClipboard className="size-4" />
                Paste Image
              </Button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoUpload}
            />
          </div>

          {/* Right Column - Analysis Results */}
          <div className="flex-1">
            <Card className="border-gray-200 bg-white">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-gray-900">Analysis Results</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="identified-food" className="text-sm font-medium text-gray-700">
                    Identified Food
                  </Label>
                  <Input
                    id="identified-food"
                    value={identifiedFood}
                    onChange={(e) => setIdentifiedFood(e.target.value)}
                    placeholder="Scrambled Eggs with Toast"
                    className="w-full"
                    disabled={analyzing}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="calories" className="text-sm font-medium text-gray-700">
                    Calories (kcal)
                  </Label>
                  <Input
                    id="calories"
                    type="number"
                    value={calories}
                    onChange={(e) => setCalories(e.target.value)}
                    placeholder="310"
                    className="w-full"
                    disabled={analyzing}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="meal-type" className="text-sm font-medium text-gray-700">
                    Meal Type
                  </Label>
                  <Select value={mealType} onValueChange={setMealType} disabled={analyzing}>
                    <SelectTrigger id="meal-type" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Breakfast">Breakfast</SelectItem>
                      <SelectItem value="Lunch">Lunch</SelectItem>
                      <SelectItem value="Dinner">Dinner</SelectItem>
                      <SelectItem value="Snack">Snack</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button
                    onClick={handleLogFood}
                    disabled={submitting || authLoading || !identifiedFood || !calories}
                    className="bg-green-500 hover:bg-green-600 text-white flex items-center gap-2 flex-1"
                  >
                    <IconPlus className="size-4" />
                    {submitting ? "Logging..." : "Log Food"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleAnalyzeAnother}
                    disabled={analyzing || submitting}
                    className="border-gray-300 bg-white hover:bg-gray-50 flex items-center gap-2"
                  >
                    <IconRefresh className="size-4" />
                    Analyze Another
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
