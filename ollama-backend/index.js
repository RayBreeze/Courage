const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();

app.use(cors());
app.use(express.json());

// Load Context File
const CONTEXT_PATH = "./context.txt";

const context = fs.existsSync(CONTEXT_PATH)
  ? fs.readFileSync(CONTEXT_PATH, "utf-8")
  : "";

// API Route
app.post("/api/generate", async (req, res) => {
  try {
    const { messages } = req.body;

    const promptWithContext = [
      {
        role: "system",
        content: context,
      },

      ...messages,
    ];

    // Send to Ollama
    const ollamaRes = await fetch(
      "http://localhost:11434/api/chat",
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({
          model: "qwen2.5",

          messages: promptWithContext,

          options: {
          temperature: 1.9,
          top_p: 0.9,
          repeat_penalty: 1.2,
          num_predict: 70,
          stop: ["User:", "\n\n\n"],
},

          stream: false,
        }),
      }
    );

    const data = await ollamaRes.json();

    console.log(data);

    res.json({
      message:
        data.message?.content ||
        "SYSTEM ERROR.",
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

// Start Server
app.listen(3001, () => {
  console.log(
    "Backend running on port 3001"
  );
});