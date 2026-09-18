import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/navigation/Header';
import { BottomTabBar } from './components/navigation/BottomTabBar';
import { Toast } from './components/common/Toast';
import { HomeView } from './components/home/HomeView';
import { HistoryView } from './components/history/HistoryView';
import { InsightsView } from './components/insights/InsightsView';
import { ProfileView } from './components/profile/ProfileView';
import { SettingsView } from './components/settings/SettingsView';
import { OnboardingModal } from './components/onboarding/OnboardingModal';

const AppContent: React.FC = () => {
  const { activeTab, toast } = useApp();

  return (
    <div className="min-h-screen bg-[#090a0f] text-slate-100 flex flex-col selection:bg-emerald-500/20 selection:text-emerald-300">
      <Toast toast={toast} />
      <OnboardingModal />

      {/* Persistent top header */}
      <Header />

      {/* Main viewport optimized for 360-430px smartphone width and centered on desktop */}
      <main className="flex-1 w-full max-w-md mx-auto px-4 pt-4 pb-20">
        {activeTab === 'home' && <HomeView />}
        {activeTab === 'history' && <HistoryView />}
        {activeTab === 'insights' && <InsightsView />}
        {activeTab === 'profile' && <ProfileView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>

      {/* Persistent bottom navigation bar */}
      <BottomTabBar />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
