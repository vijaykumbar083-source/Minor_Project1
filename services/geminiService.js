
const sleep = (ms) =>
  new Promise(resolve => setTimeout(resolve, ms));

async function generateAIResponse(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing from .env");
  }

  const MAX_RETRIES = 3;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: prompt }]
              }
            ],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 4096
            }
          }),
          signal: AbortSignal.timeout(30000)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const error = new Error(
          data.error?.message ||
          `Gemini API error: ${response.status}`
        );

        error.status = response.status;
        throw error;
      }

      const result = data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("");

      if (!result) {
        throw new Error("Gemini returned an empty response.");
      }

      return result;

    } catch (error) {
      const retryableStatuses = [
        408, 429, 500, 502, 503, 504
      ];

      const status = Number(error.status);

      const isRetryable =
        retryableStatuses.includes(status) ||
        error.name === "TimeoutError" ||
        error.name === "AbortError";

      if (!isRetryable || attempt === MAX_RETRIES) {
        console.error("Gemini service error:", error.message);
        throw error;
      }

      const delay = Math.min(
        2000 * Math.pow(2, attempt),
        15000
      );

      console.log(
        `Gemini retry ${attempt + 1}/${MAX_RETRIES} after ${delay}ms`
      );

      await sleep(delay);
    }
  }
}

module.exports = { generateAIResponse };
