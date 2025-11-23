import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { DrillParams } from "../types";

// Initialize the client. 
// Note: process.env.API_KEY is assumed to be available in this environment.
const getAIClient = () => {
  if (!process.env.API_KEY) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateDrill = async (params: DrillParams): Promise<string> => {
  const ai = getAIClient();
  const prompt = `
    Je bent een expert jeugdvoetbalcoach. Ontwerp een specifieke oefenvorm (training drill) op basis van de volgende gegevens:
    - Leeftijdscategorie: ${params.ageGroup}
    - Onderwerp: ${params.topic}
    - Aantal spelers: ${params.playersCount}
    - Duur: ${params.duration}

    Geef het antwoord in het Nederlands. Gebruik Markdown voor de opmaak.
    Structureer het antwoord als volgt:
    1. **Titel van de oefening**
    2. **Doelstelling** (Wat leren ze?)
    3. **Organisatie** (Afmetingen veld, materiaal)
    4. **Verloop** (Stap voor stap uitleg)
    5. **Coaching punten** (Waar let je op?)
    6. **Variaties** (Makkelijker/Moeilijker)
    
    Houd het beknopt, praktisch en direct toepasbaar op het veld.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Er is een fout opgetreden bij het genereren van de oefening.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Kan geen verbinding maken met de AI-assistent. Controleer je API-sleutel.";
  }
};

export const chatWithCoach = async (history: { role: string, parts: { text: string }[] }[], newMessage: string): Promise<string> => {
  const ai = getAIClient();
  
  try {
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: "Je bent een ervaren, positieve en tactisch sterke voetbalcoach. Je helpt andere coaches (vooral bij de jeugd) met tactische vragen, opstellingen en spelregels. Je antwoordt altijd in het Nederlands. Houd antwoorden behulpzaam en bemoedigend.",
      },
      history: history
    });

    const response: GenerateContentResponse = await chat.sendMessage({ message: newMessage });
    return response.text || "Ik begreep dat niet helemaal.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "Er is een fout opgetreden in de communicatie.";
  }
};
