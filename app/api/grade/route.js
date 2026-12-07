import { NextResponse } from "next/server";

function normalizeText(str = "") {
  return str
    .toLowerCase()
    .replace(/[.,!?;:'"()]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function roundHalf(val, max) {
  return Math.min(max, Math.max(0, Math.round((Number(val) || 0) * 2) / 2));
}

function getOptionText(options = [], label = "") {
  if (!Array.isArray(options) || !label) return "";
  const found = options.find(
    (opt) => String(opt?.label || "").trim().toUpperCase() === String(label).trim().toUpperCase()
  );
  return found?.text ? `${found.label}. ${found.text}` : String(label);
}

function buildObjectiveReview({ sections = [], answers = {}, pointPerQuestion = 1, skillName = "" }) {
  let correctCount = 0;
  let totalCount = 0;
  const items = [];

  (sections || []).forEach((part, pIdx) => {
    const partLabel = part?.partTitle || part?.title || `Part ${pIdx + 1}`;
    (part?.questions || []).forEach((q, qIdx) => {
      totalCount += 1;
      const qNum = q?.number ?? totalCount;
      const userAns = answers?.[q?.id] ?? "";
      const correctAns = q?.correctAnswer ?? q?.answer ?? "";
      const isCorrect =
        Boolean(correctAns) &&
        String(userAns).trim().toUpperCase() === String(correctAns).trim().toUpperCase();

      if (isCorrect) correctCount += 1;

      const userDisplay = userAns ? getOptionText(q?.options, userAns) : "(Chưa chọn)";
      const correctDisplay = correctAns
        ? getOptionText(q?.options, correctAns)
        : "Chưa cập nhật đáp án";

      const rawExplanation =
        q?.explanation || q?.solution || q?.reason || q?.note || "";
      const explanation = rawExplanation
        ? rawExplanation
        : correctAns
        ? isCorrect
          ? `Chọn đúng đáp án ${correctDisplay} cho câu hỏi ${skillName} (${partLabel}).`
          : `Đáp án đúng là ${correctDisplay} (bạn chọn ${userDisplay}). Đối chiếu lại thông tin chính trong ${partLabel} để loại trừ các phương án gây nhiễu.`
        : "Đáp án đang được cập nhật theo bộ đề.";

      items.push({
        id: q?.id ?? `${skillName}-${pIdx}-${qIdx}`,
        number: qNum,
        partLabel,
        prompt: q?.prompt || q?.noticeText || `Câu hỏi số ${qNum}`,
        userAnswer: userDisplay,
        correctAnswer: correctDisplay,
        isCorrect,
        score: isCorrect ? pointPerQuestion : 0,
        maxScore: pointPerQuestion,
        explanation,
      });
    });
  });

  return { correctCount, totalCount, items };
}

async function gradeSpeakingPart({ partLabel, audioInfo, prompts, apiKey }) {
  if (!audioInfo?.recorded || !audioInfo?.base64 || (audioInfo?.durationSec || 0) < 3) {
    return {
      score: 0.0,
      max: 10.0,
      criteria: [
        { label: "Trả lời đúng trọng tâm & phát triển ý", detail: "Không ghi nhận lời nói hợp lệ." },
        {
          label: "Độ trôi chảy & thời lượng nói",
          detail: `Thời lượng: ${audioInfo?.durationSec || 0}s (quá ngắn hoặc im lặng).`,
        },
        { label: "Từ vựng, ngữ pháp & phát âm", detail: "Không có dữ liệu âm thanh để đánh giá." },
      ],
      reason: `Đạt 0.0/10.0 điểm vì chưa thu âm hoặc thời lượng nói ở ${partLabel} dưới 3 giây.`,
    };
  }

  if (apiKey) {
    const prompt = `Bạn là giám khảo chấm thi nói B1 NNKC. Hãy nghe đoạn ghi âm của thí sinh cho ${partLabel}.
Câu hỏi gợi ý: ${prompts.join(" | ")}
Chấm trên thang điểm 0.0 đến 10.0 (bước nhảy 0.5). Nếu im lặng, chỉ có tiếng ồn hoặc nói lạc đề hoàn toàn thì chấm 0.0–1.5 điểm.
Trả về JSON thuần (không markdown):
{
  "score": number,
  "contentReason": "nhận xét trả lời trọng tâm và ý tưởng",
  "fluencyReason": "nhận xét độ trôi chảy",
  "languageReason": "nhận xét từ vựng, ngữ pháp, phát âm",
  "overallReason": "lý do cụ thể vì sao đạt mức điểm này"
}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inlineData: {
                    mimeType: audioInfo.mimeType || "audio/webm",
                    data: audioInfo.base64,
                  },
                },
              ],
            },
          ],
          generationConfig: { responseMimeType: "application/json" },
        }),
      }
    );

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    try {
      const parsed = JSON.parse(rawText);
      const score = roundHalf(parsed.score, 10.0);
      return {
        score,
        max: 10.0,
        criteria: [
          {
            label: "Trả lời đúng trọng tâm & phát triển ý",
            detail: parsed.contentReason || "Đã nghe bài nói.",
          },
          {
            label: "Độ trôi chảy & thời lượng nói",
            detail: parsed.fluencyReason || `Thời lượng: ${audioInfo.durationSec}s.`,
          },
          {
            label: "Từ vựng, ngữ pháp & phát âm",
            detail: parsed.languageReason || "Đã đánh giá ngôn ngữ và phát âm.",
          },
        ],
        reason: parsed.overallReason || `Đạt ${score.toFixed(1)}/10.0 điểm cho ${partLabel}.`,
      };
    } catch {
      // fallback bên dưới
    }
  }

  const sec = audioInfo.durationSec;
  const fallbackScore = sec >= 25 ? 7.0 : sec >= 10 ? 5.0 : 2.5;
  return {
    score: fallbackScore,
    max: 10.0,
    criteria: [
      {
        label: "Trả lời đúng trọng tâm & phát triển ý",
        detail: "Chấm theo thời lượng nói (chưa gắn GEMINI_API_KEY).",
      },
      { label: "Độ trôi chảy & thời lượng nói", detail: `Thời lượng ghi âm: ${sec} giây.` },
      {
        label: "Từ vựng, ngữ pháp & phát âm",
        detail: "Cần gắn GEMINI_API_KEY để AI nghe phát âm và từ vựng trực tiếp.",
      },
    ],
    reason: `Đạt ${fallbackScore.toFixed(1)}/10.0 điểm dựa trên thời lượng ghi âm ${sec} giây ở ${partLabel}.`,
  };
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { candidate, exam, answers, speakingAudioStats, tabSwitches } = body;
    const apiKey = process.env.GEMINI_API_KEY;

    // 1. Listening: 20 câu x 1.0đ = 20đ + đáp án & lời giải
    const {
      correctCount: lCorrect,
      totalCount: lTotal,
      items: listeningItems,
    } = buildObjectiveReview({
      sections: exam?.sections?.listening || [],
      answers: answers || {},
      pointPerQuestion: 1.0,
      skillName: "Listening",
    });
    const listeningScore = roundHalf(lCorrect * 1.0, 20);

    // 2. Reading: 20 câu x 1.5đ = 30đ + đáp án & lời giải
    const {
      correctCount: rCorrect,
      totalCount: rTotal,
      items: readingItems,
    } = buildObjectiveReview({
      sections: exam?.sections?.reading || [],
      answers: answers || {},
      pointPerQuestion: 1.5,
      skillName: "Reading",
    });
    const readingScore = roundHalf(rCorrect * 1.5, 30);

    // 3. Writing Part 1: 5 câu x 2.0đ = 10đ
    const rewritePart = (exam?.sections?.writing || []).find((p) => p.type === "rewrite");
    const w1Questions = rewritePart?.questions || [];
    let w1Correct = 0;

    const part1Items = w1Questions.map((q) => {
      const rawUser = (answers?.[q.id] || "").trim();
      const userNorm = normalizeText(rawUser);
      const validList = [q.sampleAnswer, ...(q.acceptedAnswers || [])]
        .filter(Boolean)
        .map(normalizeText);
      const isCorrect = Boolean(userNorm) && validList.includes(userNorm);
      if (isCorrect) w1Correct += 1;

      return {
        number: q.number,
        sourceSentence: q.sourceSentence,
        userAnswer: rawUser || "(Chưa điền)",
        expectedAnswer: q.sampleAnswer,
        score: isCorrect ? 2.0 : 0.0,
        maxScore: 2.0,
        isCorrect,
        reason: isCorrect
          ? "Đúng cấu trúc ngữ pháp và giữ nguyên nghĩa câu gốc."
          : !rawUser
          ? "Bỏ trống đáp án nên đạt 0.0đ."
          : `Chưa khớp cấu trúc chuẩn ("${q.sampleAnswer}").`,
      };
    });

    const writingPart1Score = roundHalf(w1Correct * 2.0, 10);

    // 4. Writing Part 2: tối đa 20đ + 4 tiêu chí
    const essayPart = (exam?.sections?.writing || []).find((p) => p.type === "essay");
    const essayId = essayPart?.question?.id || "w2_q6";
    const essayText = (answers?.[essayId] || "").trim();
    const wordCount = essayText ? essayText.split(/\s+/).length : 0;

    let writingPart2Score = 0;
    let writingCriteria = [
      { name: "Hoàn thành yêu cầu & đủ ý bắt buộc", score: 0, max: 5.0, reason: "Chưa làm bài email." },
      { name: "Độ dài từ (35-45 từ) & bố cục email", score: 0, max: 4.0, reason: "Chưa làm bài email." },
      { name: "Từ vựng & cách diễn đạt B1", score: 0, max: 5.5, reason: "Chưa làm bài email." },
      { name: "Ngữ pháp, chính tả & dấu câu", score: 0, max: 5.5, reason: "Chưa làm bài email." },
    ];
    let writingSummaryReason = "Thí sinh chưa viết email Part 2 nên đạt 0.0/20.0 điểm.";

    if (essayText.length > 0) {
      if (apiKey) {
        const prompt = `Bạn là giám khảo chấm thi B1 NNKC. Chấm bài viết email ngắn (yêu cầu 35-45 từ) trên thang điểm tối đa 20.0 (bước nhảy 0.5), chia 4 tiêu chí:
1) taskAchievement (tối đa 5.0): đáp ứng đủ các ý đề bài
2) lengthAndFormat (tối đa 4.0): độ dài sát 35-45 từ và bố cục thư
3) vocabulary (tối đa 5.5): từ vựng B1
4) grammarAndMechanics (tối đa 5.5): ngữ pháp, chính tả, dấu câu

