"use client";

import {
    CircularProgressbarWithChildren,
    buildStyles,
} from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { useState } from "react";

export function CalorieGauge() {
    const [currentCaloriesInput, setCurrentCaloriesInput] = useState("0");
    const [maxCalories, setMaxCalories] = useState(2800);

    const currentCalories = parseInt(currentCaloriesInput) || 0;
    const percentage =
        maxCalories > 0 ? Math.min((currentCalories / maxCalories) * 100, 100) : 0;

    const getColorFromPercentage = (percent: number) => {
        const hue = (1 - percent / 100) * 120;
        return `hsl(${hue}, 100%, 45%)`;
    };

    const handleCurrentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value;

        // Allow empty string or valid number
        if (/^\d*$/.test(raw)) {
            const cleaned = raw.replace(/^0+(?=\d)/, "");
            setCurrentCaloriesInput(cleaned === "" ? "0" : cleaned);
        }
    };

    const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseInt(e.target.value);
        setMaxCalories(isNaN(val) || val <= 0 ? 1 : val);
    };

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

            <div className="flex flex-col items-center gap-4">
                <div className="flex flex-col items-center gap-10 mt-12">
                    <label htmlFor="currentCalories" className="text-sm font-medium gap-1">
                        Current Intake
                    </label>
                    <input
                        id="currentCalories" 
                        type="number"
                        value={currentCaloriesInput}
                        onChange={handleCurrentChange}
                        placeholder="e.g. 1600"
                        className="w-40 px-3 py-1.5 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>
                <div className="flex flex-col items-center">
                    <label htmlFor="maxCalories" className="text-sm font-medium mb-1">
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
            </div>
        </div>
    );
}


// "use client";

// import {
//   CircularProgressbarWithChildren,
//   buildStyles,
// } from "react-circular-progressbar";
// import "react-circular-progressbar/dist/styles.css";
// import { useState } from "react";

// export function CalorieGauge() {
//   const [currentCalories, setCurrentCalories] = useState(0);
//   const [maxCalories, setMaxCalories] = useState(2800);

//   const percentage = maxCalories > 0
//     ? Math.min((currentCalories / maxCalories) * 100, 100)
//     : 0;

//   const getColorFromPercentage = (percent: number) => {
//     const hue = (1 - percent / 100) * 120; // green to red
//     return `hsl(${hue}, 100%, 45%)`;
//   };

//   const handleCalorieChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const val = parseInt(e.target.value.replace(/^0+(?=\d)/, ""));
//     setCurrentCalories(isNaN(val) ? 0 : val);
//   };

//   const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const val = parseInt(e.target.value.replace(/^0+(?=\d)/, ""));
//     setMaxCalories(isNaN(val) || val <= 0 ? 1 : val);
//   };

//   return (
//     <div className="w-full max-w-md mx-auto space-y-6">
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
//             <p className="text-sm text-muted-foreground">Calories</p>
//             <p className="text-lg font-bold">
//               {currentCalories} / {maxCalories} kcal
//             </p>
//           </div>
//         </CircularProgressbarWithChildren>
//       </div>

//       <div className="flex flex-col items-center gap-4">
//         <div className="flex flex-col items-center">
//           <label htmlFor="current" className="text-sm font-medium mb-1">
//             Current Calories
//           </label>
//           <input
//             id="current"
//             type="number"
//             value={currentCalories === 0 ? "" : currentCalories}
//             onChange={handleCalorieChange}
//             placeholder="e.g. 1500"
//             className="w-40 px-3 py-1.5 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
//           />
//         </div>

//         <div className="flex flex-col items-center">
//           <label htmlFor="max" className="text-sm font-medium mb-1">
//             Max Calories
//           </label>
//           <input
//             id="max"
//             type="number"
//             value={maxCalories}
//             onChange={handleMaxChange}
//             placeholder="e.g. 2800"
//             className="w-40 px-3 py-1.5 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
//           />
//         </div>
//       </div>
//     </div>
//   );
// }
