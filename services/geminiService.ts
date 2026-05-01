
import { GoogleGenAI, Chat, Modality, Type } from "@google/genai";
import { TourSenseData, Hotel, HotelFilter } from "../types";

const geminiApiKey = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim();
if (!geminiApiKey) {
  throw new Error(
    "Add VITE_GEMINI_API_KEY to your .env file. The Gemini client needs a key in the browser.",
  );
}
const ai = new GoogleGenAI({ apiKey: geminiApiKey });

const getWikipediaImage = async (query: string): Promise<string | null> => {
  try {
    const searchRes = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&list=search&srsearch=${encodeURIComponent(query)}&srlimit=3`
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
        if (page && page.thumbnail) return page.thumbnail.source;
      }
    }
    return null;
  } catch (error) {
    return null;
  }
};

const getCoordinates = async (location: string) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(location)}&format=json&limit=1`,
      { headers: { 'User-Agent': 'TourSenseApp/1.0' } }
    );
    const data = await response.json();
    if (data && data.length > 0) return { lat: data[0].lat, lon: data[0].lon, displayName: data[0].display_name };
    return null;
  } catch (error) {
    return null;
  }
};

export const generateLiveImage = async (location: string, weather: string, description: string): Promise<string | null> => {
  try {
    const prompt = `A realistic, high-quality cinematic photograph of ${location}, Sri Lanka. 
    The current weather is ${weather} (${description}). 
    The image should look like a professional, recent travel photograph taken today. 
    Ensure the lighting and atmosphere match the described weather perfectly.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: [{ text: prompt }],
      config: {
        imageConfig: {
          aspectRatio: "16:9",
        },
      },
    });

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error) {
    console.error("Image generation error:", error);
    return null;
  }
};

export const analyzeLocation = async (location: string): Promise<TourSenseData> => {
  const now = new Date();
  const currentTimeString = now.toLocaleString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  const todayDateString = now.toISOString().split('T')[0]; 

  const prompt = `
    Target Location: "${location}, Sri Lanka"
    TODAY'S DATE: ${todayDateString}
    
    INSTRUCTIONS:
    1. Use googleSearch for real-time alerts and news.
    2. Create a "Sense-Flow" Itinerary of 3 stops starting from this location, optimized for current conditions.
    3. VALIDATION: Check if the provided location exists and is in Sri Lanka. If the location is gibberish, non-existent, or clearly not a place in Sri Lanka, return a JSON object with ONLY an "error" field: { "error": "Invalid destination. Please search for a location in Sri Lanka." }
    
    JSON RESPONSE FORMAT:
    {
      "locationName": "string",
      "experienceScore": number,
      "scoreReasoning": [ { "factor": "string", "impact": number, "description": "string" } ],
      "crowdLevel": {
        "current": "Quiet" | "Moderate" | "Busy" | "Jam-packed",
        "trend": [ { "time": "string", "level": number } ], 
        "predictionText": "string"
      },
      "weather": { "condition": "string", "temperature": number, "rainChance": number, "uvIndex": number, "windSpeed": "string", "description": "string" },
      "hazards": [ { "type": "string", "severity": "low"|"medium"|"high"|"critical", "message": "string" } ],
      "floodInfo": { "status": "Normal"|"Alert"|"Minor Flood"|"Major Flood", "basinName": "string", "waterLevel": "string", "trend": "Rising"|"Falling"|"Stable" },
      "access": { "travelTime": "string", "parkingLikelihood": "High"|"Medium"|"Low", "queueTime": "string", "notes": "string" },
      "alternatives": [ { "name": "string", "score": number, "reason": "string" } ],
      "itinerary": [ { "time": "string", "location": "string", "activity": "string", "tip": "string" } ]
    }
  `;

  try {
    // Start Wikipedia search in parallel with Gemini analysis to save time
    const wikiImgPromise = getWikipediaImage(location + " Sri Lanka");

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: { 
        tools: [{ googleSearch: {} }], 
        responseMimeType: "application/json"
      },
    });

    let rawText = response.text || "";
    const sanitizedText = rawText.replace(/:\s*\+([0-9.]+)/g, ': $1');
    
    const firstBrace = sanitizedText.indexOf('{');
    const lastBrace = sanitizedText.lastIndexOf('}');
    let jsonText = sanitizedText.substring(firstBrace, lastBrace + 1);
    const parsedData = JSON.parse(jsonText);
    
    if (parsedData.error) {
      throw new Error("INVALID");
    }
    
    const resultData = parsedData as TourSenseData;
    resultData.timestamp = currentTimeString;
    
    // Get Wikipedia image result
    const wikiImg = await wikiImgPromise;
    let finalImageUrl = wikiImg || `https://image.pollinations.ai/prompt/scenic%20photography%20of%20${encodeURIComponent(resultData.locationName)}%20Sri%20Lanka?width=1200&height=600&seed=${Math.floor(Math.random() * 10000)}`;

    // Attempt to generate a "Live" image based on current weather/context
    try {
      const liveImg = await generateLiveImage(resultData.locationName, resultData.weather.condition, resultData.weather.description);
      if (liveImg) finalImageUrl = liveImg;
    } catch (e) {
      console.warn("Live image generation failed, using fallback.");
    }

    resultData.imageUrl = finalImageUrl;

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    resultData.groundingSources = (groundingChunks || [])
        .filter((chunk: any) => chunk.web)
        .map((chunk: any) => ({ title: chunk.web.title, uri: chunk.web.uri }));

    return resultData;
  } catch (error) {
    throw error;
  }
};

