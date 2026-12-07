"use client";

export default function TopExamBar({
  candidateName,
  timeLeftSec,
  answeredCount,
  totalCount,
  onSave,
  onFinish,
  isGrading,
}) {
  const mins = String(Math.floor(timeLeftSec / 60)).padStart(2, "0");
  const secs = String(timeLeftSec % 60).padStart(2, "0");

  return (
    <header className="h-[44px] bg-[#d6dde3] border-b border-[#b8c2cc] flex items-center justify-between px-3 shrink-0">
      <div className="flex items-center gap-2">
        <span className="bg-[#9aa5b1] text-white text-xs font-semibold px-3 py-1 rounded-full">
          {candidateName}
        </span>
        <span className="w-6 h-6 rounded-full bg-[#c5cdd4] text-[#3e4c59] flex items-center justify-center text-xs font-bold">
          👤
        </span>
      </div>

      <div className="text-[16px] font-bold tracking-wider text-[#22272e]">
        {mins} : {secs}
      </div>

      <div className="flex items-center gap-2">
        <span className="bg-[#eef2f6] border border-[#cbd2d9] text-[#1f2933] text-xs font-semibold px-3 py-1 rounded-full">
          Đã làm: {answeredCount}/{totalCount} câu
        </span>
        {onSave && (
          <button
            type="button"
            onClick={onSave}
            className="bg-[#dc4c3e] hover:bg-[#c23b2e] text-white font-bold text-xs rounded-full px-3.5 py-1.5 cursor-pointer"
          >
            LƯU BÀI
          </button>
        )}
        {onFinish && (
          <button
            type="button"
            disabled={isGrading}
            onClick={onFinish}
            className="bg-[#dc4c3e] hover:bg-[#c23b2e] disabled:opacity-60 text-white font-bold text-xs rounded-full px-3.5 py-1.5 cursor-pointer"
          >
            {isGrading ? "ĐANG CHẤM..." : "KẾT THÚC BÀI THI"}
          </button>
        )}
      </div>
    </header>
  );
}
