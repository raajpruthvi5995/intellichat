const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { OpenAI } = require("openai");
const XLSX = require("xlsx");
const pdf = require("pdf-parse");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3001;
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const upload = multer({ dest: "uploads/" });
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function extractText(filePath, originalName) {
  const ext = path.extname(originalName).toLowerCase();
  if (ext === ".pdf") {
    const buffer = fs.readFileSync(filePath);
    const data = await pdf(buffer);
    return data.text.slice(0, 8000);
  }
  if (ext === ".xlsx" || ext === ".xls" || ext === ".csv") {
    const workbook = XLSX.readFile(filePath);
    let text = "";
    workbook.SheetNames.forEach((name) => {
      text += XLSX.utils.sheet_to_csv(workbook.Sheets[name]) + "\n";
    });
    return text.slice(0, 8000);
  }
  if (ext === ".txt" || ext === ".json") {
    return fs.readFileSync(filePath, "utf8").slice(0, 8000);
  }
  try {
    const officeparser = require("officeparser");
    const text = await new Promise((resolve, reject) => {
      officeparser.parseOffice(filePath, (data, err) => {
        if (err) reject(err);
        else resolve(data);
      });
    });
    return text.slice(0, 8000);
  } catch { return ""; }
}

function cleanup(filePath) {
  try { fs.unlinkSync(filePath); } catch {}
}

// Store uploaded file contents in memory (keyed by filename)
const fileStore = {};

// Upload and store file
app.post("/api/upload", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file" });
  const text = await extractText(req.file.path, req.file.originalname);
  cleanup(req.file.path);
  const subject = req.body.subject || "General";
  fileStore[req.file.originalname] = { content: text, subject, name: req.file.originalname };
  res.json({ success: true, name: req.file.originalname, subject, preview: text.slice(0, 200) });
});

// Chat
app.post("/api/chat", upload.single("file"), async (req, res) => {
  const { message, subject, fileName } = req.body;
  if (!message) return res.status(400).json({ error: "No message" });
  let context = "";
  let fName = fileName || "";
  if (req.file) {
    context = await extractText(req.file.path, req.file.originalname);
    fName = req.file.originalname;
    cleanup(req.file.path);
  } else if (fName && fileStore[fName]) {
    context = fileStore[fName].content;
  }
  const systemPrompt = `You are IntelliChat, a friendly AI study assistant helping students of all levels.
${subject ? `The student is in the ${subject} subject room.` : ""}
${fName ? `The student is referencing a file called "${fName}".` : ""}
${context ? `Here is the content from "${fName}". Use it to give specific accurate answers and always mention this filename:\n\n${context}` : "No file uploaded. Answer from general knowledge."}
Be encouraging. Format clearly with bullet points. Always mention the filename when referencing it.`;
  const start = Date.now();
  const completion = await openai.chat.completions.create({
    model: "gpt-3.5-turbo",
    messages: [{ role: "system", content: systemPrompt }, { role: "user", content: message }],
    max_tokens: 600,
  });
  res.json({ reply: completion.choices[0].message.content, responseTime: Date.now() - start });
});

// Notes
app.post("/api/notes", async (req, res) => {
  const { subject, fileName } = req.body;
  let context = "";
  let fName = fileName || "";
  if (fName && fileStore[fName]) {
    context = fileStore[fName].content;
  }
  if (!context) {
    return res.status(400).json({ error: "File not found in session. Please re-upload the file — it may have been lost when the server restarted." });
  }
  const prompt = `Generate clear, structured study notes from the following material from "${fName}".
Format with:
# Title
## Key Concepts
- bullet points for each concept
## Important Definitions
- term: definition
## Summary
A brief 2-3 sentence summary.

Material:\n\n${context}`;
  const completion = await openai.chat.completions.create({
    model: "gpt-3.5-turbo",
    messages: [
      { role: "system", content: "You are an expert study notes generator. Create clear, concise, well-structured notes students can revise from." },
      { role: "user", content: prompt }
    ],
    max_tokens: 1000,
  });
  res.json({ notes: completion.choices[0].message.content, fileName: fName });
});

