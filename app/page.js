"use client";

import { useEffect, useMemo, useState } from "react";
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

export default function ExamPortalPage() {
  const [step, setStep] = useState("login"); // "login" | "miccheck" | "exam" | "result"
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

  const exam = EXAMS[candidate?.examId] || EXAMS["test-01"];

  useEffect(() => {
    if (step !== "exam") return;
    const timer = setInterval(() => {
      setTimeLeftSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  useEffect(() => {
    if (step !== "exam") return;
    const onVisChange = () => {
      if (document.hidden) setTabSwitches((prev) => prev + 1);
    };
    document.addEventListener("visibilitychange", onVisChange);
    return () => document.removeEventListener("visibilitychange", onVisChange);
  }, [step]);

  const currentPart = useMemo(() => {
    const list = exam.sections[activeSection] || [];
    return list[activePartIndex] || list[0] || null;
  }, [exam, activeSection, activePartIndex]);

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

  const handleSelectPart = (sec, idx) => {
    const targetIdx = SKILL_FLOW.indexOf(sec);
    if (targetIdx === -1 || targetIdx < highestSkillIndex) return;
    setHighestSkillIndex((prev) => Math.max(prev, targetIdx));
    setActiveSection(sec);
    setActivePartIndex(idx);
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
        setHighestSkillIndex((prev) => Math.max(prev, nextSkillIdx));
        setActiveSection(next.section);
        setActivePartIndex(next.partIndex);
        break;
      }
    }
  };

  const handleSave = () => {
    alert(`Đã lưu tiến độ bài làm của thí sinh ${candidate.fullName}!`);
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
      alert("Có lỗi khi chấm bài, Thầy vui lòng thử bấm lại.");
    } finally {
      setIsGrading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col justify-between bg-[#f1f3f5]">
      <TopExamBar
        candidateName={candidate.fullName}
        timeLeftSec={timeLeftSec}
        answeredCount={answeredCount}
        totalCount={totalCount}
        onSave={handleSave}
        onFinish={handleFinishExam}
        isGrading={isGrading}
      />

      <main className="flex-1 overflow-hidden">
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
              {currentPart.audioUrl && (
                <audio controls src={currentPart.audioUrl} className="w-full my-2 h-8" />
              )}
              {currentPart.notesTitle && (
                <div className="mt-3 bg-white border border-[#cbd2d9] p-4 text-sm leading-7">
                  <div className="text-center font-bold mb-2">{currentPart.notesTitle}</div>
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
                <p key={idx} className="mt-3 text-[13px] leading-6 text-[#1f2933]">
                  {para}
                </p>
              ))}
            </div>

            <div className="h-full overflow-y-auto p-4 bg-white">
              {currentPart.questions.map((q) => (
                <div key={q.id} className="mb-5 pb-3 border-b border-[#e4e7eb]">
                  <div className="text-[13px] font-semibold text-[#1f2933] mb-2">
                    <span className="text-[#52606d] mr-2">{q.number}.</span>
                    {q.prompt}
                  </div>
                  <div className="space-y-1.5 pl-4">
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
                        <span className="font-semibold">{opt.label}.</span>
                        <span>{opt.text}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="h-full overflow-y-auto p-4 bg-[#f4f6f8]">
            <div className="max-w-4xl mx-auto">
              <div className="text-xs font-bold text-[#1f2933] mb-2">
                {currentPart.instruction}
              </div>
              {currentPart.audioUrl && (
                <audio controls src={currentPart.audioUrl} className="w-full mb-3 h-8" />
              )}
              {currentPart.questions.map((q) => (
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
              ))}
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
    </div>
  );
}
