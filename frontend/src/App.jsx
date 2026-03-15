import React, { useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { strategySteps } from './data/strategySteps';
import StrategyStep from './components/StrategyStep';
import InterestModal from './components/InterestModal';
import ScrollProgressBar from './components/ScrollProgressBar';
import FileUploader from './components/FileUploader';
import './App.css';

const ProgressIndicator = ({ total, current }) => (
  <div className="progress-dots">
    {Array.from({ length: total }).map((_, i) => (
      <motion.div
        key={i}
        className="progress-dot"
        animate={{ scale: i === current ? 1.5 : 1, opacity: i <= current ? 1 : 0.3 }}
        transition={{ duration: 0.3 }}
      />
    ))}
  </div>
);

const HeroSection = () => {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, -120]);
  const opacity = useTransform(scrollY, [0, 350], [1, 0]);

  return (
    <motion.section className="hero" style={{ opacity }}>
      <motion.div className="hero-content" style={{ y }}>
        <motion.div
          className="hero-badge"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Precision. Intelligence. Alpha.
        </motion.div>
        <motion.h1
          className="hero-title"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, type: 'spring', damping: 20 }}
        >
          Sniper<span className="hero-accent">Think</span>
        </motion.h1>
        <motion.p
          className="hero-sub"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          Where machine intelligence meets market precision
        </motion.p>
        <motion.div
          className="hero-scroll-cue"
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.8 }}
        >
          ↓ Explore the Strategy
        </motion.div>
      </motion.div>

      {/* Background grid */}
      <div className="hero-grid" />
      <div className="hero-radial" />
    </motion.section>
  );
};

function App() {
  const [activeModal, setActiveModal] = useState(null);
  const [activeStep, setActiveStep] = useState(0);

  return (
    <div className="app">
      <ScrollProgressBar />

      <HeroSection />

      {/* ── Strategy Flow Section ─────────────────────────────────── */}
      <section className="strategy-section">
        <div className="section-header">
          <motion.span
            className="section-label"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            How It Works
          </motion.span>
          <motion.h2
            className="section-title"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            The SniperThink Strategy Flow
          </motion.h2>
          <motion.p
            className="section-desc"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            Five precision steps engineered to identify, manage, and capture alpha in any market condition.
          </motion.p>
        </div>

        <ProgressIndicator total={strategySteps.length} current={activeStep} />

        <div className="steps-grid">
          {strategySteps.map((step, index) => (
            <StrategyStep
              key={step.id}
              step={step}
              index={index}
              onInterest={(s) => setActiveModal(s)}
            />
          ))}
        </div>
      </section>

      {/* ── File Processing Demo ──────────────────────────────────── */}
      <section className="upload-section">
        <FileUploader />
      </section>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer className="footer">
        <p>© 2025 SniperThink. Built with precision.</p>
      </footer>

      {/* ── Modal ────────────────────────────────────────────────── */}
      <AnimatePresence>
        {activeModal && (
          <InterestModal
            step={activeModal}
            onClose={() => setActiveModal(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
