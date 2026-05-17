import React, { useState } from 'react';
import { UploadCloud, File, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const Upload = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.name.endsWith('.log') || selectedFile.name.endsWith('.txt')) {
        setFile(selectedFile);
        setError('');
      } else {
        setError('Invalid file type. Please upload a .log or .txt file.');
        setFile(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    
    setLoading(true);
    setError('');
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await fetch('http://localhost:8000/upload-log', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error('Upload failed. Please try again.');
      }
      
      const data = await response.json();
      onUploadSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-panel p-10 max-w-xl mx-auto mt-12 text-center"
    >
      <div className="w-20 h-20 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
        <UploadCloud className="w-10 h-10 text-primary" />
      </div>
      <h2 className="text-3xl font-semibold mb-3 text-zinc-100 tracking-tight">Upload Log File</h2>
      <p className="text-zinc-400 mb-8 font-light">Select a <code className="bg-surface-hover px-1.5 py-0.5 rounded text-zinc-300 font-mono text-sm border border-border">.log</code> or <code className="bg-surface-hover px-1.5 py-0.5 rounded text-zinc-300 font-mono text-sm border border-border">.txt</code> file to begin analysis.</p>
      
      <div className={`border-2 border-dashed transition-all rounded-2xl p-10 mb-8 relative group ${file ? 'border-primary/50 bg-primary/5' : 'border-border hover:border-primary/40 hover:bg-surface-hover'}`}>
        <input 
          type="file" 
          accept=".log,.txt" 
          onChange={handleFileChange} 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        {file ? (
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="p-3 bg-primary/20 rounded-full text-primary">
              <File className="w-8 h-8" />
            </div>
            <span className="font-medium text-zinc-200">{file.name}</span>
            <span className="text-sm text-primary font-medium mt-2 group-hover:underline">Click to change file</span>
          </div>
        ) : (
          <div className="text-zinc-500 flex flex-col items-center">
            <UploadCloud className="w-8 h-8 mb-3 opacity-50 group-hover:text-primary transition-colors" />
            <p className="font-medium">Click or drag file to this area</p>
          </div>
        )}
      </div>

      {error && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center space-x-3 text-error bg-error/10 border border-error/20 p-4 rounded-xl mb-6 text-sm font-medium">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </motion.div>
      )}

      <button
        onClick={handleUpload}
        disabled={!file || loading}
        className={`w-full py-4 rounded-xl font-semibold transition-all ${
          !file || loading 
            ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
            : 'bg-primary text-background hover:bg-indigo-400 shadow-[0_0_20px_rgba(129,140,248,0.3)] hover:shadow-[0_0_25px_rgba(129,140,248,0.5)]'
        }`}
      >
        {loading ? (
          <div className="flex items-center justify-center space-x-3">
            <div className="w-5 h-5 border-2 border-background/30 border-t-background rounded-full animate-spin"></div>
            <span>Analyzing Data...</span>
          </div>
        ) : (
          'Analyze Logs'
        )}
      </button>
    </motion.div>
  );
};

export default Upload;
