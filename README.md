<div align="center">

<img src="https://img.shields.io/badge/IntelliChat-AI%20Study%20Assistant-4f46e5?style=for-the-badge&logo=openai&logoColor=white" alt="IntelliChat"/>

# 🎓 IntelliChat — AI Study Assistant

**Upload your notes. Get smarter.**

A full-stack AI-powered study companion that turns your uploaded study material into structured notes, quizzes, flashcards and personalised study plans — all in one beautiful dark-mode interface.

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--3.5-412991?style=flat-square&logo=openai&logoColor=white)](https://openai.com)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

</div>

---

## ✨ Features

| Feature | Description |
|---|---|
| 🤖 **AI Chat** | Subject-specific chat rooms with persistent history per subject |
| 📝 **Smart Notes** | Upload any file → get structured, beautifully formatted notes |
| 🧪 **Auto Quizzes** | Multiple choice, True/False or Fill-in-the-blank — generated from your files |
| 🃏 **Flashcards** | Flip-card study sessions with Again / Hard / Got it rating |
| 📅 **Study Plans** | Day-by-day revision schedule built from your uploaded material |
| 📊 **Progress Tracking** | Quiz scores, activity log and subject-level progress bars |
| ⏱️ **Study Timer** | Built-in countdown timer with pause and reset |
| 🌙 **Dark / Light Mode** | Smooth theme toggle — easy on the eyes at 2am |
| 📁 **Multi-file Support** | Upload multiple files, auto-detects subject from filename |

---

## 🖥️ Screenshots

### 🏠 Homepage
> Animated particle network background with smooth transition into the app

### 📚 Subject Rooms
> Each subject (Physics, Maths, Chemistry…) has its own independent chat, notes and history

### 📝 Notes from File
> Select an uploaded file → Generate → Click any note card to read the full content

### 🧪 Quiz
> Select a file, choose type and question count → fully interactive scored quiz

---

## 🏗️ Architecture

```
intellichat/
├── public/
│   └── index.html          # Full frontend — single file SPA
├── server.js               # Express backend
├── uploads/                # Temp multer directory (auto-created)
├── .env                    # API keys (not committed)
├── .env.example            # Template for environment variables
└── package.json
```

### How it works

```
Browser (index.html)
    │
    ├── Upload file  ──────►  POST /api/upload
    │                              │
    │                         extractText()
    │                         fileStore[name] = content
    │
    ├── Generate Notes ────►  POST /api/notes
    │                              │
    │                         fileStore[name].content
    │                              │
    │                         GPT-3.5-turbo
    │                              │
    │                         Structured markdown notes
    │
    ├── Generate Quiz  ────►  POST /api/quiz
    ├── Flashcards     ────►  POST /api/flashcards
    ├── Study Plan     ────►  POST /api/studyplan
    └── AI Chat        ────►  POST /api/chat
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- An OpenAI API key → [platform.openai.com](https://platform.openai.com)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/intellichat.git
cd intellichat

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Open .env and add your OpenAI API key

# 4. Start the server
node server.js
```

### Open in browser

```
http://localhost:3001
```

---

## ⚙️ Environment Variables

Create a `.env` file in the root directory:

```env
OPENAI_API_KEY=your_openai_api_key_here
PORT=3001
```

Copy from the provided `.env.example`:

```env
OPENAI_API_KEY=your_openai_api_key_here
PORT=3001
```

---

## 📦 Dependencies

```json
{
  "express": "^4.18.2",
  "openai": "^4.0.0",
  "multer": "^1.4.5",
  "xlsx": "^0.18.5",
  "pdf-parse": "^1.1.1",
  "officeparser": "^4.0.0",
  "dotenv": "^16.0.0",
  "cors": "^2.8.5"
}
```

Install all at once:

```bash
npm install express openai multer xlsx pdf-parse officeparser dotenv cors
```

---

## 📁 Supported File Types

| Extension | Type |
|---|---|
| `.txt` | Plain text notes |
| `.pdf` | PDF documents |
| `.xlsx` / `.xls` | Excel spreadsheets |
| `.csv` | CSV data files |
| `.pptx` / `.ppt` | PowerPoint slides |

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/upload` | Upload and store file content in memory |
| `POST` | `/api/chat` | AI chat with subject + file context |
| `POST` | `/api/notes` | Generate structured notes from stored file |
| `POST` | `/api/quiz` | Generate quiz questions from stored file |
| `POST` | `/api/flashcards` | Generate flashcards from stored file |
| `POST` | `/api/studyplan` | Generate day-by-day study plan |
| `GET` | `/api/files` | List all files currently stored in session |

---

## 🎨 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Vanilla HTML, CSS, JavaScript — zero framework dependencies |
| **Backend** | Node.js + Express |
| **AI** | OpenAI GPT-3.5-turbo |
| **File Parsing** | multer, xlsx, pdf-parse, officeparser |
| **Fonts** | Inter + JetBrains Mono (Google Fonts) |
| **Storage** | In-memory (fileStore object) — files persist for the server session |

---

## 🧠 Subject Auto-Detection

IntelliChat automatically detects the subject from your filename:

| Filename pattern | Detected subject |
|---|---|
| `physics_*`, `*waves*`, `*optics*` | Physics |
| `maths_*`, `*calculus*`, `*algebra*` | Maths |
| `chemistry_*`, `*organic*` | Chemistry |
| `biology_*`, `*cells*`, `*genetics*` | Biology |
| `history_*`, `*war*` | History |
| Anything else | General |

---

## 💡 Usage Tips

1. **Upload first** — always upload a file from the sidebar before generating notes, quizzes or flashcards
2. **Re-upload after restart** — files are stored in memory; restarting the server clears them
3. **Subject rooms** — switch between Physics, Maths etc. to keep your chats and notes separate
4. **Note cards** — click **View** on any note card to read the full formatted content
5. **Quiz scoring** — complete all questions to see your final score and get encouragement
6. **Timer** — set hours/mins/secs, click Start — use it for Pomodoro-style sessions

---

## 🗺️ Roadmap

- [ ] Persistent file storage (SQLite or file system)
- [ ] Export notes as PDF
- [ ] Spaced repetition for flashcards
- [ ] Multi-user support with login
- [ ] Mobile app (React Native)
- [ ] GPT-4 upgrade option

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you'd like to change.

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'Add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a pull request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

Built with ❤️ using Node.js + OpenAI GPT

⭐ **Star this repo if IntelliChat helped you study smarter!**

</div>
