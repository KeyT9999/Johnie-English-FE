export type AccentCode = 'US' | 'UK';

/**
 * Browser-native Web Speech API pronunciation (100% free, zero API latency)
 * with intelligent US / UK voice selection and adjustable speed (0.75x / 1.0x).
 */
export function speakEnglish(
  text: string,
  accent: AccentCode = 'US',
  rate = 0.95
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const cleaned = text.trim();
  if (!cleaned) return;

  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(cleaned);
    const targetLang = accent === 'UK' ? 'en-GB' : 'en-US';
    utter.lang = targetLang;
    utter.rate = Math.max(0.6, Math.min(1.3, rate));

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const exact =
        voices.find(
          (v) =>
            v.lang.toLowerCase() === targetLang.toLowerCase() &&
            /google|natural|aria|jenny|sonia|samantha|daniel/i.test(v.name)
        ) ||
        voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en'));
      if (exact) utter.voice = exact;
    }

    window.speechSynthesis.speak(utter);
  } catch {
    // Gracefully ignore speech errors in restricted environments
  }
}
