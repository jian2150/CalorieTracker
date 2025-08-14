import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
    const formData = await req.formData()
    const file = formData.get("image") as File

    if (!file) {
        return NextResponse.json({ error: "No image uploaded" }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const base64 = `data:${file.type};base64,${buffer.toString("base64")}`

    const prompt = `Estimate the total calories in the image. Reply with only the number of calories (just a number, no text).`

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
            max_tokens: 10,
        }),
    })

    const data = await res.json()
    const output = data.choices?.[0]?.message?.content?.trim()
    console.log("Full GPT response:", JSON.stringify(data, null, 2));

    if (!output) {
        console.error("GPT response error:", data);
        return NextResponse.json({ error: "No output from GPT" }, { status: 500 });
    }

    return NextResponse.json({ calories: output })
}
