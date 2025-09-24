// "use client";

// import { useState } from 'react';
// import { Button } from "@/components/ui/button";
// import { auth, db } from "../firebase/firebaseConfig"
// import { addDoc, collection, Timestamp } from 'firebase/firestore'; import {
//   Dialog,
//   DialogClose,
//   DialogContent,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
// } from "@/components/ui/dialog"

// import { Checkbox } from "@/components/ui/checkbox"
// import { Label } from "@/components/ui/label"
// import { FirebaseError } from "firebase/app"; 

// export default function AddForm() {
//   const [time, setTime] = useState('');
//   const [photo, setPhoto] = useState<File | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [name, setName] = useState("");
//   const [saveToMealset, setSaveToMealset] = useState(false);



//   const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
//     if (e.target.files && e.target.files[0]) {
//       setPhoto(e.target.files[0]);
//     }
//   };

//   const handleSubmit = async () => {
//     const uid = auth.currentUser?.uid;
//     if (!uid) {
//       alert("You must be signed in.");
//       return;
//     }
//     if (!photo || !time) {
//       alert("Please provide both time and photo.");
//       return;
//     }

//     try {
//       setLoading(true);

//       const formData = new FormData();
//       formData.append("image", photo);

//       const res = await fetch("/api/openai", { method: "POST", body: formData });

//       if (!res.ok) {
//         const msg = await res.text();
//         throw new Error(`OpenAI API route failed (${res.status}): ${msg}`);
//       }

//       const data = await res.json();
//       if (!data?.calories) throw new Error("API did not return 'calories'.");

//       const estimatedCalories = Number(data.calories);

//       await addDoc(collection(db, "calorie_entries"), {
//         name,
//         calories: estimatedCalories,
//         time,
//         createdAt: Timestamp.now(),
//         uid,
//       });

//       if (saveToMealset) {
//         await addDoc(collection(db, "meal_sets"), {
//           uid,
//           name,
//           calories: estimatedCalories,
//           createdAt: Timestamp.now(),
//         });
//       }

//       alert(`Entry saved! Estimated: ${estimatedCalories} kcal`);
//       setTime("");
//       setPhoto(null);
//     } catch (error: unknown) {
//       if (error instanceof FirebaseError) {
//         console.error("Firebase error:", error);
//         alert(error.message);
//       } else if (error instanceof Error) {
//         console.error("Error:", error);
//         alert(error.message);
//       } else {
//         console.error("Unknown error:", error);
//         alert("Something went wrong.");
//       }
//     } finally {
//       setLoading(false);
//     }
//   };


//   return (
//     <Dialog>
//       <DialogTrigger asChild>
//         <Button variant="outline">Add Intake</Button>
//       </DialogTrigger>
//       <DialogContent className="sm:max-w-[425px]">
//         <DialogHeader>
//           <DialogTitle>Add Intake</DialogTitle>
//         </DialogHeader>
//         <div className="text-black space-y-6">
//           <div className="border-2 border-black p-6 rounded-lg w-80 space-y-6">


//             <div className="border border-black p-3 rounded-md">
//               <label className="block text-sm">Name</label>
//               <input
//                 type="text"
//                 placeholder="Name"
//                 className="bg-white border-none outline-none text-black w-full"
//                 value={name}
//                 onChange={(e) => setName(e.target.value)}
//               />
//             </div>


//             <div className="border border-black p-3 rounded-md">
//               <label className="block text-sm">Time</label>
//               <input
//                 type="time"
//                 className="bg-white border-none outline-none text-black w-full"
//                 value={time}
//                 onChange={(e) => setTime(e.target.value)}
//               />
//             </div>

//             <div className="border border-black p-2 rounded-md text-center">
//               <label htmlFor="photo-upload" className="cursor-pointer">
//                 Insert Photo
//               </label>
//               <input
//                 id="photo-upload"
//                 type="file"
//                 accept="image/*"
//                 className="hidden"
//                 onChange={handlePhotoUpload}
//               />
//               {photo && <p className="text-xs mt-2">{photo.name}</p>}
//             </div>

//             <div className="flex items-center gap-3">
//               <Checkbox
//                 id="terms"
//                 checked={saveToMealset}
//                 onCheckedChange={(v) => setSaveToMealset(Boolean(v))}
//               />
//               <Label htmlFor="terms">Save into Mealset</Label>
//             </div>


//             <div>
//               <Button onClick={handleSubmit} disabled={loading}>
//                 {loading ? "Submitting..." : "Submit"}
//               </Button>
//             </div>
//           </div>
//         </div>




//         <DialogFooter>
//           <DialogClose asChild>
//             <Button variant="outline">Cancel</Button>
//           </DialogClose>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   )
// }

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { db } from "../firebase/firebaseConfig";
import { addDoc, collection, Timestamp } from "firebase/firestore";
import { useAuth } from "../firebase/authContext";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export default function AddForm() {
  const { user, loading } = useAuth(); 
  const [time, setTime] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [name, setName] = useState("");
  const [saveToMealset, setSaveToMealset] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setPhoto(e.target.files[0]);
  };

  const handleSubmit = async () => {
    if (loading) return;
    if (!user) {
      alert("You must be signed in.");
      return;
    }
    if (!photo || !time) {
      alert("Please provide both time and photo.");
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();
      formData.append("image", photo);
      const res = await fetch("/api/openai", { method: "POST", body: formData });
      if (!res.ok) throw new Error(await res.text());

      const { calories } = await res.json();

      await addDoc(collection(db, "calorie_entries"), {
        uid: user.uid,
        name,
        calories: Number(calories),
        time,
        createdAt: Timestamp.now(),
      });

      if (saveToMealset) {
        await addDoc(collection(db, "meal_sets"), {
          uid: user.uid,
          name,
          calories: Number(calories),
          createdAt: Timestamp.now(),
        });
      }

      alert(`Entry saved! Estimated: ${calories} kcal`);
      setTime("");
      setPhoto(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setSubmitting(false);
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
        </DialogHeader>

        <div className="space-y-6 text-black">
          <div className="border p-3 rounded-md">
            <label className="block text-sm">Name</label>
            <input
              className="w-full bg-white outline-none"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="border p-3 rounded-md">
            <label className="block text-sm">Time</label>
            <input
              type="time"
              className="w-full bg-white outline-none"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>

          <div className="border p-3 rounded-md text-center">
            <label htmlFor="photo-upload" className="cursor-pointer">Insert Photo</label>
            <input id="photo-upload" type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload}/>
            {photo && <p className="text-xs mt-2">{photo.name}</p>}
          </div>

          <div className="flex items-center gap-3">
            <Checkbox
              id="saveMealset"
              checked={saveToMealset}
              onCheckedChange={(v) => setSaveToMealset(Boolean(v))}
            />
            <Label htmlFor="saveMealset">Save into Mealset</Label>
          </div>

          <Button onClick={handleSubmit} disabled={submitting || loading}>
            {submitting ? "Submitting..." : "Submit"}
          </Button>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
