const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper to clean up JSON responses from AI
const parseJSONResponse = (text) => {
  try {
    // Removes markdown formatting if AI adds it (e.g., ```json ... ```)
    const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error("Failed to parse AI JSON:", text);
    return null;
  }
};

// 1. Generate Titles and Tags
const generateTitleAndTags = async (content) => {
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
  const prompt = `
    Analyze the following blog content. 
    Generate 3 catchy titles and 5 relevant tags (hashtags).
    Return ONLY a valid JSON object in this exact format:
    {"titles": ["Title 1", "Title 2", "Title 3"], "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"]}
    
    Content: ${content}
  `;
  
  const result = await model.generateContent(prompt);
  return parseJSONResponse(result.response.text());
};

// 2. Fix Spelling and Grammar
const checkSpellingAndGrammar = async (content) => {
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
  const prompt = `
    Fix any spelling and grammar errors in the following text. 
    Maintain the original meaning and tone. 
    Return ONLY the corrected text, nothing else.
    
    Text: ${content}
  `;
  
  const result = await model.generateContent(prompt);
  return result.response.text().trim();
};

// 3. Summarize Content
const summarizeContent = async (content) => {
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
  const prompt = `
    Summarize the following blog post in exactly 3 sentences or bullet points. 
    Make it engaging and easy to read.
    
    Text: ${content}
  `;
  
  const result = await model.generateContent(prompt);
  return result.response.text().trim();
};

module.exports = {
  generateTitleAndTags,
  checkSpellingAndGrammar,
  summarizeContent
};