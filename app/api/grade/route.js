import { NextResponse } from "next/server";

const TEXT_MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash"];
const EXCLUDED_REGEX = /(tts|audio|live|image|imagen|veo|embedding|robotics|computer-use)/i;

const roundHalf = (val, max) => Math.min(max, Math.max(0, Math.round((Number(val) || 0) * 2) / 2));

const normalizeText = (str = "") =>
  str
    .toLowerCase()
    .replace(/[.,!?;:'"()]/g, "")
    .replace(/\s+/g, " ")
    .trim();

function getOptionText(options = [], label = "") {
  if (!Array.isArray(options) || !label) return "";
  const found = options.find(
    (opt) => String(opt?.label || "").trim().toUpperCase() === String(label).trim().toUpperCase()
  );
  return found?.text ? `${found.label}. ${found.text}` : String(label);
}

async function askGeminiJson(apiKey, parts) {
  const key = String(apiKey || "").trim();
  if (!key) return { ok: false, error: "Thiếu GEMINI_API_KEY" };

  let lastErr = "AI không phản hồi";
  for (const model of TEXT_MODELS) {
    if (EXCLUDED_REGEX.test(model)) continue;
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        lastErr = `[${model}] ${data?.error?.message || `HTTP ${res.status}`}`;
        continue;
      }
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const clean = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
      return { ok: true, data: JSON.parse(clean) };
    } catch (e) {
      lastErr = `[${model}] ${e?.message || "Lỗi kết nối"}`;
    }
  }
  return { ok: false, error: lastErr };
}

function scoreObjective(sections = [], answers = {}, pointPerQ = 1, skill = "") {
  let correct = 0;
  let total = 0;
  const items = [];

  (sections || []).forEach((part, pIdx) => {
    const partLabel = part?.partTitle || part?.title || `Part ${pIdx + 1}`;
    (part?.questions || []).forEach((q, qIdx) => {
      total += 1;
      const qNum = q?.number ?? total;
      const userAns = answers?.[q?.id] ?? "";
      const rightAns = q?.correctAnswer ?? q?.answer ?? "";
      const isCorrect =
        Boolean(rightAns) &&
        String(userAns).trim().toUpperCase() === String(rightAns).trim().toUpperCase();
      if (isCorrect) correct += 1;

      const userDisp = userAns ? getOptionText(q?.options, userAns) : "(Chưa chọn)";
      const rightDisp = rightAns ? getOptionText(q?.options, rightAns) : "Chưa cập nhật đáp án";
      const explanation =
        q?.explanation ||
        q?.solution ||
        q?.reason ||
        (rightAns
          ? isCorrect
            ? `Đúng (${rightDisp}) — ${skill} (${partLabel}).`
            : `Đáp án đúng: ${rightDisp} (bạn chọn: ${userDisp}).`
          : "Đáp án đang cập nhật.");

      items.push({
        id: q?.id ?? `${skill}-${pIdx}-${qIdx}`,
        number: qNum,
        partLabel,
        prompt: q?.prompt || q?.noticeText || `Câu ${qNum}`,
        userAnswer: userDisp,
        correctAnswer: rightDisp,
        isCorrect,
        score: isCorrect ? pointPerQ : 0,
        maxScore: pointPerQ,
        explanation,
      });
    });
  });

  return { correct, total, items };
}

