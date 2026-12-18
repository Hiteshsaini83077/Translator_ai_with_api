import { useEffect, useRef, useState, type FormEvent } from 'react'
import { getLanguageName, languages } from './languages'
import {
  createSpeechRecognition,
  getSpeechLocale,
  isSpeechRecognitionSupported,
  type SpeechRecognitionLike,
} from './speechRecognition'
import './App.css'

function App() {
  const [sourceText, setSourceText] = useState('')
  const [translation, setTranslation] = useState('')
  const [error, setError] = useState('')
  const [isTranslating, setIsTranslating] = useState(false)
  const [isCopied, setIsCopied] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [sourceLanguage, setSourceLanguage] = useState('hi')
  const [targetLanguage, setTargetLanguage] = useState('en')
  const [customSourceLanguage, setCustomSourceLanguage] = useState('')
  const [customTargetLanguage, setCustomTargetLanguage] = useState('')
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const speechSupported = isSpeechRecognitionSupported()

  const sourceLanguageName =
    sourceLanguage === 'auto'
      ? 'Auto-detect'
      : sourceLanguage === 'other'
        ? customSourceLanguage.trim()
        : getLanguageName(sourceLanguage)
  const targetLanguageName =
    targetLanguage === 'other'
      ? customTargetLanguage.trim()
      : getLanguageName(targetLanguage)

  useEffect(() => {
    return () => recognitionRef.current?.abort()
  }, [])

  async function translateText(text: string, source: string, target: string) {
    if (!text.trim() || isTranslating) return
    if (!source.trim() || !target.trim()) {
      setError('Enter both source and target language names.')
      return
    }

    setIsTranslating(true)
    setError('')
    setTranslation('')
    setIsCopied(false)

    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.trim(),
          sourceLanguage: source,
          targetLanguage: target,
        }),
      })
      const data: unknown = await response.json()

      if (!response.ok) {
        const message =
          typeof data === 'object' &&
          data !== null &&
          'error' in data &&
          typeof data.error === 'string'
            ? data.error
            : 'The translation request failed.'
        throw new Error(message)
      }

      if (
        typeof data !== 'object' ||
        data === null ||
        !('translation' in data) ||
        typeof data.translation !== 'string'
      ) {
        throw new Error('The server returned an unexpected response.')
      }

      setTranslation(data.translation)
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to translate right now. Please try again.',
      )
    } finally {
      setIsTranslating(false)
    }
  }

  async function handleTranslate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await translateText(sourceText, sourceLanguageName, targetLanguageName)
  }

  function handleMicrophone() {
    if (isListening) {
      recognitionRef.current?.stop()
      return
    }

    if (!speechSupported) {
      setError('Voice input is not supported in this browser. Try Chrome or Edge.')
      return
    }

    if (sourceLanguage === 'auto' || sourceLanguage === 'other') {
      setError('Choose a listed source language before using voice input.')
      return
    }

    const recognition = createSpeechRecognition()
    if (!recognition) {
      setError('Voice input is not available in this browser.')
      return
    }

    recognition.lang = getSpeechLocale(sourceLanguage)
    recognition.continuous = false
    recognition.interimResults = false
    recognition.onresult = (event) => {
      const transcript = Array.from({ length: event.results.length }, (_, index) => {
        const result = event.results[index]
        return result?.isFinal ? result[0]?.transcript ?? '' : ''
      })
        .join(' ')
        .trim()

      if (!transcript) {
        setError('No speech was detected. Please try again.')
        return
      }

      setSourceText(transcript)
      void translateText(transcript, sourceLanguageName, targetLanguageName)
    }
    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setError('Microphone access was denied. Allow microphone access and try again.')
      } else if (event.error !== 'aborted' && event.error !== 'no-speech') {
        setError(`Voice input failed (${event.error}). Please try again.`)
      } else if (event.error === 'no-speech') {
        setError('No speech was detected. Please try again.')
      }
    }
    recognition.onend = () => {
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null
        setIsListening(false)
      }
    }

    try {
      setError('')
      recognitionRef.current = recognition
      recognition.start()
      setIsListening(true)
    } catch (startError) {
      recognitionRef.current = null
      setIsListening(false)
      setError(
        startError instanceof Error
          ? startError.message
          : 'Could not start voice input. Please try again.',
      )
    }
  }

  const voiceHint = !speechSupported
    ? 'Voice input requires a supported browser such as Chrome or Edge.'
    : sourceLanguage === 'auto' || sourceLanguage === 'other'
      ? 'Choose a listed source language to use voice input.'
      : isListening
        ? 'Listening... speech will be translated automatically.'
        : 'Speak in the selected source language to translate automatically.'

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(translation)
      setIsCopied(true)
      window.setTimeout(() => setIsCopied(false), 1800)
    } catch {
      setError('Could not access the clipboard. Please copy the translation manually.')
    }
  }

  return (
    <div className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Bhasha home">
          <span className="brand-mark" aria-hidden="true">भा</span>
          <span className="brand-copy">
            <strong>Bhasha</strong>
            <small>Multilingual translator</small>
          </span>
        </a>
        <span className="powered-by">
          <span className="status-dot" />
          AI translation
        </span>
      </header>

      <main className="main-content">
        <section className="intro">
          <span className="eyebrow">WORDS WITHOUT BORDERS</span>
          <h1>Every language has a voice.</h1>
          <p>Translate text or speak naturally to get a translation.</p>
        </section>

        <section className="translator-card" aria-label="Multilingual translator">
          <div className="language-bar">
            <div className="language-picker">
              <label htmlFor="source-language">TRANSLATE FROM</label>
              <select
                id="source-language"
                value={sourceLanguage}
                disabled={isListening || isTranslating}
                onChange={(event) => {
                  setSourceLanguage(event.target.value)
                  setCustomSourceLanguage('')
                  setError('')
                }}
              >
                <option value="auto">Auto-detect</option>
                {languages.map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.name}
                  </option>
                ))}
                <option value="other">Other / type a language</option>
              </select>
            </div>
            <div className="direction" aria-label="to">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="language-picker">
              <label htmlFor="target-language">TRANSLATE TO</label>
              <select
                id="target-language"
                value={targetLanguage}
                disabled={isListening || isTranslating}
                onChange={(event) => {
                  setTargetLanguage(event.target.value)
                  setCustomTargetLanguage('')
                  setError('')
                }}
              >
                {languages.map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.name}
                  </option>
                ))}
                <option value="other">Other / type a language</option>
              </select>
            </div>
          </div>

          {(sourceLanguage === 'other' || targetLanguage === 'other') && (
            <div className="custom-language-row">
              {sourceLanguage === 'other' && (
                <label>
                  Source language
                  <input
                    value={customSourceLanguage}
                    onChange={(event) => setCustomSourceLanguage(event.target.value)}
                    maxLength={80}
                    placeholder="Type the source language"
                  />
                </label>
              )}
              {targetLanguage === 'other' && (
                <label>
                  Target language
                  <input
                    value={customTargetLanguage}
                    onChange={(event) => setCustomTargetLanguage(event.target.value)}
                    maxLength={80}
                    placeholder="Type the target language"
                    required
                  />
                </label>
              )}
            </div>
          )}

          <form onSubmit={handleTranslate}>
            <div className="translation-panels">
              <div className="panel source-panel">
                <label className="sr-only" htmlFor="source-text">Text to translate</label>
                <textarea
                  id="source-text"
                  value={sourceText}
                  onChange={(event) => setSourceText(event.target.value)}
                  placeholder={
                    sourceLanguage === 'hi'
                      ? 'यहाँ हिंदी में लिखें या टेक्स्ट पेस्ट करें...'
                      : 'Type or paste text in your chosen language...'
                  }
                  maxLength={5000}
                  lang={sourceLanguage === 'auto' || sourceLanguage === 'other' ? undefined : sourceLanguage}
                  dir="auto"
                  required
                />
                <div className="panel-footer">
                  <span>{sourceText.length} / 5000</span>
                  <div className="source-tools">
                    {sourceText.length > 0 && (
                      <button
                        className="text-button"
                        type="button"
                        onClick={() => {
                          setSourceText('')
                          setTranslation('')
                          setError('')
                        }}
                      >
                        Clear
                      </button>
                    )}
                    <button
                      className={`mic-button${isListening ? ' listening' : ''}`}
                      type="button"
                      onClick={handleMicrophone}
                      disabled={
                        !speechSupported ||
                        isTranslating ||
                        sourceLanguage === 'auto' ||
                        sourceLanguage === 'other'
                      }
                      aria-label={isListening ? 'Stop speaking' : 'Start voice translation'}
                      aria-pressed={isListening}
                      title={voiceHint}
                    >
                      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <rect x="7" y="2.5" width="6" height="10" rx="3" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5m-3 0h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                      {isListening ? 'Stop' : 'Speak'}
                    </button>
                  </div>
                </div>
                <p className={`voice-hint${isListening ? ' listening-hint' : ''}`} aria-live="polite">
                  {voiceHint}
                </p>
              </div>

              <div className="panel result-panel" aria-live="polite">
                {isTranslating ? (
                  <div className="loading-state">
                    <span className="spinner" />
                    <span>Translating your text...</span>
                  </div>
                ) : translation ? (
                  <>
                    <p
                      className="translation-text"
                      lang={targetLanguage === 'other' ? undefined : targetLanguage}
                    >
                      {translation}
                    </p>
                    <div className="panel-footer result-footer">
                      <span>Translation complete</span>
                      <button className="text-button copy-button" type="button" onClick={handleCopy}>
                        {isCopied ? 'Copied!' : 'Copy translation'}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="empty-state">
                    <span className="sparkle" aria-hidden="true">✦</span>
                    <p>Your translation will appear here.</p>
                  </div>
                )}
              </div>
            </div>

            {error && <p className="error-message" role="alert">{error}</p>}

            <div className="action-row">
              <span className="privacy-note">
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M10 2.5 4 5v4.2c0 3.9 2.6 6.7 6 8.3 3.4-1.6 6-4.4 6-8.3V5l-6-2.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                  <path d="m7.5 9.8 1.7 1.7 3.5-3.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Your text is sent securely to OpenAI for translation
              </span>
              <button
                className="translate-button"
                type="submit"
                disabled={
                  !sourceText.trim() ||
                  !targetLanguageName ||
                  (sourceLanguage === 'other' && !customSourceLanguage.trim()) ||
                  isTranslating ||
                  isListening
                }
              >
                {isTranslating ? (
                  <>
                    <span className="button-spinner" />
                    Translating
                  </>
                ) : (
                  <>
                    Translate
                    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        <p className="footer-note">Powered by OpenAI Responses API · Voice availability depends on your browser</p>
      </main>
    </div>
  )
}

export default App
