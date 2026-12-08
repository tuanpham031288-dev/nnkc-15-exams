"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import LoginScreen from "../components/LoginScreen";
import MicCheckScreen from "../components/MicCheckScreen";
import TopExamBar from "../components/TopExamBar";
import BottomSkillBar from "../components/BottomSkillBar";
import WritingPanel from "../components/WritingPanel";
import SpeakingPanel from "../components/SpeakingPanel";
import ResultScoreBoard from "../components/ResultScoreBoard";
import AdminDashboard from "../components/AdminDashboard";
import { EXAMS } from "../data/exams";

const SKILL_FLOW = ["listening", "reading", "writing", "speaking"];

const SKILL_LABELS = {
  listening: "kỹ năng Listening",
  reading: "kỹ năng Reading",
  writing: "kỹ năng Writing",
  speaking: "kỹ năng Speaking",
};

const ORDER = [
  { section: "listening", partIndex: 0 },
  { section: "listening", partIndex: 1 },
  { section: "listening", partIndex: 2 },
  { section: "reading", partIndex: 0 },
  { section: "reading", partIndex: 1 },
  { section: "reading", partIndex: 2 },
  { section: "writing", partIndex: 0 },
  { section: "writing", partIndex: 1 },
  { section: "speaking", partIndex: 0 },
];

function formatClozeParagraph(text = "", answers = {}, questions = []) {
  const parts = String(text).split(/(\(\d+\)[\s._–—-]*)/g);
  return parts.map((chunk, idx) => {
    const match = chunk.match(/^\((\d+)\)/);
    if (!match) return <span key={idx}>{chunk}</span>;
    const num = Number(match[1]);
    const q = (questions || []).find((item) => Number(item?.number) === num);
    const chosen = q ? answers?.[q.id] : "";
    return (
      <span
        key={idx}
        className={`inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded text-xs font-bold border ${
          chosen
            ? "bg-[#e6f4ea] text-[#137333] border-[#34a853]"
            : "bg-[#fff8e6] text-[#9a6700] border-[#f2c94c]"
        }`}
      >
        ({num}) {chosen ? `[${chosen}]` : "______"}
      </span>
    );
  });
}

