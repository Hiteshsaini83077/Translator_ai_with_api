import express from "express";
import { fileURLToPath } from "node:url";
import { openai } from "./config/openai.js";

const app = express();
const port = Number(process.env.PORT ?? 3000);
const publicDirectory = fileURLToPath(new URL("../public/", import.meta.url));

app.use(express.json({ limit: "16kb" }));

app.post("/api/responses", async (req, res) => {
  const body: unknown = req.body;

  if (
    typeof body !== "object" ||
    body === null ||
    !("input" in body) ||
    typeof body.input !== "string" ||
    body.input.trim().length === 0
  ) {
    res.status(400).json({ error: "Please provide a non-empty input string." });
    return;
  }

  try {
    const response = await openai.responses.create({
      model: "gpt-4.1-mini",
      input: body.input,
    });

    res.json({ output: response.output_text });
  } catch (error) {
    console.error("OpenAI Responses API request failed:", error);
    res.status(502).json({ error: "The OpenAI request failed. Please try again." });
  }
});

app.use(express.static(publicDirectory));

app.listen(port, () => {
  console.log(`Open the chat UI at http://localhost:${port}`);
});
