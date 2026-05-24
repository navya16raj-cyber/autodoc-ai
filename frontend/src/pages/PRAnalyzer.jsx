import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  GitPullRequest, 
  Sparkles, 
  Copy, 
  Check, 
  FileDown, 
  ShieldAlert,
  Terminal,
  BookOpen,
  Code
} from 'lucide-react';
import GlassCard from '../components/GlassCard';
import LoadingScreen from '../components/LoadingScreen';
import { analyzePr, exportPdf } from '../api';

const MOCK_DIFF_PRESET = `diff --git a/src/services/paymentService.js b/src/services/paymentService.js
index b82739a..42a8b9f 100644
--- a/src/services/paymentService.js
+++ b/src/services/paymentService.js
@@ -10,12 +10,24 @@ export class PaymentService {
-  async processPayment(amount, currency) {
-    const response = await fetch('https://api.payments.com/v1/charge', {
+  /**
+   * Process customer charges securely via the unified Gateway.
+   * Now includes idempotency keys and error handling callbacks.
+   */
+  async processPayment(amount, currency, customerId, idempotencyKey = null) {
+    if (amount <= 0) {
+      throw new Error("Payment amount must be greater than zero.");
+    }
+    const headers = {
+      'Content-Type': 'application/json',
+      'Authorization': \`Bearer \${this.apiKey}\`
+    };
+    if (idempotencyKey) {
+      headers['Idempotency-Key'] = idempotencyKey;
+    }
+    const response = await fetch('https://api.gateway-payments.com/v2/charges', {
       method: 'POST',
-      headers: { 'Authorization': \`Bearer \${this.apiKey}\` },
-      body: JSON.stringify({ amount, currency })
+      headers,
+      body: JSON.stringify({ amount, currency, customer_id: customerId })
     });
     return response.json();
   }`;

