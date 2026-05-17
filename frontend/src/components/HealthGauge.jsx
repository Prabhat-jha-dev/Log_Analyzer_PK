import React from 'react';
import { motion } from 'framer-motion';

const HealthGauge = ({ score }) => {
  // Determine color based on score
  let color = '#2ea043'; // success
  if (score < 80) color = '#d29922'; // warning
  if (score < 50) color = '#f85149'; // error

  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="glass-panel p-6 flex flex-col items-center justify-center relative h-full">
      <h3 className="text-lg font-semibold text-gray-300 absolute top-6">System Health Score</h3>
      <div className="relative mt-8 flex items-center justify-center">
        {/* Background Circle */}
        <svg className="transform -rotate-90 w-40 h-40">
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="currentColor"
            strokeWidth="12"
            fill="transparent"
            className="text-gray-700"
          />
          {/* Progress Circle */}
          <motion.circle
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            cx="80"
            cy="80"
            r={radius}
            stroke={color}
            strokeWidth="12"
            fill="transparent"
            strokeDasharray={circumference}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <motion.span 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="text-4xl font-bold"
            style={{ color }}
          >
            {score}%
          </motion.span>
        </div>
      </div>
      <p className="mt-4 text-sm text-gray-400 text-center">
        Based on weighted errors & warnings
      </p>
    </div>
  );
};

export default HealthGauge;
