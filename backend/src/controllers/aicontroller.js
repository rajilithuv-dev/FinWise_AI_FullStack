import genAI, { geminiModel } from "../config/gemini.js";

// Test Gemini connection
export const testGemini = async (req, res) => {
  try {
    const response = await genAI.models.generateContent({
      model: geminiModel,
      contents: "Hello Gemini. Are you working?",
    });

    return res.status(200).json({
      success: true,
      message: "Gemini AI connected successfully",
      result: response.text,
    });
  } catch (error) {
    console.error("Gemini Error:", error);

    return res.status(500).json({
      success: false,
      message: "Gemini AI connection failed",
      error: error.message,
    });
  }
};

// FinWise AI Assistant
export const askFinWise = async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a question",
      });
    }

    const prompt = `
      You are FinWise AI, a personal finance assistant.
      Answer clearly and simply.
      Help users understand budgeting, expenses,
      savings and financial planning.
      Do not guarantee investment returns.
      
      User question: ${question}
    `;

    const response = await genAI.models.generateContent({
      model: geminiModel,
      contents: prompt,
    });

    return res.status(200).json({
      success: true,
      answer: response.text,
    });

  } catch (error) {
    console.error("FinWise AI Error:", error);

    return res.status(500).json({
      success: false,
      message: "AI response failed",
      error: error.message,
    });
  }
};