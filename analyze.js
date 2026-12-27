
module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed."
    });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "Gemini API key is not configured on the server."
      });
    }

    const { systemPrompt, userPrompt } = req.body || {};

    if (
      typeof systemPrompt !== "string" ||
      typeof userPrompt !== "string" ||
      !systemPrompt.trim() ||
      !userPrompt.trim()
    ) {
      return res.status(400).json({
        error: "System prompt or resume details are missing."
      });
    }

    if (userPrompt.length > 50000 || systemPrompt.length > 30000) {
      return res.status(413).json({
        error: "The submitted content is too large."
      });
    }

   
const response = await fetch("/api/analyze", {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    systemPrompt: SYSTEM_PROMPT,
    userPrompt: userPrompt
  })
});

const data = await response.json().catch(() => ({}));

if (!response.ok) {
  throw new Error(
    data.error || `Analysis failed (HTTP ${response.status}).`
  );
}

const aiResponse = data.aiResponse || "";

if (!aiResponse) {
  throw new Error("Gemini returned no text. Please try again.");
}

console.log("Gemini response received.");

    if (!aiResponse) {
      return res.status(502).json({
        error: "Gemini returned no text. Please try again."
      });
    }

    return res.status(200).json({
      aiResponse
    });

  } catch (error) {
    console.error("Backend analysis error:", error);

    if (error.name === "AbortError") {
      return res.status(504).json({
        error: "Gemini request timed out. Please try again."
      });
    }

    return res.status(500).json({
      error: "Unable to analyze the resume. Please try again."
    });
  }
};
