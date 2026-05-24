import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Server, 
  Sparkles, 
  Copy, 
  Check, 
  FileDown, 
  AlertTriangle,
  CheckCircle,
  Activity,
  ChevronRight,
  BookOpen
} from 'lucide-react';
import GlassCard from '../components/GlassCard';
import LoadingScreen from '../components/LoadingScreen';
import { getDeploymentSummary, exportPdf } from '../api';

const MOCK_LOGS_PRESET = `[2026-05-24 08:12:45] INFO: Starting release deployment: autodoc-engine v2.4.0
[2026-05-24 08:12:48] DEBUG: Loading environment configurations (production cluster C-14)
[2026-05-24 08:12:51] INFO: DB_MIGRATION: Running database migration scripts...
[2026-05-24 08:12:53] INFO: DB_MIGRATION: Applied 0042_add_indexing_to_repos_table.sql (Duration: 1.4s)
[2026-05-24 08:12:55] INFO: DB_MIGRATION: Migration successful. Schema updated to v1.21.0
[2026-05-24 08:12:56] WARN: Deprecated environment variable detected: WEB_WORKERS. Replaced by DOCKER_REPLICA_COUNT.
[2026-05-24 08:12:58] INFO: Building container images from Dockerfile.prod
[2026-05-24 08:13:10] INFO: Container image built successfully: autodoc-engine-service:sha256-4b82d3f
[2026-05-24 08:13:12] INFO: Uploading image to private registry: gcr.io/autodoc-prod/engine:v2.4.0
[2026-05-24 08:13:22] INFO: Scheduling rolling update across Kubernetes pods...
[2026-05-24 08:13:24] INFO: Pod pod-autodoc-engine-87cfd492-xx1a scale-down initiated.
[2026-05-24 08:13:26] INFO: New pod pod-autodoc-engine-99fe5421-yy2b spawned and reporting healthy state.
[2026-05-24 08:13:30] INFO: Route traffic switched. All checks passed.
[2026-05-24 08:13:31] SUCCESS: Deployment completed in 46 seconds. Zero downtime achieved.`;