async function gradePart1(questions = [], answers = {}, apiKey) {
  if (!questions.length) return { items: [], score: 0, correctCount: 0 };

  const list = questions.map((q) => ({
    id: q.id,
    number: q.number,
    sourceSentence: q.sourceSentence || "",
    userAnswer: String(answers?.[q.id] ?? "").replace(/\s+/g, " ").trim(),
    referenceAnswer: q.sampleAnswer || "",
  }));

  const prompt = `Chấm viết lại câu B1 NNKC (mỗi câu tối đa 2.0đ, bước 0.5). Chấm linh hoạt theo nghĩa, ngữ pháp, từ vựng, chính tả (bỏ qua dấu cách thừa).
Dữ liệu: ${JSON.stringify(list)}
Trả về JSON thuần: {"results":[{"number":1,"score":2,"isCorrect":true,"reason":"..."}]}`;

  const ai = await askGeminiJson(apiKey, [{ text: prompt }]);
  if (ai.ok && Array.isArray(ai.data?.results) && ai.data.results.length) {
    let sum = 0;
    let full = 0;
    const items = list.map((q, i) => {
      const r = ai.data.results.find((x) => Number(x?.number) === Number(q.number)) || ai.data.results[i] || {};
      const score = !q.userAnswer ? 0 : roundHalf(r.score, 2);
      if (score >= 2) full += 1;
      sum += score;
      return {
        number: q.number,
        sourceSentence: q.sourceSentence,
        userAnswer: q.userAnswer || "(Chưa điền)",
        expectedAnswer: q.referenceAnswer || "Đúng nghĩa & ngữ pháp",
        score,
        maxScore: 2,
        isCorrect: score >= 1.5,
        reason: r.reason || (score > 0 ? "Đạt yêu cầu." : "Chưa đạt."),
      };
    });
    return { items, score: roundHalf(sum, 10), correctCount: full };
  }

  let fbSum = 0;
  let fbFull = 0;
  const items = list.map((q) => {
    const match = Boolean(q.userAnswer) && normalizeText(q.userAnswer) === normalizeText(q.referenceAnswer);
    const score = match ? 2 : q.userAnswer ? 1 : 0;
    if (score >= 2) fbFull += 1;
    fbSum += score;
    return {
      number: q.number,
      sourceSentence: q.sourceSentence,
      userAnswer: q.userAnswer || "(Chưa điền)",
      expectedAnswer: q.referenceAnswer || "Đúng nghĩa & ngữ pháp",
      score,
      maxScore: 2,
      isCorrect: score >= 1,
      reason: match ? "Khớp đáp án mẫu." : `Tạm chấm (${ai.error}) — Gợi ý: ${q.referenceAnswer}`,
    };
  });
  return { items, score: roundHalf(fbSum, 10), correctCount: fbFull };
}

