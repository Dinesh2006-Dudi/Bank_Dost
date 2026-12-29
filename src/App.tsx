/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import { Language, Screen, UserProfile } from './types/bankDost';
import {
  clearSession,
  getSavedLanguage,
  getSavedMobile,
  getSavedProfile,
  saveLanguage,
  saveMobile,
  saveProfile,
} from './utils/storage';
import { SplashScreen } from './components/SplashScreen';
import { LanguageScreen } from './components/LanguageScreen';
import { LoginScreen } from './components/LoginScreen';
import { BankDetailsScreen } from './components/BankDetailsScreen';
import { HomeScreen } from './components/HomeScreen';

export default function App() {
  const [lang, setLang] = useState<Language>(() => getSavedLanguage() || 'te');
  const [screen, setScreen] = useState<Screen>('splash');
  const [mobile, setMobile] = useState<string>(() => getSavedMobile() || '');
  const [profile, setProfile] = useState<UserProfile | null>(() => getSavedProfile());
  const [isEditingDetails, setIsEditingDetails] = useState(false);

  const handleSplashFinish = useCallback(() => {
    setScreen('language');
  }, []);

  const handleSelectLanguage = (chosen: Language) => {
    setLang(chosen);
    saveLanguage(chosen);
    setScreen('login');
  };

  const handleToggleLanguageHome = (chosen: Language) => {
    setLang(chosen);
    saveLanguage(chosen);
  };

  const handleOtpVerified = (verifiedMobile: string) => {
    setMobile(verifiedMobile);
    saveMobile(verifiedMobile);

    const existing = getSavedProfile();
    if (existing) {
      // Skip Bank Details form if already saved in localStorage
      const updated = { ...existing, mobile: verifiedMobile };
      setProfile(updated);
      saveProfile(updated);
      setIsEditingDetails(false);
      setScreen('home');
    } else {
      setIsEditingDetails(false);
      setScreen('details');
    }
  };

  const handleSaveDetails = (newProfile: UserProfile) => {
    saveProfile(newProfile);
    setProfile(newProfile);
    setIsEditingDetails(false);
    setScreen('home');
  };

  const handleEditDetails = () => {
    setIsEditingDetails(true);
    setScreen('details');
  };

  const handleLogout = () => {
    clearSession();
    setMobile('');
    setIsEditingDetails(false);
    setScreen('login');
  };

  return (
    <div className="min-h-screen w-full desktop-stage flex items-stretch sm:items-center justify-center sm:py-6 sm:px-4">
      {/* Centered mobile-first phone frame (max-width 480px) */}
      <main className="w-full max-w-[480px] min-h-screen sm:min-h-[820px] sm:max-h-[940px] sm:rounded-[34px] app-canvas sm:shadow-[0_28px_72px_rgba(11,107,58,0.18),0_4px_16px_rgba(26,46,34,0.08)] sm:border sm:border-white/75 flex flex-col overflow-y-auto">
        {screen === 'splash' && (
          <SplashScreen lang={lang} onFinish={handleSplashFinish} />
        )}

        {screen === 'language' && (
          <LanguageScreen currentLang={lang} onSelect={handleSelectLanguage} />
        )}

        {screen === 'login' && (
          <LoginScreen
            lang={lang}
            initialMobile={mobile}
            onChangeLanguage={() => setScreen('language')}
            onVerified={handleOtpVerified}
          />
        )}

        {screen === 'details' && (
          <BankDetailsScreen
            lang={lang}
            mobile={mobile}
            existingProfile={profile}
            isEditing={isEditingDetails}
            onSave={handleSaveDetails}
            onCancel={isEditingDetails ? () => setScreen('home') : undefined}
          />
        )}

        {screen === 'home' && profile && (
          <HomeScreen
            lang={lang}
            profile={profile}
            onToggleLanguage={handleToggleLanguageHome}
            onEditDetails={handleEditDetails}
            onLogout={handleLogout}
          />
        )}
      </main>
    </div>
  );
}
