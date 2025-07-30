  "use client";

  import { useState } from 'react';
  import { Button } from "@/components/ui/button";
  import { auth, db } from "../firebase/firebaseConfig"
  import { addDoc, collection, Timestamp } from 'firebase/firestore';

  import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from "@/components/ui/dialog"
  import { Input } from "@/components/ui/input"
  import { Label } from "@/components/ui/label"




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
    // const handleSubmit = async () => {
    //   if (!calories || !time) {
    //     alert("Please enter both time and calories.");
    //     return;
    //   }

    //   try {
    //     setLoading(true);

    //     await addDoc(collection(db, "calorie_entries"), {
    //       calories: Number(calories),
    //       time,
    //       createdAt: Timestamp.now(),
    //       uid: auth.currentUser?.uid
    //     });

    //     alert("Calorie entry added!");
    //     setCalories('');
    //     setTime('');
    //     setPhoto(null);
    //   } catch (error) {
    //     console.error("Error adding calorie entry:", error);
    //     alert("Failed to save data.");
    //   } finally {
    //     setLoading(false);
    //   }
    // };
    const handleSubmit = async () => {
  if (!photo || !time) {
    alert("Please provide both time and photo.");
    return;
  }

  try {
    setLoading(true);

    const formData = new FormData();
    formData.append("image", photo);

    const res = await fetch("/api/estimate-calories", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    if (!res.ok || !data.calories) {
      throw new Error(data.error || "Failed to estimate calories.");
    }

    const estimatedCalories = Number(data.calories);

    await addDoc(collection(db, "calorie_entries"), {
      calories: estimatedCalories,
      time,
      createdAt: Timestamp.now(),
      uid: auth.currentUser?.uid,
    });

    alert(`Entry saved! Estimated: ${estimatedCalories} kcal`);

    setCalories(estimatedCalories.toString()); // optional: keep it in state
    setTime('');
    setPhoto(null);
  } catch (error) {
    console.error("Error adding calorie entry:", error);
    alert("Something went wrong.");
  } finally {
    setLoading(false);
  }
};



  return (
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Add Intake</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            
            
            
            <DialogHeader>
              <DialogTitle>Add Intake</DialogTitle>
              {/* <DialogDescription>
                Make changes to your profile here. Click save when you&apos;re
                done.
              </DialogDescription> */}
            </DialogHeader>



            {/* <div className="grid gap-4">
              <div className="grid gap-3">
                <Label htmlFor="name-1">Name</Label>
                <Input id="name-1" name="name" defaultValue="Pedro Duarte" />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="username-1">Username</Label>
                <Input id="username-1" name="username" defaultValue="@peduarte" />
              </div>
            </div> */}



          
<div className="text-black space-y-6">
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

          {/* <div className="border border-black p-3 rounded-md">
            <label className="block text-sm">Calorie Amount</label>
            <input
              type="number"
              className="bg-white border-none outline-none text-black w-full"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
            />
          </div> */}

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




      <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
      </Dialog>
    )
  }