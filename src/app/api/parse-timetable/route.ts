import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

// Force dynamic rendering - this route processes formData
export const dynamic = 'force-dynamic';

export interface ParsedClass {
    courseName: string;
    day: string;
    startTime: string;
    endTime: string;
    roomNumber?: string;
    type: 'L' | 'T' | 'P';
}

export interface ParsedTimetable {
    classes: ParsedClass[];
    error?: string;
}

const PROMPT = `You are analyzing a student timetable/schedule image from an educational institution portal.

Extract ALL classes shown in the timetable and return them as a JSON array. For each class entry, provide:
- courseName: The full course name (e.g., "Network Security", "Compiler Design", "Statistics and Data Ana")
- day: The day of the week in lowercase (monday, tuesday, wednesday, thursday, friday, saturday, sunday)
- startTime: Start time in 24-hour format "HH:MM" (e.g., "08:00", "11:00")
- endTime: End time in 24-hour format "HH:MM" (e.g., "09:55", "12:55")
- roomNumber: The room/venue number if shown (e.g., "11118", "4003", "10002(LAB)")
- type: "L" for Lecture, "T" for Tutorial, "P" for Practical/Lab. Infer from the course name - if it contains "Lab" it's "P", otherwise default to "L"

IMPORTANT:
- Look at the column headers for day names (MON, TUE, WED, THU, FRI, SAT, SUN or full names with dates)
- Look at the row headers for time slots
- Each colored block represents a class - extract ALL of them
- Return ONLY valid JSON, no additional text or markdown

Return format:
{
  "classes": [
    {
      "courseName": "Network Security Lab",
      "day": "wednesday",
      "startTime": "08:00",
      "endTime": "09:55",
      "roomNumber": "10002(LAB)",
      "type": "P"
    }
  ]
}`;

export async function POST(request: NextRequest) {
    try {
        const apiKey = process.env.GOOGLE_AI_API_KEY;

        if (!apiKey) {
            return NextResponse.json(
                { error: 'GOOGLE_AI_API_KEY not configured' },
                { status: 500 }
            );
        }

        const formData = await request.formData();
        const imageFile = formData.get('image') as File | null;

        if (!imageFile) {
            return NextResponse.json(
                { error: 'No image provided' },
                { status: 400 }
            );
        }

        // Convert file to base64
        const bytes = await imageFile.arrayBuffer();
        const base64Data = Buffer.from(bytes).toString('base64');
        const mimeType = imageFile.type || 'image/jpeg';

        // Initialize Gemini client
        const ai = new GoogleGenAI({ apiKey });

        // Call Gemini Vision API
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [
                {
                    inlineData: {
                        mimeType: mimeType,
                        data: base64Data,
                    },
                },
                { text: PROMPT },
            ],
        });

        const responseText = response.text || '';

        // Parse the JSON response
        let parsedTimetable: ParsedTimetable;
        try {
            // Clean up the response - remove markdown code blocks if present
            let jsonText = responseText.trim();
            if (jsonText.startsWith('```json')) {
                jsonText = jsonText.slice(7);
            }
            if (jsonText.startsWith('```')) {
                jsonText = jsonText.slice(3);
            }
            if (jsonText.endsWith('```')) {
                jsonText = jsonText.slice(0, -3);
            }
            jsonText = jsonText.trim();

            parsedTimetable = JSON.parse(jsonText);
        } catch (parseError) {
            console.error('Failed to parse Gemini response:', responseText);
            return NextResponse.json(
                {
                    error: 'Failed to parse timetable from image. Please try a clearer image.',
                    rawResponse: responseText
                },
                { status: 422 }
            );
        }

        return NextResponse.json(parsedTimetable);

    } catch (error: any) {
        console.error('Error processing timetable:', error);

        // Handle rate limit errors
        if (error?.status === 429 || error?.message?.includes('429') || error?.message?.includes('quota')) {
            return NextResponse.json(
                { error: 'Rate limit reached. Please wait 30 seconds and try again.' },
                { status: 429 }
            );
        }

        return NextResponse.json(
            { error: 'Failed to process timetable image. Please try again.' },
            { status: 500 }
        );
    }
}
