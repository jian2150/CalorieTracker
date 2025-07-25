"use client";

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { auth, db } from "../firebase/firebaseConfig"
import { addDoc, collection, Timestamp } from 'firebase/firestore';



export default function AddForm() {
  const [time, setTime] = useState('');
  const [calories, setCalories] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  // const user = auth.currentUser;


  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPhoto(e.target.files[0]);
    }
  };
  const handleSubmit = async () => {
    if (!calories || !time) {
      alert("Please enter both time and calories.");
      return;
    }

    try {
      setLoading(true);

      await addDoc(collection(db, "calorie_entries"), {
        calories: Number(calories),
        time,
        createdAt: Timestamp.now(),
        uid: auth.currentUser?.uid
      });

      alert("Calorie entry added!");
      setCalories('');
      setTime('');
      setPhoto(null);
    } catch (error) {
      console.error("Error adding calorie entry:", error);
      alert("Failed to save data.");
    } finally {
      setLoading(false);
    }
  };


 return (
    <div className="min-h-screen bg-white text-black flex items-center justify-center">
      <div className="border-2 border-black p-6 rounded-lg w-80 space-y-6">
        <div className="border border-black p-3 rounded-md">
          <label className="block text-sm">Time</label>
          <input
            type="time"
            className="bg-white border-none outline-none text-black w-full"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>

        <div className="border border-black p-3 rounded-md">
          <label className="block text-sm">Calorie Amount</label>
          <input
            type="number"
            className="bg-white border-none outline-none text-black w-full"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
          />
        </div>

        <div>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? "Submitting..." : "Submit"}
          </Button>
        </div>

        <div className="border border-black p-2 rounded-md text-center">
          <label htmlFor="photo-upload" className="cursor-pointer">
            Insert Photo
          </label>
          <input
            id="photo-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhotoUpload}
          />
          {photo && <p className="text-xs mt-2">{photo.name}</p>}
        </div>
      </div>
    </div>
  );
}