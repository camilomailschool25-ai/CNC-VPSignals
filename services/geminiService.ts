import { MarketAnalysis, SignalType, NewsItem } from "../types";
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- UTILS ---
const fetchCurrentPrice = async (pair: string): Promise<number | null> => {
  try {
    const base = pair.split('/')[0];
    const quote = pair.split('/')[1];
    const response = await fetch(`https://api.frankfurter.app/latest?from=${base}&to=${quote}`);
    if (!response.ok) return null;
    const data = await response.json();
    return data.rates[quote];
  } catch (error) {
    return null;
  }
};

// --- API FUNCTIONS ---

/**
 * Analyzes market data or charts using Gemini.
 */
export const analyzeMarket = async (pair: string, timeframe: string, imageBase64?: string): Promise<MarketAnalysis> => {
  
  if (!process.env.API_KEY) {
     throw new Error("MISSING_API_KEY");
  }

  const currentPrice = await fetchCurrentPrice(pair);
  
  // Choose model based on input type
  // Use gemini-2.5-flash-image for images, gemini-3-flash-preview for text-only
  const modelName = imageBase64 ? 'gemini-2.5-flash-image' : 'gemini-3-flash-preview';

  const systemInstruction = `
    You are an Institutional Algo-Trader specializing in SMC and ICT.
    Analyze ${pair} on ${timeframe}. Reference Price: ${currentPrice || "N/A"}.
    Strictly output JSON.
    Rules:
    1. Identify BOS/CHoCH.
    2. Spot Liquidity Sweeps.
    3. Find FVGs/Order Blocks.
    4. Provide Entry, SL (>1:2 R/R), and 3 TPs.
    5. Indicators: RSI value, MACD sentiment, Trend.
  `;

  // Schema for structured output (Only used for text model, image model handles instructions differently)
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      signal: { type: Type.STRING, enum: ["BUY", "SELL", "WAIT"] },
      entryPrice: { type: Type.NUMBER },
      stopLoss: { type: Type.NUMBER },
      takeProfit: { type: Type.ARRAY, items: { type: Type.NUMBER } },
      riskRewardRatio: { type: Type.STRING },
      confidence: { type: Type.NUMBER },
      reasoning: { type: Type.STRING },
      indicators: {
        type: Type.OBJECT,
        properties: {
          rsi: { type: Type.NUMBER },
          macd: { type: Type.STRING },
          trend: { type: Type.STRING }
        }
      }
    }
  };

  try {
    let response;

    if (imageBase64) {
      // Image Analysis with 2.5 Flash Image
      // Note: 2.5 Flash Image does not support responseSchema via config in the same way,
      // so we rely on prompt engineering for JSON output.
      const prompt = `${systemInstruction} 
      Analyze the chart image. Ignore price discrepancy if image is old, trust structure.
      Output valid JSON matching this structure:
      {
        "signal": "BUY" | "SELL" | "WAIT",
        "entryPrice": number,
        "stopLoss": number,
        "takeProfit": [n1, n2, n3],
        "riskRewardRatio": "1:X",
        "confidence": number,
        "reasoning": "string",
        "indicators": { "rsi": number, "macd": "string", "trend": "string" }
      }`;

      response = await ai.models.generateContent({
        model: modelName,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: 'image/png', // Assumption, but works for generic base64 image strings often
                data: imageBase64
              }
            },
            { text: prompt }
          ]
        }
      });

    } else {
      // Text Analysis with 3 Flash
      response = await ai.models.generateContent({
        model: modelName,
        contents: `Analyze market structure for ${pair} based on technicals near price ${currentPrice}.`,
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json",
          responseSchema: responseSchema,
        }
      });
    }

    if (!response || !response.text) throw new Error("EMPTY_RESPONSE");

    // Parse JSON
    let text = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
    const data = JSON.parse(text);

    return {
      pair,
      timeframe,
      signal: data.signal as SignalType,
      entryPrice: data.entryPrice,
      stopLoss: data.stopLoss,
      takeProfit: data.takeProfit || [0,0,0],
      riskRewardRatio: data.riskRewardRatio || "1:2",
      confidence: data.confidence,
      reasoning: data.reasoning,
      indicators: {
        rsi: data.indicators?.rsi || 50,
        macd: data.indicators?.macd || "Neutral",
        trend: data.indicators?.trend || "Sideways"
      },
      timestamp: Date.now(),
      imageUrl: imageBase64 ? "Uploaded Image" : undefined
    };

  } catch (error: any) {
    console.error("Gemini API Error:", error);

    // Enhanced Error Classification
    const msg = error.message?.toLowerCase() || "";
    const status = error.status;

    if (msg.includes("api key") || status === 400 || status === 401 || status === 403) {
        throw new Error("INVALID_API_KEY");
    }
    if (status === 429 || msg.includes("quota") || msg.includes("limit")) {
        throw new Error("RATE_LIMIT_EXCEEDED");
    }
    if (status >= 500) {
        throw new Error("SERVER_ERROR");
    }
    if (msg.includes("fetch") || msg.includes("network")) {
        throw new Error("NETWORK_ERROR");
    }

    throw new Error("API_ERROR");
  }
};

/**
 * Generates an avatar using Gemini Image Generation.
 */
export const generateAvatar = async (description: string): Promise<string> => {
  if (!process.env.API_KEY) throw new Error("MISSING_API_KEY");

  // Using gemini-2.5-flash-image as requested for general image generation
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { text: `Generate a cool, futuristic profile avatar for a trader based on this description: ${description}. The style should be minimal vector art or cyberpunk.` }
      ]
    },
    config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
    }
  });

  // Iterate to find image part
  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }
  
  throw new Error("No image generated");
};

/**
 * Chat with AI Assistant
 */
export const chatWithAI = async (message: string, history: {role: string, content: string}[]): Promise<string> => {
  if (!process.env.API_KEY) throw new Error("MISSING_API_KEY");

  // Map history to Google GenAI format
  const chatHistory = history.map(h => ({
    role: h.role === 'user' ? 'user' : 'model',
    parts: [{ text: h.content }]
  }));

  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    history: chatHistory,
    config: {
      systemInstruction: "You are 'CNC Support', a 24/7 AI dedicated support agent for the CNC Trading platform. You help users with: 1. Forex trading questions. 2. Technical analysis (SMC, ICT concepts). 3. App features (how to update profile, use risk calculator, upgrade to VIP). Be professional, concise, and helpful."
    }
  });

  const response = await chat.sendMessage({ message: message });
  return response.text || "I couldn't generate a response.";
};

export const fetchMarketNews = async (): Promise<{news: NewsItem[], sources: string[]}> => {
  // Mock data for now, real implementation would use a News API
  return {
      news: [
        { title: "USD/JPY Hits Fresh Highs as Yields Spike", source: "Bloomberg", time: "25m ago" },
        { title: "ECB President Lagarde Speaks on Inflation Outlook", source: "Reuters", time: "1h ago" },
        { title: "Gold (XAU/USD) Rejects $2400 Resistance Level", source: "FXStreet", time: "2h ago" },
        { title: "Oil Prices Dip on Inventory Build Data", source: "Investing.com", time: "3h ago" },
        { title: "Market Volatility Expected Ahead of NFP Data", source: "ForexFactory", time: "4h ago" }
      ],
      sources: ["Bloomberg", "Reuters", "FXStreet"]
    };
};