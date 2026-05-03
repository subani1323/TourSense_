import { TourSenseData, Hotel, HotelFilter } from "../types";

const BACKEND_URL = "http://localhost:5001/api/gemini";

const callGemini = async (prompt: string): Promise<string> => {
  const res = await fetch(BACKEND_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prompt }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Gemini backend error");
  }

  return data.text;
};

const getWikipediaImage = async (query: string): Promise<string | null> => {
  try {
    const searchRes = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&list=search&srsearch=${encodeURIComponent(
        query
      )}&srlimit=3`
    );

    const searchData = await searchRes.json();

    if (searchData.query.search && searchData.query.search.length > 0) {
      for (const result of searchData.query.search) {
        const pageId = result.pageid;

        const imgRes = await fetch(
          `https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageimages&pithumbsize=1200&pageids=${pageId}`
        );

        const imgData = await imgRes.json();
        const page = imgData.query.pages[pageId];

        if (page && page.thumbnail) {
          return page.thumbnail.source;
        }
      }
    }

    return null;
  } catch {
    return null;
  }
};

export const generateLiveImage = async (
  location: string,
  weather: string,
  description: string
): Promise<string | null> => {
  console.log(location, weather, description);
  return null;
};

export const analyzeLocation = async (
  location: string
): Promise<TourSenseData> => {
  const now = new Date();

  const currentTimeString = now.toLocaleString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const todayDateString = now.toISOString().split("T")[0];

  const prompt = `
Target Location: "${location}, Sri Lanka"
TODAY'S DATE: ${todayDateString}

INSTRUCTIONS:
1. Use real-time knowledge where possible.
2. Create a "Sense-Flow" Itinerary of 3 stops starting from this location, optimized for current conditions.
3. VALIDATION: Check if the provided location exists and is in Sri Lanka. If the location is gibberish, non-existent, or clearly not a place in Sri Lanka, return a JSON object with ONLY an "error" field:
{ "error": "Invalid destination. Please search for a location in Sri Lanka." }

Return ONLY valid JSON. Do not add markdown.

JSON RESPONSE FORMAT:
{
  "locationName": "string",
  "experienceScore": number,
  "scoreReasoning": [
    {
      "factor": "string",
      "impact": number,
      "description": "string"
    }
  ],
  "crowdLevel": {
    "current": "Quiet" | "Moderate" | "Busy" | "Jam-packed",
    "trend": [
      {
        "time": "string",
        "level": number
      }
    ],
    "predictionText": "string"
  },
  "weather": {
    "condition": "string",
    "temperature": number,
    "rainChance": number,
    "uvIndex": number,
    "windSpeed": "string",
    "description": "string"
  },
  "hazards": [
    {
      "type": "string",
      "severity": "low" | "medium" | "high" | "critical",
      "message": "string"
    }
  ],
  "floodInfo": {
    "status": "Normal" | "Alert" | "Minor Flood" | "Major Flood",
    "basinName": "string",
    "waterLevel": "string",
    "trend": "Rising" | "Falling" | "Stable"
  },
  "access": {
    "travelTime": "string",
    "parkingLikelihood": "High" | "Medium" | "Low",
    "queueTime": "string",
    "notes": "string"
  },
  "alternatives": [
    {
      "name": "string",
      "score": number,
      "reason": "string"
    }
  ],
  "itinerary": [
    {
      "time": "string",
      "location": "string",
      "activity": "string",
      "tip": "string"
    }
  ]
}
`;

  try {
    const wikiImgPromise = getWikipediaImage(location + " Sri Lanka");

    const rawText = await callGemini(prompt);

    const sanitizedText = rawText.replace(/:\s*\+([0-9.]+)/g, ": $1");

    const firstBrace = sanitizedText.indexOf("{");
    const lastBrace = sanitizedText.lastIndexOf("}");

    const jsonText = sanitizedText.substring(firstBrace, lastBrace + 1);
    const parsedData = JSON.parse(jsonText);

    if (parsedData.error) {
      throw new Error("INVALID");
    }

    const resultData = parsedData as TourSenseData;
    resultData.timestamp = currentTimeString;

    const wikiImg = await wikiImgPromise;

    resultData.imageUrl =
      wikiImg ||
      `https://image.pollinations.ai/prompt/scenic%20photography%20of%20${encodeURIComponent(
        resultData.locationName
      )}%20Sri%20Lanka?width=1200&height=600&seed=${Math.floor(
        Math.random() * 10000
      )}`;

    resultData.groundingSources = [];

    return resultData;
  } catch (error) {
    throw error;
  }
};

export const findHotels = async (
  location: string,
  filter: HotelFilter
): Promise<Hotel[]> => {
  const prompt = `
Search for 3 real, high-quality hotels in "${location}, Sri Lanka" for "${filter.budget}" budget.

Return ONLY valid JSON. Do not add markdown.

JSON format:
[
  {
    "name": "string",
    "rating": number,
    "priceRange": "string",
    "description": "string",
    "amenities": ["string"],
    "address": "string",
    "mapsUri": "string"
  }
]
`;

  try {
    const rawText = await callGemini(prompt);
    const sanitizedText = rawText.replace(/:\s*\+([0-9.]+)/g, ": $1");

    const firstBracket = sanitizedText.indexOf("[");
    const lastBracket = sanitizedText.lastIndexOf("]");

    const hotels = JSON.parse(
      sanitizedText.substring(firstBracket, lastBracket + 1)
    ) as Hotel[];

    return hotels;
  } catch (error) {
    console.error("Hotel search error:", error);
    return [];
  }
};

export const findPoliceStations = async (
  location: string
): Promise<any[]> => {
  const prompt = `
Search for the 3 nearest police stations to "${location}, Sri Lanka".
Focus on active, reachable stations.

Return ONLY valid JSON. Do not add markdown.

JSON RESPONSE FORMAT:
[
  {
    "name": "Full Station Name",
    "address": "Verified physical address",
    "phone": "Direct contact number if available",
    "distance": "Estimated distance from ${location} center"
  }
]
`;

  try {
    const rawText = await callGemini(prompt);
    let sanitizedText = rawText.replace(/:\s*\+([0-9.]+)/g, ": $1");

    const start = sanitizedText.indexOf("[");
    const end = sanitizedText.lastIndexOf("]");

    if (start !== -1 && end !== -1) {
      sanitizedText = sanitizedText.substring(start, end + 1);
    }

    return JSON.parse(sanitizedText);
  } catch (error) {
    console.error("Police search error:", error);
    return [];
  }
};

export const sendChatMessage = async (message: string): Promise<string> => {
  const prompt = `
You are "TourSense AI". Provide helpful travel and safety advice for Sri Lanka.

User message:
${message}
`;

  try {
    const response = await callGemini(prompt);
    return response || "Error.";
  } catch (error) {
    console.error("Chat error:", error);
    return "Error.";
  }
};