
import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { Uploader } from './components/Uploader';
import { processMediaToKhmerReport, processLinkToKhmerReport } from './services/geminiService';
import { ProcessingState } from './types';

const MAX_FILE_SIZE_MB = 500;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

const getMimeType = (fileName: string, providedType?: string): string => {
  if (providedType && providedType.length > 0 && providedType !== 'application/octet-stream') return providedType;
  const extension = fileName.split('.').pop()?.toLowerCase();
  switch (extension) {
    case 'mp3': return 'audio/mpeg';
    case 'm4a': return 'audio/mp4';
    case 'wav': return 'audio/wav';
    case 'aac': return 'audio/aac';
    case 'mp4': return 'video/mp4';
    case 'webm': return 'video/webm';
    case 'mov': return 'video/quicktime';
    default: return providedType || 'application/octet-stream';
  }
};

const App: React.FC = () => {
  const [processing, setProcessing] = useState<ProcessingState>({
    status: 'idle',
    progress: 0
  });
  const [result, setResult] = useState<{ transcription: string; report: string } | null>(null);
  const [sources, setSources] = useState<any[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [activeTab, setActiveTab] = useState<'report' | 'transcription'>('report');

  const convertFileToBase64 = (fileOrBlob: File | Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(fileOrBlob);
    });
  };

  const handleMediaProcess = async (fileOrBlob: File | Blob, name: string, type: string) => {
    setFileName(name);
    setProcessing({ status: 'uploading', progress: 10 });
    setResult(null);
    setSources([]);

    try {
      const base64 = await convertFileToBase64(fileOrBlob);
      setProcessing({ status: 'processing', progress: 40 });
      const response = await processMediaToKhmerReport(base64, getMimeType(name, type));
      setResult(response);
      setProcessing({ status: 'completed', progress: 100 });
      setActiveTab('report');
    } catch (error: any) {
      setProcessing({ status: 'error', progress: 0, error: error.message });
    }
  };

  const handleFileSelect = (file: File) => {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setProcessing({ 
        status: 'error', 
        progress: 0, 
        error: `File is too large. Maximum size allowed is ${MAX_FILE_SIZE_MB}MB.` 
      });
      return;
    }
    handleMediaProcess(file, file.name, file.type);
  };

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = videoUrl.trim();
    if (!url) return;

    setProcessing({ status: 'uploading', progress: 5 });
    setFileName(url);
    setResult(null);
    setSources([]);

    try {
      setProcessing({ status: 'processing', progress: 20 });
      const response = await processLinkToKhmerReport(url);
      setResult({ transcription: response.transcription, report: response.report });
      if (response.sources) setSources(response.sources);
      setProcessing({ status: 'completed', progress: 100 });
      setActiveTab('report');
    } catch (error: any) {
      setProcessing({ status: 'error', progress: 0, error: error.message });
    }
  };

  const downloadAsDoc = () => {
    if (!result) return;
    const textToExport = activeTab === 'report' ? result.report : result.transcription;
    const content = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>Report</title><style>@import url('https://fonts.googleapis.com/css2?family=Kantumruy+Pro&display=swap'); body { font-family: 'Kantumruy Pro', serif; line-height: 1.8; }</style></head>
      <body><div style="white-space: pre-wrap; padding: 40px;">${textToExport}</div></body></html>`;
    const blob = new Blob(['\ufeff', content], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeTab === 'report' ? 'Minutes' : 'Transcription'}_${new Date().getTime()}.doc`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const isIdle = processing.status === 'idle' || processing.status === 'error';

  return (
    <Layout>
      <div className="space-y-12">
        <div className="text-center max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-widest border border-indigo-100">AI Secretariat v3.1</div>
          <h2 className="text-4xl font-extrabold text-gray-900 sm:text-5xl leading-tight">
            Khmer <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-blue-600">Media Reporting</span>
          </h2>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto font-medium">Capture exact audio content and generate professional administrative minutes.</p>
        </div>

        <div className="max-w-4xl mx-auto space-y-8">
          {isIdle ? (
            <>
              <div className="bg-white p-2 rounded-3xl shadow-xl border border-gray-100"><Uploader onFileSelect={file => handleFileSelect(file)} disabled={!isIdle} /></div>
              <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2"><svg className="h-5 w-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.828a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg><h3 className="font-bold text-gray-800">Process Social Video / URL</h3></div>
                  <div className="flex space-x-2 text-xs font-bold uppercase tracking-tighter text-gray-400"><span>YT</span><span>•</span><span>FB</span><span>•</span><span>TT</span></div>
                </div>
                <form onSubmit={handleUrlSubmit} className="flex gap-4"><input type="url" placeholder="Paste link here..." className="flex-1 px-5 py-4 rounded-2xl border border-gray-200 outline-none focus:ring-4 focus:ring-indigo-50" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} disabled={!isIdle} /><button type="submit" className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-bold shadow-lg hover:bg-indigo-700 disabled:opacity-50 transition-all" disabled={!isIdle || !videoUrl.trim()}>Analyze</button></form>
              </div>
            </>
          ) : processing.status === 'completed' ? (
            <div className="flex justify-center"><button onClick={() => setProcessing({status: 'idle', progress: 0})} className="bg-white border border-indigo-100 text-indigo-600 px-8 py-4 rounded-2xl font-bold shadow-xl hover:bg-indigo-50 transition-all flex items-center gap-2"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>Start New Analysis</button></div>
          ) : (
            <div className="bg-white border border-gray-100 rounded-[3rem] p-16 text-center space-y-8 shadow-2xl border-t-8 border-t-indigo-600">
              <div className="relative w-28 h-28 mx-auto"><div className="absolute inset-0 border-4 border-indigo-50 rounded-full"></div><div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div><div className="absolute inset-0 flex items-center justify-center font-black text-indigo-600">{processing.progress}%</div></div>
              <div className="space-y-4"><h3 className="text-3xl font-black text-gray-900 tracking-tight">{processing.status === 'uploading' ? 'Ingesting Media...' : 'AI Context Retrieval...'}</h3><p className="text-xs text-gray-400 font-bold max-w-sm mx-auto truncate uppercase tracking-widest">{fileName}</p></div>
            </div>
          )}

          {processing.status === 'error' && <div className="p-6 bg-red-50 border border-red-100 rounded-3xl text-red-700 text-sm font-medium flex items-center gap-3"><svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>{processing.error}</div>}
        </div>

        {result && (
          <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-gray-100">
              <div className="bg-slate-900 px-8 py-6 flex flex-col sm:flex-row items-center justify-between text-white gap-4">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-indigo-600 rounded-xl"><svg className="h-6 w-6" fill="currentColor" viewBox="0 0 20 20"><path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" /><path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" /></svg></div>
                  <div className="flex bg-slate-800 p-1 rounded-xl">
                    <button 
                      onClick={() => setActiveTab('report')} 
                      className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'report' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                    >
                      កំណត់ហេតុ (Report)
                    </button>
                    <button 
                      onClick={() => setActiveTab('transcription')} 
                      className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'transcription' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                    >
                      អត្ថបទដើម (Transcription)
                    </button>
                  </div>
                </div>
                <div className="flex gap-4">
                  <button onClick={() => {navigator.clipboard.writeText(activeTab === 'report' ? result.report : result.transcription); alert("Copied!");}} className="bg-white/10 px-6 py-2.5 rounded-xl text-sm font-bold border border-white/10 hover:bg-white/20 transition-all">Copy</button>
                  <button onClick={downloadAsDoc} className="bg-indigo-600 px-8 py-2.5 rounded-xl text-sm font-black shadow-lg hover:bg-indigo-500 transition-all">Export .doc</button>
                </div>
              </div>
              <div className="p-12 sm:p-20 bg-white">
                <article className="khmer-text whitespace-pre-wrap text-gray-900 text-xl text-left leading-relaxed">
                  {activeTab === 'report' ? result.report : result.transcription}
                </article>
              </div>
              {sources.length > 0 && activeTab === 'report' && (
                <div className="bg-gray-50 p-8 border-t border-gray-100"><h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Verification Sources</h4><div className="flex flex-wrap gap-2">{sources.map((s,i) => s.web && <a key={i} href={s.web.uri} target="_blank" className="text-[10px] bg-white border border-gray-200 px-3 py-1.5 rounded-full text-indigo-600 font-bold hover:border-indigo-300 transition-all">{s.web.title || s.web.uri}</a>)}</div></div>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default App;
