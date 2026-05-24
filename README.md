# AutoDoc AI: Intelligent Technical Documentation Agent

AutoDoc AI is a modern, high-fidelity AI-powered developer platform built to automatically generate and synchronize technical documentation. It eliminates documentation debt by scanning source libraries, reviewing commit changes in Pull Requests, and indexing console deployment logs—producing beautifully formatted API guides, README summaries, and release notes in seconds.

Designed as a premium, professional hackathon portfolio, the platform incorporates a full-feature React (Vite + Tailwind CSS v4 + Framer Motion) frontend and a Python Flask backend integrated with the Google Gemini API.

---

## 🚀 Key Features

1. **Source Code Analyst**: Upload script files (`.py`, `.js`, `.java`) or paste repository links to build technical README sheets and complete function-level param models.
2. **Git PR Scanner**: Simulate code changes using diff boundaries to analyze architectural changes, security risks, and rebuild documentation on the fly.
3. **Deployment Log Indexer**: Paste stdout logs to generate release logs, extract database migration details, and compile developer release notes.
4. **Cloud AI Brain Integration**: Native support for the Gemini 1.5 Flash models.
5. **Interactive Preset Sandbox**: Complete offline simulated engine out-of-the-box for smooth, reliable local hackathon presentations.
6. **Multi-Format Export**: Copy documentation directly to clipboard or compile technical briefs into styled PDF documents.
7. **Premium Styling System**: Responsive collapsible navigation bar, glassmorphism layouts, glowing indicators, animated visual loading states, and dark/light toggles.

---

## 🛠 Tech Stack

* **Frontend**: React.js + Vite, Tailwind CSS v4, Framer Motion, Lucide React
* **Backend**: Python Flask, CORS Headers, Python-Dotenv
* **PDF Compiler**: ReportLab (Python)
* **Cloud AI**: Google Gemini 1.5 Flash API (SDK: `google-generativeai`)

---

## 📂 Project Structure

```text
autodoc-ai/
├── backend/
│   ├── app.py              # Main Flask server APIs
│   ├── requirements.txt    # Python service dependencies
│   └── samples.py          # Preloaded code presets and logs
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable layout and loaded cards
│   │   ├── pages/          # Landing, Dashboard, and core workspaces
│   │   ├── App.jsx         # App routing coordinator
│   │   ├── index.css       # Tailwind CSS v4 styling rules
│   │   └── api.js          # API client wrapper with offline backups
│   ├── package.json        # Frontend library packages
│   └── vite.config.js      # Vite and Tailwind configurations
└── README.md               # Product installation guide
```

---

## 🏁 Quick Start & Installation

To run the complete system locally, open two terminal windows on your system: one for the backend and one for the frontend.

### 1. Set Up Python Backend Service
Open a terminal in the `backend/` directory:
```bash
cd backend

# Create a virtual environment
python -m venv venv

# Activate virtual environment
# On Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start Flask server
python app.py
```
The backend server will launch at `http://127.0.0.1:5000`.

### 2. Set Up React Frontend Studio
Open a secondary terminal in the `frontend/` directory:
```bash
cd frontend

# Install packages
npm install

# Start Vite developer server
npm run dev
```
The React studio will boot up at `http://localhost:5173`. Open this URL in your web browser.

---

## 💡 Gemini API Key Activation

AutoDoc AI functions completely out-of-the-box using preconfigured offline sandbox simulations (extremely reliable for live hackathons!). To enable real-time Cloud AI evaluations:
1. Click the **"Configure Gemini"** button in the top right navigation bar of the application.
2. Enter your custom Google Gemini API Key and click **"Save Settings"**.
3. Submit your own custom source code files, and our models will analyze your files dynamically.

---

## 🎓 Demo Guide for Presentation

During live hackathons, showcase the features using these structured steps:
1. **Interactive Hero**: Walk through the landing page highlights and click **"Launch Dashboard"** to enter the core hub.
2. **Dashboard Overview**: Showcase the system metrics counters, active pipelines, and visual card links.
3. **API Engine Toggle**: Switch the Dark/Light theme in the header to demonstrate visual adaptations of glassmorphic card overlays.
4. **Source Code Analyst**: 
   * Navigate to the **"Doc Generator"** page.
   * Click one of the quick presets (e.g. `🐍 Python Calculator`) to instantly preload code.
   * Click **"Generate Technical Docs"**. 
   * Click through the results tabs (README, Functions, Architecture) to show the formatted Markdown output.
   * Click **"Export PDF"** to demonstrate compiling and downloading the file.
5. **Git PR Analyzer**: Paste simulated payment Service diff logs, click scan to display security risk notes and updated models.
6. **Log Changelogger**: Submit Kubernetes rollout records to parse and automatically create formatted release notes.
