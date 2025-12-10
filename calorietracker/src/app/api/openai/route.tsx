import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
    const formData = await req.formData()
    const file = formData.get("image") as File

    if (!file) {
        return NextResponse.json({ error: "No image uploaded" }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const base64 = `data:${file.type};base64,${buffer.toString("base64")}`

    const prompt = `Analyze this food image and provide:
1. The name/description of the food (e.g., "Scrambled Eggs with Toast")
2. The estimated total calories

Respond in JSON format: {"name": "Food Name", "calories": 310}`

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            model: "gpt-4o",
            messages: [
                {
                    role: "user",
                    content: [
                        { type: "text", text: prompt },
                        { type: "image_url", image_url: { url: base64 } },
                    ],
                },
            ],
            max_tokens: 150,
        }),
    })

    const data = await res.json()
    const output = data.choices?.[0]?.message?.content?.trim()
    console.log("Full GPT response:", JSON.stringify(data, null, 2));

    if (!output) {
        console.error("GPT response error:", data);
        return NextResponse.json({ error: "No output from GPT" }, { status: 500 });
    }

    try {
        // Try to parse JSON response
        const parsed = JSON.parse(output);
        return NextResponse.json({ 
            name: parsed.name || "Unknown Food", 
            calories: parsed.calories || 0 
        });
    } catch {
        // Fallback: try to extract calories from text response
        const caloriesMatch = output.match(/\d+/);
        return NextResponse.json({ 
            name: "Food Item", 
            calories: caloriesMatch ? parseInt(caloriesMatch[0]) : 0 
        });
    }
}