async function gradePart2(essayPart, essayText, wordCount, apiKey) {
  if (!essayText) {
    return {
      score: 0,
      criteria: [
        { name: "Hoàn thành yêu cầu & đủ ý bắt buộc", score: 0, max: 5.0, reason: "Chưa viết bài." },
        { name: "Độ dài từ (35-45 từ) & bố cục email", score: 0, max: 4.0, reason: "Chưa viết bài." },
        { name: "Từ vựng & cách diễn đạt B1", score: 0, max: 5.5, reason: "Chưa viết bài." },
        { name: "Ngữ pháp, chính tả & dấu câu", score: 0, max: 5.5, reason: "Chưa viết bài." },
      ],
      feedback: "Chưa làm bài email Part 2 (0.0/20.0đ).",
    };
  }

  const prompt = `Giám khảo B1 NNKC chấm email (mục tiêu 35-45 từ), thang 20đ (bước 0.5).
Đề: ${essayPart?.question?.context || ""} ${essayPart?.question?.prompt || ""}
Ý bắt buộc: ${(essayPart?.question?.bullets || []).join("; ")}
Số từ: ${wordCount}. Bài viết: """${essayText}"""
Lưu ý: Trong overallReason chỉ nhận xét nhận định chung, không tự ghi điểm số tổng.
Trả về JSON thuần:
{"taskAchievement":{"score":0,"reason":""},"lengthAndFormat":{"score":0,"reason":""},"vocabulary":{"score":0,"reason":""},"grammarAndMechanics":{"score":0,"reason":""},"overallReason":""}`;

  const ai = await askGeminiJson(apiKey, [{ text: prompt }]);
  if (ai.ok && ai.data) {
    const d = ai.data;
    const c1 = roundHalf(d?.taskAchievement?.score, 5.0);
    const c2 = roundHalf(d?.lengthAndFormat?.score, 4.0);
    const c3 = roundHalf(d?.vocabulary?.score, 5.5);
    const c4 = roundHalf(d?.grammarAndMechanics?.score, 5.5);
    const score = roundHalf(c1 + c2 + c3 + c4, 20.0);
    const summary = String(d?.overallReason || "").replace(/\s*Điểm tổng:\s*[\d.]+\s*\/\s*20(\.0)?\.?/gi, "").trim();

    return {
      score,
      criteria: [
        { name: "Hoàn thành yêu cầu & đủ ý bắt buộc", score: c1, max: 5.0, reason: d?.taskAchievement?.reason || "Đã chấm." },
        { name: "Độ dài từ (35-45 từ) & bố cục email", score: c2, max: 4.0, reason: d?.lengthAndFormat?.reason || `${wordCount} từ.` },
        { name: "Từ vựng & cách diễn đạt B1", score: c3, max: 5.5, reason: d?.vocabulary?.reason || "Đã chấm." },
        { name: "Ngữ pháp, chính tả & dấu câu", score: c4, max: 5.5, reason: d?.grammarAndMechanics?.reason || "Đã chấm." },
      ],
      feedback: `${summary || "Đã đánh giá bài viết."} (Điểm tổng: ${score.toFixed(1)}/20.0, ${wordCount} từ).`,
    };
  }

  const c2Fb = wordCount >= 35 && wordCount <= 45 ? 3.5 : 2.5;
  const fbScore = roundHalf(3.5 + c2Fb + 3.5 + 3.5, 20.0);
  return {
    score: fbScore,
    criteria: [
      { name: "Hoàn thành yêu cầu & đủ ý bắt buộc", score: 3.5, max: 5.0, reason: `Tạm chấm (${ai.error}).` },
      { name: "Độ dài từ (35-45 từ) & bố cục email", score: c2Fb, max: 4.0, reason: `${wordCount} từ.` },
      { name: "Từ vựng & cách diễn đạt B1", score: 3.5, max: 5.5, reason: "Tạm chấm." },
      { name: "Ngữ pháp, chính tả & dấu câu", score: 3.5, max: 5.5, reason: "Tạm chấm." },
    ],
    feedback: `Đạt ${fbScore.toFixed(1)}/20.0 điểm (${wordCount} từ — ${ai.error}).`,
  };
}

  const prompt = `Giám khảo B1 NNKC chấm email (mục tiêu 35-45 từ), thang 20đ (bước 0.5).
Đề: ${essayPart?.question?.context || ""} ${essayPart?.question?.prompt || ""}
Ý bắt buộc: ${(essayPart?.question?.bullets || []).join("; ")}
Số từ: ${wordCount}. Bài viết: """${essayText}"""
Trả về JSON thuần:
{"taskAchievement":{"score":0,"reason":""},"lengthAndFormat":{"score":0,"reason":""},"vocabulary":{"score":0,"reason":""},"grammarAndMechanics":{"score":0,"reason":""},"overallReason":""}`;

  const ai = await askGeminiJson(apiKey, [{ text: prompt }]);
  if (ai.ok && ai.data) {
    const d = ai.data;
    const c1 = roundHalf(d?.taskAchievement?.score, 5.0);
    const c2 = roundHalf(d?.lengthAndFormat?.score, 4.0);
    const c3 = roundHalf(d?.vocabulary?.score, 5.5);
    const c4 = roundHalf(d?.grammarAndMechanics?.score, 5.5);
    const score = roundHalf(c1 + c2 + c3 + c4, 20.0);
    return {
      score,
      criteria: [
        { name: "Hoàn thành yêu cầu & đủ ý bắt buộc", score: c1, max: 5.0, reason: d?.taskAchievement?.reason || "Đã chấm." },
        { name: "Độ dài từ (35-45 từ) & bố cục email", score: c2, max: 4.0, reason: d?.lengthAndFormat?.reason || `${wordCount} từ.` },
        { name: "Từ vựng & cách diễn đạt B1", score: c3, max: 5.5, reason: d?.vocabulary?.reason || "Đã chấm." },
        { name: "Ngữ pháp, chính tả & dấu câu", score: c4, max: 5.5, reason: d?.grammarAndMechanics?.reason || "Đã chấm." },
      ],
      feedback: d?.overallReason || `Đạt ${score.toFixed(1)}/20.0 điểm (${wordCount} từ).`,
    };
  }

  const c2Fb = wordCount >= 35 && wordCount <= 45 ? 3.5 : 2.5;
  return {
    score: roundHalf(3.5 + c2Fb + 3.5 + 3.5, 20.0),
    criteria: [
      { name: "Hoàn thành yêu cầu & đủ ý bắt buộc", score: 3.5, max: 5.0, reason: `Tạm chấm (${ai.error}).` },
      { name: "Độ dài từ (35-45 từ) & bố cục email", score: c2Fb, max: 4.0, reason: `${wordCount} từ.` },
      { name: "Từ vựng & cách diễn đạt B1", score: 3.5, max: 5.5, reason: "Tạm chấm." },
      { name: "Ngữ pháp, chính tả & dấu câu", score: 3.5, max: 5.5, reason: "Tạm chấm." },
    ],
    feedback: `Đạt ${roundHalf(3.5 + c2Fb + 3.5 + 3.5, 20.0).toFixed(1)}/20.0 điểm (${wordCount} từ — ${ai.error}).`,
  };
}