Đề bài: ${essayPart?.question?.context || ""} ${essayPart?.question?.prompt || ""}
Các ý bắt buộc: ${(essayPart?.question?.bullets || []).join("; ")}
Số từ: ${wordCount} từ.
Bài viết:
"""
${essayText}
"""
Trả về JSON thuần:
{
  "taskAchievement": {"score": number, "reason": "lý do cụ thể"},
  "lengthAndFormat": {"score": number, "reason": "lý do cụ thể"},
  "vocabulary": {"score": number, "reason": "lý do cụ thể"},
  "grammarAndMechanics": {"score": number, "reason": "lý do cụ thể"},
  "overallReason": "lý do tổng quát mức điểm"
}`;

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: "application/json" },
            }),
          }
        );
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
        try {
          const parsed = JSON.parse(rawText);
          const c1 = roundHalf(parsed.taskAchievement?.score, 5.0);
          const c2 = roundHalf(parsed.lengthAndFormat?.score, 4.0);
          const c3 = roundHalf(parsed.vocabulary?.score, 5.5);
          const c4 = roundHalf(parsed.grammarAndMechanics?.score, 5.5);

          writingCriteria = [
            {
              name: "Hoàn thành yêu cầu & đủ ý bắt buộc",
              score: c1,
              max: 5.0,
              reason: parsed.taskAchievement?.reason || "",
            },
            {
              name: "Độ dài từ (35-45 từ) & bố cục email",
              score: c2,
              max: 4.0,
              reason: parsed.lengthAndFormat?.reason || "",
            },
            {
              name: "Từ vựng & cách diễn đạt B1",
              score: c3,
              max: 5.5,
              reason: parsed.vocabulary?.reason || "",
            },
            {
              name: "Ngữ pháp, chính tả & dấu câu",
              score: c4,
              max: 5.5,
              reason: parsed.grammarAndMechanics?.reason || "",
            },
          ];
          writingPart2Score = roundHalf(c1 + c2 + c3 + c4, 20.0);
          writingSummaryReason = parsed.overallReason || `Đạt ${writingPart2Score.toFixed(1)}/20.0 điểm.`;
        } catch {
          writingPart2Score = 10.0;
          writingSummaryReason = "Đã ghi nhận bài viết email Part 2 (10.0/20.0 điểm).";
        }
      } else {
        const c1 = 3.5;
        const c2 = wordCount >= 35 && wordCount <= 45 ? 3.5 : wordCount >= 20 ? 2.5 : 1.0;
        const c3 = 3.5;
        const c4 = 3.0;
        writingCriteria = [
          {
            name: "Hoàn thành yêu cầu & đủ ý bắt buộc",
            score: c1,
            max: 5.0,
            reason: "Chấm ước lượng khi chưa gắn GEMINI_API_KEY.",
          },
          {
            name: "Độ dài từ (35-45 từ) & bố cục email",
            score: c2,
            max: 4.0,
            reason: `Bài dài ${wordCount} từ (mục tiêu 35-45 từ).`,
          },
          {
            name: "Từ vựng & cách diễn đạt B1",
            score: c3,
            max: 5.5,
            reason: "Chấm ước lượng khi chưa gắn GEMINI_API_KEY.",
          },
          {
            name: "Ngữ pháp, chính tả & dấu câu",
            score: c4,
            max: 5.5,
            reason: "Chấm ước lượng khi chưa gắn GEMINI_API_KEY.",
          },
        ];
        writingPart2Score = roundHalf(c1 + c2 + c3 + c4, 20.0);
        writingSummaryReason = `Điểm ước lượng ${writingPart2Score.toFixed(1)}/20.0 (${wordCount} từ).`;
      }
    }

    const writingScore = roundHalf(writingPart1Score + writingPart2Score, 30);

    // 5. Speaking: 2 part x 10đ = 20đ (nghe audio thật)
    const spParts = exam?.sections?.speaking || [];
    const [sp1, sp2] = await Promise.all([
      gradeSpeakingPart({
        partLabel: "Speaking Part 1",
        audioInfo: speakingAudioStats?.part1,
        prompts: spParts[0]?.questions || [],
        apiKey,
      }),
      gradeSpeakingPart({
        partLabel: "Speaking Part 2",
        audioInfo: speakingAudioStats?.part2,
        prompts: spParts[1]?.questions || [],
        apiKey,
      }),
    ]);

    const speakingPart1Score = sp1.score;
    const speakingPart2Score = sp2.score;
    const speakingScore = roundHalf(speakingPart1Score + speakingPart2Score, 20);
    const speakingPartsDetail = [
      { partName: "Speaking Part 1 (Tương tác xã hội)", ...sp1 },
      { partName: "Speaking Part 2 (Thảo luận chủ đề)", ...sp2 },
    ];

    // 6. Tổng điểm tối đa 100 & xét ĐẠT B1 (>= 50.0) / KHÔNG ĐẠT B1 (<= 49.5)
    const totalScore = roundHalf(listeningScore + readingScore + writingScore + speakingScore, 100);
    const isPassed = totalScore >= 50.0;
    const status = isPassed ? "ĐẠT B1" : "KHÔNG ĐẠT B1";

    const resultPayload = {
      listening: {
        score: listeningScore,
        max: 20,
        detail: `${lCorrect}/${lTotal || 20} câu × 1.0đ`,
        items: listeningItems,
      },
      reading: {
        score: readingScore,
        max: 30,
        detail: `${rCorrect}/${rTotal || 20} câu × 1.5đ`,
        items: readingItems,
      },
      writing: {
        score: writingScore,
        max: 30,
        part1Score: writingPart1Score,
        part1Max: 10,
        part1Detail: `${w1Correct}/5 câu × 2.0đ`,
        part1Items,
        part2Score: writingPart2Score,
        part2Max: 20,
        wordCount,
        criteria: writingCriteria,
        feedback: writingSummaryReason,
      },
      speaking: {
        score: speakingScore,
        max: 20,
        part1Score: speakingPart1Score,
        part2Score: speakingPart2Score,
        detail: `Part 1: ${speakingPart1Score.toFixed(1)}/10 | Part 2: ${speakingPart2Score.toFixed(1)}/10`,
        partsDetail: speakingPartsDetail,
      },
      totalScore,
      maxTotal: 100,
      status,
      isPassed,
    };

    const sheetUrl = process.env.GOOGLE_SHEET_WEBHOOK_URL;
    if (sheetUrl) {
      await fetch(sheetUrl, {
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
          writingPart1Score,
          writingPart2Score,
          writingScore,
          speakingPart1Score,
          speakingPart2Score,
          speakingScore,
          totalScore,
          status,
          tabSwitches: tabSwitches || 0,
        }),
      }).catch(() => {});
    }

    return NextResponse.json(resultPayload);
  } catch (err) {
    return NextResponse.json({ error: "Lỗi chấm bài: " + err.message }, { status: 500 });
  }
}
