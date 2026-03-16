import React, { useState, useEffect, useRef, useCallback } from 'react';

const API = 'http://localhost:8000';

// ─── Global Styles ────────────────────────────────────────────────────────────
const GlobalStyle = () => (
  <style>{`
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --cream: #f5f2ed;
      --warm-white: #faf8f5;
      --charcoal: #1a1a18;
      --dark: #2a2a26;
      --mid: #5a5a54;
      --light-mid: #8a8a82;
      --border: #e0ddd6;
      --accent-gold: #b8955a;
      --accent-sage: #7a9e7e;
      --accent-rust: #c4622d;
      --accent-slate: #4a6580;
      --panel-hover: #1a1a18;
      --font-display: 'Cormorant Garamond', Georgia, serif;
      --font-body: 'DM Sans', system-ui, sans-serif;
    }

    html { scroll-behavior: smooth; }

    body {
      background: var(--cream);
      color: var(--charcoal);
      font-family: var(--font-body);
      font-weight: 300;
      font-size: 15px;
      line-height: 1.6;
      overflow-x: hidden;
      cursor: default;
    }

    ::selection { background: var(--charcoal); color: var(--cream); }

    /* Scrollbar */
    ::-webkit-scrollbar { width: 3px; }
    ::-webkit-scrollbar-track { background: var(--cream); }
    ::-webkit-scrollbar-thumb { background: var(--charcoal); }

    /* Transitions */
    .fade-in { animation: fadeIn 0.7s ease forwards; }
    .slide-up { animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:.4; } }
    @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
    @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }

    /* Nav */
    nav {
      position: fixed; top: 0; left: 0; right: 0; z-index: 1000;
      display: flex; justify-content: space-between; align-items: center;
      padding: 20px 48px;
      background: transparent;
      mix-blend-mode: normal;
      transition: background 0.4s ease, padding 0.3s ease;
    }
    nav.scrolled {
      background: rgba(245,242,237,0.95);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
      padding: 14px 48px;
    }
    .nav-logo {
      font-family: var(--font-display);
      font-size: 22px; font-weight: 600;
      letter-spacing: 0.02em;
      cursor: pointer;
      color: var(--charcoal);
      text-decoration: none;
    }
    .nav-logo span { color: var(--accent-gold); }
    .nav-links { display: flex; gap: 36px; align-items: center; }
    .nav-link {
      font-size: 13px; font-weight: 400; letter-spacing: 0.08em;
      text-transform: uppercase; cursor: pointer;
      color: var(--mid); text-decoration: none;
      position: relative; padding-bottom: 2px;
      transition: color 0.25s;
    }
    .nav-link::after {
      content: ''; position: absolute; bottom: 0; left: 0;
      width: 0; height: 1px; background: var(--charcoal);
      transition: width 0.3s ease;
    }
    .nav-link:hover { color: var(--charcoal); }
    .nav-link:hover::after { width: 100%; }
    .nav-link.active { color: var(--charcoal); }
    .nav-link.active::after { width: 100%; }

    /* Hero Grid */
    .hero-section {
      min-height: 100vh;
      display: grid;
      grid-template-rows: 1fr auto;
      padding-top: 0;
    }

    .hero-top {
      display: grid;
      grid-template-columns: 1fr 1fr;
      grid-template-rows: 1fr 1fr;
      height: 100vh;
    }

    .hero-panel {
      position: relative; overflow: hidden;
      cursor: pointer;
      border: 1px solid rgba(26,26,24,0.08);
    }

    .hero-panel .panel-bg {
      position: absolute; inset: 0;
      background-size: cover; background-position: center;
      transition: transform 0.7s cubic-bezier(0.16,1,0.3,1);
      filter: grayscale(20%);
    }
    .hero-panel:hover .panel-bg { transform: scale(1.04); }

    .hero-panel .panel-overlay {
      position: absolute; inset: 0;
      background: rgba(26,26,24,0);
      transition: background 0.4s ease;
    }
    .hero-panel:hover .panel-overlay { background: rgba(26,26,24,0.72); }

    .hero-panel .panel-content {
      position: absolute; inset: 0;
      display: flex; flex-direction: column;
      justify-content: flex-end; padding: 40px;
    }

    .panel-number {
      font-size: 11px; font-weight: 400; letter-spacing: 0.15em;
      text-transform: uppercase; color: var(--cream);
      opacity: 0; transform: translateY(10px);
      transition: opacity 0.35s 0.05s ease, transform 0.35s 0.05s ease;
    }
    .hero-panel:hover .panel-number { opacity: 0.6; transform: translateY(0); }

    .panel-title {
      font-family: var(--font-display);
      font-size: 36px; font-weight: 500;
      color: var(--cream); line-height: 1.1;
      transform: translateY(20px); opacity: 0;
      transition: opacity 0.4s 0.1s ease, transform 0.4s 0.1s ease;
    }
    .hero-panel:hover .panel-title { opacity: 1; transform: translateY(0); }

    .panel-desc {
      font-size: 13px; line-height: 1.7;
      color: rgba(245,242,237,0.75);
      margin-top: 8px;
      transform: translateY(15px); opacity: 0;
      transition: opacity 0.4s 0.15s ease, transform 0.4s 0.15s ease;
    }
    .hero-panel:hover .panel-desc { opacity: 1; transform: translateY(0); }

    .panel-arrow {
      display: inline-flex; align-items: center; gap: 8px;
      margin-top: 20px;
      font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase;
      color: var(--cream); font-weight: 400;
      opacity: 0; transform: translateY(10px);
      transition: opacity 0.4s 0.2s ease, transform 0.4s 0.2s ease;
    }
    .hero-panel:hover .panel-arrow { opacity: 1; transform: translateY(0); }
    .panel-arrow-icon { font-size: 18px; transition: transform 0.3s; }
    .hero-panel:hover .panel-arrow-icon { transform: translateX(4px); }

    /* Hero intro text (top-left corner) */
    .hero-intro {
      position: absolute; top: 50%; left: 50%;
      transform: translate(-50%, -50%);
      text-align: center; z-index: 10; pointer-events: none;
      padding: 40px;
      mix-blend-mode: multiply;
    }

    /* Ticker */
    .ticker-wrap {
      background: var(--charcoal); color: var(--cream);
      padding: 12px 0; overflow: hidden;
      border-top: 1px solid rgba(245,242,237,0.1);
    }
    .ticker-track {
      display: flex; gap: 0;
      animation: marquee 30s linear infinite;
      width: max-content;
    }
    .ticker-item {
      display: flex; align-items: center; gap: 8px;
      padding: 0 48px;
      font-size: 12px; letter-spacing: 0.06em;
      white-space: nowrap;
      font-weight: 400;
    }
    .ticker-dot {
      width: 4px; height: 4px; border-radius: 50%;
      background: var(--accent-gold);
      flex-shrink: 0;
    }
    .ticker-val { color: var(--accent-gold); }
    .ticker-val.neg { color: #e06060; }

    /* Section layouts */
    .section { padding: 120px 48px; }
    .section-sm { padding: 80px 48px; }
    .section-label {
      font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase;
      color: var(--accent-gold); font-weight: 400; margin-bottom: 24px;
    }
    .section-title {
      font-family: var(--font-display);
      font-size: clamp(42px, 6vw, 80px);
      font-weight: 500; line-height: 1.05;
      letter-spacing: -0.01em;
      color: var(--charcoal);
    }
    .section-title em { font-style: italic; color: var(--mid); }
    .section-subtitle {
      font-size: 16px; color: var(--mid); line-height: 1.7;
      max-width: 480px; margin-top: 20px; font-weight: 300;
    }

    /* How it works */
    .steps-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1px;
      background: var(--border);
      margin-top: 60px;
    }
    .step-card {
      background: var(--warm-white);
      padding: 48px 36px;
      transition: background 0.3s;
      position: relative;
    }
    .step-card:hover { background: var(--charcoal); }
    .step-num {
      font-family: var(--font-display);
      font-size: 64px; font-weight: 300;
      color: var(--border); line-height: 1;
      transition: color 0.3s;
    }
    .step-card:hover .step-num { color: rgba(245,242,237,0.15); }
    .step-name {
      font-family: var(--font-display);
      font-size: 22px; font-weight: 500;
      margin-top: 20px; color: var(--charcoal);
      transition: color 0.3s;
    }
    .step-card:hover .step-name { color: var(--cream); }
    .step-text {
      font-size: 13px; line-height: 1.7;
      color: var(--mid); margin-top: 12px;
      transition: color 0.3s;
    }
    .step-card:hover .step-text { color: rgba(245,242,237,0.65); }

    /* Input Page */
    .page-hero {
      padding: 160px 48px 80px;
      border-bottom: 1px solid var(--border);
    }
    .input-area {
      display: grid;
      grid-template-columns: 1fr 380px;
      gap: 1px;
      background: var(--border);
      min-height: 60vh;
    }
    .input-main { background: var(--warm-white); padding: 48px; }
    .input-sidebar { background: var(--cream); padding: 48px 36px; }

    .fancy-textarea {
      width: 100%;
      min-height: 340px;
      background: transparent;
      border: none;
      outline: none;
      resize: vertical;
      font-family: var(--font-body);
      font-size: 15px; font-weight: 300;
      line-height: 1.8;
      color: var(--charcoal);
      padding: 0;
    }
    .fancy-textarea::placeholder { color: var(--light-mid); }

    .input-divider {
      border: none;
      border-top: 1px solid var(--border);
      margin: 32px 0;
    }

    .method-btn {
      display: flex; align-items: center; gap: 12px;
      width: 100%; padding: 16px 20px;
      background: transparent;
      border: 1px solid var(--border);
      cursor: pointer; margin-bottom: 8px;
      transition: all 0.25s;
      font-family: var(--font-body);
      font-size: 13px; font-weight: 400;
      color: var(--mid); text-align: left;
    }
    .method-btn:hover { background: var(--charcoal); color: var(--cream); border-color: var(--charcoal); }
    .method-btn.active { background: var(--charcoal); color: var(--cream); border-color: var(--charcoal); }
    .method-icon { font-size: 18px; }

    .cta-btn {
      display: inline-flex; align-items: center; gap: 12px;
      padding: 18px 36px;
      background: var(--charcoal); color: var(--cream);
      border: none; cursor: pointer;
      font-family: var(--font-body);
      font-size: 13px; letter-spacing: 0.08em; text-transform: uppercase;
      transition: all 0.3s; font-weight: 400;
    }
    .cta-btn:hover { background: var(--accent-gold); }
    .cta-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .cta-btn-outline {
      display: inline-flex; align-items: center; gap: 12px;
      padding: 16px 32px;
      background: transparent; color: var(--charcoal);
      border: 1px solid var(--charcoal); cursor: pointer;
      font-family: var(--font-body);
      font-size: 13px; letter-spacing: 0.08em; text-transform: uppercase;
      transition: all 0.3s; font-weight: 400;
    }
    .cta-btn-outline:hover { background: var(--charcoal); color: var(--cream); }

    /* Results */
    .results-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1px;
      background: var(--border);
    }
    .result-panel { background: var(--warm-white); padding: 48px; }
    .result-label {
      font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase;
      color: var(--light-mid); margin-bottom: 24px;
      display: flex; align-items: center; gap: 10px;
    }
    .result-label::after {
      content: ''; flex: 1; height: 1px; background: var(--border);
    }

    .summary-text {
      font-family: var(--font-display);
      font-size: 20px; font-weight: 400; line-height: 1.7;
      color: var(--charcoal);
    }

    .sentence-item {
      display: flex; gap: 16px; align-items: flex-start;
      padding: 14px 0; border-bottom: 1px solid var(--border);
      transition: background 0.2s;
    }
    .sentence-bar-wrap {
      width: 4px; flex-shrink: 0;
      background: var(--border); border-radius: 2px;
      position: relative; margin-top: 4px;
      height: calc(100% - 8px);
      min-height: 40px;
      align-self: stretch;
    }
    .sentence-bar {
      position: absolute; bottom: 0; left: 0; right: 0;
      background: var(--accent-gold); border-radius: 2px;
      transition: height 0.5s ease;
    }
    .sentence-text { font-size: 13px; line-height: 1.7; color: var(--mid); flex: 1; }
    .sentence-text.highlighted { color: var(--charcoal); font-weight: 400; }
    .sentence-score {
      font-size: 11px; color: var(--light-mid); flex-shrink: 0;
      font-variant-numeric: tabular-nums;
    }
    .sentence-badge {
      font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase;
      background: var(--charcoal); color: var(--cream);
      padding: 2px 8px; border-radius: 1px;
    }

    /* Keywords */
    .keyword-cloud { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
    .keyword-tag {
      font-size: 12px; letter-spacing: 0.06em;
      padding: 6px 14px;
      border: 1px solid var(--border);
      color: var(--mid); font-weight: 400;
      transition: all 0.2s;
      cursor: default;
    }
    .keyword-tag:hover { background: var(--charcoal); color: var(--cream); border-color: var(--charcoal); }
    .keyword-tag.top { border-color: var(--accent-gold); color: var(--accent-gold); }

    /* Stats row */
    .stats-row {
      display: grid; grid-template-columns: repeat(3, 1fr);
      gap: 1px; background: var(--border);
    }
    .stat-box { background: var(--warm-white); padding: 32px; text-align: center; }
    .stat-val {
      font-family: var(--font-display);
      font-size: 48px; font-weight: 300;
      line-height: 1; color: var(--charcoal);
    }
    .stat-unit { font-size: 18px; color: var(--accent-gold); }
    .stat-label { font-size: 12px; color: var(--mid); margin-top: 8px; letter-spacing: 0.08em; text-transform: uppercase; }

    /* Sentiment meter */
    .sentiment-bar-bg {
      height: 4px; background: var(--border);
      border-radius: 2px; overflow: hidden; margin-top: 8px;
    }
    .sentiment-bar-fill {
      height: 100%; border-radius: 2px;
      transition: width 0.8s ease;
    }

    /* Analytics */
    .analytics-grid {
      display: grid; grid-template-columns: 1fr 1fr;
      gap: 1px; background: var(--border);
      margin-top: 60px;
    }
    .analytics-card { background: var(--warm-white); padding: 48px; }
    .analytics-chart { margin-top: 24px; }
    .bar-item { margin-bottom: 14px; }
    .bar-label {
      display: flex; justify-content: space-between;
      font-size: 12px; color: var(--mid); margin-bottom: 6px;
    }
    .bar-track { height: 2px; background: var(--border); }
    .bar-fill { height: 100%; background: var(--accent-gold); transition: width 0.8s ease; }

    /* Market Briefing */
    .briefing-header {
      background: var(--charcoal); color: var(--cream);
      padding: 80px 48px; margin-bottom: 1px;
    }
    .briefing-date {
      font-size: 12px; letter-spacing: 0.15em; text-transform: uppercase;
      color: rgba(245,242,237,0.5); margin-bottom: 16px;
    }
    .briefing-title {
      font-family: var(--font-display);
      font-size: clamp(48px, 8vw, 96px);
      font-weight: 300; line-height: 0.95;
      letter-spacing: -0.02em;
    }
    .briefing-mood {
      display: inline-block;
      margin-top: 24px;
      font-size: 12px; letter-spacing: 0.15em; text-transform: uppercase;
      padding: 8px 20px;
      border: 1px solid rgba(245,242,237,0.3);
      color: var(--accent-gold);
    }

    .briefing-items {
      display: grid; gap: 1px; background: var(--border);
    }
    .briefing-item {
      background: var(--warm-white); padding: 36px 48px;
      display: grid; grid-template-columns: 60px 1fr auto;
      gap: 24px; align-items: start;
      transition: background 0.3s;
    }
    .briefing-item:hover { background: #f0ece5; }
    .briefing-idx {
      font-family: var(--font-display);
      font-size: 36px; font-weight: 300;
      color: var(--border); line-height: 1;
    }
    .briefing-item-title {
      font-family: var(--font-display);
      font-size: 20px; font-weight: 500;
      color: var(--charcoal); margin-bottom: 8px;
    }
    .briefing-item-text { font-size: 13px; color: var(--mid); line-height: 1.7; }
    .briefing-kw { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 10px; }
    .briefing-kw-tag {
      font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase;
      color: var(--light-mid); padding: 3px 10px;
      border: 1px solid var(--border);
    }

    /* History Page */
    .history-list { margin-top: 48px; }
    .history-item {
      display: grid; grid-template-columns: 1fr auto;
      align-items: center; gap: 24px;
      padding: 24px 0;
      border-bottom: 1px solid var(--border);
      cursor: pointer; transition: background 0.2s;
    }
    .history-item:hover { background: rgba(26,26,24,0.03); padding-left: 12px; }
    .history-item-title {
      font-family: var(--font-display);
      font-size: 18px; font-weight: 500; color: var(--charcoal);
    }
    .history-item-preview { font-size: 13px; color: var(--mid); margin-top: 4px; }
    .history-meta { text-align: right; flex-shrink: 0; }
    .history-date { font-size: 12px; color: var(--light-mid); }
    .history-sentiment {
      display: inline-block; margin-top: 4px;
      font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase;
      padding: 3px 10px;
    }
    .history-sentiment.pos { background: rgba(122,158,126,0.15); color: var(--accent-sage); }
    .history-sentiment.neg { background: rgba(196,98,45,0.15); color: var(--accent-rust); }
    .history-sentiment.neu { background: rgba(90,90,84,0.1); color: var(--mid); }

    /* Empty state */
    .empty-state {
      padding: 80px 48px; text-align: center; border: 1px solid var(--border);
    }
    .empty-icon { font-size: 48px; opacity: 0.3; margin-bottom: 20px; }
    .empty-text { font-family: var(--font-display); font-size: 24px; color: var(--mid); }

    /* Loader */
    .loader {
      display: inline-block; width: 20px; height: 20px;
      border: 2px solid rgba(245,242,237,0.3);
      border-top-color: var(--cream);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    .loader-dark {
      border-color: rgba(26,26,24,0.15);
      border-top-color: var(--charcoal);
    }

    /* Notifications */
    .toast {
      position: fixed; bottom: 40px; right: 40px;
      background: var(--charcoal); color: var(--cream);
      padding: 16px 24px; z-index: 9999;
      font-size: 13px; display: flex; align-items: center; gap: 12px;
      animation: slideUp 0.3s ease;
      max-width: 360px;
    }
    .toast.error { background: var(--accent-rust); }
    .toast.success { background: var(--accent-sage); }

    /* Footer */
    footer {
      background: var(--charcoal); color: var(--cream);
      padding: 60px 48px;
      display: grid; grid-template-columns: 1fr auto;
      align-items: end;
      border-top: 1px solid rgba(245,242,237,0.08);
    }
    .footer-logo {
      font-family: var(--font-display);
      font-size: 28px; font-weight: 500; letter-spacing: -0.01em;
    }
    .footer-tagline { font-size: 13px; color: rgba(245,242,237,0.5); margin-top: 8px; }
    .footer-right { text-align: right; font-size: 12px; color: rgba(245,242,237,0.4); }

    /* Responsive */
    @media (max-width: 900px) {
      nav { padding: 16px 24px; }
      .nav-links { display: none; }
      .hero-top { grid-template-columns: 1fr; }
      .section { padding: 80px 24px; }
      .steps-grid { grid-template-columns: 1fr 1fr; }
      .results-grid { grid-template-columns: 1fr; }
      .input-area { grid-template-columns: 1fr; }
      .analytics-grid { grid-template-columns: 1fr; }
      .stats-row { grid-template-columns: 1fr; }
      footer { grid-template-columns: 1fr; gap: 24px; }
      .footer-right { text-align: left; }
      .briefing-item { grid-template-columns: 1fr; }
    }
  `}</style>
);

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ message, type = 'default', onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <div className={`toast ${type}`}>
      <span>{type === 'error' ? '✕' : '✓'}</span>
      <span>{message}</span>
    </div>
  );
}