async function gradeSpeaking(partLabel, audioInfo, prompts, apiKey) {
  if (!audioInfo?.recorded || !audioInfo?.base64 || (audioInfo?.durationSec || 0) < 3) {
    return {
      score: 0.0,
      max: 10.0,
      criteria: [
        { label: "Trả lời đúng trọng tâm & phát triển ý", detail: "Chưa có ghi âm hợp lệ." },
        { label: "Độ trôi chảy & thời lượng nói", detail: `${audioInfo?.durationSec || 0}s (< 3s).` },
        { label: "Từ vựng, ngữ pháp & phát âm", detail: "Không có dữ liệu âm thanh." },
      ],
      reason: `0.0/10.0 điểm do chưa ghi âm hoặc dưới 3 giây ở ${partLabel}.`,
    };
  }

  const prompt = `Giám khảo nói B1 NNKC chấm ${partLabel} (thang 0-10, bước 0.5). Gợi ý: ${(prompts || []).join(" | ")}
Trả về JSON thuần: {"score":0,"contentReason":"","fluencyReason":"","languageReason":"","overallReason":""}`;

  const ai = await askGeminiJson(apiKey, [
    { text: prompt },
    { inlineData: { mimeType: audioInfo.mimeType || "audio/webm", data: audioInfo.base64 } },
  ]);

  if (ai.ok && ai.data) {
    const d = ai.data;
    const score = roundHalf(d.score, 10.0);
    return {
      score,
      max: 10.0,
      criteria: [
        { label: "Trả lời đúng trọng tâm & phát triển ý", detail: d.contentReason || "Đã nghe." },
        { label: "Độ trôi chảy & thời lượng nói", detail: d.fluencyReason || `${audioInfo.durationSec}s.` },
        { label: "Từ vựng, ngữ pháp & phát âm", detail: d.languageReason || "Đã chấm." },
      ],
      reason: d.overallReason || `Đạt ${score.toFixed(1)}/10.0 điểm.`,
    };
  }

  const sec = audioInfo.durationSec;
  const fb = sec >= 25 ? 7.0 : sec >= 10 ? 5.0 : 2.5;
  return {
    score: fb,
    max: 10.0,
    criteria: [
      { label: "Trả lời đúng trọng tâm & phát triển ý", detail: `Tạm chấm (${ai.error}).` },
      { label: "Độ trôi chảy & thời lượng nói", detail: `${sec} giây.` },
      { label: "Từ vựng, ngữ pháp & phát âm", detail: "Tạm chấm theo thời lượng." },
    ],
    reason: `Đạt ${fb.toFixed(1)}/10.0 điểm (${sec}s — ${ai.error}).`,
  };
}

