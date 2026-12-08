"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import extraCatGif from "../aset cat/208378eeb8d6b8c4ffc6e24f5e12cfd3.gif";
import catLaughtGif from "../aset cat/catlaught.gif";
import kasuzaMarriedImg from "../aset cat/kasuzamarried.webp";
import laughingCatGif from "../aset cat/laughing-cat.gif";
import monkeyImg from "../asetdollar/monkey.jpg";
import wowokImg from "../asetdollar/wowok.jpg";

type Stage =
  | "closed"
  | "opening"
  | "choosing"
  | "money"
  | "kasuza_congrats"
  | "kasuza_prank";

type AudioTrack = "birthday" | "sorryYe" | "angel" | "catLaugh";

interface TrackConfig {
  src: string;
  loop: boolean;
  label: string;
  volume: number;
}

const AUDIO_TRACKS: Record<AudioTrack, TrackConfig> = {
  birthday: {
    src: "/audio/lagu-ulang-tahun.mp3",
    loop: true,
    label: "Lagu Ulang Tahun",
    volume: 0.55,
  },
  sorryYe: {
    src: "/audio/sorry-ye.mp3",
    loop: true,
    label: "SFX Sorry Ye",
    volume: 0.5,
  },
  angel: {
    src: "/audio/youre-my-angel.mp3",
    loop: false,
    label: "You're My Angel",
    volume: 0.55,
  },
  catLaugh: {
    src: "/audio/cat-laughing.mp3",
    loop: true,
    label: "Cat Laughing SFX",
    volume: 0.5,
  },
};

function getTrackForStage(stage: Stage): AudioTrack {
  switch (stage) {
    case "closed":
    case "opening":
    case "choosing":
      return "birthday";
    case "money":
      return "sorryYe";
    case "kasuza_congrats":
      return "angel";
    case "kasuza_prank":
      return "catLaugh";
  }
}

interface ConfettiParticle {
  id: number;
  tx: string;
  ty: string;
  rot: string;
  delay: string;
  color: string;
  width: string;
  height: string;
}

const CONFETTI_PARTICLES: readonly ConfettiParticle[] = [
  { id: 1, tx: "-125px", ty: "-140px", rot: "-240deg", delay: "0ms", color: "#DC2626", width: "8px", height: "12px" },
  { id: 2, tx: "-90px", ty: "-175px", rot: "190deg", delay: "30ms", color: "#EAB308", width: "10px", height: "6px" },
  { id: 3, tx: "-55px", ty: "-195px", rot: "-160deg", delay: "50ms", color: "#111827", width: "7px", height: "11px" },
  { id: 4, tx: "-12px", ty: "-205px", rot: "260deg", delay: "20ms", color: "#F59E0B", width: "9px", height: "9px" },
  { id: 5, tx: "28px", ty: "-195px", rot: "-210deg", delay: "40ms", color: "#DC2626", width: "8px", height: "12px" },
  { id: 6, tx: "75px", ty: "-175px", rot: "220deg", delay: "10ms", color: "#10B981", width: "10px", height: "6px" },
  { id: 7, tx: "115px", ty: "-145px", rot: "-180deg", delay: "60ms", color: "#EAB308", width: "7px", height: "11px" },
  { id: 8, tx: "135px", ty: "-105px", rot: "300deg", delay: "35ms", color: "#E11D48", width: "9px", height: "7px" },
  { id: 9, tx: "-140px", ty: "-85px", rot: "150deg", delay: "45ms", color: "#F59E0B", width: "8px", height: "8px" },
  { id: 10, tx: "-105px", ty: "-110px", rot: "-290deg", delay: "75ms", color: "#10B981", width: "7px", height: "11px" },
  { id: 11, tx: "-65px", ty: "-140px", rot: "210deg", delay: "85ms", color: "#DC2626", width: "10px", height: "6px" },
  { id: 12, tx: "-20px", ty: "-155px", rot: "-140deg", delay: "65ms", color: "#EAB308", width: "8px", height: "10px" },
  { id: 13, tx: "22px", ty: "-150px", rot: "175deg", delay: "90ms", color: "#111827", width: "7px", height: "10px" },
  { id: 14, tx: "65px", ty: "-135px", rot: "-230deg", delay: "55ms", color: "#F59E0B", width: "10px", height: "6px" },
  { id: 15, tx: "105px", ty: "-105px", rot: "250deg", delay: "70ms", color: "#DC2626", width: "8px", height: "12px" },
  { id: 16, tx: "-125px", ty: "-40px", rot: "-120deg", delay: "95ms", color: "#E11D48", width: "9px", height: "7px" },
  { id: 17, tx: "130px", ty: "-45px", rot: "165deg", delay: "80ms", color: "#EAB308", width: "9px", height: "7px" },
  { id: 18, tx: "-40px", ty: "-115px", rot: "280deg", delay: "110ms", color: "#10B981", width: "7px", height: "11px" },
  { id: 19, tx: "48px", ty: "-120px", rot: "-260deg", delay: "100ms", color: "#DC2626", width: "8px", height: "8px" },
  { id: 20, tx: "0px", ty: "-170px", rot: "320deg", delay: "40ms", color: "#E11D48", width: "8px", height: "12px" },
];

