import { GoogleGenAI } from "@google/genai";
import { SummaryMode } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to handle DOCX extraction via Mammoth (loaded in index.html)
async function extractDocxText(base64: string): Promise<string> {
  // @ts-ignore
  if (typeof mammoth === 'undefined') {
    throw new Error("DOCX support unavailable");
  }
  
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  
  // @ts-ignore
  const result = await mammoth.extractRawText({ arrayBuffer: bytes.buffer });
  return result.value;
}

// Helper to decode text file content
function decodeTextContent(base64: string): string {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Translates a document or text using Gemini.
 */
export const translateContent = async (
  fileBase64: string,
  mimeType: string,
  sourceLang: string,
  targetLang: string
): Promise<string> => {
  try {
    const model = 'gemini-3-flash-preview';
    let contentPart: any;
    let systemPromptExtras = "";

    // Handle different file types
    if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const extractedText = await extractDocxText(fileBase64);
      if (!extractedText.trim()) {
        return "The document appears to be empty or text could not be extracted.";
      }
      contentPart = { text: `[DOCUMENT CONTENT START]\n${extractedText}\n[DOCUMENT CONTENT END]` };
      systemPromptExtras = "The user has provided the text content extracted from a DOCX file.";
    } else if (mimeType.startsWith('text/')) {
      const decodedText = decodeTextContent(fileBase64);
      contentPart = { text: `[FILE CONTENT START]\n${decodedText}\n[FILE CONTENT END]` };
      systemPromptExtras = "The user has provided the content of a text file.";
    } else {
      // Default to inlineData for PDFs, Images, etc. (Supported by Gemini)
      contentPart = {
        inlineData: {
          mimeType: mimeType,
          data: fileBase64
        }
      };
    }

    const prompt = `
      You are an expert translator. ${systemPromptExtras}
      Please translate the content provided from ${sourceLang} to ${targetLang}.
      
      Rules:
      1. Maintain the original tone and structure as much as possible.
      2. Return ONLY the translated text. Do not add explanations, conversational filler, or preambles.
      3. Use Markdown formatting if the original structure suggests headers, lists, etc.
      4. If the content seems to be code or configuration, preserve the syntax and only translate comments or string values if appropriate.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          contentPart,
          {
            text: prompt
          }
        ]
      }
    });

    return response.text || "Translation generated no text.";
  } catch (error: any) {
    console.error("Gemini Translation Error:", error);
    
    // Provide specific feedback for unsupported formats that might slip through
    if (error.toString().includes("Unsupported MIME type") || (error.message && error.message.includes("MIME"))) {
        throw new Error(`The file format (${mimeType}) is not supported for direct processing. Please try converting to PDF.`);
    }
    
    throw new Error("Failed to translate content. Please check the file and try again.");
  }
};

/**
 * Summarizes multiple files based on the selected mode.
 */
export const summarizeContent = async (
  files: { base64: string; type: string; name: string }[],
  mode: SummaryMode
): Promise<string> => {
  try {
    const model = 'gemini-3-flash-preview';
    const parts: any[] = [];

    // Process all files and add them as parts
    for (const file of files) {
        if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
             const text = await extractDocxText(file.base64);
             parts.push({ text: `Content from ${file.name}:\n${text}\n---` });
        } else if (file.type.startsWith('text/')) {
             const text = decodeTextContent(file.base64);
             parts.push({ text: `Content from ${file.name}:\n${text}\n---` });
        } else {
             // For PDF/Image
             parts.push({
                 inlineData: {
                     mimeType: file.type,
                     data: file.base64
                 }
             });
        }
    }

    let instruction = "";
    switch (mode) {
        case 'qa':
            instruction = "Create a structured Q&A session. Formulate insightful questions based on the text, followed by clear, explanatory answers. Use '##' for questions.";
            break;
        case 'key_points':
            instruction = "Identify the core concepts. For each point, provide a header followed by a brief, high-quality explanation. Do not just list simple bullets; explain the 'why'.";
            break;
        case 'scientific':
            instruction = "Synthesize a scientific brief. Use standard academic sections (Objectives, Methodologies, Results, Implications). Maintain a formal, objective, and precise tone.";
            break;
        case 'full':
        default:
            instruction = "Write a flowing, narrative summary. Avoid disjointed lists. Weave the concepts together into a cohesive explanation that tells the story of the documents.";
            break;
    }

    const prompt = `
        You are PaperLens, a premium AI synthesis engine.
        
        Task:
        ${instruction}
        
        Formatting Rules (CRITICAL):
        1. **Use Markdown strictly.**
        2. **Use Bold (**text**) for key terms, names, and important figures.** This is essential for the visual design.
        3. Use '##' for main section headers. Avoid H1 ('#').
        4. Do not use conversational filler (e.g., 'Here is the summary...'). Start immediately with the content.
        5. The tone should be sophisticated, explanatory, and clear. Avoid robotic brevity; use elegant sentence structures.
        6. Organize content with clear spacing.
    `;

    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
        model: model,
        contents: { parts: parts }
    });

    return response.text || "No summary generated.";

  } catch (error) {
    console.error("Gemini Summarize Error:", error);
    throw new Error("Failed to generate summary.");
  }
}