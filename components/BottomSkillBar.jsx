"use client";

const SKILLS = [
  { key: "listening", label: "Listening", parts: [0, 1, 2] },
  { key: "reading", label: "Reading", parts: [0, 1, 2] },
  { key: "writing", label: "Writing", parts: [0, 1] },
  { key: "speaking", label: "Speaking", parts: [0] },
];

const SKILL_ORDER = ["listening", "reading", "writing", "speaking"];

export default function BottomSkillBar({
  activeSection,
  activePartIndex,
  highestSkillIndex = 0,
  canNavigateToSection,
  onSelectPart,
  onNextPart,
  onSave,
}) {
  return (
    <footer className="bg-[#e4e7eb] border-t border-[#cbd2d9] px-3 py-2 flex items-center justify-between gap-2 overflow-x-auto">
      <div className="flex items-center gap-3">
        {SKILLS.map((skill, sIdx) => {
          const isLocked =
            typeof canNavigateToSection === "function"
              ? !canNavigateToSection(skill.key)
              : sIdx < highestSkillIndex;

          return (
            <div
              key={skill.key}
              className={`flex items-center gap-1 ${isLocked ? "opacity-50" : ""}`}
            >
              <span
                className={`text-xs font-bold mr-1 ${
                  isLocked ? "text-[#7b8794]" : "text-[#102a43]"
                }`}
              >
                {skill.label}
                {isLocked ? " (Đã khóa)" : ""}:
              </span>
              {skill.parts.map((pIdx) => {
                const isCurrent = activeSection === skill.key && activePartIndex === pIdx;
                return (
                  <button
                    key={`${skill.key}-${pIdx}`}
                    type="button"
                    disabled={isLocked}
                    onClick={() => onSelectPart?.(skill.key, pIdx)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded border transition ${
                      isLocked
                        ? "bg-[#d9e2ec] text-[#829ab1] border-[#bcccdc] cursor-not-allowed"
                        : isCurrent
                        ? "bg-[#21669c] text-white border-[#21669c] cursor-pointer"
                        : "bg-white text-[#1f2933] border-[#cbd2d9] hover:bg-[#f0f4f8] cursor-pointer"
                    }`}
                  >
                    Part {pIdx + 1}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {typeof onSave === "function" && (
          <button
            type="button"
            onClick={onSave}
            className="px-3 py-1 text-xs font-bold rounded bg-white text-[#102a43] border border-[#9fb3c8] hover:bg-[#f0f4f8] cursor-pointer"
          >
            Lưu bài
          </button>
        )}
        <button
          type="button"
          onClick={onNextPart}
          className="px-3.5 py-1 text-xs font-bold rounded bg-[#21669c] text-white hover:bg-[#195280] cursor-pointer"
        >
          Tiếp theo →
        </button>
      </div>
    </footer>
  );
}
