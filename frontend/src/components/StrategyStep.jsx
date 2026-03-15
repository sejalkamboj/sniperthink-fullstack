import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useInViewport } from '../hooks/useScrollProgress';

const animations = [
  // Step 0: slide from left + rotate
  {
    hidden: { opacity: 0, x: -80, rotate: -6 },
    visible: { opacity: 1, x: 0, rotate: 0, transition: { type: 'spring', damping: 16 } },
  },
  // Step 1: scale up from center
  {
    hidden: { opacity: 0, scale: 0.6 },
    visible: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 200 } },
  },
  // Step 2: slide from right + flip Y
  {
    hidden: { opacity: 0, x: 80, rotateY: 40 },
    visible: { opacity: 1, x: 0, rotateY: 0, transition: { type: 'spring', damping: 18 } },
  },
  // Step 3: drop in from top
  {
    hidden: { opacity: 0, y: -60, skewX: 10 },
    visible: { opacity: 1, y: 0, skewX: 0, transition: { type: 'spring', stiffness: 180 } },
  },
  // Step 4: blur + rise
  {
    hidden: { opacity: 0, y: 50, filter: 'blur(12px)' },
    visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7 } },
  },
];

const StrategyStep = ({ step, index, onInterest }) => {
  const { ref, hasBeenSeen } = useInViewport(0.25);
  const [hovered, setHovered] = useState(false);

  const variant = animations[index % animations.length];

  return (
    <motion.div
      ref={ref}
      className="step-card"
      style={{ '--accent': step.accent }}
      variants={variant}
      initial="hidden"
      animate={hasBeenSeen ? 'visible' : 'hidden'}
      whileHover={{ y: -8, transition: { duration: 0.25 } }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
    >
      {/* Accent glow on hover */}
      <motion.div
        className="card-glow"
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        style={{ background: `radial-gradient(circle at 50% 0%, ${step.accent}22 0%, transparent 70%)` }}
      />

      <div className="card-top">
        <span className="step-number">{step.number}</span>
        <span className="step-tag" style={{ color: step.accent, borderColor: `${step.accent}44` }}>
          {step.tag}
        </span>
      </div>

      <motion.div
        className="step-icon-wrap"
        animate={{
          rotate: hovered ? [0, 15, -15, 0] : 0,
          scale: hovered ? 1.15 : 1,
        }}
        transition={{ duration: 0.5 }}
        style={{ color: step.accent }}
      >
        <span className="step-icon">{step.icon}</span>
      </motion.div>

      <h3 className="step-title">{step.title}</h3>
      <p className="step-subtitle">{step.subtitle}</p>
      <p className="step-description">{step.description}</p>

      <div className="step-metrics">
        {step.metrics.map((m) => (
          <div key={m.label} className="metric">
            <span className="metric-value" style={{ color: step.accent }}>{m.value}</span>
            <span className="metric-label">{m.label}</span>
          </div>
        ))}
      </div>

      <motion.button
        className="interest-btn"
        style={{ '--accent': step.accent }}
        onClick={() => onInterest(step)}
        whileTap={{ scale: 0.96 }}
      >
        I'm Interested
        <span className="btn-arrow">→</span>
      </motion.button>
    </motion.div>
  );
};

export default StrategyStep;
