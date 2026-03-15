import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const ScrollProgressBar = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.05, 0.95, 1], [0, 1, 1, 0]);

  return (
    <motion.div
      className="scroll-progress-bar"
      style={{ scaleX, opacity, transformOrigin: 'left' }}
    />
  );
};

export default ScrollProgressBar;
