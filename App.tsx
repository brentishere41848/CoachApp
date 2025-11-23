import React, { useState } from 'react';
import { TacticalBoard } from './components/TacticalBoard';
import { DrillGenerator } from './components/DrillGenerator';
import { CoachAssistant } from './components/CoachAssistant';
import { LayoutDashboard, MessageSquareText, Dumbbell, Menu, X } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'board' | 'drills' | 'chat'>('board');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const NavButton = ({ id, label, icon: Icon }: { id: 'board' | 'drills' | 'chat', label: string, icon: any }) => (
    <button
      onClick={() => {
        setActiveTab(id);
        setMobileMenuOpen(false);
      }}
      className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors w-full md:w-auto
        ${activeTab === id 
          ? 'bg-blue-50 text-blue-700' 
          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
        }`}
    >
      <Icon size={20} />
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 p-1.5 rounded-lg">
                <LayoutDashboard className="text-white" size={24} />
              </div>
              <span className="text-xl font-bold text-gray-900 tracking-tight">CoachTactiek<span className="text-blue-600">Pro</span></span>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex gap-1">
              <NavButton id="board" label="Tactiekbord" icon={LayoutDashboard} />
              <NavButton id="drills" label="Oefeningen" icon={Dumbbell} />
              <NavButton id="chat" label="Assistent" icon={MessageSquareText} />
            </nav>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-md"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white shadow-lg absolute w-full">
            <div className="p-2 space-y-1">
              <NavButton id="board" label="Tactiekbord" icon={LayoutDashboard} />
              <NavButton id="drills" label="Oefeningen" icon={Dumbbell} />
              <NavButton id="chat" label="Assistent" icon={MessageSquareText} />
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow p-0 sm:p-4 md:p-6 overflow-hidden">
        <div className="h-full">
          {activeTab === 'board' && <TacticalBoard />}
          {activeTab === 'drills' && <DrillGenerator />}
          {activeTab === 'chat' && <CoachAssistant />}
        </div>
      </main>
      
      {/* Footer (simple) */}
      <footer className="bg-white border-t border-gray-200 py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-400">
          &copy; {new Date().getFullYear()} CoachTactiek Pro. Powered by Gemini API.
        </div>
      </footer>
    </div>
  );
};

export default App;
