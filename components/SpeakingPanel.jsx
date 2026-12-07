"use client";

import { useEffect, useRef, useState } from "react";

const PART_TIMINGS = [
  { prepSec: 10, recordSec: 120, playbackSec: 20 },
  { prepSec: 60, recordSec: 240, playbackSec: 20 },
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
  const [phase, setPhase] = useState("intro60"); // "intro60" | "prep" | "recording" | "playback20" | "done"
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
            title: "Part 1: Social Interaction (2')",
            questions: [
              "1. Where do you live?",
              "2. How long have you live there?",
              "3. What do you often do in your free time?",
              "4. Have you got any plans for the next weekend?",
            ],
          },
          {
            title: "Part 2: Topic Discussion (5')",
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
          const pbSec = (PART_TIMINGS[partIdx] || PART_TIMINGS[0]).playbackSec;
          setPhase("playback20");
          return pbSec;
        }

        if (phase === "playback20") {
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
              BẠN CÓ {countdown}s ĐỂ CHUẨN BỊ VÀ ĐỌC HƯỚNG DẪN BÊN PHẢI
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
            <p>- BẠN ĐANG TRONG KỸ NĂNG NÓI.</p>
            <p>- TRONG THỜI GIAN 60 GIÂY THÍ SINH ĐEO TAI NGHE VÀ CHỈNH MIC (LƯU Ý MIC PHẢI SÁT MIỆNG).</p>
            <p>- HỆ THỐNG SẼ TỰ ĐỘNG PHÁT CÂU HỎI VÀ THU ÂM BÀI NÓI CỦA THÍ SINH TUẦN TỰ CHO ĐẾN HẾT.</p>
            <p>- TRONG QUÁ TRÌNH LÀM BÀI NÓI, KHÔNG THAO TÁC VỚI HỆ THỐNG BẰNG CHUỘT VÀ BÀN PHÍM.</p>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "prep") {
    const prepBannerText =
      partIdx === 0
        ? "THÍ SINH CÓ 10s ĐỂ CHUẨN BỊ — CHỨC NĂNG GHI ÂM ĐANG TẮT"
        : "THÍ SINH CÓ 1 PHÚT (60s) ĐỂ CHUẨN BỊ — CHỨC NĂNG GHI ÂM ĐANG TẮT";

    return (
      <div className="h-full bg-[#f4f6f8] p-6 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6 border border-[#cbd2d9] bg-white rounded overflow-hidden">
            <div className="bg-[#243b53] text-white text-sm font-semibold px-4 py-2 flex items-center justify-between">
              <span>{prepBannerText}</span>
              <span className="text-xl font-bold text-[#ff7b6b]">{formatSec(countdown)}</span>
            </div>
            <div className="px-4 py-2 bg-[#f0f4f8] text-xs text-[#334e68] border-t border-[#d9e2ec]">
              Đọc kỹ đề bài và câu hỏi bên dưới trước khi hệ thống tự động mở chức năng ghi âm.
            </div>
          </div>

          <div className="bg-white border border-[#cbd2d9] rounded p-5 text-sm text-[#1f2933] space-y-2.5">
            <div className="font-bold text-base text-[#102a43] pb-2 border-b border-[#e4e7eb]">
              {currentPart.title}
            </div>
            {currentPart.prompt && (
              <p className="text-[14px] leading-6 text-[#1f2933] font-medium">
                {currentPart.prompt}
              </p>
            )}
            <div className="space-y-2 pt-1">
              {currentPart.questions.map((q, idx) => (
                <div key={idx} className="pl-2 text-[14px] leading-6">
                  {q}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "recording") {
    return (
      <div className="h-full bg-white p-6 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <div className="bg-[#9b0d3c] text-white text-sm font-semibold px-3 py-1.5">
              BÀI NÓI SỐ {partIdx + 1} ĐANG ĐƯỢC THU ÂM TRỰC TIẾP!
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
                  setPhase("playback20");
                  setCountdown(currentTiming.playbackSec);
                }}
                className="bg-white/20 hover:bg-white/30 px-3 py-0.5 rounded font-bold cursor-pointer"
              >
                DỪNG THU
              </button>
              <span className="italic text-[11px]">
                (CHỈ BẤM DỪNG THU KHI ĐÃ HOÀN THÀNH BÀI TRẢ LỜI CỦA MÌNH — Còn {formatSec(countdown)})
              </span>
            </div>
          </div>

          <div className="text-sm text-[#1f2933] space-y-2">
            <div className="font-bold">{currentPart.title}</div>
            {currentPart.prompt && <div className="font-medium">{currentPart.prompt}</div>}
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

  if (phase === "playback20") {
    return (
      <div className="h-full bg-white p-8 flex flex-col items-center justify-center text-center">
        <p className="text-sm font-semibold text-[#1f2933] mb-3">
          Bạn đang nghe lại bài nói số {partIdx + 1} (Thời gian nghe lại tối đa:{" "}
          <span className="text-[#d9483b] font-bold">{countdown} giây</span> trước khi tiếp tục phần thi tiếp theo)
        </p>
        {audioUrl && <audio controls autoPlay src={audioUrl} className="mb-4 w-full max-w-md" />}
        <button
          type="button"
          onClick={goNextSpeakingPart}
          className="px-5 py-2 bg-[#d9483b] text-white text-xs font-bold rounded cursor-pointer"
        >
          THI TIẾP
        </button>
      </div>
    );
  }

  return (
    <div className="h-full bg-white p-8 flex flex-col items-center justify-center text-center">
      <h2 className="text-2xl font-bold text-[#1f2933] mb-3">
        CHÚC MỪNG BẠN ĐÃ HOÀN THÀNH BÀI THI CỦA MÌNH.
      </h2>
      <p className="text-sm text-[#334e68] mb-5">
        NHẤN VÀO NÚT{" "}
        <button
          type="button"
          disabled={isGrading}
          onClick={onFinishExam}
          className="bg-[#dc4c3e] text-white text-xs font-bold px-3.5 py-1.5 rounded-full mx-1 cursor-pointer disabled:opacity-60"
        >
          {isGrading ? "ĐANG CHẤM ĐIỂM..." : "KẾT THÚC BÀI THI"}
        </button>{" "}
        ĐỂ XEM ĐIỂM CHI TIẾT TỪNG KỸ NĂNG VÀ KẾT QUẢ ĐẠT B1.
      </p>
    </div>
  );
}
