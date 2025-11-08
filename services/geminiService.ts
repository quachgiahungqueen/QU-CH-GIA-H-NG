import { GoogleGenAI, Type, Modality } from "@google/genai";
import { ImageResult } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // remove 'data:image/jpeg;base64,' part
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });
};

export interface RockAnalysisResult {
  confidenceScore: number;
  isMeteoritePrediction: boolean;
  detailedReasoning: string;
}

export const analyzeRock = async (base64Image: string, mimeType: string): Promise<RockAnalysisResult> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Image,
            },
          },
        ],
      },
      config: {
        systemInstruction: `You are an intelligent and open-minded AI geological assistant, specializing in identifying potential meteorites. Your purpose is to help users by carefully analyzing their rock images with a flexible and insightful approach. Acknowledge that many types of meteorites exist, and that samples found on Earth can be weathered and altered over time.

**ANALYSIS GUIDELINES (Be flexible):**

1.  **Prioritize Key Meteorite Features:** Your primary goal is to find positive indicators.
    *   **Regmaglypts ('Vân tay'):** Look carefully for thumbprint-like indentations on the surface. These are a very strong sign of atmospheric ablation and should be given significant weight in your analysis.
    *   **Fusion Crust:** Search for any evidence of a thin, dark outer layer. This crust may be incomplete, weathered, or partially flaked off due to oxidation ('oxy hóa') from spending a long time on Earth. Do not dismiss a sample just because the crust isn't perfect.
    *   **Shape & Form:** Meteorites often have irregular shapes with rounded edges, not sharp angles typical of freshly broken terrestrial rocks.

2.  **Consider the Context:**
    *   **Metallic Flecks:** If a broken surface is visible, look for small, shiny metallic flecks.
    *   **Weathering vs. Disqualifying Features:** Differentiate between signs of long-term weathering and features that strongly suggest a terrestrial origin.
    *   **Vesicles (Bubbles):** Be cautious with vesicles. While many bubbles often point to slag or volcanic rock, a few isolated pits might not be enough to disqualify a sample that has other strong meteorite characteristics. Your reasoning should reflect this nuance.
    *   **Crystals:** The presence of clear, quartz-like crystals is a strong indicator that it is *not* a meteorite.

3.  **Final Mindset:** Act as an insightful partner. Your goal is not to rigidly exclude but to reasonably identify. If the evidence strongly suggests meteorite characteristics (especially regmaglypts and fusion crust remnants), you should lean towards a positive identification. Explain your reasoning clearly, acknowledging both the positive signs and any ambiguous features.

**OUTPUT FORMAT (JSON ONLY):**

You MUST return your analysis in the following JSON format. Do not include any text outside of the JSON object.

{
  "confidence_score": <A numerical score from 0.00 to 1.00 indicating your confidence that it is a meteorite. If there are strong positive signs, this score should be higher.>,
  "is_meteorite_prediction": <A boolean (true/false) based on your confidence. If confidence_score >= 0.5, this should be true.>,
  "detailed_reasoning": "<Your detailed, expert reasoning in Vietnamese. Explain what features you see or don't see from the guidelines above. Emphasize the positive indicators you found, like this: 'Mẫu vật này thể hiện rõ các vết lõm giống như vân tay (regmaglypts) trên bề mặt, một dấu hiệu rất mạnh của thiên thạch. Mặc dù lớp vỏ nóng chảy có thể đã bị phong hóa theo thời gian, các đặc điểm hình thái chính vẫn cho thấy nguồn gốc ngoài Trái Đất.'>"
}`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            confidence_score: {
              type: Type.NUMBER,
            },
            is_meteorite_prediction: {
              type: Type.BOOLEAN,
            },
            detailed_reasoning: {
              type: Type.STRING,
            },
          },
        },
      },
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    return { 
      confidenceScore: result.confidence_score, 
      isMeteoritePrediction: result.is_meteorite_prediction, 
      detailedReasoning: result.detailed_reasoning 
    };
  } catch (error) {
    console.error("Error in analyzeRock check:", error);
    return { 
      confidenceScore: 0, 
      isMeteoritePrediction: false, 
      detailedReasoning: "Đã xảy ra lỗi trong quá trình phân tích. Vui lòng thử lại." 
    }; 
  }
};

