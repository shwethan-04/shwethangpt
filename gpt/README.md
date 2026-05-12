# 🤖 ShwethanGPT — AI Chatbot

A modern AI-style chatbot web app with a stunning glassmorphism UI, built with Python Flask and vanilla JavaScript.

---

## ✨ Features

- 💬 **Chat interface** — ChatGPT-style message bubbles with timestamps
- 🧠 **Smart NLP matching** — keyword + fuzzy matching for predefined Q&A
- 🎨 **Glassmorphism UI** — dark/light theme with gradient animations
- ✨ **Particles background** — animated interactive particle system
- ⌨️ **Typing effect** — character-by-character bot response animation
- 🎙️ **Voice input** — Web Speech API (Chrome/Edge)
- 🔊 **Text-to-speech** — bot speaks responses aloud
- 📱 **Responsive** — works on mobile and desktop
- 💾 **Chat history** — persisted in localStorage
- 📤 **Export chat** — download conversation as .txt
- 🌙 **Dark/Light mode** — toggle with persistence
- 😄 **Emoji picker** — insert emojis into messages
- 🔔 **Sound effects** — subtle Web Audio API tones

---

## 🚀 Quick Start

### 1. Clone / Download the project

```bash
# If using git
git clone <repo-url>
cd shwethangpt
```

### 2. Create a virtual environment (recommended)

```bash
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Run the app

```bash
python app.py
```

### 5. Open in browser

```
http://localhost:5000
```

---

## 📁 Project Structure

```
shwethangpt/
├── app.py              # Flask backend — API endpoints + NLP matching
├── questions.json      # Predefined Q&A knowledge base
├── requirements.txt    # Python dependencies
├── README.md           # This file
├── templates/
│   └── index.html      # Main chat UI
└── static/
    ├── style.css       # Glassmorphism + dark theme styles
    └── script.js       # All frontend logic
```

---

## 🧠 How It Works

1. User types a message and hits Enter (or clicks Send)
2. Frontend POSTs to `/chat` with `{ "message": "..." }`
3. Flask backend runs NLP matching:
   - Cleans and normalizes the input
   - Checks for exact keyword matches
   - Falls back to partial and fuzzy matching
4. Returns the best matching answer from `questions.json`
5. Frontend renders the response with a typing animation

---

## 📚 Topics ShwethanGPT Knows About

| Category | Sample Questions |
|---|---|
| Identity | "Who are you?", "Who created you?" |
| Python | "What is Python?", "Tell me about Python" |
| AI | "What is AI?", "Tell me about artificial intelligence" |
| Machine Learning | "What is machine learning?", "Explain ML" |
| Deep Learning | "What is deep learning?", "Neural networks" |
| Web Development | "What is web development?", "Frontend vs backend" |
| Flask | "What is Flask?", "Python Flask" |
| JavaScript | "What is JavaScript?", "Tell me about JS" |
| React | "What is React?", "ReactJS" |
| Data Science | "What is data science?" |
| Cloud Computing | "What is cloud computing?", "AWS" |
| Cybersecurity | "What is cybersecurity?", "Hacking" |
| Blockchain | "What is blockchain?", "Crypto" |
| Git | "What is Git?", "GitHub" |
| Linux | "What is Linux?", "Ubuntu" |
| DevOps | "What is DevOps?", "Docker" |
| API | "What is an API?", "REST API" |
| Database | "What is a database?", "SQL vs NoSQL" |
| Fun | "Tell me a joke", "Motivate me" |
| General | "Hello", "Bye", "Thank you", "Help" |

---

## 🔧 Adding New Q&A

Edit `questions.json` and add a new entry:

```json
"my_topic": {
  "keywords": ["keyword1", "keyword2", "phrase to match"],
  "answer": "Your answer here. Supports **markdown**!"
}
```

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Serve the chat UI |
| POST | `/chat` | Send a message, get a reply |
| GET | `/questions` | List all Q&A categories |
| GET | `/health` | Health check |

### POST `/chat`

**Request:**
```json
{ "message": "What is Python?" }
```

**Response:**
```json
{
  "reply": "🐍 Python is a high-level...",
  "confidence": 0.85,
  "timestamp": "14:32"
}
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.8+ · Flask 3.0 |
| Frontend | HTML5 · CSS3 · Vanilla JavaScript |
| Animations | Particles.js · CSS keyframes |
| Markdown | Marked.js |
| Icons | Font Awesome 6 |
| Fonts | Google Fonts (Inter) |
| Storage | Browser localStorage |

---

## 📝 License

MIT — free to use, modify, and distribute.

---

Made with ❤️ by **Shwethan**
