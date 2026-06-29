import { useState } from 'react';
import axios from 'axios';

const api = axios.create({ baseURL: 'https://localhost:7001/api' });

export default function Analyzer() {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [agentStep, setAgentStep] = useState(0);

  const handleFile = (f) => { setFile(f); setResult(null); setError(''); };

  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleAnalyze = async () => {
    if (!file) { setError('Please select a resume file first.'); return; }
    setLoading(true); setError(''); setResult(null); setAgentStep(0);

    const delays = [0, 4000, 10000, 18000, 26000, 34000];
    delays.forEach((delay, i) => setTimeout(() => setAgentStep(i), delay));

    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post('/resume/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000
      });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false); setAgentStep(0);
    }
  };

  const scoreColor = (s) => s >= 75 ? '#16a34a' : s >= 50 ? '#d97706' : '#dc2626';
  const scoreLabel = (s) => s >= 75 ? 'ATS Ready ✓' : s >= 50 ? 'Needs Improvement' : 'High Risk';

  const agentSteps = [
    { icon: '📄', label: 'Extracting resume content...' },
    { icon: '🎯', label: 'Identifying target role & experience level...' },
    { icon: '🔍', label: 'Searching real job postings on Google...' },
    { icon: '📌', label: 'Collecting real job listings & URLs...' },
    { icon: '⚖️', label: 'Comparing resume against real job data...' },
    { icon: '✍️', label: 'Generating market-aware feedback...' },
  ];

  return (
    <div style={st.page}>
      <div style={st.container}>

        {/* Header */}
        <header style={st.header}>
          <div style={st.logoRow}>
            <span style={st.logoIcon}>🤖</span>
            <span style={st.logoText}>Resume Analyzer AI Agent</span>
          </div>
          <h1 style={st.title}>Get Your Resume ATS Score</h1>
          <p style={st.subtitle}>
            Our AI agent searches real job postings, collects live listings,
            and scores your resume against what employers are hiring for right now.
          </p>
          <div style={st.badgeRow}>
            <span style={st.badge}>🔍 Real Google Search</span>
            <span style={st.badge}>📌 Live Job Listings</span>
            <span style={st.badge}>⚡ Gemini 2.5 Flash</span>
            <span style={st.badge}>🆓 Free</span>
          </div>
        </header>

        {/* How it works */}
        {!result && !loading && (
          <div style={st.howItWorks}>
            <h3 style={st.howTitle}>How the Agent Works</h3>
            <div style={st.howSteps}>
              {[
                { n: '1', t: 'Parse Resume', d: 'Extracts all content from your PDF or DOCX' },
                { n: '2', t: 'Search Job Postings', d: 'Finds real listings on LinkedIn, Indeed, Glassdoor' },
                { n: '3', t: 'Analyze & Score', d: 'Scores your resume vs real job requirements' },
              ].map(s => (
                <div key={s.n} style={st.howStep}>
                  <div style={st.howNum}>{s.n}</div>
                  <div>
                    <div style={st.howStepTitle}>{s.t}</div>
                    <div style={st.howStepDesc}>{s.d}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upload */}
        {!result && !loading && (
          <div style={st.uploadCard}>
            <div
              style={{ ...st.dropZone, borderColor: dragging ? '#3b82f6' : file ? '#22c55e' : '#cbd5e1', background: dragging ? '#eff6ff' : '#fafafa' }}
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
            >
              <label style={st.dropLabel}>
                <div style={st.dropIcon}>{file ? '✅' : '📂'}</div>
                <div style={st.dropMain}>{file ? file.name : 'Drop your resume here'}</div>
                <div style={st.dropSub}>{file ? `${(file.size / 1024).toFixed(1)} KB · Ready to analyze` : 'or click to browse — PDF or DOCX'}</div>
                <input type="file" accept=".pdf,.docx" onChange={(e) => handleFile(e.target.files[0])} style={{ display: 'none' }} />
              </label>
            </div>
            {error && <div style={st.errorBox}>⚠️ {error}</div>}
            <button
              style={{ ...st.analyzeBtn, opacity: !file ? 0.5 : 1, cursor: !file ? 'not-allowed' : 'pointer' }}
              onClick={handleAnalyze} disabled={!file}
            >
              🚀 Analyze My Resume
            </button>
            <p style={st.timeNote}>⏱ Agent takes 30–60 seconds — it's searching real job postings for you</p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div style={st.loadingCard}>
            <div style={st.agentHeader}>
              <div style={st.loaderRing} />
              <div>
                <h3 style={st.loadingTitle}>AI Agent Running...</h3>
                <p style={st.loadingDesc}>Searching real Google job postings and collecting live listings</p>
              </div>
            </div>
            <div style={st.stepsContainer}>
              {agentSteps.map((step, i) => (
                <div key={i} style={{
                  ...st.agentStep,
                  background: i < agentStep ? '#f0fdf4' : i === agentStep ? '#eff6ff' : '#f8fafc',
                  borderColor: i < agentStep ? '#bbf7d0' : i === agentStep ? '#bfdbfe' : '#e2e8f0',
                  opacity: i > agentStep ? 0.5 : 1
                }}>
                  <span style={st.stepIcon}>{i < agentStep ? '✅' : step.icon}</span>
                  <span style={{
                    ...st.stepLabel,
                    color: i < agentStep ? '#15803d' : i === agentStep ? '#1d4ed8' : '#94a3b8',
                    fontWeight: i === agentStep ? '700' : '400'
                  }}>
                    {step.label}
                    {i === agentStep && <span style={st.activeDot}>●</span>}
                  </span>
                </div>
              ))}
            </div>
            <p style={st.passNote}>
              {agentStep < 3
                ? '🔎 Pass 1: Agent is searching real job postings on Google...'
                : '🧠 Pass 2: Agent is scoring your resume against real listings...'}
            </p>
          </div>
        )}

        {/* Results */}
        {result && (
          <div style={st.results}>

            {/* Agent Banner */}
            <div style={st.agentBanner}>
              <span style={st.agentBannerIcon}>🤖</span>
              <div>
                <div style={st.agentBannerTitle}>Agent Identified Role</div>
                <div style={st.agentBannerContent}>
                  <strong style={{ color: '#fff', fontSize: '18px' }}>{result.job_role || 'Full Stack Developer'}</strong>
                  <span style={st.levelPill}>{result.experience_level || 'Mid-Level'}</span>
                </div>
              </div>
            </div>

            {/* Score Hero */}
            <div style={{ ...st.scoreHero, borderColor: scoreColor(result.ats_score) }}>
              <div style={st.scoreCircleWrap}>
                <svg viewBox="0 0 120 120" width="140" height="140">
                  <circle cx="60" cy="60" r="54" fill="none" stroke="#e2e8f0" strokeWidth="10" />
                  <circle cx="60" cy="60" r="54" fill="none"
                    stroke={scoreColor(result.ats_score)} strokeWidth="10"
                    strokeDasharray={`${2 * Math.PI * 54}`}
                    strokeDashoffset={`${2 * Math.PI * 54 * (1 - result.ats_score / 100)}`}
                    strokeLinecap="round" transform="rotate(-90 60 60)"
                    style={{ transition: 'stroke-dashoffset 1.2s ease' }}
                  />
                  <text x="60" y="56" textAnchor="middle" fontSize="26" fontWeight="800" fill={scoreColor(result.ats_score)}>{result.ats_score}</text>
                  <text x="60" y="72" textAnchor="middle" fontSize="11" fill="#94a3b8">/100</text>
                </svg>
              </div>
              <div style={st.scoreInfo}>
                <div style={{ ...st.scorePill, background: scoreColor(result.ats_score) }}>
                  {scoreLabel(result.ats_score)}
                </div>
                <h2 style={st.scoreTitle}>ATS Compatibility Score</h2>
                <p style={st.scoreSummary}>{result.overall_feedback}</p>
              </div>
            </div>

            {/* Market Insights */}
            {result.market_insights && (
              <div style={st.marketCard}>
                <h3 style={st.marketTitle}>📈 Live Market Insights</h3>
                <p style={st.marketText}>{result.market_insights}</p>
              </div>
            )}

            {/* ── REAL JOB LISTINGS FOUND ── */}
            {result.job_sources && result.job_sources.length > 0 && (
              <div style={st.sourcesCard}>
                <h3 style={st.sourcesTitle}>
                  📌 Real Job Postings Found by Agent
                  <span style={st.sourceCount}>{result.job_sources.length} listings</span>
                </h3>
                <p style={st.sourcesSubtitle}>These are actual job postings the agent found and used to score your resume</p>
                <div style={st.sourcesList}>
                  {result.job_sources.map((job, i) => (
                    <a
                      key={i}
                      href={job.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={st.sourceItem}
                      onMouseEnter={e => e.currentTarget.style.background = '#f0f7ff'}
                      onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                    >
                      <div style={st.sourceLeft}>
                        <div style={st.sourceNum}>{i + 1}</div>
                        <div>
                          <div style={st.sourceJobTitle}>{job.title}</div>
                          <div style={st.sourceMeta}>
                            <span style={st.sourceCompany}>🏢 {job.company}</span>
                            <span style={st.sourceDot}>·</span>
                            <span style={st.sourceLocation}>📍 {job.location}</span>
                          </div>
                        </div>
                      </div>
                      <div style={st.sourceLink}>View →</div>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Grid */}
            <div style={st.grid}>
              <div style={{ ...st.card, borderTop: '4px solid #16a34a' }}>
                <h3 style={{ ...st.cardHead, color: '#15803d' }}>✅ Strengths</h3>
                <ul style={st.ul}>{result.strengths.map((item, i) => <li key={i} style={st.li}>{item}</li>)}</ul>
              </div>
              <div style={{ ...st.card, borderTop: '4px solid #dc2626' }}>
                <h3 style={{ ...st.cardHead, color: '#b91c1c' }}>⚠️ Weaknesses</h3>
                <ul style={st.ul}>{result.weaknesses.map((item, i) => <li key={i} style={st.li}>{item}</li>)}</ul>
              </div>
              <div style={{ ...st.card, borderTop: '4px solid #2563eb' }}>
                <h3 style={{ ...st.cardHead, color: '#1d4ed8' }}>💡 Suggestions</h3>
                <ul style={st.ul}>{result.suggestions.map((item, i) => <li key={i} style={st.li}>{item}</li>)}</ul>
              </div>
              <div style={{ ...st.card, borderTop: '4px solid #7c3aed' }}>
                <h3 style={{ ...st.cardHead, color: '#6d28d9' }}>🔑 Missing Keywords</h3>
                <p style={st.keywordNote}>From real job postings — not in your resume</p>
                <div style={st.tags}>
                  {result.missing_keywords.map((kw, i) => <span key={i} style={st.tag}>{kw}</span>)}
                </div>
              </div>
            </div>

            {/* Formatting */}
            <div style={st.formatCard}>
              <h3 style={st.cardHead}>🖊️ Formatting & ATS Readability</h3>
              <p style={st.formatText}>{result.formatting_feedback}</p>
            </div>

            <div style={{ textAlign: 'center' }}>
              <button style={st.rescanBtn} onClick={() => { setResult(null); setFile(null); }}>
                ↩ Analyze Another Resume
              </button>
            </div>

          </div>
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100%{opacity:1}50%{opacity:0.3} }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>
    </div>
  );
}

const st = {
  page: { minHeight: '100vh', background: 'linear-gradient(160deg, #f0f4ff 0%, #f8fafc 60%)', padding: '48px 16px 64px' },
  container: { maxWidth: '860px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' },

  header: { textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' },
  logoRow: { display: 'flex', alignItems: 'center', gap: '10px' },
  logoIcon: { fontSize: '28px' },
  logoText: { fontSize: '16px', fontWeight: '700', color: '#3b82f6' },
  title: { fontSize: '36px', fontWeight: '800', color: '#0f172a', letterSpacing: '-1px', lineHeight: 1.2 },
  subtitle: { color: '#64748b', fontSize: '15px', maxWidth: '560px', lineHeight: '1.7' },
  badgeRow: { display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' },
  badge: { fontSize: '12px', color: '#3b82f6', background: '#eff6ff', padding: '4px 12px',
           borderRadius: '99px', border: '1px solid #bfdbfe', fontWeight: '600' },

  howItWorks: { background: '#fff', borderRadius: '16px', padding: '24px 28px', boxShadow: '0 2px 16px rgba(0,0,0,0.06)' },
  howTitle: { fontSize: '13px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' },
  howSteps: { display: 'flex', gap: '20px' },
  howStep: { flex: 1, display: 'flex', gap: '14px', alignItems: 'flex-start' },
  howNum: { width: '28px', height: '28px', borderRadius: '50%', background: '#3b82f6', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '13px', flexShrink: 0 },
  howStepTitle: { fontSize: '13px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' },
  howStepDesc: { fontSize: '12px', color: '#94a3b8', lineHeight: '1.5' },

  uploadCard: { background: '#fff', borderRadius: '20px', padding: '32px',
                boxShadow: '0 4px 32px rgba(0,0,0,0.07)', display: 'flex', flexDirection: 'column', gap: '16px' },
  dropZone: { border: '2px dashed', borderRadius: '14px', transition: 'all 0.2s' },
  dropLabel: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px',
               padding: '40px 24px', cursor: 'pointer', textAlign: 'center' },
  dropIcon: { fontSize: '48px' },
  dropMain: { fontSize: '16px', fontWeight: '600', color: '#334155' },
  dropSub: { fontSize: '13px', color: '#94a3b8' },
  errorBox: { background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '12px 16px', borderRadius: '10px', fontSize: '14px' },
  analyzeBtn: { background: 'linear-gradient(135deg, #3b82f6, #2563eb)', color: '#fff', border: 'none',
                padding: '15px', borderRadius: '12px', fontSize: '16px', fontWeight: '700', width: '100%' },
  timeNote: { textAlign: 'center', fontSize: '12px', color: '#94a3b8' },

  loadingCard: { background: '#fff', borderRadius: '20px', padding: '36px',
                 boxShadow: '0 4px 32px rgba(0,0,0,0.07)', display: 'flex', flexDirection: 'column', gap: '24px' },
  agentHeader: { display: 'flex', alignItems: 'center', gap: '20px' },
  loaderRing: { width: '48px', height: '48px', border: '4px solid #e2e8f0', borderTop: '4px solid #3b82f6',
                borderRadius: '50%', animation: 'spin 0.9s linear infinite', flexShrink: 0 },
  loadingTitle: { fontSize: '18px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' },
  loadingDesc: { fontSize: '13px', color: '#64748b' },
  stepsContainer: { display: 'flex', flexDirection: 'column', gap: '8px' },
  agentStep: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px',
               borderRadius: '10px', border: '1px solid', transition: 'all 0.4s ease' },
  stepIcon: { fontSize: '18px', width: '24px', textAlign: 'center' },
  stepLabel: { fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' },
  activeDot: { color: '#3b82f6', animation: 'pulse 1s ease infinite', fontSize: '10px' },
  passNote: { textAlign: 'center', fontSize: '13px', color: '#64748b', fontStyle: 'italic',
              background: '#f8fafc', padding: '10px', borderRadius: '8px' },

  results: { display: 'flex', flexDirection: 'column', gap: '20px' },

  agentBanner: { background: 'linear-gradient(135deg, #1e293b, #334155)', borderRadius: '16px',
                 padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '16px' },
  agentBannerIcon: { fontSize: '32px' },
  agentBannerTitle: { fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' },
  agentBannerContent: { display: 'flex', alignItems: 'center', gap: '12px' },
  levelPill: { background: '#3b82f6', color: '#fff', fontSize: '11px', fontWeight: '700', padding: '3px 10px', borderRadius: '99px' },

  scoreHero: { background: '#fff', borderRadius: '20px', padding: '32px 36px',
               boxShadow: '0 4px 32px rgba(0,0,0,0.07)', border: '2px solid',
               display: 'flex', alignItems: 'center', gap: '36px' },
  scoreCircleWrap: { flexShrink: 0 },
  scoreInfo: { display: 'flex', flexDirection: 'column', gap: '10px' },
  scorePill: { color: '#fff', fontSize: '12px', fontWeight: '700', padding: '5px 14px',
               borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '0.8px', alignSelf: 'flex-start' },
  scoreTitle: { fontSize: '22px', fontWeight: '800', color: '#0f172a' },
  scoreSummary: { color: '#475569', fontSize: '14px', lineHeight: '1.7' },

  marketCard: { background: 'linear-gradient(135deg, #eff6ff, #f0fdf4)', borderRadius: '16px', padding: '24px', border: '1px solid #bfdbfe' },
  marketTitle: { fontSize: '14px', fontWeight: '700', color: '#1d4ed8', marginBottom: '10px' },
  marketText: { color: '#1e3a5f', fontSize: '14px', lineHeight: '1.7' },

  sourcesCard: { background: '#fff', borderRadius: '16px', padding: '24px',
                 boxShadow: '0 2px 16px rgba(0,0,0,0.06)', border: '1px solid #e0f2fe' },
  sourcesTitle: { fontSize: '14px', fontWeight: '700', color: '#0369a1', marginBottom: '6px',
                  display: 'flex', alignItems: 'center', gap: '10px' },
  sourceCount: { background: '#e0f2fe', color: '#0369a1', fontSize: '11px', fontWeight: '700',
                 padding: '2px 10px', borderRadius: '99px' },
  sourcesSubtitle: { fontSize: '12px', color: '#94a3b8', marginBottom: '16px', fontStyle: 'italic' },
  sourcesList: { display: 'flex', flexDirection: 'column', gap: '10px' },
  sourceItem: { display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '14px 16px', borderRadius: '10px', border: '1px solid #e2e8f0',
                background: '#fff', textDecoration: 'none', transition: 'background 0.2s', cursor: 'pointer' },
  sourceLeft: { display: 'flex', alignItems: 'center', gap: '14px' },
  sourceNum: { width: '28px', height: '28px', borderRadius: '50%', background: '#0ea5e9', color: '#fff',
               display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800',
               fontSize: '12px', flexShrink: 0 },
  sourceJobTitle: { fontSize: '14px', fontWeight: '600', color: '#1e293b', marginBottom: '4px' },
  sourceMeta: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748b' },
  sourceCompany: { color: '#475569' },
  sourceDot: { color: '#cbd5e1' },
  sourceLocation: { color: '#475569' },
  sourceLink: { fontSize: '13px', fontWeight: '600', color: '#0ea5e9', whiteSpace: 'nowrap' },

  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  card: { background: '#fff', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 16px rgba(0,0,0,0.06)' },
  cardHead: { fontSize: '14px', fontWeight: '700', marginBottom: '12px' },
  ul: { paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '8px' },
  li: { color: '#475569', fontSize: '13px', lineHeight: '1.6' },
  keywordNote: { fontSize: '11px', color: '#94a3b8', marginBottom: '12px', fontStyle: 'italic' },
  tags: { display: 'flex', flexWrap: 'wrap', gap: '8px' },
  tag: { background: '#ede9fe', color: '#6d28d9', padding: '5px 12px', borderRadius: '99px', fontSize: '12px', fontWeight: '600' },

  formatCard: { background: '#fff', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 16px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' },
  formatText: { color: '#475569', fontSize: '14px', lineHeight: '1.7', marginTop: '10px' },

  rescanBtn: { background: '#f8fafc', color: '#334155', border: '1px solid #e2e8f0',
               padding: '13px 32px', borderRadius: '12px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }
};
