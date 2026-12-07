"use client";

export default function WritingPanel({ part, answers, onChangeAnswer }) {
  if (!part) return null;

  if (part.type === "rewrite") {
    return (
      <div className="h-full overflow-y-auto p-6 bg-[#f2f4f7]">
        <div
          className="max-w-4xl mx-auto text-[#1f242b]"
          style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
        >
          <div className="text-sm font-bold mb-2">{part.heading || "Questions 1-5"}</div>
          <p className="text-sm font-bold mb-3">
            {part.instruction ||
              "Rewrite each sentence so that the second sentence has the same meaning as the first."}
          </p>

          {part.example && (
            <div className="mb-5 text-sm space-y-1.5">
              <div className="font-bold underline">Example:</div>
              <div>
                <span className="font-bold mr-4">0</span>
                {part.example.source}
              </div>
              <div>
                <span className="font-bold underline mr-3">Answer:</span>
                <span className="font-bold mr-2">0.</span>
                <span>{part.example.target}</span>
              </div>
            </div>
          )}

          <div className="space-y-6">
            {part.questions.map((q) => (
              <div key={q.id} className="space-y-2">
                <div className="text-sm font-bold">{q.number}.</div>
                <div className="text-[15px] font-bold">
                  {q.number}. {q.sourceSentence}
                </div>
                <div className="text-[15px] font-bold">
                  {q.prefix}{" "}
                  <span className="inline-block border-b border-[#1f242b] min-w-[140px] px-1 text-[#1d4ed8]">
                    {answers[q.id] || ""}
                  </span>{" "}
                  {q.suffix}
                </div>

                <div className="pt-1 pl-4">
                  <div className="flex items-stretch max-w-2xl border border-[#b8c2cc] bg-[#eef1f5]">
                    <div
                      className="w-24 flex items-center justify-center text-xs font-semibold text-[#334e68] border-r border-[#b8c2cc] bg-[#e6eaef] select-none"
                      style={{ fontFamily: "Arial, sans-serif" }}
                    >
                      Answer
                    </div>
                    <input
                      type="text"
                      value={answers[q.id] || ""}
                      onChange={(e) => onChangeAnswer(q.id, e.target.value)}
                      placeholder="Nhập phần còn thiếu vào đây..."
                      className="flex-1 bg-transparent px-3 py-2 text-sm text-[#102a43] focus:outline-none focus:bg-white"
                      style={{ fontFamily: "Arial, sans-serif" }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const essayText = answers[part.question.id] || "";
  const charCount = essayText.length;
  const wordCount = essayText.trim() ? essayText.trim().split(/\s+/).length : 0;

  return (
    <div className="h-full overflow-y-auto p-6 bg-[#f2f4f7]">
      <div
        className="max-w-4xl mx-auto text-[#1f242b]"
        style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
      >
        <div className="text-sm font-bold mb-3">{part.partTitle || "Part 2"}</div>
        <div className="text-sm font-bold mb-2">{part.question.label || "Question 6"}</div>

        <p className="text-[15px] leading-6 mb-2">{part.question.context}</p>
        <p className="text-[15px] leading-6 mb-2">{part.question.prompt}</p>

        <ul className="space-y-1.5 pl-2 mb-3 text-[15px]">
          {part.question.bullets.map((b, idx) => (
            <li key={idx}>- {b}</li>
          ))}
        </ul>

        <p className="text-sm font-semibold mb-4">
          {part.question.wordLimitText || "Write 35-45 words."}
        </p>

        <div
          className="border border-[#b8c2cc] bg-[#f8f9fa]"
          style={{ fontFamily: "Arial, sans-serif" }}
        >
          <div className="px-3 py-2 border-b border-[#cbd2d9] bg-[#eef1f5] flex items-center justify-between gap-4">
            <span className="text-[11px] font-bold text-[#d9483b] uppercase tracking-wide">
              LƯU Ý: NHẤP NÚT LƯU BÀI THƯỜNG XUYÊN!
            </span>
            <div className="flex items-center gap-4 text-[11px] text-[#486581] shrink-0">
              <span>characters: {charCount}</span>
              <span>words: {wordCount}</span>
            </div>
          </div>

          <textarea
            rows={8}
            value={essayText}
            onChange={(e) => onChangeAnswer(part.question.id, e.target.value)}
            placeholder="Viết email của bạn tại đây..."
            className="w-full p-3 text-sm leading-6 text-[#1f2933] bg-transparent focus:outline-none focus:bg-white resize-y"
          />
        </div>
      </div>
    </div>
  );
}
