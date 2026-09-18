import React from 'react';
import { Home, Calendar, LineChart, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { TabType } from '../../context/AppContext';

export const BottomTabBar: React.FC = () => {
  const { activeTab, setActiveTab } = useApp();

  const tabs: Array<{ id: TabType; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'history', label: 'History', icon: <Calendar className="w-5 h-5" /> },
    { id: 'insights', label: 'Insights', icon: <LineChart className="w-5 h-5" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#090a0f]/95 backdrop-blur-lg border-t border-slate-800/80 px-2 py-1.5 pb-safe"
      aria-label="Bottom Navigation"
    >
      <div className="max-w-md mx-auto flex items-center justify-around">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center min-w-[64px] min-h-[48px] py-1 px-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'text-emerald-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 font-normal'
              }`}
              aria-current={isActive ? 'page' : undefined}
              aria-label={`Tab: ${tab.label}`}
              data-testid={`tab-${tab.id}`}
            >
              <div
                className={`p-1 rounded-lg transition-colors ${
                  isActive ? 'bg-emerald-500/15 text-emerald-400' : 'text-slate-400'
                }`}
              >
                {tab.icon}
              </div>
              <span className="text-[11px] tracking-wide mt-0.5">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