// ─── Nav ─────────────────────────────────────────────────────────────────────
function Nav({ page, setPage }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);
  const links = [
    { id: 'home', label: 'Home' },
    { id: 'input', label: 'Analyse' },
    { id: 'briefing', label: 'Briefing' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'history', label: 'Archive' },
  ];
  return (
    <nav className={scrolled ? 'scrolled' : ''}>
      <div className="nav-logo" onClick={() => setPage('home')}>
        Fin<span>Brief</span> AI
      </div>
      <div className="nav-links">
        {links.map(l => (
          <span
            key={l.id}
            className={`nav-link${page === l.id ? ' active' : ''}`}
            onClick={() => setPage(l.id)}
          >{l.label}</span>
        ))}
      </div>
    </nav>
  );
}

// ─── Ticker ───────────────────────────────────────────────────────────────────
function Ticker() {
  const items = [
    { sym: 'S&P 500', val: '5,234.18', chg: '+0.82%', pos: true },
    { sym: 'NASDAQ', val: '16,428.82', chg: '+1.14%', pos: true },
    { sym: 'DOW', val: '38,996.39', chg: '+0.56%', pos: true },
    { sym: 'GOLD', val: '$2,041.30', chg: '-0.21%', pos: false },
    { sym: 'WTI OIL', val: '$78.42', chg: '+0.33%', pos: true },
    { sym: '10Y TREASURY', val: '4.312%', chg: '+0.04', pos: false },
    { sym: 'USD/EUR', val: '0.9218', chg: '-0.12%', pos: false },
    { sym: 'BTC', val: '$62,840', chg: '+2.18%', pos: true },
  ];
  const all = [...items, ...items];
  return (
    <div className="ticker-wrap">
      <div className="ticker-track">
        {all.map((item, i) => (
          <div key={i} className="ticker-item">
            <div className="ticker-dot" />
            <span style={{ color: 'rgba(245,242,237,0.6)', fontSize: 11, letterSpacing: '0.1em' }}>{item.sym}</span>
            <span style={{ color: 'var(--cream)', fontWeight: 400 }}>{item.val}</span>
            <span className={`ticker-val${item.pos ? '' : ' neg'}`}>{item.chg}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Hero Panel ───────────────────────────────────────────────────────────────
function HeroPanel({ num, title, desc, bg, accent, onClick }) {
  return (
    <div className="hero-panel" onClick={onClick}>
      <div className="panel-bg" style={{ background: bg }} />
      <div className="panel-overlay" />
      <div className="panel-content">
        <div className="panel-number">{num}</div>
        <div className="panel-title">{title}</div>
        <div className="panel-desc">{desc}</div>
        <div className="panel-arrow">
          <span>Explore</span>
          <span className="panel-arrow-icon">→</span>
        </div>
      </div>
    </div>
  );
}

// ─── Landing Page ─────────────────────────────────────────────────────────────
function LandingPage({ setPage }) {
  const panels = [
    {
      num: '01',
      title: 'Analyse Articles',
      desc: 'Paste financial news, upload PDFs or provide a URL — our NLP engine extracts signal from noise.',
      bg: 'linear-gradient(135deg, #1a1a18 0%, #2a2620 50%, #3a3028 100%)',
      page: 'input'
    },
    {
      num: '02',
      title: 'AI Summaries',
      desc: 'Semantic similarity scoring ranks each sentence by financial relevance — brevity without loss.',
      bg: 'linear-gradient(135deg, #1e2830 0%, #2a3840 100%)',
      page: 'input'
    },
    {
      num: '03',
      title: 'Market Briefings',
      desc: 'Aggregate multiple articles into a single structured briefing with mood indicators.',
      bg: 'linear-gradient(135deg, #28201a 0%, #3a2820 100%)',
      page: 'briefing'
    },
    {
      num: '04',
      title: 'Deep Analytics',
      desc: 'Track sentiment trends, keyword frequency, and compression ratios across your article library.',
      bg: 'linear-gradient(135deg, #1a2018 0%, #283028 100%)',
      page: 'analytics'
    }
  ];

  const steps = [
    { n: '01', name: 'Ingest', text: 'Accept news via paste, PDF upload, or URL. Multiple formats, one seamless pipeline.' },
    { n: '02', name: 'Preprocess', text: 'Sentence segmentation, tokenization, stopword removal optimized for financial language.' },
    { n: '03', name: 'Embed', text: 'Compute sentence-level semantic vectors capturing meaning beyond surface keywords.' },
    { n: '04', name: 'Rank & Extract', text: 'Score sentences by importance, select the top-ranked subset as your extractive summary.' },
  ];

  return (
    <div className="fade-in">
      {/* Hero Grid */}
      <div className="hero-section">
        <div className="hero-top">
          {panels.map((p, i) => (
            <HeroPanel key={i} {...p} onClick={() => setPage(p.page)} />
          ))}
          {/* Center overlay text */}
          <div style={{
            position: 'absolute', top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 20, textAlign: 'center', pointerEvents: 'none'
          }}>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(56px, 9vw, 120px)',
              fontWeight: 300, lineHeight: 0.9,
              color: 'var(--cream)', letterSpacing: '-0.03em',
              textShadow: '0 0 80px rgba(0,0,0,0.8)'
            }}>
              Fin<br /><em style={{ fontStyle: 'italic' }}>Brief</em>
            </div>
            <div style={{
              fontSize: 12, letterSpacing: '0.2em', textTransform: 'uppercase',
              color: 'rgba(245,242,237,0.6)', marginTop: 16
            }}>AI · Financial Intelligence</div>
          </div>
        </div>
        <Ticker />
      </div>

      {/* Intro section */}
      <div className="section" style={{ background: 'var(--warm-white)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '80px', alignItems: 'center' }}>
        <div>
          <div className="section-label">The Platform</div>
          <h2 className="section-title">
            Intelligence<br />
            <em>extracted,</em><br />
            not summarised.
          </h2>
          <div className="section-subtitle">
            FinBrief uses extractive NLP — pulling the most semantically significant sentences directly from source text. No hallucination. No inference. Pure signal.
          </div>
          <div style={{ marginTop: 40, display: 'flex', gap: 16 }}>
            <button className="cta-btn" onClick={() => setPage('input')}>
              Start Analysing <span>→</span>
            </button>
            <button className="cta-btn-outline" onClick={() => setPage('briefing')}>
              View Briefing
            </button>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, background: 'var(--border)' }}>
          {[
            { label: 'Articles Processed', val: '∞', unit: '' },
            { label: 'Avg Compression', val: '68', unit: '%' },
            { label: 'Languages', val: '1', unit: '' },
            { label: 'Latency', val: '<2', unit: 's' },
          ].map((s, i) => (
            <div key={i} style={{ background: 'var(--cream)', padding: '32px 24px' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 40, fontWeight: 300, lineHeight: 1 }}>
                {s.val}<span style={{ fontSize: 20, color: 'var(--accent-gold)' }}>{s.unit}</span>
              </div>
              <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--mid)', marginTop: 8 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div className="section">
        <div className="section-label">NLP Pipeline</div>
        <h2 className="section-title">How the<br /><em>AI works</em></h2>
        <div className="steps-grid">
          {steps.map((s, i) => (
            <div key={i} className="step-card">
              <div className="step-num">{s.n}</div>
              <div className="step-name">{s.name}</div>
              <div className="step-text">{s.text}</div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{
        background: 'var(--charcoal)', padding: '100px 48px',
        display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'
      }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(36px, 6vw, 72px)', fontWeight: 300, lineHeight: 1.05, color: 'var(--cream)', maxWidth: 700 }}>
          Ready to cut through<br /><em style={{ fontStyle: 'italic' }}>the noise?</em>
        </div>
        <div style={{ fontSize: 14, color: 'rgba(245,242,237,0.5)', marginTop: 20, marginBottom: 40 }}>
          Paste your first article and receive a summary in under 2 seconds.
        </div>
        <button className="cta-btn" onClick={() => setPage('input')} style={{ background: 'var(--accent-gold)' }}>
          Analyse Now →
        </button>
      </div>

      {/* Footer */}
      <footer>
        <div>
          <div className="footer-logo">FinBrief <em style={{ fontStyle: 'italic', fontWeight: 300 }}>AI</em></div>
          <div className="footer-tagline">Financial News Summarisation — Powered by Extractive NLP</div>
        </div>
        <div className="footer-right">
          <div>© {new Date().getFullYear()} FinBrief AI</div>
          <div style={{ marginTop: 8 }}>Built with FastAPI · React · NLP</div>
        </div>
      </footer>
    </div>
  );
}

// ─── Input Page ───────────────────────────────────────────────────────────────
function InputPage({ setPage, setLastResult, showToast }) {
  const [method, setMethod] = useState('paste');
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [numSentences, setNumSentences] = useState(5);
  const [loading, setLoading] = useState(false);
  const [url, setUrl] = useState('');
  const fileRef = useRef();

  const sampleArticle = `Federal Reserve officials signaled they remain cautious about cutting interest rates, with Chair Jerome Powell indicating policymakers want more evidence that inflation is sustainably moving toward their 2% target before reducing borrowing costs. The central bank held rates steady at its latest meeting, maintaining the federal funds rate in the 5.25% to 5.5% range, a 23-year high. Markets had priced in aggressive rate cuts earlier this year, but persistent inflation has forced investors to recalibrate expectations. The S&P 500 fell 0.8% following the announcement, while Treasury yields rose sharply. Economists at Goldman Sachs revised their forecast, now projecting only two quarter-point rate cuts in 2024, down from an earlier estimate of four. The labor market remains robust, with unemployment at 3.7%, complicating the Fed's inflation-fighting calculus. Several Fed governors noted that services inflation remains elevated, particularly in housing and healthcare sectors. Corporate earnings reports from major financial institutions showed mixed results, with JPMorgan Chase beating analyst estimates while Citigroup missed revenue forecasts due to higher credit loss provisions. The yield curve, closely watched by bond traders, inverted further, historically a predictor of economic downturns. Energy sector stocks gained amid rising oil prices, with Brent crude trading above $85 per barrel following OPEC+ production cut announcements. Technology stocks faced pressure from rising yields, as higher borrowing costs reduce the present value of future earnings, particularly affecting high-growth companies with elevated valuations. Analysts at Morgan Stanley downgraded several semiconductor stocks, citing slowing demand from consumer electronics manufacturers.`;

  async function handleSubmit() {
    if (!text.trim() && method !== 'file') {
      showToast('Please enter article text', 'error'); return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API}/summarize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title || 'Financial Article', content: text, num_sentences: numSentences })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Summarization failed');
      }
      const data = await res.json();
      setLastResult(data);
      showToast('Summary generated successfully', 'success');
      setPage('results');
    } catch (e) {
      showToast(e.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${API}/upload_article`, { method: 'POST', body: fd });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Upload failed');
      }
      const data = await res.json();
      setLastResult(data);
      showToast('File processed successfully', 'success');
      setPage('results');
    } catch (e) {
      showToast(e.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  const charCount = text.length;

  return (
    <div className="fade-in">
      <div className="page-hero">
        <div className="section-label">Financial Article Analysis</div>
        <h1 className="section-title">Submit your<br /><em>article</em></h1>
        <div className="section-subtitle">Paste news text, upload a file, or enter a URL. Our NLP engine will extract the key financial insights.</div>
      </div>

      <div className="input-area">
        <div className="input-main">
          {/* Title */}
          <div style={{ marginBottom: 32 }}>
            <div style={{ fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--light-mid)', marginBottom: 10 }}>Article Title (optional)</div>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Fed Holds Rates Steady Amid Inflation Concerns"
              style={{
                width: '100%', background: 'transparent', border: 'none',
                borderBottom: '1px solid var(--border)', outline: 'none',
                fontFamily: 'var(--font-display)', fontSize: 22,
                fontWeight: 400, color: 'var(--charcoal)', padding: '8px 0',
              }}
            />
          </div>

          {/* Method tabs */}
          <div style={{ display: 'flex', gap: 1, marginBottom: 32, background: 'var(--border)' }}>
            {[
              { id: 'paste', label: 'Paste Text', icon: '✏' },
              { id: 'url', label: 'URL', icon: '🔗' },
              { id: 'file', label: 'Upload File', icon: '📄' },
            ].map(m => (
              <button
                key={m.id}
                onClick={() => setMethod(m.id)}
                style={{
                  flex: 1, padding: '14px', border: 'none', cursor: 'pointer',
                  background: method === m.id ? 'var(--charcoal)' : 'var(--warm-white)',
                  color: method === m.id ? 'var(--cream)' : 'var(--mid)',
                  fontFamily: 'var(--font-body)', fontSize: 13, letterSpacing: '0.06em',
                  transition: 'all 0.25s'
                }}
              >{m.icon} {m.label}</button>
            ))}
          </div>

          {method === 'paste' && (
            <>
              <textarea
                className="fancy-textarea"
                value={text}
                onChange={e => setText(e.target.value.slice(0, 5000))}
                maxLength={5000}
                placeholder="Paste your financial news article here…

The article should be at least a few paragraphs long for best results. FinBrief works best with earnings reports, market analysis, economic commentary, and financial news coverage."
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: 12, color: 'var(--light-mid)' }}>
                <span>{wordCount} words · {charCount}/5000 chars</span>
                <button
                  onClick={() => setText(sampleArticle)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent-gold)', fontSize: 12, fontFamily: 'var(--font-body)' }}
                >Load sample article →</button>
              </div>
            </>
          )}

          {method === 'url' && (
            <div>
              <div style={{ fontSize: 13, color: 'var(--mid)', marginBottom: 20 }}>
                Enter the URL of a financial article. Note: due to browser security, URL fetching may be limited.
              </div>
              <input
                value={url}
                onChange={e => setUrl(e.target.value)}
                placeholder="https://www.reuters.com/markets/..."
                style={{
                  width: '100%', padding: '16px 20px',
                  background: 'var(--cream)', border: '1px solid var(--border)',
                  outline: 'none', fontFamily: 'var(--font-body)', fontSize: 14,
                  color: 'var(--charcoal)'
                }}
              />
              <div style={{ marginTop: 16, padding: 20, background: 'rgba(184,149,90,0.08)', borderLeft: '3px solid var(--accent-gold)' }}>
                <div style={{ fontSize: 13, color: 'var(--mid)' }}>💡 Tip: Copy the article text and use the "Paste Text" method for reliable results across all news sources.</div>
              </div>
            </div>
          )}

          {method === 'file' && (
            <div
              style={{
                border: '2px dashed var(--border)', padding: '60px 40px',
                textAlign: 'center', cursor: 'pointer', transition: 'all 0.3s'
              }}
              onClick={() => fileRef.current?.click()}
              onDragOver={e => e.preventDefault()}
              onDrop={e => { e.preventDefault(); handleFileUpload({ target: { files: e.dataTransfer.files } }); }}
            >
              <div style={{ fontSize: 48, marginBottom: 16 }}>📂</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--charcoal)' }}>Drop file here</div>
              <div style={{ fontSize: 13, color: 'var(--mid)', marginTop: 8 }}>or click to browse</div>
              <div style={{ fontSize: 12, color: 'var(--light-mid)', marginTop: 12 }}>Supports .txt files</div>
              <input ref={fileRef} type="file" style={{ display: 'none' }} onChange={handleFileUpload} />
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="input-sidebar">
          <div style={{ fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--light-mid)', marginBottom: 24 }}>Analysis Options</div>

          <div style={{ marginBottom: 32 }}>
            <div style={{ fontSize: 13, color: 'var(--mid)', marginBottom: 12 }}>Summary length</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[3, 5, 7, 10].map(n => (
                <button
                  key={n}
                  onClick={() => setNumSentences(n)}
                  style={{
                    padding: '8px 16px', border: '1px solid',
                    borderColor: numSentences === n ? 'var(--charcoal)' : 'var(--border)',
                    background: numSentences === n ? 'var(--charcoal)' : 'transparent',
                    color: numSentences === n ? 'var(--cream)' : 'var(--mid)',
                    cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: 13,
                    transition: 'all 0.2s'
                  }}
                >{n} sentences</button>
              ))}
            </div>
          </div>

          <hr className="input-divider" />

          <div style={{ marginBottom: 32 }}>
            <div style={{ fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--light-mid)', marginBottom: 16 }}>What you'll get</div>
            {[
              '✦ Extractive summary',
              '✦ Sentence importance scores',
              '✦ Financial keyword extraction',
              '✦ Sentiment analysis',
              '✦ Compression ratio metric',
            ].map((item, i) => (
              <div key={i} style={{ fontSize: 13, color: 'var(--mid)', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>{item}</div>
            ))}
          </div>

          <button
            className="cta-btn"
            onClick={handleSubmit}
            disabled={loading || (method === 'paste' && !text.trim())}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {loading ? <><div className="loader" style={{ width: 16, height: 16 }} /> Processing…</> : 'Generate Summary →'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Results Page ─────────────────────────────────────────────────────────────
function ResultsPage({ result, setPage, showToast, setLastResult }) {
  if (!result) {
    return (
      <div className="fade-in" style={{ padding: '160px 48px', textAlign: 'center' }}>
        <div className="empty-icon">📋</div>
        <div className="empty-text">No results yet</div>
        <div style={{ marginTop: 24 }}>
          <button className="cta-btn" onClick={() => setPage('input')}>Analyse an Article →</button>
        </div>
      </div>
    );
  }

  const { summary, scored_sentences = [], keywords = [], sentiment, compression_ratio, total_sentences, summary_sentences } = result;

  const sentimentLabel = sentiment > 0.1 ? 'Bullish' : sentiment < -0.1 ? 'Bearish' : 'Neutral';
  const sentimentColor = sentiment > 0.1 ? 'var(--accent-sage)' : sentiment < -0.1 ? 'var(--accent-rust)' : 'var(--mid)';
  const sentimentPct = Math.round((sentiment + 1) / 2 * 100);

  return (
    <div className="fade-in">
      <div className="page-hero">
        <div className="section-label">Analysis Complete</div>
        <h1 className="section-title">{result.title || 'Analysis'}<br /><em>Results</em></h1>
      </div>

      {/* Stats */}
      <div className="stats-row">
        <div className="stat-box">
          <div className="stat-val">{summary_sentences}<span className="stat-unit">/{total_sentences}</span></div>
          <div className="stat-label">Sentences Selected</div>
        </div>
        <div className="stat-box">
          <div className="stat-val">{Math.round((1 - compression_ratio) * 100)}<span className="stat-unit">%</span></div>
          <div className="stat-label">Content Compressed</div>
        </div>
        <div className="stat-box">
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 48, fontWeight: 300, lineHeight: 1, color: sentimentColor }}>{sentimentLabel}</div>
          <div className="stat-label">Market Sentiment</div>
          <div className="sentiment-bar-bg" style={{ marginTop: 12 }}>
            <div className="sentiment-bar-fill" style={{ width: `${sentimentPct}%`, background: sentimentColor }} />
          </div>
        </div>
      </div>

      {/* Main results */}
      <div className="results-grid">
        {/* Summary */}
        <div className="result-panel">
          <div className="result-label">AI Summary</div>
          <div className="summary-text">{summary}</div>

          <div style={{ marginTop: 40 }}>
            <div className="result-label">Top Keywords</div>
            <div className="keyword-cloud">
              {keywords.slice(0, 12).map((k, i) => (
                <div key={i} className={`keyword-tag${i < 3 ? ' top' : ''}`}>
                  {k.word} <span style={{ opacity: 0.5, fontSize: 10 }}>×{k.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sentence ranking */}
        <div className="result-panel" style={{ background: 'var(--cream)' }}>
          <div className="result-label">Sentence Ranking</div>
          <div>
            {scored_sentences.slice(0, 12).map((s, i) => (
              <div key={i} className="sentence-item">
                <div className="sentence-bar-wrap">
                  <div className="sentence-bar" style={{ height: `${Math.round(s.score * 100)}%` }} />
                </div>
                <div className="sentence-text" style={{ color: s.is_summary ? 'var(--charcoal)' : 'var(--light-mid)', fontWeight: s.is_summary ? 400 : 300 }}>
                  {s.is_summary && <span className="sentence-badge" style={{ marginRight: 8, marginBottom: 4, display: 'inline-block' }}>Selected</span>}
                  {s.sentence}
                </div>
                <div className="sentence-score">{(s.score * 100).toFixed(0)}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ padding: '40px 48px', display: 'flex', gap: 16, borderTop: '1px solid var(--border)' }}>
        <button className="cta-btn" onClick={() => setPage('input')}>Analyse Another →</button>
        <button className="cta-btn-outline" onClick={() => setPage('briefing')}>View Briefing</button>
        <button
          className="cta-btn-outline"
          onClick={() => {
            navigator.clipboard?.writeText(summary);
            showToast('Summary copied to clipboard', 'success');
          }}
        >Copy Summary</button>
        <button
          className="cta-btn-outline"
          onClick={() => {
            const blob = new Blob([summary], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'summary.txt';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          }}
        >Download Summary</button>
        <button
          className="cta-btn-outline"
          onClick={async () => {
            try {
              const res = await fetch(`${API}/summary/${result.id}`);
              const data = await res.json();
              const newRes = await fetch(`${API}/summarize`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: data.title, content: data.content, num_sentences: summary_sentences })
              });
              const newData = await newRes.json();
              setLastResult({ ...newData, title: data.title });
              showToast('Summary regenerated', 'success');
            } catch (err) {
              showToast('Failed to resummarize', 'error');
            }
          }}
        >Resummarize</button>
      </div>
    </div>
  );
}

// ─── Market Briefing Page ─────────────────────────────────────────────────────
function BriefingPage({ showToast }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/market_briefing`)
      .then(r => r.json())
      .then(setData)
      .catch(() => showToast('Could not load briefing', 'error'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '200px 0' }}>
      <div className="loader loader-dark" style={{ width: 36, height: 36 }} />
    </div>
  );

  if (!data || !data.articles?.length) return (
    <div className="fade-in" style={{ padding: '160px 48px', textAlign: 'center' }}>
      <div className="empty-icon">📰</div>
      <div className="empty-text">No briefing available</div>
      <div style={{ fontSize: 14, color: 'var(--mid)', marginTop: 12 }}>Analyse some articles first to generate a market briefing.</div>
    </div>
  );

  const moodColor = data.market_mood === 'Bullish' ? 'var(--accent-sage)' : data.market_mood === 'Bearish' ? 'var(--accent-rust)' : 'var(--accent-gold)';

  return (
    <div className="fade-in">
      <div className="briefing-header">
        <div className="briefing-date">{data.date} · Market Intelligence Report</div>
        <div className="briefing-title">
          Today's<br />
          <em style={{ fontStyle: 'italic', fontWeight: 300 }}>Market</em><br />
          Briefing
        </div>
        <div className="briefing-mood" style={{ color: moodColor, borderColor: moodColor }}>
          Market Mood: {data.market_mood} · Sentiment Score {(data.avg_sentiment * 100).toFixed(0)}
        </div>
      </div>

      <div className="briefing-items">
        {data.articles.map((art, i) => {
          const sc = art.sentiment;
          const scLabel = sc > 0.1 ? 'Bullish' : sc < -0.1 ? 'Bearish' : 'Neutral';
          const scColor = sc > 0.1 ? 'var(--accent-sage)' : sc < -0.1 ? 'var(--accent-rust)' : 'var(--mid)';
          return (
            <div key={i} className="briefing-item">
              <div className="briefing-idx">
                {String(i + 1).padStart(2, '0')}
              </div>
              <div>
                <div className="briefing-item-title">{art.title || 'Untitled'}</div>
                <div className="briefing-item-text">{art.summary}</div>
                {art.top_keywords?.length > 0 && (
                  <div className="briefing-kw">
                    {art.top_keywords.map((k, j) => (
                      <span key={j} className="briefing-kw-tag">{k}</span>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: 12, color: scColor, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{scLabel}</div>
                <div style={{ fontSize: 11, color: 'var(--light-mid)', marginTop: 4 }}>
                  {new Date(art.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Analytics Page ───────────────────────────────────────────────────────────
function AnalyticsPage({ showToast }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/analytics`)
      .then(r => r.json())
      .then(setData)
      .catch(() => showToast('Could not load analytics', 'error'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '200px 0' }}>
      <div className="loader loader-dark" style={{ width: 36, height: 36 }} />
    </div>
  );

  const maxKwCount = data?.top_keywords?.[0]?.count || 1;
  const totalSentiment = (data?.sentiment_distribution?.positive || 0) + (data?.sentiment_distribution?.negative || 0) + (data?.sentiment_distribution?.neutral || 0);

  return (
    <div className="fade-in">
      <div className="page-hero">
        <div className="section-label">Platform Analytics</div>
        <h1 className="section-title">
          Data<br /><em>insights</em>
        </h1>
        <div className="section-subtitle">Aggregated intelligence across all processed articles.</div>
      </div>

      {/* Overview stats */}
      <div className="stats-row">
        <div className="stat-box">
          <div className="stat-val">{data?.total_articles ?? 0}</div>
          <div className="stat-label">Articles Processed</div>
        </div>
        <div className="stat-box">
          <div className="stat-val">
            {data?.avg_compression ? Math.round((1 - data.avg_compression) * 100) : 0}
            <span className="stat-unit">%</span>
          </div>
          <div className="stat-label">Avg Compression</div>
        </div>
        <div className="stat-box">
          <div className="stat-val" style={{
            color: (data?.avg_sentiment ?? 0) > 0.1 ? 'var(--accent-sage)' : (data?.avg_sentiment ?? 0) < -0.1 ? 'var(--accent-rust)' : 'var(--mid)',
            fontSize: 36
          }}>
            {(data?.avg_sentiment ?? 0) > 0.1 ? 'Bullish' : (data?.avg_sentiment ?? 0) < -0.1 ? 'Bearish' : 'Neutral'}
          </div>
          <div className="stat-label">Overall Sentiment</div>
        </div>
      </div>

      {data?.total_articles === 0 ? (
        <div className="empty-state" style={{ margin: '48px 48px' }}>
          <div className="empty-icon">📊</div>
          <div className="empty-text">No data yet — start by analysing some articles</div>
        </div>
      ) : (
        <div className="analytics-grid" style={{ margin: '1px 0' }}>
          {/* Keywords */}
          <div className="analytics-card">
            <div className="result-label">Top Financial Keywords</div>
            <div className="analytics-chart">
              {(data?.top_keywords || []).slice(0, 15).map((kw, i) => (
                <div key={i} className="bar-item">
                  <div className="bar-label">
                    <span style={{ textTransform: 'capitalize' }}>{kw.word}</span>
                    <span>{kw.count}</span>
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${(kw.count / maxKwCount) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sentiment distribution */}
          <div className="analytics-card">
            <div className="result-label">Sentiment Distribution</div>
            {totalSentiment > 0 ? (
              <div style={{ marginTop: 24 }}>
                {[
                  { label: 'Bullish', count: data?.sentiment_distribution?.positive ?? 0, color: 'var(--accent-sage)' },
                  { label: 'Neutral', count: data?.sentiment_distribution?.neutral ?? 0, color: 'var(--mid)' },
                  { label: 'Bearish', count: data?.sentiment_distribution?.negative ?? 0, color: 'var(--accent-rust)' },
                ].map((s, i) => (
                  <div key={i} style={{ marginBottom: 28 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                      <span style={{ fontSize: 13, color: 'var(--mid)' }}>{s.label}</span>
                      <span style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 400, color: s.color }}>
                        {s.count} <span style={{ fontSize: 13, opacity: 0.6 }}>({totalSentiment > 0 ? Math.round(s.count / totalSentiment * 100) : 0}%)</span>
                      </span>
                    </div>
                    <div className="bar-track" style={{ height: 6 }}>
                      <div className="bar-fill" style={{ width: `${totalSentiment > 0 ? (s.count / totalSentiment) * 100 : 0}%`, background: s.color, height: '100%' }} />
                    </div>
                  </div>
                ))}

                {/* Donut-style legend */}
                <div style={{
                  marginTop: 40, padding: 32,
                  background: 'var(--cream)',
                  display: 'flex', justifyContent: 'space-around',
                  alignItems: 'center'
                }}>
                  {[
                    { label: 'Bullish', val: data?.sentiment_distribution?.positive ?? 0, color: 'var(--accent-sage)' },
                    { label: 'Neutral', val: data?.sentiment_distribution?.neutral ?? 0, color: 'var(--mid)' },
                    { label: 'Bearish', val: data?.sentiment_distribution?.negative ?? 0, color: 'var(--accent-rust)' },
                  ].map((item, i) => (
                    <div key={i} style={{ textAlign: 'center' }}>
                      <div style={{ width: 60, height: 60, borderRadius: '50%', background: item.color, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
                        <span style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 500, color: 'var(--cream)' }}>{item.val}</span>
                      </div>
                      <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--mid)' }}>{item.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--light-mid)' }}>No sentiment data available</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── History Page ─────────────────────────────────────────────────────────────
function HistoryPage({ setPage, setLastResult, showToast }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    fetch(`${API}/history`)
      .then(r => r.json())
      .then(setItems)
      .catch(() => showToast('Could not load history', 'error'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  async function viewItem(id) {
    try {
      const res = await fetch(`${API}/summary/${id}`);
      const data = await res.json();
      setLastResult(data);
      setPage('results');
    } catch {
      showToast('Could not load article', 'error');
    }
  }

  async function deleteItem(id, e) {
    e.stopPropagation();
    try {
      await fetch(`${API}/article/${id}`, { method: 'DELETE' });
      showToast('Article deleted', 'success');
      load();
    } catch {
      showToast('Delete failed', 'error');
    }
  }

  return (
    <div className="fade-in">
      <div className="page-hero">
        <div className="section-label">Article Archive</div>
        <h1 className="section-title">Analysis<br /><em>History</em></h1>
        <div className="section-subtitle">All previously analysed articles with their summaries and sentiment scores.</div>
      </div>

      <div style={{ padding: '0 48px 80px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div className="loader loader-dark" style={{ width: 36, height: 36, margin: '0 auto' }} />
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🗂</div>
            <div className="empty-text">Your archive is empty</div>
            <div style={{ marginTop: 24 }}>
              <button className="cta-btn" onClick={() => setPage('input')}>Analyse First Article →</button>
            </div>
          </div>
        ) : (
          <div className="history-list">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 16, padding: '0 0 16px', borderBottom: '2px solid var(--charcoal)', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--mid)' }}>
              <span>Article</span><span>Sentiment</span><span>Date</span>
            </div>
            {items.map((item, i) => {
              const sc = item.sentiment;
              const scLabel = sc > 0.1 ? 'Bullish' : sc < -0.1 ? 'Bearish' : 'Neutral';
              const scClass = sc > 0.1 ? 'pos' : sc < -0.1 ? 'neg' : 'neu';
              return (
                <div key={item.id} className="history-item" onClick={() => viewItem(item.id)}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <span style={{ fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--border)', fontWeight: 300, minWidth: 24 }}>{String(i + 1).padStart(2, '0')}</span>
                      <div>
                        <div className="history-item-title">{item.title || 'Untitled Article'}</div>
                        <div className="history-item-preview">{item.summary?.substring(0, 120)}…</div>
                      </div>
                    </div>
                  </div>
                  <div><span className={`history-sentiment ${scClass}`}>{scLabel}</span></div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <span className="history-date">
                      {new Date(item.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    <button
                      onClick={e => deleteItem(item.id, e)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--light-mid)', fontSize: 16, opacity: 0.5, transition: 'opacity 0.2s' }}
                      onMouseEnter={e => e.target.style.opacity = 1}
                      onMouseLeave={e => e.target.style.opacity = 0.5}
                    >✕</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState('home');
  const [lastResult, setLastResult] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'default') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  const handleSetPage = (p) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setPage(p);
  };

  const pageMap = {
    home: <LandingPage setPage={handleSetPage} />,
    input: <InputPage setPage={handleSetPage} setLastResult={setLastResult} showToast={showToast} />,
    results: <ResultsPage result={lastResult} setPage={handleSetPage} showToast={showToast} setLastResult={setLastResult} />,
    briefing: <BriefingPage showToast={showToast} />,
    analytics: <AnalyticsPage showToast={showToast} />,
    history: <HistoryPage setPage={handleSetPage} setLastResult={setLastResult} showToast={showToast} />,
  };

  return (
    <>
      <GlobalStyle />
      <Nav page={page} setPage={handleSetPage} />
      <main style={{ paddingTop: page === 'home' ? 0 : 80 }}>
        {pageMap[page] || pageMap['home']}
      </main>
      {toast && (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </>
  );
}