export default function ExamPortalPage() {
  const [step, setStep] = useState("login");
  const [candidate, setCandidate] = useState(null);
  const [activeSection, setActiveSection] = useState("listening");
  const [activePartIndex, setActivePartIndex] = useState(0);
  const [highestSkillIndex, setHighestSkillIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [speakingData, setSpeakingData] = useState({
    part1: { recorded: false, durationSec: 0, base64: "", mimeType: "audio/webm" },
    part2: { recorded: false, durationSec: 0, base64: "", mimeType: "audio/webm" },
  });
  const [timeLeftSec, setTimeLeftSec] = useState(25 * 60);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [isGrading, setIsGrading] = useState(false);
  const [examResult, setExamResult] = useState(null);
  const [submissions, setSubmissions] = useState([]);

  const [transitionModal, setTransitionModal] = useState(null);
  const [privacyShield, setPrivacyShield] = useState(false);
  const [securityNotice, setSecurityNotice] = useState("");
  const [saveToast, setSaveToast] = useState("");
  const internalActionRef = useRef(false);

  const exam = EXAMS[candidate?.examId] || EXAMS["test-01"];

  useEffect(() => {
    if (step !== "exam") return;
    const timer = setInterval(() => {
      setTimeLeftSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  useEffect(() => {
    if (step !== "exam") {
      setPrivacyShield(false);
      return;
    }

    const triggerShield = (msg) => {
      setPrivacyShield(true);
      setSecurityNotice(msg || "Nội dung đề thi tạm ẩn để bảo vệ đề.");
    };

    const onVisChange = () => {
      if (internalActionRef.current) return;
      if (document.hidden) {
        setTabSwitches((prev) => prev + 1);
        triggerShield("Bạn đã chuyển sang tab khác. Đề thi tạm ẩn để bảo vệ đề.");
      } else {
        setTimeout(() => setPrivacyShield(false), 300);
      }
    };

    const onCopyOrCut = (e) => {
      e.preventDefault();
      triggerShield("Đã chặn thao tác sao chép/cắt nội dung đề thi.");
      setTimeout(() => setPrivacyShield(false), 900);
    };

    const onKeyDown = (e) => {
      const key = String(e.key || "").toLowerCase();
      const isPrintScreen = e.key === "PrintScreen" || e.keyCode === 44;
      const isBlockedCombo =
        ((e.ctrlKey || e.metaKey) && ["c", "x", "s", "p", "u"].includes(key)) ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && ["i", "j", "c"].includes(key)) ||
        e.key === "F12";

      if (isPrintScreen) {
        e.preventDefault();
        triggerShield("Đã phát hiện phím chụp màn hình (PrintScreen). Nội dung đề thi tạm ẩn.");
        setTimeout(() => setPrivacyShield(false), 1200);
        return;
      }

      if (isBlockedCombo) {
        e.preventDefault();
        setSecurityNotice(
          "Phím tắt sao chép, lưu trang, in hoặc mở công cụ kiểm tra đã bị khóa trong khi thi."
        );
      }
    };

    document.addEventListener("visibilitychange", onVisChange);
    document.addEventListener("copy", onCopyOrCut);
    document.addEventListener("cut", onCopyOrCut);
    window.addEventListener("keydown", onKeyDown, true);

    return () => {
      document.removeEventListener("visibilitychange", onVisChange);
      document.removeEventListener("copy", onCopyOrCut);
      document.removeEventListener("cut", onCopyOrCut);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [step]);

  const currentPart = useMemo(() => {
    const list = exam.sections[activeSection] || [];
    return list[activePartIndex] || list[0] || null;
  }, [exam, activeSection, activePartIndex]);

  const isListeningPicturePart =
    activeSection === "listening" &&
    (currentPart?.layout === "grid-cards" || activePartIndex === 0);

  const isReadingClozePart =
    activeSection === "reading" &&
    (currentPart?.type === "cloze" ||
      activePartIndex === 2 ||
      (currentPart?.passageParagraphs || []).some((p) => /\(\d+\)/.test(String(p))));

  const totalCount =
    activeSection === "writing" && currentPart?.type === "essay"
      ? 1
      : currentPart?.questions?.length || 0;

  const answeredCount = useMemo(() => {
    if (activeSection === "writing" && currentPart?.type === "essay") {
      return (answers[currentPart.question.id] || "").trim() ? 1 : 0;
    }
    if (!currentPart?.questions) return 0;
    return currentPart.questions.filter((q) => Boolean((answers[q.id] || "").trim())).length;
  }, [activeSection, currentPart, answers]);

  if (candidate?.role === "admin") {
    return (
      <AdminDashboard
        submissions={submissions}
        onLogout={() => {
          setCandidate(null);
          setStep("login");
        }}
      />
    );
  }

  if (step === "login") {
    return (
      <LoginScreen
        onLogin={(info) => {
          setCandidate(info);
          if (info.role !== "admin") setStep("miccheck");
        }}
      />
    );
  }

  if (step === "miccheck") {
    return (
      <MicCheckScreen
        candidate={candidate}
        onLogout={() => {
          setCandidate(null);
          setStep("login");
        }}
        onStartExam={() => {
          setActiveSection("listening");
          setActivePartIndex(0);
          setHighestSkillIndex(0);
          setAnswers({});
          setSpeakingData({
            part1: { recorded: false, durationSec: 0, base64: "", mimeType: "audio/webm" },
            part2: { recorded: false, durationSec: 0, base64: "", mimeType: "audio/webm" },
          });
          setTabSwitches(0);
          setTransitionModal(null);
          setPrivacyShield(false);
          setSecurityNotice("");
          setSaveToast("");
          setTimeLeftSec(25 * 60);
          setStep("exam");
        }}
      />
    );
  }

  if (step === "result") {
    return (
      <ResultScoreBoard
        candidate={candidate}
        examTitle={exam.title}
        result={examResult}
        onBackToLogin={() => {
          setExamResult(null);
          setCandidate(null);
          setStep("login");
        }}
      />
    );
  }

  const canNavigateToSection = (targetSec) => {
    const targetIdx = SKILL_FLOW.indexOf(targetSec);
    if (targetIdx === -1) return false;
    return targetIdx >= highestSkillIndex;
  };

  const applyNavigation = (targetSec, targetPartIdx) => {
    internalActionRef.current = true;
    const targetSkillIdx = SKILL_FLOW.indexOf(targetSec);
    if (targetSkillIdx === -1 || targetSkillIdx < highestSkillIndex) return;
    setHighestSkillIndex((prev) => Math.max(prev, targetSkillIdx));
    setActiveSection(targetSec);
    setActivePartIndex(targetPartIdx);
    setTransitionModal(null);
    setTimeout(() => {
      internalActionRef.current = false;
    }, 250);
  };

  const requestNavigation = (targetSec, targetPartIdx) => {
    if (targetSec === activeSection && targetPartIdx === activePartIndex) return;

    const targetSkillIdx = SKILL_FLOW.indexOf(targetSec);
    if (targetSkillIdx === -1 || targetSkillIdx < highestSkillIndex) return;

    const currentPartLabel = `Part ${activePartIndex + 1}`;
    const isIncomplete = totalCount > 0 && answeredCount < totalCount;
    const isMovingToNewSkill = targetSec !== activeSection;

    const targetLabel = isMovingToNewSkill
      ? SKILL_LABELS[targetSec] || targetSec.toUpperCase()
      : `Part ${targetPartIdx + 1}`;

    if (isIncomplete || isMovingToNewSkill) {
      setTransitionModal({
        targetSec,
        targetPartIdx,
        currentPartLabel,
        targetLabel,
        answeredCount,
        totalCount,
        isIncomplete,
        isMovingToNewSkill,
      });
      return;
    }

    applyNavigation(targetSec, targetPartIdx);
  };

  const handleSelectPart = (sec, idx) => {
    requestNavigation(sec, idx);
  };

  const handleSelectOption = (qId, val) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const handleNextPart = () => {
    const curPos = ORDER.findIndex(
      (item) => item.section === activeSection && item.partIndex === activePartIndex
    );
    for (let i = 1; i <= ORDER.length; i++) {
      const next = ORDER[(curPos + i) % ORDER.length];
      const nextSkillIdx = SKILL_FLOW.indexOf(next.section);
      if (nextSkillIdx < highestSkillIndex) continue;
      if (next.section === "speaking" || (exam.sections[next.section] || [])[next.partIndex]) {
        requestNavigation(next.section, next.partIndex);
        break;
      }
    }
  };

  const handleSave = () => {
    internalActionRef.current = true;
    setSaveToast(`Đã lưu tạm bài làm của ${candidate?.fullName || "thí sinh"}.`);
    setTimeout(() => {
      setSaveToast("");
      internalActionRef.current = false;
    }, 2500);
  };

  const handleFinishExam = async () => {
    if (isGrading) return;
    setIsGrading(true);
    try {
      const res = await fetch("/api/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidate,
          exam,
          answers,
          speakingAudioStats: speakingData,
          tabSwitches,
        }),
      });
      const data = await res.json();
      setExamResult(data);
      setSubmissions((prev) => [
        {
          candidate,
          examId: exam.id,
          result: data,
          tabSwitches,
          submittedAt: new Date().toLocaleString("vi-VN"),
        },
        ...prev,
      ]);
      setStep("result");
    } catch {
      setSecurityNotice("Có lỗi khi chấm bài, vui lòng bấm nộp lại.");
    } finally {
      setIsGrading(false);
    }
  };

  const watermarkText = `${candidate?.fullName || "Thí sinh"} • SBD: ${candidate?.sbd || "---"} • ${
    candidate?.username || ""
  }`;

  return (
    <div
      className="h-screen flex flex-col justify-between bg-[#f1f3f5] select-none relative"
      onDragStart={(e) => e.preventDefault()}
    >
      <TopExamBar
        candidateName={candidate.fullName}
        timeLeftSec={timeLeftSec}
        answeredCount={answeredCount}
        totalCount={totalCount}
        onSave={handleSave}
        onFinish={handleFinishExam}
        isGrading={isGrading}
      />

      {saveToast && (
        <div className="bg-[#e6f4ea] border-b border-[#81c995] px-4 py-1 text-[11px] font-semibold text-[#137333] flex items-center justify-between">
          <span>{saveToast}</span>
          <button
            type="button"
            onClick={() => setSaveToast("")}
            className="underline font-bold ml-4 cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {securityNotice && (
        <div className="bg-[#fff5f5] border-b border-[#feb2b2] px-4 py-1 text-[11px] font-medium text-[#c53030] flex items-center justify-between">
          <span>{securityNotice}</span>
          <button
            type="button"
            onClick={() => setSecurityNotice("")}
            className="underline font-bold ml-4 cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      <main className="flex-1 overflow-hidden relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden opacity-[0.06] grid grid-cols-3 gap-12 p-6 -rotate-12 select-none"
        >
          {Array.from({ length: 12 }).map((_, idx) => (
            <div
              key={idx}
              className="flex items-center justify-center text-sm font-extrabold tracking-wider text-[#102a43] whitespace-nowrap"
            >
              {watermarkText}
            </div>
          ))}
        </div>

        {privacyShield && (
          <div className="absolute inset-0 z-30 bg-[#102a43]/95 text-white flex flex-col items-center justify-center p-6 text-center">
            <div className="text-lg font-bold mb-2">BẢO VỆ ĐỀ THI ĐANG HOẠT ĐỘNG</div>
            <p className="text-xs text-[#d9e2ec] max-w-md">{securityNotice}</p>
            <button
              type="button"
              onClick={() => setPrivacyShield(false)}
              className="mt-4 px-4 py-1.5 rounded bg-[#1982c4] text-white text-xs font-bold cursor-pointer"
            >
              Tiếp tục làm bài
            </button>
          </div>
        )}

        {activeSection === "speaking" ? (
          <SpeakingPanel
            speakingParts={exam.sections.speaking}
            onFinishExam={handleFinishExam}
            isGrading={isGrading}
            onSpeakingRecorded={(partNum, payload) => {
              setSpeakingData((prev) => ({
                ...prev,
                [partNum === 1 ? "part1" : "part2"]: payload,
              }));
            }}
          />
        ) : activeSection === "writing" ? (
          <WritingPanel
            part={currentPart}
            answers={answers}
            onChangeAnswer={handleSelectOption}
          />
        ) : !currentPart ? (
          <div className="p-6 text-sm text-[#4a5568]">
            Nội dung phần này đang được cập nhật cho {exam.title}.
          </div>
        ) : currentPart.layout === "split" ? (
          <div className="h-full grid grid-cols-1 md:grid-cols-2">
            <div className="h-full overflow-y-auto p-4 bg-[#f7f8fa] border-r border-[#cbd2d9]">
              <div className="text-xs font-bold text-[#1f2933] mb-1">
                {currentPart.instruction}
              </div>
              {activeSection === "listening" && (
                <div className="my-2">
                  {currentPart.audioUrl ? (
                    <audio controls src={currentPart.audioUrl} className="w-full h-8" />
                  ) : (
                    <div className="px-3 py-2 rounded border border-[#f59e0b] bg-[#fffbeb] text-[12px] font-medium text-[#92400e]">
                      Chưa cấu hình file âm thanh (audioUrl) cho phần nghe này trong dữ liệu đề.
                    </div>
                  )}
                </div>
              )}
              {(currentPart.notesTitle || currentPart.notesLines) && (
                <div className="mt-3 bg-white border border-[#cbd2d9] p-4 text-sm leading-7">
                  {currentPart.notesTitle && (
                    <div className="text-center font-bold mb-2">{currentPart.notesTitle}</div>
                  )}
                  {currentPart.notesLines?.map((line, idx) => (
                    <p key={idx} className="mb-2">
                      {line}
                    </p>
                  ))}
                </div>
              )}
              {currentPart.passageTitle && (
                <div className="mt-3 text-sm font-bold text-[#102a43]">
                  {currentPart.passageTitle}
                </div>
              )}
              {currentPart.passageParagraphs?.map((para, idx) => (
                <p key={idx} className="mt-3 text-[13px] leading-7 text-[#1f2933]">
                  {isReadingClozePart
                    ? formatClozeParagraph(para, answers, currentPart.questions)
                    : para}
                </p>
              ))}
            </div>

            <div className="h-full overflow-y-auto p-4 bg-white">
              {isReadingClozePart ? (
                <div className="space-y-4">
                  {currentPart.questions.map((q) => (
                    <div key={q.id} className="pb-3 border-b border-[#e4e7eb]">
                      <div className="text-[13px] font-bold text-[#1f2933] mb-1.5">
                        {q.number}.
                      </div>
                      <div className="space-y-1.5 pl-4">
                        {q.options.map((opt) => {
                          const checked = answers[q.id] === opt.label;
                          return (
                            <label
                              key={opt.label}
                              className="flex items-center gap-2 text-[13px] text-[#1f2933] cursor-pointer"
                            >
                              <input
                                type="radio"
                                name={q.id}
                                checked={checked}
                                onChange={() => handleSelectOption(q.id, opt.label)}
                              />
                              <span className="font-bold">{opt.label}.</span>
                              <span>{opt.text}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                currentPart.questions.map((q) => {
                  const isNoteChoiceRow = Boolean(currentPart.notesLines);
                  return (
                    <div
                      key={q.id}
                      className={
                        isNoteChoiceRow
                          ? "py-3.5 border-b border-[#e4e7eb] grid grid-cols-12 items-center gap-2"
                          : "mb-5 pb-3 border-b border-[#e4e7eb]"
                      }
                    >
                      <div
                        className={
                          isNoteChoiceRow
                            ? "col-span-2 sm:col-span-1 text-[13px] font-bold text-[#1f2933]"
                            : "text-[13px] font-semibold text-[#1f2933] mb-2"
                        }
                      >
                        <span className="text-[#52606d] mr-1">{q.number}.</span>
                        {!isNoteChoiceRow && q.prompt}
                      </div>

                      <div
                        className={
                          isNoteChoiceRow
                            ? "col-span-10 sm:col-span-11 grid grid-cols-3 gap-3 items-center"
                            : "space-y-1.5 pl-4"
                        }
                      >
                        {q.options.map((opt) => (
                          <label
                            key={opt.label}
                            className="flex items-center gap-1.5 text-[13px] text-[#1f2933] cursor-pointer"
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={answers[q.id] === opt.label}
                              onChange={() => handleSelectOption(q.id, opt.label)}
                            />
                            <span className="font-bold">{opt.label}.</span>
                            <span>{opt.text}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          <div className="h-full overflow-y-auto p-4 bg-[#f4f6f8]">
            <div className="max-w-5xl mx-auto">
              <div className="text-xs font-bold text-[#1f2933] mb-2">
                {currentPart.instruction}
              </div>
              {currentPart.audioUrl && (
                <audio controls src={currentPart.audioUrl} className="w-full mb-3 h-8" />
              )}

              {isListeningPicturePart ? (
                <div className="space-y-4">
                  {currentPart.questions.map((q) => {
                    const rowImg = q.imageUrl || q.rowImageUrl || "";
                    return (
                      <div
                        key={q.id}
                        className="bg-white border border-[#cbd2d9] p-4 rounded-[2px]"
                      >
                        <div className="flex items-center gap-2 text-sm font-bold text-[#1f2933] mb-3">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#17a2b8] text-white text-xs font-extrabold">
                            {q.number}
                          </span>
                          <span>{q.prompt}</span>
                        </div>

                        {rowImg ? (
                          <div className="space-y-2.5">
                            <div className="w-full border border-[#d9e2ec] bg-white rounded-[3px] p-2 flex items-center justify-center overflow-hidden">
                              <img
                                src={rowImg}
                                alt={`Câu ${q.number}`}
                                className="max-h-56 w-full object-contain"
                              />
                            </div>
                            <div className="grid grid-cols-3 gap-4 pt-1">
                              {q.options.map((opt) => {
                                const checked = answers[q.id] === opt.label;
                                return (
                                  <label
                                    key={opt.label}
                                    className={`flex items-center justify-center gap-2 py-1.5 px-3 rounded border cursor-pointer text-[13px] font-bold ${
                                      checked
                                        ? "bg-[#e8f1fa] border-[#1982c4] text-[#102a43]"
                                        : "bg-[#f8fafc] border-[#d9e2ec] text-[#1f2933] hover:bg-[#f0f4f8]"
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      name={q.id}
                                      checked={checked}
                                      onChange={() => handleSelectOption(q.id, opt.label)}
                                    />
                                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#e4e7eb] text-xs font-extrabold">
                                      {opt.label}
                                    </span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {q.options.map((opt) => {
                              const checked = answers[q.id] === opt.label;
                              return (
                                <div
                                  key={opt.label}
                                  onClick={() => handleSelectOption(q.id, opt.label)}
                                  className={`border rounded-[3px] p-2.5 flex flex-col items-center justify-between cursor-pointer transition-colors ${
                                    checked
                                      ? "border-[#1982c4] bg-[#f0f7fc]"
                                      : "border-[#cbd2d9] bg-white hover:bg-[#fafbfc]"
                                  }`}
                                >
                                  <div className="w-full h-36 border border-[#d9e2ec] bg-[#f8fafc] rounded-[2px] flex items-center justify-center overflow-hidden p-2 text-center">
                                    {opt.imageUrl ? (
                                      <img
                                        src={opt.imageUrl}
                                        alt={`${q.number} - ${opt.label}`}
                                        className="max-h-full max-w-full object-contain"
                                      />
                                    ) : (
                                      <div className="space-y-1">
                                        <div className="text-[11px] font-bold uppercase tracking-wide text-[#616e7c]">
                                          Hình {opt.label}
                                        </div>
                                        <div className="text-xs font-semibold text-[#1f2933]">
                                          {opt.text}
                                        </div>
                                      </div>
                                    )}
                                  </div>

                                  <label
                                    onClick={(e) => e.stopPropagation()}
                                    className="mt-2.5 flex items-center gap-1.5 text-[13px] font-bold text-[#1f2933] cursor-pointer"
                                  >
                                    <span>{opt.label}</span>
                                    <input
                                      type="radio"
                                      name={q.id}
                                      checked={checked}
                                      onChange={() => handleSelectOption(q.id, opt.label)}
                                    />
                                  </label>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                currentPart.questions.map((q) => (
                  <div
                    key={q.id}
                    className="bg-white border border-[#cbd2d9] p-4 mb-4 rounded-[2px]"
                  >
                    {q.noticeText && (
                      <div className="border border-[#7b8794] bg-[#fafbfb] px-4 py-3 text-center text-[15px] font-semibold mb-3">
                        {q.noticeText}
                      </div>
                    )}
                    {q.prompt && (
                      <div className="text-sm font-semibold mb-2">
                        {q.number}. {q.prompt}
                      </div>
                    )}
                    <div className="space-y-2">
                      {q.options.map((opt) => (
                        <label
                          key={opt.label}
                          className="flex items-center gap-2 text-[13px] cursor-pointer"
                        >
                          <input
                            type="radio"
                            name={q.id}
                            checked={answers[q.id] === opt.label}
                            onChange={() => handleSelectOption(q.id, opt.label)}
                          />
                          <span className="font-bold">{opt.label}.</span>
                          <span>{opt.text}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      <BottomSkillBar
        activeSection={activeSection}
        activePartIndex={activePartIndex}
        highestSkillIndex={highestSkillIndex}
        canNavigateToSection={canNavigateToSection}
        onSelectPart={handleSelectPart}
        onNextPart={handleNextPart}
        onSave={handleSave}
      />

      {transitionModal && (
        <div className="fixed inset-0 z-40 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#cbd2d9] rounded-md shadow-xl max-w-md w-full p-6 text-center space-y-4">
            {transitionModal.isIncomplete && (
              <div className="text-sm font-bold text-[#d9483b]">
                Bạn chưa trả lời hết câu hỏi của {transitionModal.currentPartLabel}
              </div>
            )}

            <div className="text-2xl font-extrabold text-[#d9483b]">
              {transitionModal.answeredCount}/{transitionModal.totalCount}
            </div>

            <div className="text-base font-bold text-[#102a43]">
              Bạn có muốn tiếp tục chuyển sang {transitionModal.targetLabel} ?
            </div>

            {transitionModal.isMovingToNewSkill && (
              <p className="text-xs italic text-[#bf2600] leading-5">
                Lưu ý: sau khi chuyển sang {transitionModal.targetLabel}, bạn sẽ không được điều chỉnh
                kỹ năng trước đó nữa.
              </p>
            )}

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  applyNavigation(transitionModal.targetSec, transitionModal.targetPartIdx)
                }
                className="px-5 py-2 rounded bg-[#e53e3e] hover:bg-[#c53030] text-white text-xs font-bold cursor-pointer"
              >
                Đồng ý
              </button>
              <button
                type="button"
                onClick={() => setTransitionModal(null)}
                className="px-5 py-2 rounded bg-[#319795] hover:bg-[#2c7a7b] text-white text-xs font-bold cursor-pointer"
              >
                Ở lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
