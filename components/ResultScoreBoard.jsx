"use client";

export default function ResultScoreBoard({ candidate, examTitle, result, onBackToLogin }) {
  if (!result) return null;

  return (
    <div className="min-h-screen bg-[#eef2f6] py-8 px-4">
      <div className="max-w-4xl mx-auto bg-white border border-[#cbd2d9] rounded shadow-md overflow-hidden space-y-6">
        <div className="bg-[#21669c] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold">PHIẾU BÁO KẾT QUẢ THI THỬ B1 NNKC</h1>
            <p className="text-xs opacity-90">{examTitle}</p>
          </div>
          <div className="text-right text-xs">
            <div>
              Thí sinh: <strong>{candidate.fullName}</strong>
            </div>
            <div>
              SBD: <strong>{candidate.sbd}</strong> | TK: <strong>{candidate.username}</strong>
            </div>
          </div>
        </div>

        <div className="px-6 pb-6 space-y-6">
          <table className="w-full border-collapse border border-[#cbd2d9] text-sm">
            <thead>
              <tr className="bg-[#f0f4f8] text-[#102a43]">
                <th className="border border-[#cbd2d9] px-4 py-2.5 text-left">Kỹ năng (Skill)</th>
                <th className="border border-[#cbd2d9] px-4 py-2.5 text-center">Chi tiết</th>
                <th className="border border-[#cbd2d9] px-4 py-2.5 text-center">Điểm số</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-[#cbd2d9] px-4 py-2.5 font-semibold">
                  1. Listening (Nghe)
                </td>
                <td className="border border-[#cbd2d9] px-4 py-2.5 text-center text-xs text-[#486581]">
                  {result.listening.detail}
                </td>
                <td className="border border-[#cbd2d9] px-4 py-2.5 text-center font-bold">
                  {result.listening.score.toFixed(1)} / 20
                </td>
              </tr>
              <tr>
                <td className="border border-[#cbd2d9] px-4 py-2.5 font-semibold">
                  2. Reading (Đọc)
                </td>
                <td className="border border-[#cbd2d9] px-4 py-2.5 text-center text-xs text-[#486581]">
                  {result.reading.detail}
                </td>
                <td className="border border-[#cbd2d9] px-4 py-2.5 text-center font-bold">
                  {result.reading.score.toFixed(1)} / 30
                </td>
              </tr>
              <tr>
                <td className="border border-[#cbd2d9] px-4 py-2.5 font-semibold">
                  3. Writing (Viết)
                </td>
                <td className="border border-[#cbd2d9] px-4 py-2.5 text-center text-xs text-[#486581]">
                  Part 1: {result.writing.part1Score.toFixed(1)}/10 | Part 2 (Email):{" "}
                  {result.writing.part2Score.toFixed(1)}/20
                </td>
                <td className="border border-[#cbd2d9] px-4 py-2.5 text-center font-bold">
                  {result.writing.score.toFixed(1)} / 30
                </td>
              </tr>
              <tr>
                <td className="border border-[#cbd2d9] px-4 py-2.5 font-semibold">
                  4. Speaking (Nói)
                </td>
                <td className="border border-[#cbd2d9] px-4 py-2.5 text-center text-xs text-[#486581]">
                  {result.speaking.detail}
                </td>
                <td className="border border-[#cbd2d9] px-4 py-2.5 text-center font-bold">
                  {result.speaking.score.toFixed(1)} / 20
                </td>
              </tr>
              <tr className="bg-[#f8fafc] font-bold text-base">
                <td className="border border-[#cbd2d9] px-4 py-3" colSpan={2}>
                  TỔNG ĐIỂM TOÀN BÀI (Thang 100)
                </td>
                <td className="border border-[#cbd2d9] px-4 py-3 text-center text-lg text-[#102a43]">
                  {result.totalScore.toFixed(1)} / 100
                </td>
              </tr>
              <tr>
                <td
                  className="border border-[#cbd2d9] px-4 py-3.5 font-bold text-[#102a43]"
                  colSpan={2}
                >
                  KẾT QUẢ XÉT CHUẨN ĐẦU RA B1 (Đạt từ 50.0/100 trở lên)
                </td>
                <td
                  className={`border border-[#cbd2d9] px-4 py-3.5 text-center font-extrabold text-base tracking-wide ${
                    result.isPassed
                      ? "bg-[#e3fcef] text-[#006644]"
                      : "bg-[#ffebe6] text-[#bf2600]"
                  }`}
                >
                  {result.status}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="border border-[#cbd2d9] rounded p-4 bg-[#f8fafc] space-y-4">
            <div className="flex items-center justify-between border-b border-[#d9e2ec] pb-2">
              <h2 className="text-sm font-bold text-[#102a43]">
                CHI TIẾT ĐIỂM &amp; TIÊU CHÍ CHẤM WRITING ({result.writing.score.toFixed(1)} / 30.0)
              </h2>
              <span className="text-xs text-[#486581]">
                Số từ Email: <strong>{result.writing.wordCount || 0} từ</strong> (Mục tiêu 35–45 từ)
              </span>
            </div>

            <div>
              <div className="text-xs font-bold text-[#243b53] mb-2">
                A. Part 1 — Viết lại câu ({result.writing.part1Score.toFixed(1)} / 10.0 điểm —{" "}
                {result.writing.part1Detail})
              </div>
              <div className="space-y-2">
                {(result.writing.part1Items || []).map((item) => (
                  <div
                    key={item.number}
                    className="bg-white border border-[#e4e7eb] rounded p-2.5 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span>
                        Câu {item.number}: {item.sourceSentence}
                      </span>
                      <span className={item.isCorrect ? "text-[#006644]" : "text-[#bf2600]"}>
                        {item.score.toFixed(1)} / {item.maxScore.toFixed(1)}đ
                      </span>
                    </div>
                    <div className="text-[#486581]">
                      Bài làm: <strong>{item.userAnswer}</strong> | Đáp án chuẩn:{" "}
                      <strong className="text-[#102a43]">{item.expectedAnswer}</strong>
                    </div>
                    <div className="text-[11px] text-[#334e68]">Lý do: {item.reason}</div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-[#243b53] mb-2">
                B. Part 2 — Viết email ({result.writing.part2Score.toFixed(1)} / 20.0 điểm) theo 4 tiêu chí
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mb-2.5">
                {(result.writing.criteria || []).map((c, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-[#e4e7eb] rounded p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between font-bold text-[#102a43]">
                      <span>{c.name}</span>
                      <span>
                        {Number(c.score).toFixed(1)} / {Number(c.max).toFixed(1)}đ
                      </span>
                    </div>
                    <p className="text-[11px] leading-5 text-[#334e68]">{c.reason}</p>
                  </div>
                ))}
              </div>
              <div className="bg-white border border-[#cbd2d9] rounded p-3 text-xs text-[#102a43]">
                <strong>Lý do tổng quát mức điểm Writing Part 2:</strong> {result.writing.feedback}
              </div>
            </div>
          </div>

          <div className="border border-[#cbd2d9] rounded p-4 bg-[#f8fafc] space-y-3">
            <h2 className="text-sm font-bold text-[#102a43] border-b border-[#d9e2ec] pb-2">
              CHI TIẾT ĐIỂM &amp; TIÊU CHÍ CHẤM SPEAKING ({result.speaking.score.toFixed(1)} / 20.0)
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(result.speaking.partsDetail || []).map((sp, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-[#e4e7eb] rounded p-3 text-xs space-y-2"
                >
                  <div className="flex items-center justify-between font-bold text-[#102a43]">
                    <span>{sp.partName}</span>
                    <span>
                      {sp.score.toFixed(1)} / {sp.max.toFixed(1)}đ
                    </span>
                  </div>

                  <ul className="space-y-1 text-[11px] text-[#334e68] list-disc pl-4">
                    {(sp.criteria || []).map((cr, cIdx) => (
                      <li key={cIdx}>
                        <strong>{cr.label}:</strong> {cr.detail}
                      </li>
                    ))}
                  </ul>

                  <div className="pt-1 border-t border-[#f0f4f8] text-[11px] text-[#102a43]">
                    <strong>Lý do mức điểm:</strong> {sp.reason}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onBackToLogin}
              className="px-6 py-2.5 rounded-full bg-[#21669c] hover:bg-[#195280] text-white text-xs font-bold cursor-pointer"
            >
              THOÁT VỀ MÀN HÌNH ĐĂNG NHẬP
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
