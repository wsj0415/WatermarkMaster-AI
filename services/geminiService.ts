import { GoogleGenAI } from "@google/genai";
import { ImageConfig, ProcessResult } from "../types";

// Helper to convert blob/file to base64
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove data:image/xyz;base64, prefix
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
};

export const removeWatermark = async (
  file: File, 
  config: ImageConfig,
  apiKey?: string
): Promise<ProcessResult> => {
  try {
    const effectiveKey = apiKey || process.env.API_KEY;
    
    if (!effectiveKey) {
      return { success: false, error: "未配置 API Key，请在侧边栏设置中输入" };
    }

    const ai = new GoogleGenAI({ apiKey: effectiveKey });
    const base64Data = await fileToBase64(file);

    // Construct more specific prompt based on config
    const removalTargets: string[] = [];
    
    if (config.removeText) {
      removalTargets.push("all text overlays, copyright strings, website URLs, dates, and captions");
    }
    
    if (config.removeLogos) {
      removalTargets.push("all logos, brand icons, stamps, symbols, graphics, and stickers (both opaque and semi-transparent)");
    }

    // Fallback if nothing selected (though UI defaults to true)
    if (removalTargets.length === 0) {
      removalTargets.push("all visible watermarks and overlays");
    }

    const targetDescription = removalTargets.join(" AND ");

    // Enhanced prompt engineering for better separation of concerns
    const prompt = `
      Task: Image Restoration and Watermark Removal.
      
      Strictly identify and completely remove the following elements from the image: ${targetDescription}.
      
      Instructions:
      1. Scan the entire image, including corners and center, for any ${config.removeLogos ? 'logos/graphics' : ''} ${config.removeLogos && config.removeText ? 'and' : ''} ${config.removeText ? 'text' : ''}.
      2. Erase these elements completely. Do not leave any ghosting or blur.
      3. Inpaint the erased areas to perfectly match the surrounding background texture, lighting, and noise distribution.
      4. If a logo covers a complex object, reconstruct the object behind it naturally.
      
      Output: Return ONLY the final cleaned image.
    `;

    // Use Gemini 2.5 Flash Image for efficiency
    const modelId = 'gemini-2.5-flash-image';

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: file.type,
              data: base64Data
            }
          },
          {
            text: prompt
          }
        ]
      },
    });

    // Extract image from response
    const parts = response.candidates?.[0]?.content?.parts;
    if (!parts) {
      return { success: false, error: "模型未返回任何内容" };
    }

    let processedImageUrl: string | undefined;

    for (const part of parts) {
      if (part.inlineData) {
        processedImageUrl = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }

    if (processedImageUrl) {
      return { success: true, imageUrl: processedImageUrl };
    } else {
       // Sometimes models might return text refusing the request
       const textPart = parts.find(p => p.text);
       return { 
         success: false, 
         error: textPart?.text || "未能生成处理后的图片，请重试" 
       };
    }

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return { success: false, error: error.message || "处理失败，请检查网络或 Key" };
  }
};