
const sleep = (ms) =>
  new Promise(resolve => setTimeout(resolve, ms));

async function generateAIResponse(prompt) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error("GROQ_API_KEY is missing from .env");
  }

  const model =
    process.env.GROQ_MODEL || "openai/gpt-oss-120b";

  const MAX_RETRIES = 3;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model,
            messages: [
              {
                role: "user",
                content: prompt
              }
            ],
            temperature: 0.2,
            max_completion_tokens: 4096
          }),
          signal: AbortSignal.timeout(60000)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const error = new Error(
          data.error?.message ||
          `Groq API error: ${response.status}`
        );

        error.status = response.status;
        throw error;
      }

      const result =
        data.choices?.[0]?.message?.content;

      if (!result || !result.trim()) {
        throw new Error("Groq returned an empty response.");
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
        console.error("Groq service error:", error.message);
        throw error;
      }

      const delay = Math.min(
        2000 * Math.pow(2, attempt),
        15000
      );

      console.log(
        `Groq retry ${attempt + 1}/${MAX_RETRIES} after ${delay}ms`
      );

      await sleep(delay);
    }
  }
}

module.exports = { generateAIResponse };
