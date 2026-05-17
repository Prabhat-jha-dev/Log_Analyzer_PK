import React from 'react';
import { motion } from 'framer-motion';
import { Activity, AlertTriangle, XCircle, Info, Download } from 'lucide-react';
import { DistributionChart, TopIssuesChart, TimeSeriesChart } from './Charts';
import Insights from './Insights';
import HealthGauge from './HealthGauge';
import { jsPDF } from 'jspdf';

const StatCard = ({ title, value, percentage, icon: Icon, colorClass, delay }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="glass-panel p-6 flex items-center justify-between group hover:border-border-hover transition-colors"
  >
    <div>
      <p className="text-zinc-400 text-sm font-medium mb-1 tracking-wide uppercase">{title}</p>
      <h3 className="text-4xl font-bold text-zinc-100 tracking-tight">{value}</h3>
      {percentage !== undefined && (
        <p className="text-sm mt-2 text-zinc-500 font-medium">
          <span className={colorClass}>{percentage}%</span> of total logs
        </p>
      )}
    </div>
    <div className={`p-4 rounded-xl bg-surface-hover border border-white/5 ${colorClass} group-hover:scale-110 transition-transform duration-300`}>
      <Icon className="w-8 h-8" />
    </div>
  </motion.div>
);

const Dashboard = ({ data }) => {
  const { total_count, severity_counts, top_messages, time_series, errors_with_insights, health_score } = data.analysis;

  const getPercentage = (count) => {
    if (total_count === 0) return 0;
    return ((count / total_count) * 100).toFixed(1);
  };

  const handleExport = () => {
    const doc = new jsPDF();
    const margin = 15;
    const pageWidth = doc.internal.pageSize.getWidth() - margin * 2;
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('LOGSENSE AI - ANALYSIS REPORT', margin, 20);
    
    doc.setFontSize(12);
    let currentY = 32;
    
    const addLine = (text, isBold = false, indent = 0) => {
      doc.setFont('helvetica', isBold ? 'bold' : 'normal');
      const lines = doc.splitTextToSize(text, pageWidth - indent);
      
      if (currentY + (lines.length * 6) > doc.internal.pageSize.getHeight() - margin) {
        doc.addPage();
        currentY = margin + 10;
      }
      
      doc.text(lines, margin + indent, currentY);
      currentY += lines.length * 6;
    };
    
    addLine(`File: ${data.filename}`, true);
    addLine(`Size: ${(data.size_bytes / 1024).toFixed(2)} KB`);
    addLine(`Health Score: ${health_score ?? 100}%`);
    currentY += 6;
    
    doc.setDrawColor(200);
    doc.line(margin, currentY, margin + pageWidth, currentY);
    currentY += 8;
    
    addLine('SUMMARY', true);
    addLine(`Total Logs Analyzed: ${total_count}`);
    addLine(`Errors: ${severity_counts.ERROR || 0}`);
    addLine(`Warnings: ${severity_counts.WARNING || 0}`);
    addLine(`Info/Other: ${(severity_counts.INFO || 0) + (severity_counts.DEBUG || 0)}`);
    currentY += 6;
    
    doc.line(margin, currentY, margin + pageWidth, currentY);
    currentY += 8;
    
    addLine('TOP 5 ISSUES', true);
    if (top_messages.length === 0) {
      addLine("No issues found.");
    } else {
      top_messages.forEach((m, i) => {
        addLine(`${i + 1}. [${m.count}x] ${m.message}`);
      });
    }
    currentY += 6;
    
    doc.line(margin, currentY, margin + pageWidth, currentY);
    currentY += 8;
    
    addLine('SMART INSIGHTS', true);
    currentY += 2;
    if (errors_with_insights.length === 0) {
      addLine("No critical insights to report.");
    } else {
      errors_with_insights.forEach(item => {
        addLine(`[${item.severity}] ${item.message}`, true);
        addLine(`Occurrences: ${item.count} times`, false, 5);
        addLine(`Tags: ${item.tags && item.tags.length > 0 ? item.tags.join(', ') : 'None'}`, false, 5);
        addLine('Suggestions:', true, 5);
        item.insights.forEach(insight => {
          addLine(`• ${insight}`, false, 10);
        });
        currentY += 4;
      });
    }
    
    currentY += 10;
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.setFont('helvetica', 'italic');
    doc.text('Generated dynamically by LogSense AI', margin, doc.internal.pageSize.getHeight() - 10);
    
    doc.save(`LogSense_Report_${data.filename}.pdf`);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-zinc-100 tracking-tight">Analysis Report</h2>
          <p className="text-zinc-400 mt-1 font-medium flex items-center gap-2">
            File: <code className="bg-surface-hover px-1.5 py-0.5 rounded text-zinc-300 font-mono text-sm border border-border">{data.filename}</code>
            <span className="text-zinc-600">•</span>
            <span>{(data.size_bytes / 1024).toFixed(2)} KB</span>
          </p>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={handleExport}
            className="px-4 py-2 bg-primary/10 hover:bg-primary/20 text-primary flex items-center rounded-lg transition-colors border border-primary/20 font-medium"
          >
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </button>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-surface hover:bg-surface-hover text-zinc-300 rounded-lg transition-colors border border-border font-medium shadow-sm"
          >
            Analyze Another File
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Logs Analyzed" 
          value={total_count} 
          icon={Activity} 
          colorClass="text-primary"
          delay={0.1}
        />
        <StatCard 
          title="Errors" 
          value={severity_counts.ERROR || 0} 
          percentage={getPercentage(severity_counts.ERROR || 0)}
          icon={XCircle} 
          colorClass="text-error"
          delay={0.2}
        />
        <StatCard 
          title="Warnings" 
          value={severity_counts.WARNING || 0} 
          percentage={getPercentage(severity_counts.WARNING || 0)}
          icon={AlertTriangle} 
          colorClass="text-warning"
          delay={0.3}
        />
        <StatCard 
          title="Info / Other" 
          value={(severity_counts.INFO || 0) + (severity_counts.DEBUG || 0)} 
          percentage={getPercentage((severity_counts.INFO || 0) + (severity_counts.DEBUG || 0))}
          icon={Info} 
          colorClass="text-info"
          delay={0.4}
        />
      </div>

      {/* Full width Line Graph for better time-series visualization */}
      <div className="grid grid-cols-1 gap-6">
        <div className="w-full">
          {time_series && time_series.length > 0 ? (
            <TimeSeriesChart data={time_series} />
          ) : (
            <div className="glass-panel p-6 h-80 flex items-center justify-center text-zinc-500 font-medium">
               No Time Series Data Available
            </div>
          )}
        </div>
      </div>

      {/* 3-column layout for smaller metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <HealthGauge score={health_score ?? 100} />
        </div>
        <div className="lg:col-span-1">
          <DistributionChart data={severity_counts} />
        </div>
        <div className="lg:col-span-1">
          <TopIssuesChart data={top_messages} />
        </div>
      </div>

      {/* Full width Insights panel at the bottom */}
      <div className="grid grid-cols-1 gap-6">
        <div className="w-full">
          <Insights errorsWithInsights={errors_with_insights} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
