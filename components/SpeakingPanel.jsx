"use client";

import { useEffect, useRef, useState } from "react";

const PART_TIMINGS = [
  { prepSec: 10, recordSec: 120 }, // Part 1: 10s chuẩn bị (tắt ghi âm) + 2 phút (120s) ghi âm
  { prepSec: 60, recordSec: 240 }, // Part 2: 5 phút = 60s chuẩn bị (tắt ghi âm) + 240s (4 phút) ghi âm
];

function formatSec(sec) {
  const safe = Math.max(0, sec);
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  if (mins === 0) return `${rem}s`;
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

export default function SpeakingPanel({
  speakingParts = [],
  onFinishExam,
  onSpeakingRecorded,
  isGrading,
}) {
  const [phase, setPhase] = useState("intro60"); // "intro60" | "prep" | "recording" | "playback" | "done"
  const [partIdx, setPartIdx] = useState(0);
  const [countdown, setCountdown] = useState(60);
  const [waveBars, setWaveBars] = useState(Array(36).fill(4));
  const [audioUrl, setAudioUrl] = useState(null);

  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const startTimeRef = useRef(0);
  const animRef = useRef(null);
  const audioCtxRef = useRef(null);
  const streamRef = useRef(null);

  const partsList =
    speakingParts.length >= 2
      ? speakingParts.slice(0, 2)
      : [
          {
            title: "Part 1: Social Interaction (10 điểm)",
            questions: [
              "1. Where do you live?",
              "2. How long have you lived there?",
              "3. What do you enjoy doing on weekends?",
            ],
          },
          {
            title: "Part 2: Topic Discussion (10 điểm)",
            questions: [
              "1. Describe a place you like to visit with friends or family.",
              "2. Why do you enjoy going there?",
              "3. How often do you visit it?",
            ],
          },
        ];

  const currentPart = partsList[partIdx];
  const currentTiming = PART_TIMINGS[partIdx] || PART_TIMINGS[0];

  const cleanupMedia = () => {
    if (animRef.current) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setWaveBars(Array(36).fill(4));
  };

  useEffect(() => {
    return () => {
      if (recorderRef.current?.state === "recording") {
        recorderRef.current.onstop = null;
        recorderRef.current.stop();
      }
      cleanupMedia();
    };
  }, []);

  useEffect(() => {
    if (phase === "done") return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev > 1) return prev - 1;

        if (phase === "intro60") {
          const nextPrep = (PART_TIMINGS[0] || PART_TIMINGS[0]).prepSec;
          setPartIdx(0);
          setAudioUrl(null);
          setPhase("prep");
          return nextPrep;
        }

        if (phase === "prep") {
          const recDuration = (PART_TIMINGS[partIdx] || PART_TIMINGS[0]).recordSec;
          startLiveRecording(partIdx);
          setPhase("recording");
          return recDuration;
        }

        if (phase === "recording") {
          stopLiveRecording();
          setPhase("playback");
          return 15;
        }

        if (phase === "playback") {
          if (partIdx + 1 < partsList.length) {
            const nextIdx = partIdx + 1;
            const nextPrep = (PART_TIMINGS[nextIdx] || PART_TIMINGS[0]).prepSec;
            setPartIdx(nextIdx);
            setAudioUrl(null);
            setPhase("prep");
            return nextPrep;
          }
          setPhase("done");
          return 0;
        }

        return 0;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, partIdx, partsList.length]);

  const startLiveRecording = async (activeIdx) => {
    cleanupMedia();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      startTimeRef.current = Date.now();

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const durationSec = Math.max(0, Math.round((Date.now() - startTimeRef.current) / 1000));
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        cleanupMedia();

        const partNum = activeIdx + 1;
        if (durationSec < 3 || blob.size < 1000) {
          onSpeakingRecorded?.(partNum, {
            recorded: false,
            durationSec,
            base64: "",
            mimeType: "audio/webm",
          });
          return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = String(reader.result || "").split(",")[1] || "";
          onSpeakingRecorded?.(partNum, {
            recorded: true,
            durationSec,
            base64: base64String,
            mimeType: "audio/webm",
          });
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
      recorderRef.current = recorder;

      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        const audioCtx = new AudioContextClass();
        audioCtxRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const updateBars = () => {
          analyser.getByteFrequencyData(dataArray);
          const bars = Array.from({ length: 36 }, (_, i) =>
            Math.max(4, Math.round((dataArray[i % dataArray.length] || 0) / 5))
          );
          setWaveBars(bars);
          animRef.current = requestAnimationFrame(updateBars);
        };
        updateBars();
      }
    } catch {
      cleanupMedia();
      onSpeakingRecorded?.(activeIdx + 1, {
        recorded: false,
        durationSec: 0,
        base64: "",
        mimeType: "audio/webm",
      });
    }
  };

  const stopLiveRecording = () => {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    } else {
      cleanupMedia();
    }
  };

  const goNextSpeakingPart = () => {
    stopLiveRecording();
    if (partIdx + 1 < partsList.length) {
      const nextIdx = partIdx + 1;
      const nextPrep = (PART_TIMINGS[nextIdx] || PART_TIMINGS[0]).prepSec;
      setPartIdx(nextIdx);
      setAudioUrl(null);
      setPhase("prep");
      setCountdown(nextPrep);
    } else {
      setPhase("done");
    }
  };

  if (phase === "intro60") {
    return (
      <div className="h-full bg-white p-8 flex items-center justify-center">
        <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="flex flex-col items-center text-center border-r border-gray-200 pr-6">
            <div className="w-24 h-24 rounded-full bg-[#1f4e78] text-white flex items-center justify-center text-4xl mb-3">
              🎧
            </div>
            <div className="font-bold text-sm text-[#1f2933] mb-1">
              BẠN ĐEO TAI NGHE ĐỂ LÀM BÀI THI NÓI
            </div>
            <div className="text-xs text-[#4a5568] mb-3">
              GIAO DIỆN CHỜ CHUYỂN TỪ VIẾT SANG NÓI: CÒN {countdown}s (TỔNG 60s)
            </div>
            <div className="text-5xl font-bold text-[#d9483b] mb-4">{countdown}s</div>
            <button
              type="button"
              onClick={() => {
                const firstPrep = (PART_TIMINGS[0] || PART_TIMINGS[0]).prepSec;
                setPartIdx(0);
                setAudioUrl(null);
                setPhase("prep");
                setCountdown(firstPrep);
              }}
              className="px-4 py-1.5 rounded-full bg-[#21669c] text-white text-xs font-bold cursor-pointer"
            >
              BẮT ĐẦU NGAY
            </button>
          </div>

          <div className="space-y-3 text-xs leading-6 text-[#1f2933]">
            <h3 className="text-xl font-semibold text-[#1f4e78] mb-2">LƯU Ý</h3>
            <p>- BẠN ĐANG TRONG KỸ NĂNG NÓI (TỔNG 20 ĐIỂM).</p>
            <p>- PART 1: 10s CHUẨN BỊ (TẮT GHI ÂM) → 2 PHÚT (120s) GHI ÂM.</p>
            <p>- PART 2: TỔNG 5 PHÚT = 1 PHÚT (60s) CHUẨN BỊ (TẮT GHI ÂM) → 4 PHÚT (240s) GHI ÂM.</p>
            <p>- NẾU KHÔNG NÓI HOẶC NÓI QUÁ NGẮN (&lt; 3 GIÂY), ĐIỂM PART ĐÓ SẼ LÀ 0.0.</p>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "prep") {
    const prepTotalLabel =
      partIdx === 0 ? "10s CHUẨN BỊ (TẮT GHI ÂM)" : "1 PHÚT (60s) CHUẨN BỊ (TẮT GHI ÂM)";
    return (
      <div className="h-full bg-white p-8 flex flex-col items-center justify-center text-center">
        <div className="max-w-2xl w-full">
          <div className="text-sm font-bold text-[#21669c] mb-1">{currentPart.title}</div>
          <div className="inline-block bg-[#eef2f6] text-[#334e68] text-xs font-bold px-3 py-1 rounded mb-3">
            CHỨC NĂNG GHI ÂM ĐANG TẮT — {prepTotalLabel}
          </div>
          <div className="text-5xl font-bold text-[#d9483b] mb-4">{formatSec(countdown)}</div>
          <div className="text-left bg-[#f8fafc] border border-[#cbd2d9] p-4 rounded text-sm text-[#1f2933] space-y-1.5">
            <div className="font-bold text-[#102a43] mb-1">Câu hỏi chuẩn bị trước:</div>
            {currentPart.questions.map((q, idx) => (
              <div key={idx} className="pl-2">
                {q}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (phase === "recording") {
    const recordTotalLabel = partIdx === 0 ? "2 phút (120s)" : "4 phút (240s)";
    return (
      <div className="h-full bg-white p-6 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <div className="bg-[#9b0d3c] text-white text-sm font-semibold px-3 py-1.5 flex items-center justify-between">
              <span>BÀI NÓI PART {partIdx + 1} ĐANG ĐƯỢC THU ÂM TRỰC TIẾP!</span>
              <span className="text-xs font-mono">Thời lượng ghi âm: {recordTotalLabel}</span>
            </div>
            <div className="bg-black h-12 px-3 flex items-end gap-1 pb-1">
              {waveBars.map((h, i) => (
                <span
                  key={i}
                  style={{ height: `${h}px` }}
                  className="w-1.5 bg-[#4dc0b5] inline-block transition-all duration-75"
                />
              ))}
            </div>
            <div className="bg-[#b81d4c] text-white text-xs px-3 py-1.5 flex items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  stopLiveRecording();
                  setPhase("playback");
                  setCountdown(15);
                }}
                className="bg-white/20 hover:bg-white/30 px-3 py-0.5 rounded font-bold cursor-pointer"
              >
                DỪNG THU
              </button>
              <span className="italic text-[11px]">
                (CHỈ BẤM DỪNG THU KHI ĐÃ HOÀN THÀNH BÀI TRẢ LỜI — Còn {formatSec(countdown)})
              </span>
            </div>
          </div>

          <div className="text-sm text-[#1f2933] space-y-2">
            <div className="font-bold">{currentPart.title}</div>
            {currentPart.questions.map((q, idx) => (
              <div key={idx} className="pl-2">
                {q}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (phase === "playback") {
    return (
      <div className="h-full bg-white p-8 flex flex-col items-center justify-center text-center">
        <p className="text-sm font-semibold text-[#1f2933] mb-3">
          Bạn đang nghe lại bài nói Part {partIdx + 1} (Tự chuyển sau{" "}
          <span className="text-[#d9483b] font-bold">{countdown} giây</span>)
        </p>
        {audioUrl && <audio controls autoPlay src={audioUrl}