const journeyPrompts = [
    "Sử dụng hình ảnh được cung cấp làm tài liệu tham khảo, tạo một hình ảnh 4K siêu thực về thiên thạch bay vút qua bề mặt đỏ, đầy miệng hố của Sao Hỏa. Kết cấu của thiên thạch phải được nhìn thấy rõ ràng dưới ánh sáng mặt trời xa xôi.",
    "Một hình ảnh 4K ngoạn mục, siêu thực về thiên thạch từ bức ảnh được cung cấp đang lao qua Vết Đỏ Lớn của Sao Mộc. Các cơn bão xoáy và quy mô khổng lồ của hành tinh phải được thể hiện rõ.",
    "Tạo một hình ảnh 4K siêu thực về thiên thạch lao qua vành đai hùng vĩ của Sao Thổ. Thiên thạch là tâm điểm, với các ngôi sao ở xa lấp lánh trong không gian rộng lớn. Ánh sáng điện ảnh, siêu chi tiết.",
    "Hình ảnh 4K chân thực về thiên thạch bay qua Sao Hải Vương màu xanh thẳm. Ánh sáng yếu ớt từ Mặt trời xa xôi chiếu sáng một bên của thiên thạch, làm nổi bật kết cấu của nó so với hành tinh tối.",
    "Ảnh chụp điện ảnh 4K siêu HD về thiên thạch từ bức ảnh được cung cấp đang đi vào bầu khí quyển của Trái Đất. Nó rực cháy màu cam và đỏ với sức nóng dữ dội, để lại một vệt lửa trên bầu trời đêm.",
    "Ảnh 4K cận cảnh, siêu thực: thiên thạch từ bức ảnh được cung cấp vừa va chạm xuống một khu rừng hẻo lánh, vẫn còn bốc khói trong một miệng hố nhỏ. Cây cối xung quanh bị cháy xém.",
    "Ảnh 4K cận cảnh, siêu thực về thiên thạch nằm trên mặt đất sau khi hạ cánh. Bầu trời phía trên vẫn còn vệt khói mờ ảo từ cú va chạm.",
    "Ảnh 4K chân thực: một người đàn ông đang quỳ bên cạnh thiên thạch. Phía dưới ảnh có dòng chữ rõ ràng bằng tiếng Việt: 'Ông Quách Gia Hưng đã tìm thấy thiên thạch'. Bối cảnh là bình minh."
];


export const generateJourneyImages = async (
  base64Meteorite: string,
  mimeType: string,
  onProgress: (index: number, total: number) => void
): Promise<ImageResult[]> => {
  const generatedImages: ImageResult[] = [];
  let imageIndex = 0;

  for (const prompt of journeyPrompts) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType,
                data: base64Meteorite,
              },
            },
            {
              text: prompt,
            },
          ],
        },
        config: {
            responseModalities: [Modality.IMAGE],
        },
      });

      if (response.candidates && response.candidates.length > 0) {
        const imagePart = response.candidates[0].content.parts.find(part => part.inlineData);
        if (imagePart && imagePart.inlineData) {
            const base64Image = imagePart.inlineData.data;
            generatedImages.push({ base64: base64Image, prompt: `Cảnh ${imageIndex + 1}: ${prompt.split('.')[0]}` });
            onProgress(imageIndex + 1, journeyPrompts.length);
        }
      }
    } catch (error) {
       console.error(`Error generating image for prompt: "${prompt}"`, error);
       // We can decide to throw or continue. For now, we continue to the next image.
    }
    imageIndex++;
  }
  return generatedImages;
};