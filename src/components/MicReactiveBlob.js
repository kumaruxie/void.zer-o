import { useRef, useState, useEffect, useCallback } from "react";

export default function MicReactiveBlob() {
  const blobRef = useRef(null);
  const rafRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const streamRef = useRef(null);
  const smoothedRef = useRef(0);

  // eslint-disable-next-line no-unused-vars
  const [error, setError] = useState(null);

  const stopListening = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    smoothedRef.current = 0;

    if (blobRef.current) {
      blobRef.current.style.transform = "translate(-50%, -50%) scale(1)";
      const isMobile = window.innerWidth < 600;
      const baseBlur = isMobile ? 30 : 50;
      blobRef.current.style.filter = `blur(${baseBlur}px) drop-shadow(0 0 ${baseBlur}px #1c163b)`;
    }
  }, []);

  const startListening = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const win = window;
      const AudioCtx = window.AudioContext || win.webkitAudioContext;
      if (!AudioCtx) throw new Error("Web Audio API not supported");
      const audioCtx = new AudioCtx();
      audioCtxRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.6;
      source.connect(analyser);
      analyserRef.current = analyser;

      const data = new Uint8Array(analyser.fftSize);

      const tick = () => {
        if (!analyserRef.current) return;
        analyser.getByteTimeDomainData(data);

        let sumSquares = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sumSquares += v * v;
        }
        const rms = Math.sqrt(sumSquares / data.length);
        const volume = Math.min(1, rms * 4);

        smoothedRef.current += (volume - smoothedRef.current) * 0.25;
        const v = smoothedRef.current;

        if (blobRef.current) {
          const scale = 1 + v * 0.9;
          const isMobile = window.innerWidth < 600;
          const baseBlur = isMobile ? 30 : 50;
          const glow = baseBlur + v * (isMobile ? 80 : 150);
          blobRef.current.style.transform = `translate(-50%, -50%) scale(${scale})`;
          blobRef.current.style.filter = `blur(${baseBlur}px) drop-shadow(0 0 ${glow}px #1c163b)`;
        }

        rafRef.current = requestAnimationFrame(tick);
      };

      tick();
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      setError(
        name === "NotAllowedError"
          ? "Microphone access was denied."
          : "Couldn't access the microphone."
      );
      stopListening();
    }
  }, [stopListening]);

  useEffect(() => {
    startListening();
    return () => stopListening();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={styles.body}>
      <style>{`
        @keyframes morph {
          0%   { border-radius: 51% 50% 55% 52% / 51% 43% 68% 48%; }
          25%  { border-radius: 51% 80% 25% 52% / 51% 43% 27% 48%; }
          50%  { border-radius: 83% 60% 55% 22% / 67% 97% 65% 47%; }
          75%  { border-radius: 81% 19% 55% 22% / 51% 63% 68% 98%; }
          100% { border-radius: 51% 50% 55% 52% / 51% 43% 68% 48%; }
        }
        @keyframes rotateCW {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }
        @keyframes rotateCCW {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(-360deg); }
        }
      `}</style>

      {/* Futuristic concentric HUD dials */}
      <div style={styles.orbitOuter} />
      <div style={styles.orbitInner} />

      <div style={styles.hole}>
        <div ref={blobRef} style={styles.blob} />
        <div style={styles.smolhole} />
      </div>
    </div>
  );
}

const styles = {
  body: {
    position: "relative",
    width: "var(--blob-size, 500px)",
    height: "var(--blob-size, 500px)",
    background: "transparent",
    overflow: "visible",
    color: "white",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    transition: "width 0.3s ease, height 0.3s ease",
  },
  hole: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "var(--hole-size, 450px)",
    height: "var(--hole-size, 450px)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  blob: {
    background:
      "linear-gradient(90deg, rgb(0,65,71) 0%, rgba(188,0,243,1) 52%, rgba(188,0,243,1) 75%, rgba(154,21,244,1) 90%, rgba(188,0,243,1) 100%)",
    width: "var(--blob-shape-size, 400px)",
    height: "var(--blob-shape-size, 400px)",
    borderRadius: "51% 50% 55% 52% / 51% 43% 68% 48%",
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%) scale(1)",
    filter: "blur(var(--blur-amount, 50px)) drop-shadow(0 0 var(--blur-amount, 50px) #1c163b)",
    opacity: 0.8,
    zIndex: 2,
    animation: "morph 12s ease-in-out infinite",
    transition: "transform 60ms linear, filter 60ms linear",
    willChange: "transform, filter",
  },
  smolhole: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    zIndex: 99999,
    backgroundColor: "#050409",
    borderRadius: "50%",
    height: "var(--mask-size, 170px)",
    width: "var(--mask-size, 170px)",
    border: "rgba(255, 255, 255, 0.4) 1px solid",
    boxShadow: "rgba(255, 255, 255, 0.2) 0 2.5px 10px",
  },
  error: {
    position: "absolute",
    bottom: "-20px",
    left: "50%",
    transform: "translateX(-50%)",
    fontSize: 12,
    color: "#ff8a8a",
    zIndex: 100000,
    whiteSpace: "nowrap",
  },
  orbitOuter: {
    position: "absolute",
    top: "50%",
    left: "50%",
    width: "var(--orbit-outer-size, 480px)",
    height: "var(--orbit-outer-size, 480px)",
    borderRadius: "50%",
    border: "1px dashed rgba(188, 0, 243, 0.25)",
    boxShadow: "0 0 15px rgba(188, 0, 243, 0.08)",
    zIndex: 1,
    animation: "rotateCW 28s linear infinite",
    pointerEvents: "none",
  },
  orbitInner: {
    position: "absolute",
    top: "50%",
    left: "50%",
    width: "var(--orbit-inner-size, 440px)",
    height: "var(--orbit-inner-size, 440px)",
    borderRadius: "50%",
    border: "1px dotted rgba(0, 255, 204, 0.22)",
    boxShadow: "0 0 10px rgba(0, 255, 204, 0.05)",
    zIndex: 1,
    animation: "rotateCCW 18s linear infinite",
    pointerEvents: "none",
  },
};
