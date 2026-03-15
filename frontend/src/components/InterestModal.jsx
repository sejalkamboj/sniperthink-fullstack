import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInterest } from '../hooks/useInterest';

const InterestModal = ({ step, onClose }) => {
  const [form, setForm] = useState({ name: '', email: '' });
  const { loading, success, error, message, submit, reset } = useInterest();

  useEffect(() => {
    const handleKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submit({ ...form, selectedStep: step.title });
  };

  return (
    <motion.div
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="modal-box"
        style={{ '--accent': step.accent }}
        initial={{ scale: 0.85, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.85, opacity: 0, y: 30 }}
        transition={{ type: 'spring', damping: 20 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <span className="modal-icon" style={{ color: step.accent }}>{step.icon}</span>
          <div>
            <h3 className="modal-title">I'm Interested</h3>
            <p className="modal-subtitle">
              in <strong style={{ color: step.accent }}>{step.title}</strong>
            </p>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              key="success"
              className="modal-success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className="success-icon" style={{ color: step.accent }}>✓</div>
              <p>{message || "We'll be in touch soon!"}</p>
              <button className="btn-primary" style={{ '--accent': step.accent }} onClick={onClose}>
                Close
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              className="modal-form"
              onSubmit={handleSubmit}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="field-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="field-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="john@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              {error && (
                <motion.p
                  className="form-error"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {error}
                </motion.p>
              )}

              <button
                type="submit"
                className="btn-primary"
                style={{ '--accent': step.accent }}
                disabled={loading}
              >
                {loading ? (
                  <span className="btn-spinner">
                    <span className="spinner" />
                    Sending...
                  </span>
                ) : (
                  "Submit Interest"
                )}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

export default InterestModal;
