
require("dotenv").config();

const { generateAIResponse } =
  require("./services/geminiService");

async function testGroq() {
  try {
    const result = await generateAIResponse(
      "Return a short JSON object with status set to success."
    );

    console.log("GROQ CONNECTION SUCCESSFUL");
    console.log(result);

  } catch (error) {
    console.error("GROQ CONNECTION FAILED");
    console.error(error.message);
  }
}

testGroq();