// Quiz
app.post("/api/quiz", async (req, res) => {
  const { subject, fileName, type, count } = req.body;
  const numQ = parseInt(count) || 5;
  let context = "";
  let fName = fileName || "";
  if (fName && fileStore[fName]) context = fileStore[fName].content;
  if (!context && fName) return res.status(400).json({ error: "File not found in session. Please re-upload the file." });
  const qType = type || "multiple_choice";
  const prompt = `Generate exactly ${numQ} ${qType.replace("_"," ")} questions for ${subject || "general knowledge"}${fName ? ` based on "${fName}"` : ""}.
${context ? `Material:\n\n${context}` : ""}
Return ONLY a valid JSON array:
[{"question":"text","options":["A. opt1","B. opt2","C. opt3","D. opt4"],"correct":"A","explanation":"brief explanation from the material"}]
For true/false use options:["A. True","B. False"] only. For fill_in_blank use options:[] and correct is the answer word.`;
  const completion = await openai.chat.completions.create({
    model: "gpt-3.5-turbo",
    messages: [
      { role: "system", content: "You are a quiz generator. Return valid JSON only, no markdown." },
      { role: "user", content: prompt }
    ],
    max_tokens: 1200,
  });
  try {
    const raw = completion.choices[0].message.content.replace(/```json|```/g, "").trim();
    res.json({ questions: JSON.parse(raw) });
  } catch { res.status(500).json({ error: "Failed to parse quiz. Try again." }); }
});

// Flashcards
app.post("/api/flashcards", async (req, res) => {
  const { subject, fileName, count } = req.body;
  const numCards = parseInt(count) || 8;
  let context = "";
  let fName = fileName || "";
  if (fName && fileStore[fName]) context = fileStore[fName].content;
  if (!context && fName) return res.status(400).json({ error: "File not found in session. Please re-upload the file." });
  const prompt = `Generate exactly ${numCards} flashcards for ${subject || "general study"}${fName ? ` based on "${fName}"` : ""}.
${context ? `Material:\n\n${context}` : ""}
Return ONLY a valid JSON array:
[{"front":"question or term","back":"answer or definition"}]`;
  const completion = await openai.chat.completions.create({
    model: "gpt-3.5-turbo",
    messages: [
      { role: "system", content: "You are a flashcard generator. Return valid JSON only, no markdown." },
      { role: "user", content: prompt }
    ],
    max_tokens: 800,
  });
  try {
    const raw = completion.choices[0].message.content.replace(/```json|```/g, "").trim();
    res.json({ cards: JSON.parse(raw) });
  } catch { res.status(500).json({ error: "Failed to parse flashcards." }); }
});

// Study plan
app.post("/api/studyplan", async (req, res) => {
  const { subjects, examDate, hoursPerDay, fileName } = req.body;
  let context = "";
  let fName = fileName || "";
  if (fName && fileStore[fName]) context = fileStore[fName].content;
  const prompt = `Create a detailed study plan:
- Subjects: ${subjects || "General revision"}
- Exam date: ${examDate || "in 7 days"}
- Study hours per day: ${hoursPerDay || 3}
${context ? `- Based on material from "${fName}":\n${context.slice(0, 2000)}` : ""}
Return ONLY valid JSON:
{"totalDays":7,"dailyHours":3,"plan":[{"day":1,"date":"Day 1","tasks":[{"subject":"Physics","topic":"Newton's Laws","duration":"45 min","type":"study"}]}],"tips":["tip1","tip2"]}`;
  const completion = await openai.chat.completions.create({
    model: "gpt-3.5-turbo",
    messages: [
      { role: "system", content: "You are a study plan creator. Return valid JSON only." },
      { role: "user", content: prompt }
    ],
    max_tokens: 1500,
  });
  try {
    const raw = completion.choices[0].message.content.replace(/```json|```/g, "").trim();
    res.json({ plan: JSON.parse(raw) });
  } catch { res.status(500).json({ error: "Failed to generate plan." }); }
});

app.get("/api/files", (req, res) => {
  res.json({ files: Object.keys(fileStore) });
});

app.listen(PORT, () => console.log(`✅ IntelliChat running at http://localhost:${PORT}`));
