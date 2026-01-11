
import React from 'react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col font-sans">
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-11 h-11 bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight">Media Report <span className="text-indigo-600">Pro</span></h1>
              <p className="text-[10px] text-gray-500 uppercase tracking-[0.2em] font-bold">Khmer AI Secretariat</p>
            </div>
          </div>
          <div className="flex items-center space-x-6">
            <div className="hidden md:flex items-center space-x-2 px-3 py-1 bg-green-50 text-green-700 rounded-full text-[11px] font-bold border border-green-100 uppercase tracking-wider">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span>Gemini 3 Pro Active</span>
            </div>
            <nav className="hidden sm:flex space-x-6">
              <a href="#" className="text-sm font-semibold text-gray-500 hover:text-indigo-600 transition-colors">Help</a>
              <a href="#" className="text-sm font-semibold text-gray-500 hover:text-indigo-600 transition-colors">Settings</a>
            </nav>
          </div>
        </div>
      </header>
      <main className="flex-grow max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        {children}
      </main>
      <footer className="bg-white border-t border-gray-100 py-10 mt-auto">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <p className="text-sm text-gray-400 font-medium italic">Advanced transcription optimized for Cambodian Administrative Standards.</p>
          <div className="flex space-x-4">
             <span className="text-xs text-gray-300">Privacy Policy</span>
             <span className="text-xs text-gray-300">|</span>
             <span className="text-xs text-gray-300">Terms of Service</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