export async function POST(req) {
  try {
    const { candidate, exam, answers, speakingAudioStats, tabSwitches } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    const l = scoreObjective(exam?.sections?.listening || [], answers, 1.0, "Listening");
    const r = scoreObjective(exam?.sections?.reading || [], answers, 1.5, "Reading");
    const listeningScore = roundHalf(l.correct * 1.0, 20);
    const readingScore = roundHalf(r.correct * 1.5, 30);

    const rewritePart = (exam?.sections?.writing || []).find((p) => p.type === "rewrite");
    const essayPart = (exam?.sections?.writing || []).find((p) => p.type === "essay");
    const essayText = String(answers?.[essayPart?.question?.id || "w2_q6"] || "").trim();
    const wordCount = essayText ? essayText.split(/\s+/).length : 0;
    const spParts = exam?.sections?.speaking || [];

    const [p1, p2, sp1, sp2] = await Promise.all([
      gradePart1(rewritePart?.questions || [], answers, apiKey),
      gradePart2(essayPart, essayText, wordCount, apiKey),
      gradeSpeaking("Speaking Part 1", speakingAudioStats?.part1, spParts[0]?.questions, apiKey),
      gradeSpeaking("Speaking Part 2", speakingAudioStats?.part2, spParts[1]?.questions, apiKey),
    ]);

    const writingScore = roundHalf(p1.score + p2.score, 30);
    const speakingScore = roundHalf(sp1.score + sp2.score, 20);
    const totalScore = roundHalf(listeningScore + readingScore + writingScore + speakingScore, 100);
    const isPassed = totalScore >= 50.0;

    const payload = {
      listening: { score: listeningScore, max: 20, detail: `${l.correct}/${l.total || 20} câu × 1.0đ`, items: l.items },
      reading: { score: readingScore, max: 30, detail: `${r.correct}/${r.total || 20} câu × 1.5đ`, items: r.items },
      writing: {
        score: writingScore,
        max: 30,
        part1Score: p1.score,
        part1Max: 10,
        part1Detail: `${p1.correctCount}/5 câu đạt tối đa`,
        part1Items: p1.items,
        part2Score: p2.score,
        part2Max: 20,
        wordCount,
        criteria: p2.criteria,
        feedback: p2.feedback,
      },
      speaking: {
        score: speakingScore,
        max: 20,
        part1Score: sp1.score,
        part2Score: sp2.score,
        detail: `Part 1: ${sp1.score.toFixed(1)}/10 | Part 2: ${sp2.score.toFixed(1)}/10`,
        partsDetail: [
          { partName: "Speaking Part 1 (Tương tác xã hội)", ...sp1 },
          { partName: "Speaking Part 2 (Thảo luận chủ đề)", ...sp2 },
        ],
      },
      totalScore,
      maxTotal: 100,
      status: isPassed ? "ĐẠT B1" : "KHÔNG ĐẠT B1",
      isPassed,
    };

    if (process.env.GOOGLE_SHEET_WEBHOOK_URL) {
      await fetch(process.env.GOOGLE_SHEET_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submittedAt: new Date().toLocaleString("vi-VN"),
          username: candidate?.username || "",
          fullName: candidate?.fullName || "",
          sbd: candidate?.sbd || "",
          examId: exam?.id || "",
          listeningScore,
          readingScore,
          writingPart1Score: p1.score,
          writingPart2Score: p2.score,
          writingScore,
          speakingPart1Score: sp1.score,
          speakingPart2Score: sp2.score,
          speakingScore,
          totalScore,
          status: payload.status,
          tabSwitches: tabSwitches || 0,
        }),
      }).catch(() => {});
    }

    return NextResponse.json(payload);
  } catch (err) {
    return NextResponse.json({ error: "Lỗi chấm bài: " + err.message }, { status: 500 });
  }
}