export const generateSpeech = async (text: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Read this travel briefing clearly and professionally: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Charon' },
            },
        },
      },
    });
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio || "";
  } catch (error) {
    console.error("TTS Error:", error);
    return "";
  }
};

export const findHotels = async (location: string, filter: HotelFilter): Promise<Hotel[]> => {
    const prompt = `Search for 3 real, high-quality hotels in "${location}, Sri Lanka" for "${filter.budget}" budget. 
    You MUST provide:
    1. The EXACT name of the hotel.
    2. The direct Google Maps URI for the hotel.
    3. Accurate rating, price range, and description.
    
    JSON format: [{ "name": "string", "rating": number, "priceRange": "string", "description": "string", "amenities": ["string"], "address": "string", "mapsUri": "string" }]`;
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: { 
                tools: [{ googleMaps: {} }, { googleSearch: {} }],
            }
        });
        
        let rawText = response.text || "[]";
        const sanitizedText = rawText.replace(/:\s*\+([0-9.]+)/g, ': $1');
        
        const firstBracket = sanitizedText.indexOf('[');
        const lastBracket = sanitizedText.lastIndexOf(']');
        const hotels = JSON.parse(sanitizedText.substring(firstBracket, lastBracket + 1)) as (Hotel & { mapsUri?: string })[];
        return hotels;
    } catch (e) {
        console.error("Hotel search error:", e);
        return [];
    }
};

export const findPoliceStations = async (location: string): Promise<any[]> => {
    const prompt = `Search for the 3 nearest police stations to "${location}, Sri Lanka" using Google Search. 
    Focus on active, reachable stations.
    
    Return the response as a JSON array of objects.
    JSON RESPONSE FORMAT:
    [
      {
        "name": "Full Station Name",
        "address": "Verified physical address",
        "phone": "Direct contact number if available",
        "distance": "Estimated distance from ${location} center"
      }
    ]`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-pro-preview",
            contents: prompt,
            config: { 
                tools: [{ googleSearch: {} }],
                responseMimeType: "application/json"
            }
        });
        
        let rawText = response.text || "[]";
        // Sanitize JSON: Remove leading plus signs from numbers
        rawText = rawText.replace(/:\s*\+([0-9.]+)/g, ': $1');
        
        const start = rawText.indexOf('[');
        const end = rawText.lastIndexOf(']');
        if (start !== -1 && end !== -1) {
            rawText = rawText.substring(start, end + 1);
        }
        
        return JSON.parse(rawText);
    } catch (e) {
        console.error("Police search error:", e);
        return [];
    }
};

let chatSession: Chat | null = null;
export const sendChatMessage = async (message: string): Promise<string> => {
  if (!chatSession) {
    chatSession = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: `You are "TourSense AI". Provide real-time news and safety advice for Sri Lanka travel.`,
        tools: [{ googleSearch: {} }]
      },
    });
  }
  try {
    const response = await chatSession.sendMessage({ message });
    return response.text || "Error.";
  } catch (error) {
    return "Error.";
  }
};
