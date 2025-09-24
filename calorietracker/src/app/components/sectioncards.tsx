// "use client";

// import { useEffect, useState } from "react";
// import { auth, db } from "../firebase/firebaseConfig";
// import {
//   collection,
//   getDocs,
//   query,
//   where,
//   orderBy,
//   Timestamp as FBTimestamp,
//   Timestamp,
//   doc,
//   deleteDoc,
//   updateDoc,
//   addDoc,
// } from "firebase/firestore";
// import {
//   Card,
//   CardHeader,
//   CardTitle,
//   CardContent,
//   CardFooter,
// } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogFooter,
// } from "@/components/ui/dialog";
// import { Input } from "@/components/ui/input";

// interface MealSet {
//   id: string;
//   name: string;
//   calories: number;
//   createdAt?: FBTimestamp;
//   uid: string;
// }

// export default function MealSetList() {
//   const [mealSets, setMealSets] = useState<MealSet[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [open, setOpen] = useState(false);
//   const [editId, setEditId] = useState<string | null>(null);
//   const [editName, setEditName] = useState("");
//   const [editCalories, setEditCalories] = useState<string>("");
//   const [applyingId, setApplyingId] = useState<string | null>(null);

//   const fetchMealSets = async () => {
//     const uid = auth.currentUser?.uid;
//     if (!uid) {
//       setMealSets([]);
//       setLoading(false);
//       return;
//     }

//     const q = query(
//       collection(db, "meal_sets"),
//       where("uid", "==", uid),
//       orderBy("createdAt", "desc")
//     );

//     const snap = await getDocs(q);
//     const data: MealSet[] = snap.docs.map((d) => ({
//       id: d.id,
//       ...(d.data() as Omit<MealSet, "id">),
//     }));
//     setMealSets(data);
//     setLoading(false);
//   };

//   useEffect(() => {
//     fetchMealSets();
//   }, []);

//   const fmtDate = (ts?: FBTimestamp) =>
//     ts ? ts.toDate().toLocaleDateString() : "No date";

//   const onDelete = async (id: string) => {
//     if (!window.confirm("Delete this meal set?")) return;
//     await deleteDoc(doc(db, "meal_sets", id));
//     setMealSets((prev) => prev.filter((m) => m.id !== id));
//   };

//   const onOpenEdit = (m: MealSet) => {
//     setEditId(m.id);
//     setEditName(m.name || "");
//     setEditCalories(String(m.calories ?? ""));
//     setOpen(true);
//   };

//   const onSaveEdit = async () => {
//     if (!editId) return;
//     const cal = Number(editCalories);
//     if (Number.isNaN(cal)) {
//       alert("Calories must be a number.");
//       return;
//     }
//     await updateDoc(doc(db, "meal_sets", editId), {
//       name: editName,
//       calories: cal,
//     });
//     setMealSets((prev) =>
//       prev.map((m) => (m.id === editId ? { ...m, name: editName, calories: cal } : m))
//     );
//     setOpen(false);
//   };

//   const onApply = async (meal: MealSet) => {
//     const uid = auth.currentUser?.uid;
//     if (!uid) {
//       alert("You must be signed in.");
//       return;
//     }
//     try {
//       setApplyingId(meal.id);
//       await addDoc(collection(db, "calorie_entries"), {
//         name: meal.name ?? "Untitled",
//         calories: meal.calories,
//         createdAt: Timestamp.now(),
//         uid,
//       });
//       alert("Applied: new calorie entry created.");
//     } catch (e) {
//       console.error("Apply error:", e);
//       alert("Failed to apply meal set.");
//     } finally {
//       setApplyingId(null);
//     }
//   };

//   if (loading) {
//     return (
//       <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
//         {[...Array(3)].map((_, i) => (
//           <Card key={i} className="border animate-pulse">
//             <CardHeader>
//               <div className="h-5 w-32 bg-muted rounded" />
//             </CardHeader>
//             <CardContent>
//               <div className="h-4 w-24 bg-muted rounded" />
//               <div className="h-6 w-20 bg-muted rounded mt-3" />
//             </CardContent>
//           </Card>
//         ))}
//       </div>
//     );
//   }

//   if (!mealSets.length) {
//     return <div className="text-sm text-muted-foreground px-4">No meal sets yet.</div>;
//   }

//   return (
//     <>
//       <div className="grid grid-cols-1 gap-4 px-4 sm:grid-cols-2 lg:grid-cols-3">
//         {mealSets.map((meal) => (
//           <Card key={meal.id} className="@container/card shadow-sm border">
//             <CardHeader className="pb-2">
//               <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
//                 {meal.name || "Untitled"}
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="pt-0">
//               <p className="text-sm text-muted-foreground">{fmtDate(meal.createdAt)}</p>
//               <p className="mt-2 font-bold">{meal.calories} kcal</p>
//             </CardContent>
//             <CardFooter className="pt-2 flex gap-2">
//               <Button
//                 size="sm"
//                 onClick={() => onApply(meal)}
//                 disabled={applyingId === meal.id}
//               >
//                 {applyingId === meal.id ? "Applying..." : "Apply"}
//               </Button>
//               <Button size="sm" variant="outline" onClick={() => onOpenEdit(meal)}>
//                 Edit
//               </Button>
//               <Button size="sm" variant="destructive" onClick={() => onDelete(meal.id)}>
//                 Delete
//               </Button>
//             </CardFooter>
//           </Card>
//         ))}
//       </div>

