"use client";

import { useEffect, useRef, useState } from "react";

export default function SpeakingPanel({
  speakingParts = [],
  onFinishExam,
  onSpeakingRecorded,
  isGrading,
}) {
  const [phase, setPhase] = useState("intro60"); // "intro60" | "prep10" | "recording" | "playback20" | "done"
  const [partIdx, setPartIdx] = useState(0);
  const [countdown, setCountdown] = useState(30);
  const [waveBars, setWaveBars] = useState(Array(36).fill(4));
  const [audioUrl, setAudioUrl] = useState(null);

  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const startTimeRef = useRef(0);
  const animRef = useRef(null);
  const audioCtxRef = useRef(null);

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

  useEffect(() => {
    if (phase === "done") return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev > 1) return prev - 1;
        if (phase === "intro60") {
          setPhase("prep10");
          return 10;
        }
        if (phase === "prep10") {
          startLiveRecording(partIdx);
          setPhase("recording");
          return 120;
        }
        if (phase === "recording") {
          stopLiveRecording();
          setPhase("playback20");
          return 15;
        }
        if (phase === "playback20") {
          goNextSpeakingPart();
          return 10;
        }
        return 0;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, partIdx]);

  const startLiveRecording = async (activeIdx) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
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
        stream.getTracks().forEach((t) => t.stop());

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

      const audioCtx = new AudioContext();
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
    } catch {
      onSpeakingRecorded?.(activeIdx + 1, {
        recorded: false,
        durationSec: 0,
        base64: "",
        mimeType: "audio/webm",
      });
    }
  };

  const stopLiveRecording = () => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    }
  };

  const goNextSpeakingPart = () => {
    if (partIdx + 1 < partsList.length) {
      setPartIdx((p) => p + 1);
      setAudioUrl(null);
      setPhase("prep10");
      setCountdown(10);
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
                setPhase("prep10");
                setCountdown(10);
              }}
              className="px-4 py-1.5 rounded-full bg-[#21669c] text-white text-xs font-bold cursor-pointer"
            >
              BẮT ĐẦU NGAY
            </button>
          </div>

          <div className="space-y-3 text-xs leading-6 text-[#1f2933]">
            <h3 className="text-xl font-semibold text-[#1f4e78] mb-2">LƯU Ý</h3>
            <p>- BẠN ĐANG TRONG KỸ NĂNG NÓI (TỔNG 20 ĐIỂM).</p>
            <p>- PHẦN THI NÓI BAO GỒM 2 PART (MỖI PART 10 ĐIỂM).</p>
            <p>- HỆ THỐNG SẼ THU ÂM GIỌNG NÓI THẬT CỦA BẠN ĐỂ GIÁM KHẢO AI CHẤM ĐIỂM.</p>
            <p>- NẾU KHÔNG NÓI HOẶC NÓI QUÁ NGẮN (&lt; 3 GIÂY), ĐIỂM PART ĐÓ SẼ LÀ 0.0.</p>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "prep10") {
    return (
      <div className="h-full bg-white p-8 flex flex-col items-center justify-center text-center">
        <div className="text-sm font-bold text-[#21669c] mb-2">{currentPart.title}</div>
        <div className="text-2xl font-bold text-[#1f2933] mb-4">
          THÍ SINH CÓ 10s ĐỂ CHUẨN BỊ
        </div>
        <div className="text-5xl font-bold text-[#d9483b]">{countdown}s</div>
      </div>
    );
  }

  if (phase === "recording") {
    return (
      <div className="h-full bg-white p-6 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <div className="bg-[#9b0d3c] text-white text-sm font-semibold px-3 py-1.5">
              BÀI NÓI PART {partIdx + 1} ĐANG ĐƯỢC THU ÂM TRỰC TIẾP!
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
                  setCountdown(15);
                }}
                className="bg-white/20 hover:bg-white/30 px-3 py-0.5 rounded font-bold cursor-pointer"
              >
                DỪNG THU
              </button>
              <span className="italic text-[11px]">
                (CHỈ BẤM DỪNG THU KHI ĐÃ HOÀN THÀNH BÀI TRẢ LỜI — Còn {countdown}s)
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

  if (phase === "playback20") {
    return (
      <div className="h-full bg-white p-8 flex flex-col items-center justify-center text-center">
        <p className="text-sm font-semibold text-[#1f2933] mb-3">
          Bạn đang nghe lại bài nói Part {partIdx + 1} (Tự chuyển sau{" "}
          <span className="text-[#d9483b] font-bold">{countdown} giây</span>)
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
