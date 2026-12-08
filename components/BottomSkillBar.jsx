"use client";

const SKILLS = [
  { key: "listening", label: "Listening", duration: "25'", parts: [0, 1, 2] },
  { key: "reading", label: "Reading", duration: "45'", parts: [0, 1, 2] },
  { key: "writing", label: "Writing", duration: "30'", parts: [0, 1] },
  { key: "speaking", label: "Speaking", duration: "15'", parts: [0] },
];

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
    <footer className="bg-[#d6dade] border-t border-[#9aa5b1] px-2.5 py-1.5 flex items-center justify-between gap-2 overflow-x-auto select-none">
      <div className="flex items-center gap-2">
        {SKILLS.map((skill, sIdx) => {
          const isLocked =
            typeof canNavigateToSection === "function"
              ? !canNavigateToSection(skill.key)
              : sIdx < highestSkillIndex;

          const isSectionActive = activeSection === skill.key && !isLocked;

          return (
            <div
              key={skill.key}
              className={`flex items-stretch rounded-[3px] overflow-hidden border ${
                isLocked
                  ? "border-[#b0b8c1] opacity-60"
                  : isSectionActive
                  ? "border-[#52606d]"
                  : "border-[#8d99a6]"
              }`}
            >
              <div
                className={`px-2.5 py-1 flex flex-col justify-center items-center min-w-[66px] ${
                  isLocked
                    ? "bg-[#9aa5b1] text-[#e5e9f0]"
                    : isSectionActive
                    ? "bg-[#4b5563] text-white"
                    : "bg-[#616e7c] text-white"
                }`}
              >
                <span className="text-[11px] font-bold leading-tight">{skill.label}</span>
                <span className="text-[10px] font-medium leading-tight opacity-90">
                  {skill.duration}
                </span>
              </div>

              <div className="flex items-center bg-[#e4e7eb] px-1.5 gap-1">
                {skill.parts.map((pIdx) => {
                  const isCurrent =
                    !isLocked && activeSection === skill.key && activePartIndex === pIdx;

                  return (
                    <button
                      key={`${skill.key}-${pIdx}`}
                      type="button"
                      disabled={isLocked}
                      onClick={() => {
                        if (!isLocked) onSelectPart?.(skill.key, pIdx);
                      }}
                      className={`px-2 py-1 text-[11px] font-bold leading-none rounded-[2px] border transition-colors ${
                        isLocked
                          ? "bg-[#d9e2ec] text-[#829ab1] border-[#bcccdc] cursor-not-allowed"
                          : isCurrent
                          ? "bg-[#e04836] text-white border-[#c23625] cursor-pointer"
                          : "bg-[#f8fafc] text-[#1f2933] border-[#cbd2d9] hover:bg-[#e2e8f0] cursor-pointer"
                      }`}
                    >
                      Part {pIdx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-3 shrink-0 pr-1">
        <button
          type="button"
          title="Tiếp theo"
          aria-label="Tiếp theo"
          onClick={() => onNextPart?.()}
          className="w-8 h-8 rounded-full bg-[#1982c4] hover:bg-[#146ca3] text-white flex items-center justify-center shadow-sm border border-[#125d8c] cursor-pointer transition-colors"
        >
          <span className="text-sm font-bold leading-none">›</span>
        </button>

        {typeof onSave === "function" && (
          <button
            type="button"
            onClick={() => onSave?.()}
            className="px-4 py-1.5 rounded-[5px] bg-[#e05260] hover:bg-[#c93f4d] text-white text-xs font-extrabold tracking-wide shadow-sm border border-[#b83542] cursor-pointer transition-colors"
          >
            LƯU BÀI
          </button>
        )}
      </div>
    </footer>
  );
}
