import { useCallback } from 'react';
import { LanguageCode } from '../types/kiosk';

const LANG_LOCALE: Record<LanguageCode, string> = {
  en: 'en-US',
  'zh-TW': 'zh-TW',
  'zh-CN': 'zh-CN',
  ja: 'ja-JP',
};

export function useVoiceCue(enabled: boolean, language: LanguageCode) {
  const speak = useCallback(
    (text: string) => {
      if (!enabled) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = LANG_LOCALE[language];
        utterance.rate = 0.98;
        utterance.pitch = 1.08;
        window.speechSynthesis.speak(utterance);
      } catch {
        // Gracefully ignore speech synthesis blocks in restricted iframes
      }
    },
    [enabled, language]
  );

  const stop = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }, []);

  return { speak, stop };
}
