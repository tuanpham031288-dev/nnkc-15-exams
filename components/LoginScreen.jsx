"use client";

import { useState } from "react";
import { ADMIN_ACCOUNT, CANDIDATE_ACCOUNTS } from "../data/accounts";

export default function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState("B1NNKC01");
  const [password, setPassword] = useState("202701");
  const [selectedExam, setSelectedExam] = useState("test-01");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const u = username.trim();
    const p = password.trim();

    if (u.toLowerCase() === ADMIN_ACCOUNT.username && p === ADMIN_ACCOUNT.password) {
      onLogin({ ...ADMIN_ACCOUNT, examId: selectedExam });
      return;
    }

    const found = CANDIDATE_ACCOUNTS.find(
      (acc) => acc.username.toLowerCase() === u.toLowerCase() && acc.password === p
    );

    if (!found) {
      setError("Sai tài khoản hoặc mật khẩu! (Mẫu: B1NNKC01 / 202701 hoặc admin / 123)");
      return;
    }

    onLogin({ ...found, examId: selectedExam });
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-between text-white px-6 py-8"
      style={{
        background: "linear-gradient(135deg, #21669c 0%, #3b6098 50%, #575697 100%)",
      }}
    >
      <div />

      <div className="max-w-4xl w-full mx-auto grid grid-cols-1 md:grid-cols-2 items-center gap-10">
        <div className="flex flex-col items-center text-center">
          <div className="relative w-16 h-12 mb-3">
            <span className="w-5 h-5 bg-white rotate-45 inline-block absolute top-0 left-5" />
            <span className="w-5 h-5 bg-white rotate-45 inline-block absolute top-4 left-2" />
            <span className="w-5 h-5 bg-white rotate-45 inline-block absolute top-4 left-8" />
          </div>
          <div className="text-2xl font-semibold tracking-wide">FOBI</div>
          <div className="text-lg font-light opacity-95">Language Testing System</div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-[#34497a]/45 border border-white/10 p-8 rounded-[3px] shadow-lg"
        >
          <div className="mb-5">
            <input
              type="text"
              placeholder="Nhập tài khoản"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-transparent border-b border-white/40 py-2 text-sm text-white placeholder-white/75 focus:outline-none focus:border-white"
            />
          </div>

          <div className="mb-5">
            <input
              type="password"
              placeholder="Nhập mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-transparent border-b border-white/40 py-2 text-sm text-white placeholder-white/75 focus:outline-none focus:border-white"
            />
          </div>

          <div className="mb-6">
            <label className="block text-[11px] uppercase tracking-wider text-white/75 mb-1">
              Chọn mã đề thi thử (Bộ 15 đề B1 NNKC)
            </label>
            <select
              value={selectedExam}
              onChange={(e) => setSelectedExam(e.target.value)}
              className="w-full bg-[#2b4375] border border-white/30 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none"
            >
              {Array.from({ length: 15 }, (_, i) => {
                const num = String(i + 1).padStart(2, "0");
                return (
                  <option key={num} value={`test-${num}`}>
                    Đề số {num} - B1 NNKC Chuẩn
                  </option>
                );
              })}
            </select>
          </div>

          {error && <p className="text-xs text-amber-300 mb-3">{error}</p>}

          <button
            type="submit"
            className="w-full py-2.5 rounded-full bg-[#24b89b] hover:bg-[#1fa389] text-white font-bold text-xs tracking-wider uppercase cursor-pointer transition"
          >
            ĐĂNG NHẬP
          </button>
        </form>
      </div>

      <div className="max-w-4xl w-full mx-auto flex justify-between text-[11px] text-white/65 border-t border-white/15 pt-3">
        <span>Copyright FOBI, All rights reserved</span>
        <span>© 2014 - 2026</span>
      </div>
    </div>
  );
}