type PreloadState = "loading" | "ready";

const PRELOAD_IMAGE_SRCS: readonly string[] = [
  kasuzaMarriedImg.src,
  catLaughtGif.src,
  laughingCatGif.src,
  extraCatGif.src,
  wowokImg.src,
  monkeyImg.src,
];

const PRELOAD_AUDIO_TRACKS: readonly AudioTrack[] = [
  "birthday",
  "sorryYe",
  "angel",
  "catLaugh",
];

const PRANK_COUNTDOWN_SECONDS = 6;

function ConfettiBurst({ burstKey }: { burstKey: number }) {
  return (
    <div
      key={burstKey}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible"
    >
      {CONFETTI_PARTICLES.map((particle) => {
        const style = {
          "--tx": particle.tx,
          "--ty": particle.ty,
          "--rot": particle.rot,
          animationDelay: particle.delay,
          backgroundColor: particle.color,
          width: particle.width,
          height: particle.height,
        } as CSSProperties;

        return (
          <span
            key={particle.id}
            style={style}
            className="animate-confetti-pop absolute rounded-xs shadow-2xs"
          />
        );
      })}
    </div>
  );
}

export default function BirthdayGiftExperience() {
  const [preloadState, setPreloadState] = useState<PreloadState>("loading");
  const [preloadProgress, setPreloadProgress] = useState(0);
  const [stage, setStage] = useState<Stage>("closed");
  const [burstKey, setBurstKey] = useState(0);
  const [autoPrankCountdown, setAutoPrankCountdown] = useState<number | null>(
    PRANK_COUNTDOWN_SECONDS,
  );
  const [needsAudioUnlock, setNeedsAudioUnlock] = useState(false);

  const audioMapRef = useRef<Partial<Record<AudioTrack, HTMLAudioElement>>>({});
  const currentTrackRef = useRef<AudioTrack | null>(null);
  const preloadedImagesRef = useRef<HTMLImageElement[]>([]);
  const hasPrimedRef = useRef(false);

  const getOrCreateAudio = useCallback((track: AudioTrack) => {
    const existing = audioMapRef.current[track];
    if (existing) return existing;

    const config = AUDIO_TRACKS[track];
    const audio = new Audio(config.src);
    audio.loop = config.loop;
    audio.volume = config.volume;
    audio.preload = "auto";
    audioMapRef.current[track] = audio;
    return audio;
  }, []);

  const stopAllAudio = useCallback(() => {
    const tracks = Object.keys(audioMapRef.current) as AudioTrack[];
    for (const track of tracks) {
      const audio = audioMapRef.current[track];
      if (!audio) continue;
      audio.pause();
      audio.currentTime = 0;
    }
    currentTrackRef.current = null;
  }, []);

  const playTrack = useCallback(
    (track: AudioTrack, options?: { restart?: boolean }) => {
      const restart = options?.restart ?? true;

      const tracks = Object.keys(audioMapRef.current) as AudioTrack[];
      for (const otherTrack of tracks) {
        if (otherTrack === track) continue;
        const otherAudio = audioMapRef.current[otherTrack];
        if (!otherAudio) continue;
        otherAudio.pause();
        otherAudio.currentTime = 0;
      }

      const audio = getOrCreateAudio(track);
      audio.muted = false;
      audio.volume = AUDIO_TRACKS[track].volume;
      if (
        !restart &&
        currentTrackRef.current === track &&
        !audio.paused &&
        !audio.ended
      ) {
        return;
      }

      if (restart || audio.ended) {
        audio.currentTime = 0;
      }

      currentTrackRef.current = track;
      audio
        .play()
        .then(() => {
          setNeedsAudioUnlock(false);
        })
        .catch(() => {
          currentTrackRef.current = null;
          setNeedsAudioUnlock(true);
        });
    },
    [getOrCreateAudio],
  );

  // Preload all 6 images/GIFs and all 4 audio tracks upfront, then autoplay birthday music
  useEffect(() => {
    let cancelled = false;
    const totalAssets = PRELOAD_IMAGE_SRCS.length + PRELOAD_AUDIO_TRACKS.length;
    let loadedCount = 0;
    const preloadedImgs: HTMLImageElement[] = [];

    const markAssetDone = () => {
      if (cancelled) return;
      loadedCount += 1;
      setPreloadProgress(Math.round((loadedCount / totalAssets) * 100));
    };

    const preloadImage = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new window.Image();
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timeoutId);
          markAssetDone();
          resolve();
        };
        const timeoutId = window.setTimeout(done, 8000);
        img.onload = () => {
          if (typeof img.decode === "function") {
            img
              .decode()
              .catch(() => {})
              .finally(done);
          } else {
            done();
          }
        };
        img.onerror = done;
        img.src = src;
        preloadedImgs.push(img);
      });

    const preloadAudio = (track: AudioTrack) =>
      new Promise<void>((resolve) => {
        const audio = getOrCreateAudio(track);
        if (audio.readyState >= 2) {
          markAssetDone();
          resolve();
          return;
        }
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timeoutId);
          audio.removeEventListener("canplaythrough", done);
          audio.removeEventListener("loadeddata", done);
          audio.removeEventListener("error", done);
          markAssetDone();
          resolve();
        };
        const timeoutId = window.setTimeout(done, 3500);
        audio.addEventListener("canplaythrough", done, { once: true });
        audio.addEventListener("loadeddata", done, { once: true });
        audio.addEventListener("error", done, { once: true });
        audio.load();
      });

    Promise.all([
      ...PRELOAD_IMAGE_SRCS.map(preloadImage),
      ...PRELOAD_AUDIO_TRACKS.map(preloadAudio),
    ]).then(() => {
      if (cancelled) return;
      preloadedImagesRef.current = preloadedImgs;
      setPreloadState("ready");

      const birthdayAudio = getOrCreateAudio("birthday");
      birthdayAudio.muted = false;
      birthdayAudio.volume = AUDIO_TRACKS.birthday.volume;
      birthdayAudio.currentTime = 0;
      currentTrackRef.current = "birthday";

      birthdayAudio
        .play()
        .then(() => {
          if (cancelled) return;
          setNeedsAudioUnlock(false);
        })
        .catch(() => {
          if (cancelled) return;
          currentTrackRef.current = null;
          setNeedsAudioUnlock(true);
        });
    });

    return () => {
      cancelled = true;
    };
  }, [getOrCreateAudio]);

  const primeOtherTracks = useCallback(() => {
    if (hasPrimedRef.current) return;
    hasPrimedRef.current = true;

    const otherTracks: readonly AudioTrack[] = ["sorryYe", "angel", "catLaugh"];
    for (const track of otherTracks) {
      const otherAudio = getOrCreateAudio(track);
      otherAudio.muted = true;
      otherAudio
        .play()
        .then(() => {
          if (currentTrackRef.current === track) return;
          otherAudio.pause();
          otherAudio.currentTime = 0;
          otherAudio.muted = false;
          otherAudio.volume = AUDIO_TRACKS[track].volume;
        })
        .catch(() => {
          otherAudio.muted = false;
          otherAudio.volume = AUDIO_TRACKS[track].volume;
        });
    }
  }, [getOrCreateAudio]);

  // Sync stage transitions with the appropriate track without overlapping audio
  useEffect(() => {
    if (preloadState !== "ready") return;
    const targetTrack = getTrackForStage(stage);
    const shouldRestart =
      targetTrack !== "birthday" && currentTrackRef.current !== targetTrack;
    playTrack(targetTrack, { restart: shouldRestart });
  }, [preloadState, stage, playTrack]);

  // Silently retry autoplay on focus/visibility or user's first gesture (no UI prompt)
  useEffect(() => {
    if (preloadState !== "ready" || !needsAudioUnlock) return;

    const tryResumeAudio = () => {
      const targetTrack = getTrackForStage(stage);
      playTrack(targetTrack, { restart: false });
      primeOtherTracks();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        tryResumeAudio();
      }
    };

    window.addEventListener("focus", tryResumeAudio);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pointerdown", tryResumeAudio, { once: true });
    window.addEventListener("touchstart", tryResumeAudio, { once: true });
    window.addEventListener("click", tryResumeAudio, { once: true });
    window.addEventListener("keydown", tryResumeAudio, { once: true });

    return () => {
      window.removeEventListener("focus", tryResumeAudio);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pointerdown", tryResumeAudio);
      window.removeEventListener("touchstart", tryResumeAudio);
      window.removeEventListener("click", tryResumeAudio);
      window.removeEventListener("keydown", tryResumeAudio);
    };
  }, [preloadState, needsAudioUnlock, stage, playTrack, primeOtherTracks]);

  // Stop all audio on unmount
  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, [stopAllAudio]);

  // Opening gift box animation timer
  useEffect(() => {
    if (stage !== "opening") return;

    const timer = window.setTimeout(() => {
      setStage("choosing");
    }, 550);

    return () => window.clearTimeout(timer);
  }, [stage]);

  // Kasuza wedding -> Laughing cat prank countdown timer
  useEffect(() => {
    if (stage !== "kasuza_congrats" || autoPrankCountdown === null) return;

    if (autoPrankCountdown <= 0) {
      const revealTimer = window.setTimeout(() => {
        setStage("kasuza_prank");
      }, 250);
      return () => window.clearTimeout(revealTimer);
    }

    const interval = window.setInterval(() => {
      setAutoPrankCountdown((prev) =>
        prev === null ? null : Math.max(0, prev - 1),
      );
    }, 1000);

    return () => window.clearInterval(interval);
  }, [stage, autoPrankCountdown]);

  function handleOpenGift() {
    if (stage !== "closed") return;
    playTrack("birthday", { restart: false });
    primeOtherTracks();
    setBurstKey((prev) => prev + 1);
    setStage("opening");
  }

  function handlePickMoney() {
    playTrack("sorryYe", { restart: true });
    setStage("money");
  }

  function handlePickKasuza(withAutoPrank: boolean) {
    playTrack("angel", { restart: true });
    setBurstKey((prev) => prev + 1);
    setAutoPrankCountdown(withAutoPrank ? PRANK_COUNTDOWN_SECONDS : null);
    setStage("kasuza_congrats");
  }

  function handleGoToPrank() {
    playTrack("catLaugh", { restart: true });
    setStage("kasuza_prank");
  }

  function handleReset() {
    playTrack("birthday", { restart: true });
    setAutoPrankCountdown(PRANK_COUNTDOWN_SECONDS);
    setStage("closed");
  }

  function handleReplaySorryYe() {
    playTrack("sorryYe", { restart: true });
  }

  const isGiftStage =
    stage === "closed" || stage === "opening" || stage === "choosing";

  if (preloadState === "loading") {
    return (
      <div className="w-full px-5 py-8 flex flex-col items-center justify-center text-center">
        <div
          aria-hidden="true"
          className="animate-gift-float mb-4 flex flex-col items-center"
        >
          <div className="flex items-end justify-center -mb-0.5">
            <span className="h-3.5 w-4.5 rounded-full rounded-br-none border-2 border-red-700 bg-crimson -rotate-12" />
            <span className="z-10 h-2.5 w-2.5 rounded-full border-2 border-red-700 bg-red-500" />
            <span className="h-3.5 w-4.5 rounded-full rounded-bl-none border-2 border-red-700 bg-crimson rotate-12" />
          </div>
          <div className="h-3.5 w-16 rounded-md border border-zinc-200 bg-white shadow-2xs relative overflow-hidden">
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-2.5 bg-crimson" />
          </div>
          <div className="-mt-0.5 h-10 w-14 rounded-b-lg border border-t-0 border-zinc-200 bg-white shadow-sm relative overflow-hidden">
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-2.5 bg-crimson" />
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1.5 bg-crimson/90" />
          </div>
        </div>

        <p className="font-display text-lg font-bold text-zinc-900">
          Menyiapkan Kejutan...
        </p>

        <div className="mt-3 h-1.5 w-52 overflow-hidden rounded-full bg-zinc-100">
          <div
            className="h-full rounded-full bg-zinc-900 transition-all duration-200 ease-out"
            style={{ width: `${preloadProgress}%` }}
          />
        </div>

        <p className="mt-2 text-xs font-medium text-zinc-500">
          {preloadProgress}% — Memuat gambar &amp; audio
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full px-4 py-4 flex flex-col items-center">
      {isGiftStage && (
        <section className="animate-card-enter w-full flex flex-col items-center text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-400">
            Selamat Ulang Tahun
          </p>

          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-zinc-900 leading-tight">
            Selamat Ulang Tahun, Bro.
          </h1>

          <p className="mt-1.5 max-w-xs text-xs sm:text-sm leading-relaxed text-zinc-500">
            {stage === "choosing"
              ? "Kotak sudah terbuka — pilih satu hadiah di atas kotak."
              : "Semoga panjang umur, sehat selalu, dan semua hal baik menyertaimu."}
          </p>

          {/* Side-by-Side Animated Clean-White Choices Directly Above Open Box */}
          <div className="mt-4 min-h-[58px] flex items-center justify-center w-full">
            {stage === "choosing" && (
              <div className="grid grid-cols-2 gap-2.5 w-full">
                <button
                  type="button"
                  onClick={handlePickMoney}
                  className="animate-choice-left choice-shimmer cursor-pointer min-h-[46px] rounded-2xl border border-zinc-200 bg-white px-3 py-2.5 text-xs font-semibold leading-tight text-zinc-900 shadow-[0_8px_24px_rgba(0,0,0,0.07)] transition-colors duration-200 hover:border-zinc-900 hover:bg-zinc-900 hover:text-white active:scale-95"
                >
                  Mendapatkan $100.000
                </button>
                <button
                  type="button"
                  onClick={() => handlePickKasuza(true)}
                  className="animate-choice-right choice-shimmer cursor-pointer min-h-[46px] rounded-2xl border border-zinc-200 bg-white px-3 py-2.5 text-xs font-semibold leading-tight text-zinc-900 shadow-[0_8px_24px_rgba(0,0,0,0.07)] transition-colors duration-200 hover:border-zinc-900 hover:bg-zinc-900 hover:text-white active:scale-95"
                >
                  Menikahi Kasuza
                </button>
              </div>
            )}
          </div>

          {/* Compact Clean-White Minimalist Gift Box for Android */}
          <div className="relative mt-1 flex flex-col items-center">
            {stage === "opening" && <ConfettiBurst burstKey={burstKey} />}

            {stage === "choosing" ? (
              <div
                aria-label="Kotak hadiah sudah terbuka"
                className="relative flex flex-col items-center px-6 pt-3 pb-4"
              >
                <div
                  aria-hidden="true"
                  className="absolute bottom-2 h-3.5 w-32 rounded-full bg-zinc-900/8 blur-md"
                />

                {/* Recessed open top rim */}
                <div
                  aria-hidden="true"
                  className="relative z-10 -mb-1 h-3 w-34 rounded-t-xl border border-zinc-200 bg-zinc-100 shadow-inner"
                />

                {/* Open Gift Box Body */}
                <div className="relative z-10 h-22 w-34 rounded-b-2xl border border-zinc-200/90 bg-white shadow-[0_14px_36px_rgba(0,0,0,0.07)] overflow-hidden">
                  <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 bg-crimson" />
                  <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-2.5 bg-crimson/90" />
                  <div className="absolute inset-x-0 top-0 h-1.5 bg-zinc-900/5" />
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleOpenGift}
                disabled={stage === "opening"}
                aria-label="Buka kotak hadiah ulang tahun"
                className={`group relative flex flex-col items-center justify-center rounded-3xl px-6 pt-2 pb-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900 cursor-pointer transition-transform ${
                  stage === "opening"
                    ? "animate-gift-shake cursor-wait"
                    : "animate-gift-float hover:scale-[1.02] active:scale-95"
                }`}
              >
                <div
                  aria-hidden="true"
                  className="absolute bottom-2 h-3.5 w-32 rounded-full bg-zinc-900/8 blur-md transition-transform duration-300 group-hover:scale-105"
                />

                <div className="relative flex flex-col items-center">
                  {/* Lid + Crimson Satin Bow */}
                  <div
                    className={`relative z-20 flex flex-col items-center transition-transform duration-300 ${
                      stage === "opening"
                        ? "animate-lid-open"
                        : "group-hover:-translate-y-2 group-hover:-rotate-1"
                    }`}
                  >
                    <div className="relative flex items-end justify-center -mb-1">
                      <span className="h-4.5 w-6 rounded-full rounded-br-none border-[3px] border-red-700 bg-crimson -rotate-12 shadow-2xs" />
                      <span className="z-10 h-3 w-3 rounded-full border-[3px] border-red-700 bg-red-500 shadow-2xs" />
                      <span className="h-4.5 w-6 rounded-full rounded-bl-none border-[3px] border-red-700 bg-crimson rotate-12 shadow-2xs" />
                    </div>

                    <div className="relative h-6 w-38 rounded-xl border border-zinc-200 bg-white shadow-sm overflow-hidden">
                      <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 bg-crimson" />
                    </div>
                  </div>

                  {/* Clean White Gift Box Body */}
                  <div className="relative z-10 -mt-1 h-22 w-34 rounded-b-2xl border border-t-0 border-zinc-200/90 bg-white shadow-[0_14px_36px_rgba(0,0,0,0.07)] overflow-hidden">
                    <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 bg-crimson" />
                    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-2.5 bg-crimson/90" />
                    <div className="absolute inset-x-0 top-0 h-1.5 bg-zinc-900/5" />
                  </div>
                </div>
              </button>
            )}

            <p className="mt-1 text-xs font-medium text-zinc-400">
              {stage === "closed" && "Klik kotak untuk membuka"}
              {stage === "opening" && "Membuka kotak..."}
              {stage === "choosing" && "Pilih salah satu hadiah di atas"}
            </p>
          </div>
        </section>
      )}

      {stage === "money" && (
        <section className="animate-card-enter w-full rounded-2xl border border-zinc-200 bg-white p-4 text-center shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
          <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
            💸 Waduh Bro...
          </span>

          <h2 className="mt-2 font-display text-xl font-bold tracking-tight text-zinc-900 leading-snug">
            Sorry Ye, $100.000-nya Sudah Diambil Wowok!
          </h2>

          <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
            Maaf bro, hadiah{" "}
            <strong className="text-zinc-900">$100.000</strong>-nya sudah
            diambil Wowok untuk bangun{" "}
            <strong className="text-zinc-900">kompdes</strong>! Sabar ya bro,
            selamat ulang tahun tetap semangat!
          </p>

          {/* Side-by-side asetdollar images so everything fits on 1 Android screen */}
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 p-1.5">
              <Image
                src={wowokImg}
                alt="Wowok jangan dikasitau"
                priority
                unoptimized
                className="aspect-square w-full object-cover rounded-xl"
              />
              <p className="mt-1.5 text-[11px] font-medium text-zinc-600">
                Diambil Wowok 🤫
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 p-1.5">
              <Image
                src={monkeyImg}
                alt="Ekspresi ketipu hadiah dollar"
                unoptimized
                className="aspect-square w-full object-cover rounded-xl"
              />
              <p className="mt-1.5 text-[11px] font-medium text-zinc-600">
                Reaksi pas tau 😭
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => handlePickKasuza(true)}
              className="w-full cursor-pointer rounded-full bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-800 active:scale-95"
            >
              Coba Pilih Menikahi Kasuza 💍
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleReplaySorryYe}
                className="w-full cursor-pointer rounded-full border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 transition hover:border-zinc-400 active:scale-95"
              >
                🔊 Sorry Ye!
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="w-full cursor-pointer rounded-full border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 transition hover:border-zinc-400 active:scale-95"
              >
                Ulangi Awal
              </button>
            </div>
          </div>
        </section>
      )}

      {stage === "kasuza_congrats" && (
        <section className="animate-card-enter relative w-full rounded-2xl border border-zinc-200 bg-white p-4 text-center shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
          <ConfettiBurst burstKey={burstKey} />

          <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
            💍 Sah! Selamat Menikah!
          </span>

          <div className="mt-3 overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 p-1.5">
            <Image
              src={kasuzaMarriedImg}
              alt="Kasuza memakai gaun pengantin"
              priority
              unoptimized
              className="max-h-56 w-auto mx-auto object-cover object-top rounded-xl"
            />
          </div>

          <h2 className="mt-3 font-display text-xl font-bold tracking-tight text-zinc-900 leading-snug">
            Selamat Menempuh Hidup Baru bersama Kasuza!
          </h2>

          <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
            Akhirnya di hari ulang tahun ini impian terwujud juga. Semoga
            langgeng terus, bahagia selalu!
          </p>

          {autoPrankCountdown !== null && (
            <div className="mt-3 rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2">
              <p className="text-[11px] font-medium text-zinc-600">
                Ada ucapan tambahan dalam{" "}
                <span className="font-bold text-zinc-900">
                  {autoPrankCountdown}
                </span>{" "}
                detik...
              </p>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200">
                <div
                  className="h-full rounded-full bg-zinc-900 transition-all duration-1000 ease-linear"
                  style={{
                    width: `${((PRANK_COUNTDOWN_SECONDS - autoPrankCountdown) / PRANK_COUNTDOWN_SECONDS) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}

          <div className="mt-3">
            <button
              type="button"
              onClick={handleGoToPrank}
              className="w-full cursor-pointer rounded-full bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-800 active:scale-95"
            >
              Lihat Ucapan Tambahan →
            </button>
          </div>
        </section>
      )}

      {stage === "kasuza_prank" && (
        <section className="animate-card-enter w-full rounded-2xl border border-zinc-200 bg-white p-4 text-center shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
          <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
            😹 Kejutan Spesial Ulang Tahun
          </span>

          <h2 className="animate-laugh-bounce mt-2 font-display text-xl font-bold tracking-tight text-zinc-900 leading-snug">
            Awokwaokwaok Ngarep Mas Aldy Yages!!
          </h2>

          <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
            Tetap semangat menghalu di umur yang sudah tua,{" "}
            <strong className="text-zinc-900">Mas Aldy</strong>. Hadiah{" "}
            <strong className="text-zinc-900">$100.000</strong> dilewatkan
            demi berhalusinasi menikahi Kasuza. Selamat ulang tahun, Mas —
            semoga panjang umur dan segera sadar dari halusinasi.
          </p>

          {/* Featured Laughing Cat GIF */}
          <div className="mt-3 overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 p-1.5">
            <Image
              src={catLaughtGif}
              alt="Kucing tertawa terbahak-bahak mengejek Mas Aldy"
              unoptimized
              className="w-full h-auto max-h-36 object-contain rounded-xl"
            />
            <p className="mt-1 text-[11px] font-semibold text-zinc-700">
              Awokwaokwaok ngarep Mas Aldy yages 😹
            </p>
          </div>

          {/* Compact 2-Column Extra Laughing Cats Row */}
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 p-1.5">
              <Image
                src={laughingCatGif}
                alt="Kucing nunjuk sambil ketawa"
                unoptimized
                className="w-full h-24 object-contain rounded-xl"
              />
              <p className="mt-1 text-[10px] font-medium leading-tight text-zinc-500">
                $100.000 dilewatkan demi menghalu, Mas Aldy 👉😹
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 p-1.5">
              <Image
                src={extraCatGif}
                alt="Kucing ikut menertawakan Mas Aldy"
                unoptimized
                className="w-full h-24 object-contain rounded-xl"
              />
              <p className="mt-1 text-[10px] font-medium leading-tight text-zinc-500">
                Tetap semangat menghalu di umur yang sudah tua, Mas 🎂🤣
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handlePickKasuza(false)}
              className="w-full cursor-pointer rounded-full border border-zinc-200 bg-white px-3 py-2.5 text-xs font-semibold text-zinc-800 transition hover:border-zinc-400 active:scale-95"
            >
              Foto Kasuza 💐
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="w-full cursor-pointer rounded-full bg-zinc-900 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-800 active:scale-95"
            >
              Buka Lagi 🎁
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
