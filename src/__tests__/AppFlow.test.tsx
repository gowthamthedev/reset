// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import App from '../App';
import { storage } from '../services/storage';

// Mock canvas-confetti
vi.mock('canvas-confetti', () => ({
  default: vi.fn(),
}));

describe('RESET App End-to-End Component Flow', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders onboarding for new user and allows instant baseline setup', () => {
    render(<App />);

    // Check Onboarding Screen
    expect(screen.getByText("LET'S RESET.")).toBeDefined();
    expect(screen.getByText('Build your baseline. Change it anytime.')).toBeDefined();

    // Click "Use Recommended Defaults"
    const defaultBtn = screen.getByText(/Use Recommended Defaults/i);
    fireEvent.click(defaultBtn);

    // After onboarding, Home screen is shown
    expect(screen.getByText("Today's Baseline Habits")).toBeDefined();
    expect(screen.getByText('Daily Progress')).toBeDefined();
  });

  it('tracks water quick adds and updates remaining progress', () => {
    // Seed settings with onboarding completed
    storage.saveSettings({
      ...storage.getSettings(),
      onboardingCompleted: true,
      waterTargetMl: 2500,
    });

    render(<App />);

    // Initially 0 / 2.5 L
    expect(screen.getByText('2500 ml to go (2.5 L)')).toBeDefined();

    // Click +500 ml
    const add500Btn = screen.getByText('500 ml');
    fireEvent.click(add500Btn);

    // Remaining should now be 2000 ml to go
    expect(screen.getByText('2000 ml to go (2 L)')).toBeDefined();
  });

  it('logs editing breaks with +1 BREAK', () => {
    storage.saveSettings({
      ...storage.getSettings(),
      onboardingCompleted: true,
      editingBreakTarget: 3,
    });

    render(<App />);

    const breakBtn = screen.getByText('+1 BREAK');
    fireEvent.click(breakBtn);

    // Display should reflect 1 / 3 breaks
    expect(screen.getByText('1')).toBeDefined();
  });

  it('toggles meals without calorie counting', () => {
    storage.saveSettings({
      ...storage.getSettings(),
      onboardingCompleted: true,
    });

    render(<App />);

    const breakfastBtn = screen.getByText('Breakfast');
    fireEvent.click(breakfastBtn);

    // Should indicate 1 of 3 main meals logged
    expect(screen.getByText('1 of 3 main meals logged')).toBeDefined();
  });

  it('navigates seamlessly across all 4 navigation tabs', () => {
    storage.saveSettings({
      ...storage.getSettings(),
      onboardingCompleted: true,
    });

    render(<App />);

    // Switch to History
    const historyTab = screen.getByTestId('tab-history');
    fireEvent.click(historyTab);
    expect(screen.getByText('Historical Day')).toBeDefined();

    // Switch to Insights
    const insightsTab = screen.getByTestId('tab-insights');
    fireEvent.click(insightsTab);
    expect(screen.getByText(/Self-Progress · Week vs Last Week/i)).toBeDefined();

    // Switch to Profile
    const profileTab = screen.getByTestId('tab-profile');
    fireEvent.click(profileTab);
    expect(screen.getByText('Lifestyle Baseline')).toBeDefined();
    expect(screen.getByText('Active Weekly Challenges')).toBeDefined();

    // Switch back to Home
    const homeTab = screen.getByTestId('tab-home');
    fireEvent.click(homeTab);
    expect(screen.getByText("Today's Baseline Habits")).toBeDefined();
  });
});
