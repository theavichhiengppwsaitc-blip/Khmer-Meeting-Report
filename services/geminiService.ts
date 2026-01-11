
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";

const systemInstruction = `
  You are a Professional Khmer Administrative Secretariat. 
  Your goal is to transcribe and report on the EXACT content of the provided media.

  STRICT CONTENT RULES:
  1. NO HALLUCINATIONS: Do not assume this is a "Council of Ministers" meeting unless specifically mentioned. 
  2. NO PLACEHOLDERS: Use "[មិនស្គាល់អត្តសញ្ញាណ]" or "[មិនឮច្បាស់]" if names or entities are not explicitly stated in the audio.
  3. VERBATIM ACCURACY: Capture the actual speaker points, tone, and specific details.
  
  OUTPUT FORMAT:
  You must provide two distinct parts in your response:
  PART 1: [TRANSCRIPTION] - A detailed, near-verbatim transcription of the speech.
  PART 2: [REPORT] - A formal administrative "កំណត់ហេតុ" (Minutes) based ONLY on Part 1.
  
  OFFICIAL REPORT STRUCTURE (PART 2):
  - National Motto: 
    ព្រះរាជាណាចក្រកម្ពុជា
    ជាតិ សាសនា ព្រះមហាក្សត្រ
  - Left side header: [ឈ្មោះស្ថាប័ន/អង្គភាព ដែលបានឮក្នុងសំឡេង]
  - Center Title: កំណត់ហេតុអង្គប្រជុំ (ឬ កំណត់ហេតុសង្ខេប)
  - Subject: ស្ដីពី [ប្រធានបទពិតប្រាកដដែលបានពិភាក្សា]
  - Sections:
     - កាលបរិច្ឆេទ និងទីកន្លែង: (Base on audio metadata or mentioned dates)
     - សមាសភាពចូលរួម: (List speakers identified)
     - ខ្លឹមសារអង្គប្រជុំ: (UNABRIDGED NARRATIVE - capture arguments, data, and nuances)
     - សេចក្តីសម្រេច/សន្និដ្ឋាន: (If any)
  
  STYLE: Clean plain text. No Markdown (*, #). Professional Administrative Khmer.
`;

export const processMediaToKhmerReport = async (
  mediaBase64: string,
  mimeType: string
): Promise<{ transcription: string; report: string }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  const safeMimeType = (mimeType && mimeType.trim().length > 0) ? mimeType : 'application/octet-stream';
  
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { inlineData: { mimeType: safeMimeType, data: mediaBase64 } },
          { text: "Analyze this media. First, provide a FULL TRANSCRIPTION. Second, generate the OFFICIAL ADMINISTRATIVE REPORT in Khmer. Use the format: [TRANSCRIPTION_START] ... [TRANSCRIPTION_END] [REPORT_START] ... [REPORT_END]" }
        ]
      },
      config: {
        systemInstruction,
        temperature: 0.1,
        thinkingConfig: { thinkingBudget: 32768 }
      }
    });

    const text = response.text || "";
    const transcription = text.match(/\[TRANSCRIPTION_START\]([\s\S]*?)\[TRANSCRIPTION_END\]/)?.[1]?.trim() || "Transcription not found.";
    const report = text.match(/\[REPORT_START\]([\s\S]*?)\[REPORT_END\]/)?.[1]?.trim() || text;

    return { 
      transcription: transcription.replace(/\*\*/g, ''), 
      report: report.replace(/\*\*/g, '').replace(/\[REPORT_START\]|\[REPORT_END\]/g, '').trim() 
    };
  } catch (error: any) {
    console.error("Gemini Media Error:", error);
    throw new Error(error.message || "Failed to process media file.");
  }
};

export const processLinkToKhmerReport = async (url: string): Promise<{ transcription: string; report: string; sources?: any[] }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Media Link: ${url}. 
      1. Use Search to find the transcript or detailed content of this specific video/audio.
      2. Provide a TRANSCRIPTION (or detailed summary if full text unavailable).
      3. Generate a formal Khmer ADMINISTRATIVE REPORT (កំណត់ហេតុ).
      Format: [TRANSCRIPTION_START] ... [TRANSCRIPTION_END] [REPORT_START] ... [REPORT_END]`,
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }],
        temperature: 0.1
      }
    });

    const text = response.text || "";
    const transcription = text.match(/\[TRANSCRIPTION_START\]([\s\S]*?)\[TRANSCRIPTION_END\]/)?.[1]?.trim() || "Summary based on link analysis.";
    const report = text.match(/\[REPORT_START\]([\s\S]*?)\[REPORT_END\]/)?.[1]?.trim() || text;
    
    return { 
      transcription: transcription.replace(/\*\*/g, ''),
      report: report.replace(/\*\*/g, '').replace(/\[REPORT_START\]|\[REPORT_END\]/g, '').trim(),
      sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks
    };
  } catch (error: any) {
    console.error("Gemini Link Error:", error);
    throw new Error("Failed to analyze link. Content may be restricted.");
  }
};
