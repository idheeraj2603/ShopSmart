import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY || "" 
});

export interface ProductRecommendation {
  name: string;
  description: string;
  price: number;
  category: string;
  reasoning: string;
}

export interface ChatResponse {
  message: string;
  recommendations?: ProductRecommendation[];
  budgetWarning?: string;
}

export async function generateShoppingResponse(
  userMessage: string,
  userBudget: number,
  spentAmount: number,
  availableProducts: any[]
): Promise<ChatResponse> {
  const remainingBudget = userBudget - spentAmount;
  
  const prompt = `You are an AI shopping assistant for an Indian e-commerce platform. 
  
User's total budget: ₹${userBudget.toLocaleString('en-IN')}
Already spent: ₹${spentAmount.toLocaleString('en-IN')}
Remaining budget: ₹${remainingBudget.toLocaleString('en-IN')}

Available products (sample):
${availableProducts.slice(0, 10).map(p => 
  `- ${p.name}: ₹${parseFloat(p.price).toLocaleString('en-IN')} (${p.category})`
).join('\n')}

User message: "${userMessage}"

Instructions:
1. Respond naturally and helpfully in a conversational tone
2. Always consider the user's remaining budget when making recommendations
3. If suggesting products, ensure they fit within the remaining budget
4. Format all prices in Indian Rupees (₹)
5. If the user asks for products outside their budget, politely suggest alternatives or budget adjustment
6. Provide 2-4 product recommendations when relevant
7. Include reasoning for each recommendation

Respond with JSON in this exact format:
{
  "message": "Your conversational response here",
  "recommendations": [
    {
      "name": "Product Name",
      "description": "Brief description",
      "price": 25000,
      "category": "electronics",
      "reasoning": "Why this product is recommended"
    }
  ],
  "budgetWarning": "Optional warning if budget is exceeded or low"
}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            message: { type: "string" },
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  description: { type: "string" },
                  price: { type: "number" },
                  category: { type: "string" },
                  reasoning: { type: "string" }
                },
                required: ["name", "description", "price", "category", "reasoning"]
              }
            },
            budgetWarning: { type: "string" }
          },
          required: ["message"]
        }
      },
      contents: prompt,
    });

    const result = JSON.parse(response.text || "{}");
    
    // Validate and filter recommendations within budget
    if (result.recommendations) {
      result.recommendations = result.recommendations.filter(
        (rec: ProductRecommendation) => rec.price <= remainingBudget
      );
    }

    return result;
  } catch (error) {
    console.error("Gemini API error:", error);
    return {
      message: "I'm sorry, I'm having trouble connecting to my AI services right now. Please try again in a moment.",
    };
  }
}

export async function generateProductSearch(
  query: string,
  budget: number,
  category?: string
): Promise<string[]> {
  const prompt = `Generate 5-10 product search keywords for: "${query}"
  Budget: ₹${budget.toLocaleString('en-IN')}
  ${category ? `Category: ${category}` : ''}
  
  Return only a JSON array of search terms without explanation.
  Example: ["laptop", "programming laptop", "coding computer", "development machine"]`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
      },
      contents: prompt,
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Search generation error:", error);
    return [query];
  }
}
