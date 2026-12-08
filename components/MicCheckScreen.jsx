"use client";

import { useEffect, useRef, useState } from "react";

export default function MicCheckScreen({ candidate, onLogout, onStartExam }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const [camActive, setCamActive] = useState(false);
  const [camError, setCamError] = useState("");
  const [capturedPhoto, setCapturedPhoto] = useState("");

  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");
  const [micStatus, setMicStatus] = useState("Chưa có bản thu âm thử");

  const startCamera = async () => {
    setCamError("");
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCamError("Trình duyệt hoặc kết nối hiện tại không hỗ trợ truy cập camera.");
      setCamActive(false);
      return;
    }

    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCamActive(true);
    } catch (err) {
      setCamActive(false);
      if (err?.name === "NotAllowedError") {
        setCamError("Bạn chưa cấp quyền Camera trên trình duyệt. Hãy bấm Cho phép (Allow) và thử lại.");
      } else if (err?.name === "NotFoundError") {
        setCamError("Không tìm thấy thiết bị camera trên máy.");
      } else if (err?.name === "NotReadableError") {
        setCamError("Camera đang được ứng dụng khác sử dụng. Hãy đóng ứng dụng đó rồi thử lại.");
      } else {
        setCamError("Không thể mở camera. Vui lòng kiểm tra quyền truy cập và thử lại.");
      }
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const handleCapturePhoto = () => {
    if (!camActive || !videoRef.current || !canvasRef.current) {
      startCamera();
      return;
    }
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const width = video.videoWidth || 320;
    const height = video.videoHeight || 240;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, width, height);
    const dataUrl = canvas.toDataURL("image/png");
    setCapturedPhoto(dataUrl);
  };

  const handleToggleRecord = async () => {
    if (isRecording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    try {
      const micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      chunksRef.current = [];
      const recorder = new MediaRecorder(micStream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setMicStatus("Đã có bản thu âm thử");
        micStream.getTracks().forEach((t) => t.stop());
      };

      recorder.start();
      setIsRecording(true);
      setMicStatus("Đang thu âm thử...");

      setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
          mediaRecorderRef.current.stop();
          setIsRecording(false);
        }
      }, 5000);
    } catch {
      setMicStatus("Không truy cập được micro. Vui lòng kiểm tra quyền Micro.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1d4e78] via-[#2c5282] to-[#553c9a] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 flex flex-col items-center text-center space-y-4">
          <div className="relative w-44 h-44 rounded-full border-4 border-white/50 bg-[#5a6c8a] overflow-hidden flex items-center justify-center shadow-lg">
            {capturedPhoto ? (
              <img
                src={capturedPhoto}
                alt="Ảnh thí sinh"
                className="w-full h-full object-cover"
              />
            ) : (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${camActive ? "block" : "hidden"}`}
              />
            )}

            {!capturedPhoto && !camActive && (
              <div className="w-24 h-24 rounded-full bg-[#4a235a]/80 flex items-center justify-center text-4xl font-bold text-[#9b59b6]">
                👤
              </div>
            )}
          </div>

          <canvas ref={canvasRef} className="hidden" />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCapturePhoto}
              className="px-4 py-1.5 rounded bg-[#2ecc71] hover:bg-[#27ae60] text-white text-xs font-extrabold tracking-wide cursor-pointer shadow"
            >
              CHỤP HÌNH
            </button>

            {capturedPhoto && (
              <button
                type="button"
                onClick={() => setCapturedPhoto("")}
                className="px-3 py-1.5 rounded bg-white/20 hover:bg-white/30 text-white text-xs font-bold cursor-pointer"
              >
                Chụp lại
              </button>
            )}

            {!camActive && !capturedPhoto && (
              <button
                type="button"
                onClick={startCamera}
                className="px-3 py-1.5 rounded bg-[#3182ce] hover:bg-[#2b6cb0] text-white text-xs font-bold cursor-pointer"
              >
                Bật camera
              </button>
            )}
          </div>

          {camError && (
            <div className="text-xs bg-[#fed7d7] text-[#9b2c2c] px-3 py-2 rounded max-w-xs font-medium">
              {camError}
            </div>
          )}

          <div className="space-y-1 text-sm pt-1">
            <div>
              Họ tên: <span className="font-bold">{candidate?.fullName || "Thí sinh"}</span>
            </div>
            <div>
              Giới tính: <span className="font-bold">{candidate?.gender || "Nữ"}</span>
            </div>
            <div>
              Tài khoản: <span className="font-bold">{candidate?.username || "---"}</span>
            </div>
            <div>
              SBD: <span className="font-bold">{candidate?.sbd || "---"}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onLogout}
              className="px-5 py-2.5 rounded-full border border-white/60 hover:bg-white/10 text-xs font-bold tracking-wider uppercase cursor-pointer"
            >
              ĐĂNG XUẤT
            </button>
            <button
              type="button"
              onClick={onStartExam}
              className="px-6 py-2.5 rounded-full bg-[#1992d4] hover:bg-[#147cb5] text-white text-xs font-bold tracking-wider uppercase cursor-pointer shadow"
            >
              BẮT ĐẦU THI
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6 text-sm leading-6">
          <section className="space-y-2">
            <h2 className="text-base font-extrabold underline tracking-wide">
              1. BÀI THI BAO GỒM 4 KỸ NĂNG
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 text-white/95">
              <div>• Listening: 3 parts - 25 phút (20 điểm)</div>
              <div>• Reading: 3 parts - 45 phút (30 điểm)</div>
              <div>• Writing: 2 parts - 30 phút (30 điểm)</div>
              <div>• Speaking: 2 parts - 15 phút (20 điểm)</div>
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold underline tracking-wide">
              2. KIỂM TRA TAI NGHE &amp; MICRO
            </h2>
            <p>Bước 1: Đeo tai nghe và thử âm lượng.</p>
            <p>Bước 2: Để mic sát miệng.</p>
            <p>Bước 3: Nhấp vào nút &quot;Thu âm&quot; để thu âm thử (5 giây), sau đó nhấn &quot;Nghe lại&quot;.</p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="px-4 py-2.5 rounded bg-[#2d3748] text-xs font-semibold text-white/90">
                {micStatus}
              </div>
              <button
                type="button"
                onClick={handleToggleRecord}
                className="px-5 py-2.5 rounded bg-[#f59e0b] hover:bg-[#d97706] text-white text-xs font-bold cursor-pointer"
              >
                {isRecording ? "Dừng thu" : "Thu âm"}
              </button>
              {audioUrl && <audio controls src={audioUrl} className="h-9" />}
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold underline tracking-wide">
              3. CÁC LƯU Ý KHI LÀM BÀI THI
            </h2>
            <p>- Điểm đạt chuẩn đầu ra B1: Tổng từ 50.0 / 100 điểm trở lên.</p>
            <p>- Thí sinh nhấn nút LƯU BÀI sau khi hoàn thành mỗi phần thi.</p>
            <p>- Khi hoàn thành toàn bộ, nhấn nút đỏ KẾT THÚC BÀI THI để xem phiếu điểm chi tiết.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
