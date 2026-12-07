"use client";

import { CANDIDATE_ACCOUNTS } from "../data/accounts";

export default function AdminDashboard({ submissions = [], onLogout }) {
  return (
    <div className="min-h-screen bg-[#f1f3f5] p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-[#21669c] text-white px-6 py-4 rounded flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold">TRANG QUẢN TRỊ BỘ 15 ĐỀ B1 NNKC</h1>
            <p className="text-xs opacity-90">
              Theo dõi kết quả nộp bài của học viên &amp; Danh sách 50 tài khoản thi
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="px-4 py-1.5 rounded-full bg-[#dc4c3e] text-white text-xs font-bold cursor-pointer"
          >
            ĐĂNG XUẤT ADMIN
          </button>
        </div>

        <div className="bg-white border border-[#cbd2d9] rounded p-5">
          <h2 className="text-sm font-bold text-[#102a43] mb-3">
            1. KẾT QUẢ BÀI THI ĐÃ NỘP ({submissions.length} lượt)
          </h2>
          {submissions.length === 0 ? (
            <p className="text-xs text-[#627d98]">Chưa có thí sinh nào nộp bài trên phiên này.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-[#cbd2d9] text-xs">
                <thead>
                  <tr className="bg-[#f0f4f8]">
                    <th className="border border-[#cbd2d9] p-2">Tài khoản</th>
                    <th className="border border-[#cbd2d9] p-2 text-left">Họ tên</th>
                    <th className="border border-[#cbd2d9] p-2">Mã đề</th>
                    <th className="border border-[#cbd2d9] p-2">Nghe (/20)</th>
                    <th className="border border-[#cbd2d9] p-2">Đọc (/30)</th>
                    <th className="border border-[#cbd2d9] p-2">Viết (/30)</th>
                    <th className="border border-[#cbd2d9] p-2">Nói (/20)</th>
                    <th className="border border-[#cbd2d9] p-2">Tổng (/100)</th>
                    <th className="border border-[#cbd2d9] p-2">Kết quả B1</th>
                    <th className="border border-[#cbd2d9] p-2">Cảnh báo tab</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((item, idx) => (
                    <tr key={idx} className="text-center">
                      <td className="border border-[#cbd2d9] p-2 font-semibold">
                        {item.candidate.username}
                      </td>
                      <td className="border border-[#cbd2d9] p-2 text-left">
                        {item.candidate.fullName}
                      </td>
                      <td className="border border-[#cbd2d9] p-2">{item.examId}</td>
                      <td className="border border-[#cbd2d9] p-2">
                        {item.result.listening.score.toFixed(1)}
                      </td>
                      <td className="border border-[#cbd2d9] p-2">
                        {item.result.reading.score.toFixed(1)}
                      </td>
                      <td className="border border-[#cbd2d9] p-2">
                        {item.result.writing.score.toFixed(1)}
                      </td>
                      <td className="border border-[#cbd2d9] p-2">
                        {item.result.speaking.score.toFixed(1)}
                      </td>
                      <td className="border border-[#cbd2d9] p-2 font-bold">
                        {item.result.totalScore.toFixed(1)}
                      </td>
                      <td
                        className={`border border-[#cbd2d9] p-2 font-bold ${
                          item.result.isPassed
                            ? "bg-[#e3fcef] text-[#006644]"
                            : "bg-[#ffebe6] text-[#bf2600]"
                        }`}
                      >
                        {item.result.status}
                      </td>
                      <td className="border border-[#cbd2d9] p-2 text-[#bf2600] font-semibold">
                        {item.tabSwitches || 0} lần
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white border border-[#cbd2d9] rounded p-5">
          <h2 className="text-sm font-bold text-[#102a43] mb-3">
            2. DANH SÁCH 50 TÀI KHOẢN THÍ SINH (B1NNKC01 → B1NNKC50)
          </h2>
          <div className="max-h-80 overflow-y-auto">
            <table className="w-full border-collapse border border-[#cbd2d9] text-xs">
              <thead>
                <tr className="bg-[#f0f4f8]">
                  <th className="border border-[#cbd2d9] p-2">STT</th>
                  <th className="border border-[#cbd2d9] p-2">SBD</th>
                  <th className="border border-[#cbd2d9] p-2 text-left">Họ và tên</th>
                  <th className="border border-[#cbd2d9] p-2">Tài khoản</th>
                  <th className="border border-[#cbd2d9] p-2">Mật khẩu</th>
                </tr>
              </thead>
              <tbody>
                {CANDIDATE_ACCOUNTS.map((acc, i) => (
                  <tr key={acc.username} className="text-center">
                    <td className="border border-[#cbd2d9] p-1.5">{i + 1}</td>
                    <td className="border border-[#cbd2d9] p-1.5">{acc.sbd}</td>
                    <td className="border border-[#cbd2d9] p-1.5 text-left">{acc.fullName}</td>
                    <td className="border border-[#cbd2d9] p-1.5 font-mono font-bold">
                      {acc.username}
                    </td>
                    <td className="border border-[#cbd2d9] p-1.5 font-mono">{acc.password}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
