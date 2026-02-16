import { GoogleGenAI, Type } from "@google/genai";
import { ImportTemplate, ParsedDataRow, MigrationSOP } from "../types";

// Helper to split text into manageable chunks while preserving lines
const chunkText = (text: string, maxChars: number = 30000): string[] => {
  const lines = text.split('\n');
  const chunks: string[] = [];
  let currentChunk = '';

  for (const line of lines) {
    if ((currentChunk.length + line.length) > maxChars && currentChunk.length > 0) {
      chunks.push(currentChunk);
      currentChunk = '';
    }
    currentChunk += line + '\n';
  }
  if (currentChunk.trim()) {
    chunks.push(currentChunk);
  }
  return chunks;
};

export const parseWithGemini = async (
  rawData: string,
  template: ImportTemplate,
  sop?: MigrationSOP
): Promise<ParsedDataRow[]> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable is missing.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const properties: Record<string, any> = {};
  template.columns.forEach((col) => {
    let schemaType = Type.STRING;
    if (col.validation?.type === 'number') schemaType = Type.NUMBER;
    if (col.validation?.type === 'boolean') schemaType = Type.BOOLEAN;

    properties[col.key] = {
      type: schemaType,
      description: col.description,
    };
  });

  // Split data into chunks to avoid output token limits (truncated JSON)
  // ~20-30k characters is a safe bet for fitting ~4k-8k output tokens
  const chunks = chunkText(rawData, 25000);
  const allResults: ParsedDataRow[] = [];

  console.log(`Processing ${chunks.length} chunks...`);

  // Process chunks sequentially to avoid rate limits and handle errors gracefully
  for (let i = 0; i < chunks.length; i++) {
    const chunkData = chunks[i];
    
    // Skip empty chunks
    if (!chunkData.trim()) continue;

    const prompt = `
      You are "The Data Shark", an expert at migrating legacy marina management data.
      Your mission is to extract messy data from the input and transform it into a clean JSON structure that follows the target schema AND the provided Standard Operating Procedure (SOP).

      **GLOBAL MIGRATION SOP (Standard Operating Procedure):**
      ${sop?.instructions || "No specific SOP instructions provided."}
      
      **SPECIFIC CONVERSIONS TO APPLY:**
      ${sop?.conversions?.map(c => `- ${c}`).join('\n') || "Standard extraction."}

      **CURRENT TEMPLATE:** ${template.name}
      **TARGET SCHEMA COLUMNS:**
      ${template.columns.map(c => `- ${c.key}: ${c.description}`).join('\n')}

      **INPUT DATA (CHUNK ${i + 1}/${chunks.length}):**
      ${chunkData}

      **DATA SHARK EXTRACTION RULES:**
      1. **Adhere to SOP:** If the SOP mentions specific logic for this template (e.g., converting dimensions to inches or linking display names), YOU MUST FOLLOW IT.
      2. **Cleanup Artifacts:** Ignore page headers, footers, "Page X of Y" markers, and repeated titles.
      3. **Contextual Filling:** If a group of rows belongs to one entity (like a Dock name), propagate that value to all children.
      4. **Handle Multi-value Fields:** If the SOP specifies splitting emails (Primary/CC), handle that logic now.
      5. **Unit Conversions:** If dimensions are in Feet and the SOP requires Inches, perform the math (1ft = 12in).
      6. **Return JSON Only:** Output a clean JSON array of objects.
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: properties,
            },
          },
        },
      });

      const text = response.text;
      if (text) {
        const chunkResult = JSON.parse(text);
        if (Array.isArray(chunkResult)) {
          allResults.push(...chunkResult);
        }
      }
    } catch (error) {
      console.error(`Error processing chunk ${i + 1}:`, error);
      // We continue processing other chunks even if one fails, 
      // though in a real production app we might want to flag this to the user.
      // For now, we log it and proceed to salvage as much data as possible.
    }
  }

  if (allResults.length === 0 && chunks.length > 0) {
    throw new Error("Failed to extract any valid data from the provided file.");
  }

  return allResults;
};

export const generateTemplateFromSample = async (sampleData: string): Promise<ImportTemplate> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable is missing.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Analyze the following data sample and generate a comprehensive schema definition for extracting it.
    
    **CRITICAL INSTRUCTION - TABULAR DATA:**
    1. **Header Recognition:** If the data looks like a table (CSV, Excel paste, fixed width), you MUST treat the **FIRST ROW** as the list of headers.
    2. **Include EVERY Column:** Create a column definition for EVERY SINGLE header found in that first row. Do not exclude any column, even if it appears empty or irrelevant in the sample rows.
    3. **Header Names:** Use the exact text from the first row for the 'label'. Convert it to camelCase for the 'key'.
    4. **Infer Types:** Examine the rows *below* the header to determine the correct data type (string, number, date, boolean, etc.).
    
    Return a JSON object that matches the import template structure.
    
    SAMPLE DATA:
    ${sampleData.substring(0, 8000)}
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "A short descriptive name for this data type" },
          description: { type: Type.STRING, description: "A longer description of what this data represents" },
          icon: { type: Type.STRING, description: "A single emoji character representing this data" },
          columns: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                key: { type: Type.STRING, description: "camelCase key for the property" },
                label: { type: Type.STRING, description: "Human readable label" },
                description: { type: Type.STRING, description: "Description for the AI extractor" },
                validation: {
                  type: Type.OBJECT,
                  properties: {
                    required: { type: Type.BOOLEAN },
                    type: { type: Type.STRING, description: "One of: string, number, email, phone, date, boolean" },
                    min: { type: Type.NUMBER },
                    max: { type: Type.NUMBER },
                  },
                },
              },
              required: ["key", "label", "description"],
            },
          },
        },
        required: ["name", "description", "icon", "columns"],
      },
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("No response from Gemini.");
  }

  const result = JSON.parse(text);

  return {
    id: crypto.randomUUID(),
    ...result
  };
};