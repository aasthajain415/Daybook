"use client";

import { useEffect, useRef, useState } from "react";

type Props = { text: string };

export default function TextToSpeech({ text }: Props) {
  const [supported, setSupported] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rate, setRate] = useState(1);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
      return;
    }
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  function play() {
    if (!supported) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = rate;
    u.onstart = () => {
      setSpeaking(true);
      setPaused(false);
    };
    u.onend = () => {
      setSpeaking(false);
      setPaused(false);
    };
    u.onerror = () => {
      setSpeaking(false);
      setPaused(false);
    };
    utteranceRef.current = u;
    window.speechSynthesis.speak(u);
  }

  function togglePause() {
    if (paused) {
      window.speechSynthesis.resume();
      setPaused(false);
    } else {
      window.speechSynthesis.pause();
      setPaused(true);
    }
  }

  function stop() {
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
  }

  if (!supported) {
    return (
      <p className="text-sm text-taupe-500">
        Audio playback isn&rsquo;t supported on this device.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {!speaking ? (
        <button
          onClick={play}
          disabled={!text.trim()}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-sage-400 to-sage-700 hover:from-sage-300 hover:to-sage-600 disabled:opacity-50 px-4 py-2 text-sm font-medium text-walnut-900 shadow-blush ring-1 ring-white/60 transition"
        >
          <span aria-hidden>▶</span> Listen
        </button>
      ) : (
        <>
          <button
            onClick={togglePause}
            className="inline-flex items-center gap-2 rounded-full glass border border-white/70 px-4 py-2 text-sm text-walnut-800 shadow-soft transition hover:bg-white/80"
          >
            {paused ? "▶ Resume" : "⏸ Pause"}
          </button>
          <button
            onClick={stop}
            className="inline-flex items-center gap-2 rounded-full glass border border-white/70 px-4 py-2 text-sm text-walnut-800 shadow-soft transition hover:bg-white/80"
          >
            ⏹ Stop
          </button>
        </>
      )}

      <label className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-taupe-500">
        Speed
        <input
          type="range"
          min="0.5"
          max="1.5"
          step="0.1"
          value={rate}
          onChange={(e) => setRate(parseFloat(e.target.value))}
          className="accent-sage-600 w-24"
        />
        <span className="font-display tabular-nums w-8 text-right text-walnut-800">
          {rate.toFixed(1)}×
        </span>
      </label>
    </div>
  );
}
