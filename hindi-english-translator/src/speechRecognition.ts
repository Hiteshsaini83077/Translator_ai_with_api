interface SpeechRecognitionResultLike {
  readonly [index: number]: { readonly transcript: string }
  readonly isFinal: boolean
}

interface SpeechRecognitionEventLike {
  readonly results: ArrayLike<SpeechRecognitionResultLike>
}

interface SpeechRecognitionErrorLike {
  readonly error: string
}

export interface SpeechRecognitionLike {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  onerror: ((event: SpeechRecognitionErrorLike) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike

type WindowWithSpeechRecognition = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor
  webkitSpeechRecognition?: SpeechRecognitionConstructor
}

const speechLocales: Record<string, string> = {
  ar: 'ar-SA',
  bn: 'bn-IN',
  de: 'de-DE',
  en: 'en-US',
  es: 'es-ES',
  fa: 'fa-IR',
  fr: 'fr-FR',
  gu: 'gu-IN',
  hi: 'hi-IN',
  id: 'id-ID',
  it: 'it-IT',
  ja: 'ja-JP',
  kn: 'kn-IN',
  ko: 'ko-KR',
  ml: 'ml-IN',
  mr: 'mr-IN',
  ms: 'ms-MY',
  ne: 'ne-NP',
  nl: 'nl-NL',
  pa: 'pa-IN',
  pl: 'pl-PL',
  pt: 'pt-BR',
  ru: 'ru-RU',
  si: 'si-LK',
  sv: 'sv-SE',
  ta: 'ta-IN',
  te: 'te-IN',
  th: 'th-TH',
  tr: 'tr-TR',
  ur: 'ur-PK',
  vi: 'vi-VN',
  zh: 'zh-CN',
  'en-GB': 'en-GB',
  'en-US': 'en-US',
  'pt-BR': 'pt-BR',
  'pt-PT': 'pt-PT',
  'zh-Hans': 'zh-CN',
  'zh-Hant': 'zh-TW',
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false

  const speechWindow = window as WindowWithSpeechRecognition
  return Boolean(speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition)
}

export function createSpeechRecognition(): SpeechRecognitionLike | null {
  const speechWindow = window as WindowWithSpeechRecognition
  const SpeechRecognition =
    speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition

  return SpeechRecognition ? new SpeechRecognition() : null
}

export function getSpeechLocale(languageCode: string): string {
  return speechLocales[languageCode] ?? languageCode
}
