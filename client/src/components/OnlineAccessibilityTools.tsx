import { useEffect, useRef, useState } from "react";
import { Accessibility, Volume2, VolumeX } from "lucide-react";

declare global {
  interface Window {
    VLibras?: {
      Widget: new (url: string) => unknown;
    };
  }
}

const MUSIC_STORAGE_KEY = "nutrigame-background-music";

function getStoredMusicPreference() {
  if (typeof window === "undefined") return true;

  try {
    const stored = window.localStorage.getItem(MUSIC_STORAGE_KEY);
    return stored === null ? true : stored === "on";
  } catch {
    return true;
  }
}

export default function OnlineAccessibilityTools() {
  const [musicEnabled, setMusicEnabled] = useState(getStoredMusicPreference);
  const [clickReadEnabled, setClickReadEnabled] = useState(() => {
    try {
      return window.localStorage.getItem("leituraAtiva") === "true";
    } catch {
      return false;
    }
  });
  const [speechSupported, setSpeechSupported] = useState(false);
  const [vlibrasReady, setVlibrasReady] = useState(false);
  const [accessibilityStatus, setAccessibilityStatus] = useState("Carregando recursos de acessibilidade.");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setSpeechSupported("speechSynthesis" in window && "SpeechSynthesisUtterance" in window);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.28;
    if (musicEnabled) {
      // O navegador pode bloquear a reprodução automática até a primeira interação.
      void audio.play().catch(() => undefined);
    } else {
      audio.pause();
      audio.currentTime = 0;
    }
  }, [musicEnabled]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MUSIC_STORAGE_KEY, musicEnabled ? "on" : "off");
    } catch {
      // A preferência local não deve impedir o jogo de funcionar.
    }
  }, [musicEnabled]);

  useEffect(() => {
    const unlockAudio = () => {
      if (musicEnabled) {
        void audioRef.current?.play().catch(() => undefined);
      }
    };

    window.addEventListener("pointerdown", unlockAudio, { once: true });
    window.addEventListener("keydown", unlockAudio, { once: true });
    window.addEventListener("touchstart", unlockAudio, { once: true });

    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
      window.removeEventListener("touchstart", unlockAudio);
    };
  }, [musicEnabled]);

  useEffect(() => {
    // O widget oficial é criado uma única vez pelo index.html, fora do legacy-app.
    // Aqui apenas aguardamos o carregamento para anunciar sua disponibilidade.
    const checkVLibras = () => {
      const hasWidgetButton = Boolean(document.querySelector("[vw-access-button]"));
      if (hasWidgetButton && window.VLibras) {
        setVlibrasReady(true);
        setAccessibilityStatus("VLibras disponível. Clique no avatar azul para abrir o boneco e traduzir os textos em Libras.");
      }
    };

    checkVLibras();
    const interval = window.setInterval(checkVLibras, 500);
    return () => window.clearInterval(interval);
  }, []);

  const toggleMusic = () => {
    const nextEnabled = !musicEnabled;
    setMusicEnabled(nextEnabled);
    setAccessibilityStatus(nextEnabled ? "Música de fundo ligada." : "Música de fundo desligada.");

    if (nextEnabled) {
      // Esta chamada ocorre dentro do clique e, portanto, respeita o bloqueio de autoplay.
      void audioRef.current?.play().catch(() => undefined);
    }
  };

  const toggleClickRead = () => {
    const nextEnabled = !clickReadEnabled;
    setClickReadEnabled(nextEnabled);
    try {
      window.localStorage.setItem("leituraAtiva", String(nextEnabled));
    } catch {
      // A preferência local não deve impedir o jogo de funcionar.
    }
    window.dispatchEvent(new CustomEvent("nutrigame-leitura-change", { detail: { enabled: nextEnabled } }));
    if (!nextEnabled && speechSupported) window.speechSynthesis.cancel();
    setAccessibilityStatus(nextEnabled ? "Leitura ligada. Toque somente em um nome ou texto para ouvi-lo." : "Leitura desligada.");
  };

  return (
    <>
      <audio
        ref={audioRef}
        src="/music/nutrigame-fundo.mp3"
        loop
        preload="auto"
        aria-label="Música de fundo do NutriGame"
        className="sr-only"
      />

      <div
        className="fixed right-4 top-4 z-[70] flex items-center gap-2 rounded-2xl border border-slate-700/80 bg-slate-950/95 p-2 shadow-2xl backdrop-blur"
        aria-label="Controles de acessibilidade do NutriGame"
        role="group"
      >
        <span className="sr-only" aria-live="polite">
          {accessibilityStatus} Música {musicEnabled ? "ligada" : "desligada"}. {vlibrasReady ? "VLibras disponível." : "VLibras carregando."}
        </span>
        <span className="hidden items-center gap-1 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 sm:flex" aria-hidden="true">
          <Accessibility className="h-4 w-4 text-emerald-400" />
          VLibras + TalkBack
        </span>
        <button
          type="button"
          onClick={toggleMusic}
          aria-pressed={musicEnabled}
          aria-label={musicEnabled ? "Desligar música de fundo" : "Ligar música de fundo"}
          title={musicEnabled ? "Desligar música de fundo" : "Ligar música de fundo"}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 px-3 text-slate-100 transition-colors hover:border-emerald-500 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          {musicEnabled ? <Volume2 className="h-5 w-5" aria-hidden="true" /> : <VolumeX className="h-5 w-5" aria-hidden="true" />}
          <span className="sr-only">{musicEnabled ? "Música ligada" : "Música desligada"}</span>
        </button>
        <button
          type="button"
          onClick={toggleClickRead}
          disabled={!speechSupported}
          aria-pressed={clickReadEnabled}
          aria-label={clickReadEnabled ? "Desligar leitura por clique" : "Ligar leitura por clique"}
          title={clickReadEnabled ? "Desligar leitura por clique" : "Ligar leitura por clique"}
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 px-3 text-xs font-bold text-slate-100 transition-colors hover:border-emerald-500 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <Accessibility className="mr-1 h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">{clickReadEnabled ? "Desligar leitura" : "Ligar leitura"}</span>
        </button>
      </div>

    </>
  );
}
