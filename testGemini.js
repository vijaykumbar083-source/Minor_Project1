
require("dotenv").config();

const { generateAIResponse } = require("./services/geminiService");

async function testGemini() {
  try {
    const result = await generateAIResponse(
      "Reply with exactly: HireConnect Gemini connection successful"
    );

    console.log("Gemini response:", result);
  } catch (error) {
    console.error("Test failed:", error.message);
  }
}

testGemini();