export default function PRAnalyzer({ apiKey, onDocGenerated }) {
  const [prDiff, setPrDiff] = useState(MOCK_DIFF_PRESET);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [analysis, setAnalysis] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleScan = async () => {
    setLoading(true);
    try {
      const result = await analyzePr(prDiff, apiKey);
      setAnalysis(result);
      if (onDocGenerated) onDocGenerated();
      showToast("PR Code Diff Analysis Complete!");
    } catch (err) {
      showToast(`Analysis failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyToClipboard = () => {
    if (!analysis) return;
    const textToCopy = `
# Pull Request Review Notes
${analysis.pr_summary}

# Security & Architectural Impact
${analysis.change_analysis}

# Updated Technical References
${analysis.updated_docs}
    `;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    showToast("Copied PR Report!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportPDF = async () => {
    if (!analysis) return;
    const textToExport = `
# Pull Request Review & Auto-Documentation Update
${analysis.pr_summary}

## Security & Impact Report
${analysis.change_analysis}

## Updated Technical Documentation
${analysis.updated_docs}
    `;
    await exportPdf(textToExport, 'pr_diff_documentation.pdf');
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

      <LoadingScreen visible={loading} message="Scanning PR code changes..." />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Left Input Diff block */}
        <div className="lg:col-span-2 space-y-6">
          <GlassCard>
            <h3 className="font-display font-bold text-sm text-white light-mode:text-gray-950 mb-4 flex items-center space-x-2">
              <GitPullRequest className="w-4 h-4 text-indigo-400" />
              <span>Simulate Pull Request Changes</span>
            </h3>

            <div className="mb-4">
              <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono block mb-2">
                Git Diff Workspace Buffer:
              </span>
              <textarea
                value={prDiff}
                onChange={(e) => setPrDiff(e.target.value)}
                className="w-full h-96 bg-gray-950 border border-gray-800 rounded-xl p-3 font-mono text-[9px] leading-relaxed text-gray-300 focus:outline-none focus:border-violet-500 light-mode:bg-gray-50 light-mode:border-gray-200 light-mode:text-gray-950"
              />
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => {
                  setPrDiff(MOCK_DIFF_PRESET);
                  showToast("Stripe Webhook payment service diff preloaded.");
                }}
                className="flex-1 bg-gray-900 border border-gray-800 text-gray-400 hover:text-white rounded-xl py-2.5 text-xs font-bold cursor-pointer light-mode:bg-gray-100 light-mode:border-gray-200 light-mode:text-gray-600"
              >
                Reset Preset
              </button>
              
              <button
                onClick={handleScan}
                className="flex-[2] flex items-center justify-center space-x-1.5 bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-700 hover:to-cyan-600 text-white font-bold py-2.5 rounded-xl text-xs transition-all shadow-lg shadow-indigo-500/20 cursor-pointer glow-indigo"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Scan and Update Docs</span>
              </button>
            </div>
          </GlassCard>
        </div>

        {/* Right Output block */}
        <div className="lg:col-span-3">
          <div className="glass-panel rounded-2xl p-6 border border-gray-800/80 shadow-2xl min-h-[500px] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-gray-900/60 light-mode:border-gray-100 mb-4">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">
                  PR Analysis Technical Log
                </span>
                
                {analysis && (
                  <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-[9px] text-amber-400 font-mono">
                    Breaking changes detected
                  </span>
                )}
              </div>

              <div className="space-y-6 max-h-[380px] overflow-y-auto pr-2">
                {analysis ? (
                  <div className="space-y-6 font-mono text-xs">
                    {/* Summary */}
                    <div className="bg-gray-950/40 light-mode:bg-gray-100/50 p-4 rounded-xl border border-gray-900/40 light-mode:border-gray-200/50">
                      <div className="flex items-center space-x-2 text-violet-400 font-bold mb-2">
                        <BookOpen className="w-4 h-4" />
                        <span>Pull Request Summary</span>
                      </div>
                      <div className="text-gray-300 light-mode:text-gray-700 whitespace-pre-wrap">
                        {analysis.pr_summary}
                      </div>
                    </div>

                    {/* Change impact & security */}
                    <div className="bg-gray-950/40 light-mode:bg-gray-100/50 p-4 rounded-xl border border-gray-900/40 light-mode:border-gray-200/50">
                      <div className="flex items-center space-x-2 text-amber-500 font-bold mb-2">
                        <ShieldAlert className="w-4 h-4" />
                        <span>Security & Architectural Impact</span>
                      </div>
                      <div className="text-gray-300 light-mode:text-gray-700 whitespace-pre-wrap">
                        {analysis.change_analysis}
                      </div>
                    </div>

                    {/* Updated Documentation */}
                    <div className="bg-gray-950/40 light-mode:bg-gray-100/50 p-4 rounded-xl border border-gray-900/40 light-mode:border-gray-200/50">
                      <div className="flex items-center space-x-2 text-emerald-400 font-bold mb-2">
                        <Code className="w-4 h-4" />
                        <span>Updated Technical Reference</span>
                      </div>
                      <div className="text-gray-300 light-mode:text-gray-700 whitespace-pre-wrap">
                        {analysis.updated_docs}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-28 text-center space-y-4">
                    <div className="w-12 h-12 bg-gray-900/60 rounded-2xl flex items-center justify-center border border-gray-800 animate-float light-mode:bg-gray-100 light-mode:border-gray-200">
                      <GitPullRequest className="w-6 h-6 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-400 light-mode:text-gray-600 font-display">Awaiting Git Diff Scan</p>
                      <p className="text-[10px] text-gray-500 max-w-xs mt-1 leading-normal">
                        Submit a code change diff buffer on the left. AutoDoc Technical Scanner will parse lines and rebuild API references automatically.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {analysis && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-900/60 light-mode:border-gray-100">
                <span className="text-[9px] text-gray-500 font-mono">
                  Analysis Pipeline Completed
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
