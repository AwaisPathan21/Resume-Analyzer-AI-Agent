# Resume Analyzer AI Agent

A true two-pass AI agent that analyzes resumes against REAL current job market data.

## How the Agent Works

**Pass 1 — Research Agent (with Google Search)**
- Reads the resume and identifies the target role and experience level
- Autonomously searches Google for real current job postings
- Collects live market data: in-demand skills, trending keywords, salary ranges

**Pass 2 — Analysis Agent (pure reasoning)**
- Takes the resume + real research findings from Pass 1
- Scores the resume against actual market demand
- Produces structured feedback grounded in real job postings

## Output
- ATS Score (0–100) based on real market alignment
- Identified Job Role & Experience Level
- Live Market Insights
- Strengths, Weaknesses, Suggestions
- Missing Keywords (from real job postings)
- Formatting Feedback

## Tech Stack
- **Backend:** ASP.NET Core 8 Web API, PdfPig, DocumentFormat.OpenXml, Serilog
- **AI:** Google Gemini 2.5 Flash with google_search grounding tool
- **Frontend:** React 18 + Vite, Axios

## Setup

### 1. Get Free Gemini API Key
https://aistudio.google.com/app/apikey (free, no credit card)

### 2. Backend
```bash
cd ResumeAnalyzerAgent.API
dotnet restore
dotnet user-secrets init
dotnet user-secrets set "Gemini:ApiKey" "your-key-here"
dotnet run
```

### 3. Frontend
```bash
cd resume-analyzer-client
npm install
npm run dev
```

Open http://localhost:5173

## Notes
- Agent takes 30–60 seconds — it's doing real Google searches
- Free tier: 15 req/min, 1500/day
- Supports PDF and DOCX (text-based, not scanned)
