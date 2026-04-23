"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  onAppend: (text: string) => void;
  lang?: string;
};

type SRAlternative = { transcript: string };
type SRResult = { 0: SRAlternative; isFinal: boolean; length: number };
type SREvent = { resultIndex: number; results: { length: number;[i: number]: SRResult } };
type SRInstance = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: SREvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SRConstructor = new () => SRInstance;

declare global {
  interface Window {
    SpeechRecognition?: SRConstructor;
    webkitSpeechRecognition?: SRConstructor;
  }
}

export default function SpeechToText({ onAppend, lang }: Props) {
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState("");
  const recRef = useRef<SRInstance | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Ctor) {
      setSupported(false);
      return;
    }
    return () => {
      try {
        recRef.current?.stop();
      } catch {}
    };
  }, []);

  function start() {
    setError("");
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = lang || navigator.language || "en-US";

    rec.onresult = (e) => {
      let finalText = "";
      let interimText = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        const t = r[0].transcript;
        if (r.isFinal) finalText += t;
        else interimText += t;
      }
      if (finalText) {
        const trimmed = finalText.trim();
        if (trimmed) onAppend(trimmed + " ");
        setInterim("");
      } else {
        setInterim(interimText);
      }
    };
    rec.onerror = (e) => {
      setError(e.error || "Could not capture audio");
      setListening(false);
    };
    rec.onend = () => {
      setListening(false);
      setInterim("");
    };

    recRef.current = rec;
    rec.start();
    setListening(true);
  }

  function stop() {
    recRef.current?.stop();
  }

  if (!supported) {
    return (
      <p className="text-xs text-taupe-500">
        Dictation isn&rsquo;t supported in this browser. Try Chrome or Safari.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={listening ? stop : start}
        className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition ${
          listening
            ? "bg-gradient-to-br from-sage-500 to-sage-700 text-walnut-900 ring-1 ring-white/60 shadow-blush animate-pulse"
            : "glass border border-white/70 text-walnut-800 shadow-soft hover:bg-white/80"
        }`}
      >
        {listening ? (
          <>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-walnut-900 opacity-50" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-walnut-900" />
            </span>
            Listening… tap to stop
          </>
        ) : (
          <>
            <span aria-hidden>🎤</span> Dictate
          </>
        )}
      </button>
      {listening && interim && (
        <p className="text-sm text-taupe-500 italic font-display pl-2">
          {interim}
        </p>
      )}
      {error && <p className="text-xs text-clay-700">{error}</p>}
    </div>
  );
}
