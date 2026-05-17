import React, { useState } from 'react';
import { Activity } from 'lucide-react';
import Upload from './components/Upload';
import Dashboard from './components/Dashboard';

function App() {
  const [analysisData, setAnalysisData] = useState(null);

  const handleUploadSuccess = (data) => {
    setAnalysisData(data);
  };

  return (
    <div className="min-h-screen bg-background text-zinc-300 font-sans selection:bg-primary/30">
      <nav className="border-b border-white/5 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => setAnalysisData(null)}>
              <div className="p-2 bg-primary/10 border border-primary/20 rounded-xl group-hover:bg-primary/20 transition-colors">
                <Activity className="w-5 h-5 text-primary" />
              </div>
              <span className="font-semibold text-lg tracking-tight text-zinc-100">LogSense AI</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {!analysisData ? (
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-16">
              <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-zinc-100 mb-6">
                Intelligent <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-violet-400">Log Analysis</span>
              </h1>
              <p className="text-lg md:text-xl text-zinc-400 font-light leading-relaxed max-w-2xl mx-auto">
                Upload your server logs and get instant, actionable insights powered by rule-based intelligence.
              </p>
            </div>
            <Upload onUploadSuccess={handleUploadSuccess} />
          </div>
        ) : (
          <Dashboard data={analysisData} />
        )}
      </main>
    </div>
  );
}

export default App;
