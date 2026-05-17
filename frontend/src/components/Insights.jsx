import React from 'react';
import { Lightbulb, AlertTriangle, XCircle, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const Insights = ({ errorsWithInsights }) => {
  if (!errorsWithInsights || errorsWithInsights.length === 0) {
    return (
      <div className="glass-panel p-8 text-center flex flex-col items-center justify-center h-full min-h-[200px]">
        <CheckCircle className="w-12 h-12 text-success mb-4" />
        <h3 className="text-xl font-semibold text-zinc-200">No Critical Issues</h3>
        <p className="text-zinc-500 mt-2 font-medium">Your system is running smoothly based on the provided logs.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold mb-4 flex items-center text-zinc-100 tracking-tight">
        <Lightbulb className="w-5 h-5 mr-2 text-warning" />
        Smart Error Insights
      </h3>
      
      {errorsWithInsights.map((item, index) => (
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          key={index} 
          className="glass-panel p-6 border-l-[3px] hover:bg-surface-hover transition-colors"
          style={{ borderLeftColor: item.severity === 'ERROR' ? '#ef4444' : '#eab308' }}
        >
          <div className="flex items-start justify-between mb-4 gap-4">
            <div className="flex items-center space-x-3">
              {item.severity === 'ERROR' ? (
                <XCircle className="w-5 h-5 text-error flex-shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0" />
              )}
              <div>
                <h4 className="font-semibold text-zinc-100 line-clamp-2 leading-snug">{item.message}</h4>
                <span className="text-sm text-zinc-500 font-medium">Occurred {item.count} times</span>
              </div>
            </div>
            <div className="flex flex-col items-end space-y-2 flex-shrink-0">
              <span className={`text-[10px] uppercase tracking-widest font-bold px-2 py-1 rounded-md ${item.severity === 'ERROR' ? 'bg-error/10 text-error border border-error/20' : 'bg-warning/10 text-warning border border-warning/20'}`}>
                {item.severity}
              </span>
              {item.tags && item.tags.length > 0 && (
                <div className="flex gap-1.5 flex-wrap justify-end max-w-[150px]">
                  {item.tags.map(tag => (
                    <span key={tag} className="text-[10px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-primary/10 border border-primary/20 text-primary shadow-sm">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <div className="bg-background rounded-lg p-4 mt-3 border border-border">
            <h5 className="text-sm font-semibold text-zinc-300 mb-3 flex items-center tracking-wide uppercase">
              <Lightbulb className="w-4 h-4 mr-2 text-primary" />
              Suggested Actions
            </h5>
            <ul className="list-none space-y-2">
              {item.insights.map((insight, i) => (
                <li key={i} className="text-sm text-zinc-400 font-medium flex items-start gap-2">
                  <span className="text-primary mt-0.5 opacity-70">•</span>
                  {insight}
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default Insights;
