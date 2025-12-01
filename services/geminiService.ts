import { GoogleGenAI } from "@google/genai";
import { STARTER_IMAGE_BASE64 } from "../constants/starterImage";

// NOTE: We initialize the client inside the function to ensure we get the latest API key 
// from the environment after the user selects it via window.aistudio.

const PROMPT_TEMPLATE = `
Role: You are a Legal Data Visualizer.Input: I will provide a structured text block containing a "Litigation Snapshot" for a specific company.Task: Generate a photorealistic image of a financial chart, strictly following the visual style, layout, and color scheme of the starter image (image_7.png). You must extract specific data points from the provided text block to populate the chart's title, trend line, and annotation boxes.
Visual Style Requirements (Based on image_7.png):

Background: Dark blue/black gradient (#1e1e2e).
Chart Line: Solid red line (#ff5555).
Left Annotation: Green box with a green stem pointing to an earlier point on the chart line.
Right Annotation: Red box with a red stem pointing to the lowest point (the drop) on the chart line.
Duration Label: A dotted white line between the two boxes with text indicating the day count (e.g., "X Days").
Data Extraction & Placement Rules:

Header/Title:
Extract the Ticker from the first line of the text block.
Create a short, factual title summarizing the main issue described in the "Flash Summary".
Example format: "CYPH: Warrant Waiver & Asset Crash"
Chart Line Behavior:
Draw the red line to represent the stock's trend leading into the drop. If the summary implies a positive prior narrative, show a stable or rising trend initially.
At the far right, draw a sharp, near-vertical drop reflecting the percentage found in the "Price Drop" field (e.g., -16.94%).
Green Annotation Box (Left - The Setup):
Date: Identify the earliest relevant date mentioned in the "Relevant Revelation Events" or "Scienter Indicators" that established the initial misleading situation or hidden action. Example: The date of a quiet 8-K filing or an upbeat press release.
Text: Summarize that specific event.
Example output for the box: "Nov 19: Quiet 8-K filing removes warrant locks for ATM"
Red Annotation Box (Right - The Revelation & Drop):
Date: Use the date associated with the primary "Price Drop" in the text.
Text: Combine the drop percentage with the key triggers listed under "Relevant Revelation Events" that immediately preceded the drop.
Example output for the box: "Nov 25: Drops -16.9% on dilution news & Zcash crash"
Duration & Axis Labels:
Calculate the number of days between the date in the Green Box and the date in the Red Box and place it on the dotted line label (e.g., "6 Days").
Ensure the X-axis labels (months/dates) accurately reflect the timeline of the extracted events.
Input Data Block:
`;

export const generateLitigationChart = async (inputText: string, runtimeImageBase64?: string | null): Promise<string> => {
  try {
    // CRITICAL: Create new instance here to pick up the injected process.env.API_KEY
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const parts: any[] = [];
    
    // 1. Add the prompt with the user's input text appended
    parts.push({
      text: `${PROMPT_TEMPLATE}\n${inputText}`
    });

    // 2. Add the starter image as a style reference (Critical for mirroring style)
    const imageToUse = runtimeImageBase64 || STARTER_IMAGE_BASE64;

    if (imageToUse) {
      parts.push({
        inlineData: {
          mimeType: "image/png",
          data: imageToUse
        }
      });
    } else {
        console.warn("No starter image provided. The generated image may not strictly follow the reference style.");
    }

    // 3. Call the Pro Image model
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-image-preview",
      contents: { parts },
      config: {
        imageConfig: {
            aspectRatio: "16:9",
            imageSize: "1K" // Required for Pro Image model
        }
      },
    });

    // 4. Extract the generated image
    let base64Image = null;
    
    // Iterate through parts to find the image
    if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData && part.inlineData.data) {
                base64Image = part.inlineData.data;
                break;
            }
        }
    }

    if (!base64Image) {
        const textResponse = response.text;
        if (textResponse) {
            throw new Error(`Model returned text instead of image: ${textResponse.slice(0, 100)}...`);
        }
        throw new Error("No image was generated. Please check your input and try again.");
    }

    return `data:image/png;base64,${base64Image}`;

  } catch (error) {
    console.error("Error generating litigation chart:", error);
    throw error;
  }
};