export default function DeploymentSummary({ apiKey, onDocGenerated }) {
  const [logs, setLogs] = useState(MOCK_LOGS_PRESET);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [summary, setSummary] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleScan = async () => {
    setLoading(true);
    try {
      const result = await getDeploymentSummary(logs, apiKey);
      setSummary(result);
      if (onDocGenerated) onDocGenerated();
      showToast("Deployment Log Analysis Complete!");
    } catch (err) {
      showToast(`Analysis failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyToClipboard = () => {
    if (!summary) return;
    const textToCopy = `
# Deployment Release Notes: ${summary.version || 'v2.4.0'}
Status: ${summary.status || 'Warning'}

## Deployment Summary
${summary.deployment_summary}

## Developer Release Notes
${summary.release_notes}
    `;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    showToast("Copied Release Notes!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportPDF = async () => {
    if (!summary) return;
    const textToExport = `
# Production Release Log Summary
**Version**: ${summary.version || 'v2.4.0'}
**Status**: ${summary.status || 'Success'}

## Activity Log Summarization
${summary.deployment_summary}

## System Changelogs & Release Notes
${summary.release_notes}
    `;
    await exportPdf(textToExport, `deployment_release_${summary.version || 'notes'}.pdf`);
    showToast("PDF Export Complete!");
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-gray-900 border border-gray-800 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-2 animate-float light-mode:bg-white light-mode:border-gray-200 light-mode:text-gray-950">
          <div className="w-2 h-2 rounded-full bg-violet-500 animate-ping"></div>
          <span>{toastMessage}</span>
        </div>
      )}

      <LoadingScreen visible={loading} message="Compiling deployment release notes..." />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Left Side logs block */}
        <div className="lg:col-span-2 space-y-6">
          <GlassCard>
            <h3 className="font-display font-bold text-sm text-white light-mode:text-gray-950 mb-4 flex items-center space-x-2">
              <Server className="w-4 h-4 text-cyan-400" />
              <span>Input Deploy stdout Logs</span>
            </h3>

            <div className="mb-4">
              <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono block mb-2">
                Paste Deployment Console Logs:
              </span>
              <textarea
                value={logs}
                onChange={(e) => setLogs(e.target.value)}
                className="w-full h-96 bg-gray-950 border border-gray-800 rounded-xl p-3 font-mono text-[9px] leading-relaxed text-gray-300 focus:outline-none focus:border-violet-500 light-mode:bg-gray-50 light-mode:border-gray-200 light-mode:text-gray-950"
              />
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => {
                  setLogs(MOCK_LOGS_PRESET);
                  showToast("V2.4.0 container server logs preset loaded.");
                }}
                className="flex-1 bg-gray-900 border border-gray-800 text-gray-400 hover:text-white rounded-xl py-2.5 text-xs font-bold cursor-pointer light-mode:bg-gray-100 light-mode:border-gray-200 light-mode:text-gray-600"
              >
                Reset logs
              </button>
              
              <button
                onClick={handleScan}
                className="flex-[2] flex items-center justify-center space-x-1.5 bg-gradient-to-r from-cyan-600 to-emerald-500 hover:from-cyan-700 hover:to-emerald-600 text-white font-bold py-2.5 rounded-xl text-xs transition-all shadow-lg shadow-cyan-500/20 cursor-pointer glow-indigo"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Parse Deployment Logs</span>
              </button>
            </div>
          </GlassCard>
        </div>

        {/* Right Side output block */}
        <div className="lg:col-span-3">
          <div className="glass-panel rounded-2xl p-6 border border-gray-800/80 shadow-2xl min-h-[500px] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-gray-900/60 light-mode:border-gray-100 mb-4">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">
                  Deployment Summarization Engine
                </span>
                
                {summary && (
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded bg-gray-900 border border-gray-800 text-[9px] font-bold font-mono text-gray-400">
                      Version: {summary.version || 'v2.4.0'}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono flex items-center space-x-1 ${summary.status === 'Success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-amber-500/10 border border-amber-500/20 text-amber-400'}`}>
                      {summary.status === 'Success' ? <CheckCircle className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                      <span>{summary.status || 'Warning'}</span>
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-6 max-h-[380px] overflow-y-auto pr-2">
                {summary ? (
                  <div className="space-y-6 font-mono text-xs">
                    {/* Activity Summary */}
                    <div className="bg-gray-950/40 light-mode:bg-gray-100/50 p-4 rounded-xl border border-gray-900/40 light-mode:border-gray-200/50">
                      <div className="flex items-center space-x-2 text-cyan-400 font-bold mb-2">
                        <Activity className="w-4 h-4" />
                        <span>Deploy Activities Summary</span>
                      </div>
                      <div className="text-gray-300 light-mode:text-gray-700 whitespace-pre-wrap leading-relaxed">
                        {summary.deployment_summary}
                      </div>
                    </div>

                    {/* Developer Release Notes */}
                    <div className="bg-gray-950/40 light-mode:bg-gray-100/50 p-4 rounded-xl border border-gray-900/40 light-mode:border-gray-200/50">
                      <div className="flex items-center space-x-2 text-emerald-400 font-bold mb-2">
                        <BookOpen className="w-4 h-4" />
                        <span>Developer Release Notes</span>
                      </div>
                      <div className="text-gray-300 light-mode:text-gray-700 whitespace-pre-wrap leading-relaxed">
                        {summary.release_notes}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-28 text-center space-y-4">
                    <div className="w-12 h-12 bg-gray-900/60 rounded-2xl flex items-center justify-center border border-gray-800 animate-float light-mode:bg-gray-100 light-mode:border-gray-200">
                      <Server className="w-6 h-6 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-400 light-mode:text-gray-600 font-display">Awaiting Server Output Logs</p>
                      <p className="text-[10px] text-gray-500 max-w-xs mt-1 leading-normal">
                        Submit a stdout system log buffer on the left. AutoDoc Operations Engine will automatically write and structure product release notes.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {summary && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-900/60 light-mode:border-gray-100">
                <span className="text-[9px] text-gray-500 font-mono">
                  Log Indexing Pipeline Finished
                </span>
                
                <div className="flex space-x-2">
                  <button
                    onClick={handleCopyToClipboard}
                    className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-[10px] font-semibold text-gray-400 hover:text-white transition-colors cursor-pointer light-mode:bg-gray-100 light-mode:border-gray-200 light-mode:text-gray-600"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                  
                  <button
                    onClick={handleExportPDF}
                    className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-violet-600/10 border border-violet-500/20 text-[10px] font-semibold text-violet-400 hover:bg-violet-600/20 transition-all cursor-pointer shadow-sm shadow-violet-500/5 glow-violet"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Export PDF</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        
      </div>
      
    </div>
  );
}
