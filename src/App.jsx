import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import Sidebar from './components/layout/Sidebar';
import MachinePage from './pages/MachinePage';
import OperatorPage from './pages/OperatorPage';
import AIPage from './pages/AIPage';
import LogsPage from './pages/LogsPage';

export default function App() {
  return (
    <DataProvider>
      <BrowserRouter>
        <div className="flex h-screen overflow-hidden text-[var(--color-text)] bg-[var(--color-bg)] transition-colors duration-300">
          <Sidebar />
          <main className="flex-1 overflow-hidden min-w-0 bg-[var(--color-bg)] transition-colors duration-300">
            <Routes>
              <Route path="/" element={<MachinePage />} />
              <Route path="/operators" element={<OperatorPage />} />
              <Route path="/ai-insights" element={<AIPage />} />
              <Route path="/logs" element={<LogsPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </DataProvider>
  );
}
