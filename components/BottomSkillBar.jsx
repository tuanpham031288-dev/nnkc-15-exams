"use client";

const SECTIONS = [
  { key: "listening", label: "Listening 25'", parts: ["Part 1", "Part 2", "Part 3"] },
  { key: "reading", label: "Reading 45'", parts: ["Part 1", "Part 2", "Part 3"] },
  { key: "writing", label: "Writing 30'", parts: ["Part 1", "Part 2"] },
  { key: "speaking", label: "Speaking 15'", parts: ["Speaking"] },
];

export default function BottomSkillBar({
  activeSection,
  activePartIndex,
  onSelectPart,
  onNextPart,
  onSave,
}) {
  return (
    <footer className="h-[48px] bg-[#e4e8ec] border-t border-[#c5cdd4] flex items-center justify-between px-2.5 gap-2 shrink-0">
      <div className="flex items-center gap-2 overflow-x-auto">
        {SECTIONS.map((sec) => {
          const isSecActive = activeSection === sec.key;
          return (
            <div
              key={sec.key}
              className="flex items-center border border-[#7b8794] bg-white rounded-[2px] overflow-hidden shrink-0"
            >
              <div className="px-2.5 py-1 text-[11px] font-bold leading-tight text-center bg-[#52606d] text-white border-r border-[#7b8794]">
                <div>{sec.label.split(" ")[0]}</div>
                <div>{sec.label.split(" ")[1]}</div>
              </div>

              <div className="flex items-center">
                {sec.parts.map((partLabel, idx) => {
                  const isCurrent = isSecActive && activePartIndex === idx;
                  return (
                    <button
                      key={partLabel}
                      type="button"
                      onClick={() => onSelectPart(sec.key, idx)}
                      className={`px-3 py-2 text-[11px] font-medium border-r last:border-r-0 border-[#cbd2d9] cursor-pointer ${
                        isCurrent
                          ? "bg-[#d9483b] text-white font-bold"
                          : "bg-white text-[#1f2933] hover:bg-[#f0f4f8]"
                      }`}
                    >
                      {partLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        <button
          type="button"
          onClick={onNextPart}
          title="Phần tiếp theo"
          className="w-[30px] h-[30px] rounded-full bg-[#1c8adb] text-white font-bold text-base inline-flex items-center justify-center cursor-pointer shrink-0"
        >
          &gt;
        </button>
      </div>

      <button
        type="button"
        onClick={onSave}
        className="bg-[#dc4c3e] hover:bg-[#c23b2e] text-white font-bold text-xs rounded-full px-3.5 py-1.5 cursor-pointer shrink-0"
      >
        LƯU BÀI
      </button>
    </footer>
  );
}