//       <Dialog open={open} onOpenChange={setOpen}>
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>Edit Meal Set</DialogTitle>
//           </DialogHeader>
//           <div className="space-y-4">
//             <div>
//               <label className="text-sm block mb-1">Name</label>
//               <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
//             </div>
//             <div>
//               <label className="text-sm block mb-1">Calories</label>
//               <Input
//                 type="number"
//                 value={editCalories}
//                 onChange={(e) => setEditCalories(e.target.value)}
//               />
//             </div>
//           </div>
//           <DialogFooter>
//             <Button variant="outline" onClick={() => setOpen(false)}>
//               Cancel
//             </Button>
//             <Button onClick={onSaveEdit}>Save</Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>
//     </>
//   );
// }

"use client";

import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp as FBTimestamp,
  Timestamp,
  doc,
  deleteDoc,
  updateDoc,
  addDoc,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { useAuth } from "../firebase/authContext";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface MealSet {
  id: string;
  name: string;
  calories: number;
  createdAt?: FBTimestamp;
  uid: string;
}

export default function MealSetList() {
  const { user, loading: authLoading } = useAuth(); // <-- from context
  const [mealSets, setMealSets] = useState<MealSet[]>([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editCalories, setEditCalories] = useState<string>("");
  const [applyingId, setApplyingId] = useState<string | null>(null);

  const fetchMealSets = async (uid: string) => {
    setLoading(true);
    const q = query(
      collection(db, "meal_sets"),
      where("uid", "==", uid),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    const data: MealSet[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<MealSet, "id">),
    }));
    setMealSets(data);
    setLoading(false);
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setMealSets([]);
      setLoading(false);
      return;
    }
    fetchMealSets(user.uid);
  }, [authLoading, user?.uid]);

  const fmtDate = (ts?: FBTimestamp) =>
    ts ? ts.toDate().toLocaleDateString() : "No date";

  const onDelete = async (id: string) => {
    if (!window.confirm("Delete this meal set?")) return;
    await deleteDoc(doc(db, "meal_sets", id));
    setMealSets((prev) => prev.filter((m) => m.id !== id));
  };

  const onOpenEdit = (m: MealSet) => {
    setEditId(m.id);
    setEditName(m.name || "");
    setEditCalories(String(m.calories ?? ""));
    setOpen(true);
  };

  const onSaveEdit = async () => {
    if (!editId) return;
    const cal = Number(editCalories);
    if (Number.isNaN(cal)) {
      alert("Calories must be a number.");
      return;
    }
    await updateDoc(doc(db, "meal_sets", editId), {
      name: editName,
      calories: cal,
    });
    setMealSets((prev) =>
      prev.map((m) => (m.id === editId ? { ...m, name: editName, calories: cal } : m))
    );
    setOpen(false);
  };

  const onApply = async (meal: MealSet) => {
    if (!user) {
      alert("You must be signed in.");
      return;
    }
    try {
      setApplyingId(meal.id);
      await addDoc(collection(db, "calorie_entries"), {
        name: meal.name ?? "Untitled",
        calories: meal.calories,
        createdAt: Timestamp.now(),
        uid: user.uid,
      });
      alert("Applied: new calorie entry created.");
    } catch (e) {
      console.error("Apply error:", e);
      alert("Failed to apply meal set.");
    } finally {
      setApplyingId(null);
    }
  };

  // Auth still resolving
  if (authLoading) {
    return (
      <div className="text-sm text-muted-foreground px-4">
        Checking your session…
      </div>
    );
  }

  // Data loading shimmer
  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="border animate-pulse">
            <CardHeader>
              <div className="h-5 w-32 bg-muted rounded" />
            </CardHeader>
            <CardContent>
              <div className="h-4 w-24 bg-muted rounded" />
              <div className="h-6 w-20 bg-muted rounded mt-3" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-sm text-muted-foreground px-4">
        Please sign in to view your meal sets.
      </div>
    );
  }

  if (!mealSets.length) {
    return (
      <div className="text-sm text-muted-foreground px-4">
        No meal sets yet.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 px-4 sm:grid-cols-2 lg:grid-cols-3">
        {mealSets.map((meal) => (
          <Card key={meal.id} className="@container/card shadow-sm border">
            <CardHeader className="pb-2">
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {meal.name || "Untitled"}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-sm text-muted-foreground">{fmtDate(meal.createdAt)}</p>
              <p className="mt-2 font-bold">{meal.calories} kcal</p>
            </CardContent>
            <CardFooter className="pt-2 flex gap-2">
              <Button
                size="sm"
                onClick={() => onApply(meal)}
                disabled={applyingId === meal.id}
              >
                {applyingId === meal.id ? "Applying..." : "Apply"}
              </Button>
              <Button size="sm" variant="outline" onClick={() => onOpenEdit(meal)}>
                Edit
              </Button>
              <Button size="sm" variant="destructive" onClick={() => onDelete(meal.id)}>
                Delete
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Meal Set</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm block mb-1">Name</label>
              <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
            </div>
            <div>
              <label className="text-sm block mb-1">Calories</label>
              <Input
                type="number"
                value={editCalories}
                onChange={(e) => setEditCalories(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={onSaveEdit}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
