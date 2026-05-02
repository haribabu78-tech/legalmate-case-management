import React, { useState, useEffect } from 'react';
import { summaryAPI } from '../services/api';
import '../CSS/Summarizer.css';

export default function Summarizer() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Load saved data from localStorage on component mount
  useEffect(() => {
    const savedText = localStorage.getItem('summarizer-text');
    const savedResult = localStorage.getItem('summarizer-result');
    if (savedText) {
      setText(savedText);
    }
    if (savedResult) {
      try {
        setResult(JSON.parse(savedResult));
      } catch (e) {
        console.error('Failed to parse saved result:', e);
      }
    }
  }, []);

  // Save text to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('summarizer-text', text);
  }, [text]);

  // Save result to localStorage whenever it changes
  useEffect(() => {
    if (result !== null) {
      localStorage.setItem('summarizer-result', JSON.stringify(result));
    }
  }, [result]);

  const handleSummarize = async () => {
    setError(null);
    setLoading(true);
    setResult(null);
    try {
      const res = await summaryAPI.summarizeText(text, 4);

      // Normalize response shape: backend may return { summary: { summary: str, points: [] }, ... }
      const normalized = { summary: '', points: [], method: null, error: null };

      if (!res) {
        normalized.summary = '';
      } else if (res.points || typeof res.summary === 'string') {
        // flat shape: { summary: '...', points: [...] }
        normalized.summary = res.summary || '';
        normalized.points = res.points || [];
        normalized.method = res.method || null;
        normalized.error = res.error || null;
      } else if (res.summary && typeof res.summary === 'object') {
        // nested: { summary: { summary: '...', points: [...] }, ... }
        normalized.summary = res.summary.summary || '';
        normalized.points = res.summary.points || [];
        normalized.method = res.summary.method || res.method || null;
        normalized.error = res.summary.error || res.error || null;
      } else if (typeof res === 'string') {
        normalized.summary = res;
      } else {
        // fallback: try to stringify a summary-like field
        normalized.summary = (res.summary && String(res.summary)) || '';
        normalized.points = res.points || [];
      }

      // If no points returned, derive client-side bullets
      if (!normalized.points || normalized.points.length === 0) {
        normalized.points = pointsFromParagraph(normalized.summary, 6);
      }

      setResult(normalized);
    } catch (e) {
      setError(e.message || 'Summarization failed');
    } finally {
      setLoading(false);
    }
  };

  const pointsFromParagraph = (summary, maxPoints = 6) => {
    if (!summary) return [];
    const sentences = summary
      .replace(/\s+/g, ' ')
      .split(/(?<=[.!?])\s+/)
      .map(s => s.trim())
      .filter(Boolean);

    const pts = [];
    const seen = new Set();
    for (let s of sentences) {
      if (s.length < 30) continue;
      const key = s.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      if (s.length > 200) s = s.slice(0, 197).trim().replace(/\s+\S+$/, '') + '...';
      pts.push(s);
      if (pts.length >= maxPoints) break;
    }
    if (pts.length === 0 && sentences.length > 0) {
      return sentences.slice(0, maxPoints);
    }
    return pts;
  };

  const copyText = async (textToCopy) => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      alert('Copied to clipboard');
    } catch (e) {
      alert('Copy failed');
    }
  };

  const exportText = (filename, content) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="summarizer-page">
      <h2>Document Summarizer</h2>
      <p className="muted">Paste text or a judgment excerpt and get a user-friendly summary with clear bullet points.</p>

      <textarea
        className="summarizer-input"
        placeholder="Paste text to summarize..."
        value={text}
        onChange={e => setText(e.target.value)}
      />

      <div className="actions">
        <button className="btn primary" onClick={handleSummarize} disabled={loading || !text.trim()}>
          {loading ? 'Summarizing…' : 'Summarize'}
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {result && (
        <div className="summary-card">
          <div className="summary-top-row">
            <div className="summary-top">
              <h3>Key Points</h3>
              <ol className="points-list">
                {(result.points && result.points.length > 0) ? (
                  result.points.map((p, i) => <li key={i}>{p}</li>)
                ) : (
                  <li>{result.summary}</li>
                )}
              </ol>
            </div>

            <div className="summary-actions">
              <div className="action-buttons">
                <button className="small-btn" onClick={() => copyText((result.points || []).join('\n'))}>
                  Copy Points
                </button>
                <button className="small-btn" onClick={() => exportText('summary_points.txt', (result.points || []).join('\n'))}>
                  Export Points
                </button>
                <button className="small-btn" onClick={() => copyText(result.summary)}>
                  Copy Full Summary
                </button>
                <button className="small-btn" onClick={() => exportText('summary_full.txt', result.summary)}>
                  Export Full
                </button>
              </div>
            </div>
          </div>

          <div className="summary-body">
            <h3>Readable Summary</h3>
            <p>{result.summary}</p>
            {result.error && <p className="muted">(Note: partial or fallback summary shown)</p>}
          </div>
        </div>
      )}
    </div>
  );
}
