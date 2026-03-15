import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { uploadFile, getJobStatus, getJobResult } from '../services/api';

const FileUploader = () => {
  const [form, setForm] = useState({ name: '', email: '' });
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [jobId, setJobId] = useState(null);
  const [jobStatus, setJobStatus] = useState(null);
  const [result, setResult] = useState(null);
  const [phase, setPhase] = useState('idle'); // idle | uploading | polling | done | error
  const [errorMsg, setErrorMsg] = useState('');
  const pollRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  };

  const pollStatus = (id) => {
    pollRef.current = setInterval(async () => {
      try {
        const status = await getJobStatus(id);
        setJobStatus(status);
        if (status.status === 'completed') {
          clearInterval(pollRef.current);
          const res = await getJobResult(id);
          setResult(res);
          setPhase('done');
        } else if (status.status === 'failed') {
          clearInterval(pollRef.current);
          setPhase('error');
          setErrorMsg(status.error || 'Processing failed');
        }
      } catch (e) {
        // keep polling
      }
    }, 1500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !form.name || !form.email) return;
    setPhase('uploading');
    setErrorMsg('');
    try {
      const data = await uploadFile({
        file,
        name: form.name,
        email: form.email,
        onProgress: setUploadProgress,
      });
      setJobId(data.jobId);
      setPhase('polling');
      pollStatus(data.jobId);
    } catch (err) {
      setPhase('error');
      setErrorMsg(err.response?.data?.error || 'Upload failed');
    }
  };

  const reset = () => {
    clearInterval(pollRef.current);
    setFile(null); setJobId(null); setJobStatus(null);
    setResult(null); setPhase('idle'); setErrorMsg('');
    setUploadProgress(0);
  };

  return (
    <div className="uploader-section">
      <div className="uploader-header">
        <span className="section-label">Part 2 Demo</span>
        <h2 className="uploader-title">Distributed File Processor</h2>
        <p className="uploader-desc">Upload a PDF or TXT file to see the async processing pipeline in action.</p>
      </div>

      <AnimatePresence mode="wait">
        {phase === 'idle' && (
          <motion.form
            key="form"
            className="uploader-form"
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="form-row">
              <div className="field-group">
                <label>Name</label>
                <input type="text" value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Your name" required />
              </div>
              <div className="field-group">
                <label>Email</label>
                <input type="email" value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="your@email.com" required />
              </div>
            </div>

            <div
              className={`drop-zone ${dragOver ? 'drag-over' : ''} ${file ? 'has-file' : ''}`}
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input ref={fileInputRef} type="file" accept=".pdf,.txt"
                onChange={e => setFile(e.target.files[0])} hidden />
              {file ? (
                <>
                  <span className="drop-icon">📄</span>
                  <p className="drop-text"><strong>{file.name}</strong></p>
                  <p className="drop-hint">{(file.size / 1024).toFixed(1)} KB — click to change</p>
                </>
              ) : (
                <>
                  <span className="drop-icon">⬆</span>
                  <p className="drop-text">Drop PDF or TXT here</p>
                  <p className="drop-hint">Max 10MB · click to browse</p>
                </>
              )}
            </div>

            <button type="submit" className="upload-btn" disabled={!file}>
              Process File
            </button>
          </motion.form>
        )}

        {phase === 'uploading' && (
          <motion.div key="uploading" className="phase-box"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p className="phase-label">Uploading...</p>
            <div className="progress-track">
              <motion.div className="progress-fill upload-fill"
                style={{ width: `${uploadProgress}%` }} />
            </div>
            <p className="phase-pct">{uploadProgress}%</p>
          </motion.div>
        )}

        {phase === 'polling' && (
          <motion.div key="polling" className="phase-box"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="job-id-row">
              <span className="job-label">Job ID</span>
              <code className="job-id">{jobId}</code>
            </div>
            <p className="phase-label">
              {jobStatus?.status === 'processing' ? 'Processing file...' : 'Queued — waiting for worker...'}
            </p>
            <div className="progress-track">
              <motion.div
                className="progress-fill processing-fill"
                animate={{ width: `${jobStatus?.progress || 0}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <p className="phase-pct">{jobStatus?.progress || 0}%</p>
            <div className="worker-dots">
              {[0, 1, 2].map(i => (
                <motion.span key={i} className="dot"
                  animate={{ opacity: [0.2, 1, 0.2] }}
                  transition={{ repeat: Infinity, duration: 1, delay: i * 0.25 }} />
              ))}
            </div>
          </motion.div>
        )}

        {phase === 'done' && result && (
          <motion.div key="done" className="phase-box result-box"
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <div className="result-check">✓</div>
            <h3 className="result-title">Processing Complete</h3>
            <div className="result-grid">
              <div className="result-stat">
                <span className="result-val">{result.wordCount.toLocaleString()}</span>
                <span className="result-lbl">Words</span>
              </div>
              <div className="result-stat">
                <span className="result-val">{result.paragraphCount}</span>
                <span className="result-lbl">Paragraphs</span>
              </div>
            </div>
            <div className="keywords-section">
              <p className="keywords-label">Top Keywords</p>
              <div className="keywords-list">
                {result.topKeywords?.map(kw => (
                  <span key={kw} className="keyword-chip">{kw}</span>
                ))}
              </div>
            </div>
            <button className="upload-btn" onClick={reset}>Process Another File</button>
          </motion.div>
        )}

        {phase === 'error' && (
          <motion.div key="error" className="phase-box error-box"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p className="error-icon">✕</p>
            <p className="error-msg">{errorMsg}</p>
            <button className="upload-btn" onClick={reset}>Try Again</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FileUploader;
