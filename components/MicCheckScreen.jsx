"use client";

import { useRef, useState } from "react";

export default function MicCheckScreen({ candidate, onLogout, onStartExam }) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const handleRecord = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setRecordedUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);

      setTimeout(() => {
        if (recorder.state === "recording") {
          recorder.stop();
          setIsRecording(false);
        }
      }, 5000);
    } catch {
      alert("Không truy cập được micro. Vui lòng cấp quyền micro trên trình duyệt.");
    }
  };

  const handleStopRecord = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div
      className="min-h-screen text-white p-6 md:p-10 flex items-center"
      style={{
        background: "linear-gradient(135deg, #21669c 0%, #3b6098 50%, #575697 100%)",
      }}
    >
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-4 flex flex-col items-center md:items-start">
          <div className="flex items-center gap-4 mb-4">
            <div className="flex flex-col items-center">
              <div className="w-24 h-24 rounded-full bg-white/20 border-2 border-white/60 flex items-center justify-center text-3xl">
                👤
              </div>
              <span className="mt-2 bg-[#24b89b] text-white text-[10px] font-bold px-3 py-1 rounded-full">
                CHỤP HÌNH
              </span>
            </div>

            <div className="text-xs space-y-1.5 leading-relaxed">
              <div>
                <span className="opacity-80">Họ tên:</span> <strong>{candidate.fullName}</strong>
              </div>
              <div>
                <span className="opacity-80">Giới tính:</span> <strong>{candidate.gender}</strong>
              </div>
              <div>
                <span className="opacity-80">Tài khoản:</span> <strong>{candidate.username}</strong>
              </div>
              <div>
                <span className="opacity-80">SBD:</span> <strong>{candidate.sbd}</strong>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-3">
            <button
              type="button"
              onClick={onLogout}
              className="px-5 py-2 rounded-full border border-white/60 text-xs font-semibold hover:bg-white/10 cursor-pointer"
            >
              ĐĂNG XUẤT
            </button>
            <button
              type="button"
              onClick={onStartExam}
              className="px-6 py-2 rounded-full bg-[#209cee] hover:bg-[#198cd8] text-white text-xs font-bold shadow cursor-pointer"
            >
              BẮT ĐẦU THI
            </button>
          </div>
        </div>

        <div className="md:col-span-8 space-y-6 text-xs leading-6">
          <div>
            <h2 className="font-bold underline text-sm mb-2">1. BÀI THI BAO GỒM 4 KỸ NĂNG</h2>
            <div className="grid grid-cols-2 gap-2 pl-4">
              <div>• Listening: 3 parts - 25 phút (20 điểm)</div>
              <div>• Reading: 3 parts - 45 phút (30 điểm)</div>
              <div>• Writing: 2 parts - 30 phút (30 điểm)</div>
              <div>• Speaking: 2 parts - 15 phút (20 điểm)</div>
            </div>
          </div>

          <div>
            <h2 className="font-bold underline text-sm mb-2">2. KIỂM TRA TAI NGHE &amp; MICRO</h2>
            <p className="mb-1.5">Bước 1: Đeo tai nghe và thử âm lượng.</p>
            <p className="mb-1">Bước 2: Để mic sát miệng.</p>
            <p className="mb-2">
              Bước 3: Nhấp vào nút &quot;Thu âm&quot; để thu âm thử (5 giây), sau đó nhấn &quot;Nghe lại&quot;.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              {recordedUrl ? (
                <audio controls src={recordedUrl} className="h-9 max-w-xs" />
              ) : (
                <div className="bg-[#1e242b] text-white/80 px-4 py-2 rounded text-[11px]">
                  {isRecording ? "Đang thu âm thử 5s..." : "Chưa có bản thu âm thử"}
                </div>
              )}

              {!isRecording ? (
                <button
                  type="button"
                  onClick={handleRecord}
                  className="px-5 py-2 rounded-full bg-[#f5a623] hover:bg-[#e09416] text-white font-bold cursor-pointer"
                >
                  Thu âm
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStopRecord}
                  className="px-5 py-2 rounded-full bg-[#d9483b] text-white font-bold cursor-pointer"
                >
                  Dừng thu
                </button>
              )}

              {recordedUrl && (
                <button
                  type="button"
                  onClick={() => new Audio(recordedUrl).play()}
                  className="px-5 py-2 rounded-full bg-[#f5a623] hover:bg-[#e09416] text-white font-bold cursor-pointer"
                >
                  Nghe lại
                </button>
              )}
            </div>
          </div>

          <div>
            <h2 className="font-bold underline text-sm mb-2">3. CÁC LƯU Ý KHI LÀM BÀI THI</h2>
            <ul className="space-y-1.5 pl-2">
              <li>- Điểm đạt chuẩn đầu ra B1: Tổng từ 50.0 / 100 điểm trở lên.</li>
              <li>
                - Thí sinh nhấn nút{" "}
                <span className="bg-[#d9483b] px-2 py-0.5 rounded-full text-[10px] font-bold">
                  LƯU BÀI
                </span>{" "}
                sau khi hoàn thành mỗi phần thi.
              </li>
              <li>- Khi hoàn thành toàn bộ, nhấn nút đỏ KẾT THÚC BÀI THI để xem phiếu điểm chi tiết.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
