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

      const rawExplanation = q?.explanation || q?.solution || q?.reason || q?.note || "";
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

async function gradeWritingPart1Flexible({ questions = [], answers = {}, apiKey }) {
  if (!questions.length) {
    return { items: [], score: 0, correctCount: 0 };
  }

  const payloadQuestions = questions.map((q) => {
    const rawUser = String(answers?.[q.id] ?? "").replace(/\s+/g, " ").trim();
    return {
      id: q.id,
      number: q.number,
      sourceSentence: q.sourceSentence || "",
      prefix: q.prefix || "",
      suffix: q.suffix || "",
      userAnswer: rawUser,
      referenceAnswer: q.sampleAnswer || "",
      acceptedAnswers: q.acceptedAnswers || [],
    };
  });

  if (apiKey) {
    const prompt = `Bạn là giám khảo chấm thi viết lại câu trình độ B1 NNKC.
Hãy chấm LINH HOẠT từng câu dưới đây (mỗi câu tối đa 2.0 điểm, bước nhảy 0.5 hoặc 1.0 hoặc 2.0):
- Đánh giá dựa trên: giữ đúng nghĩa câu gốc, ngữ pháp đúng, từ vựng phù hợp, không sai chính tả (bỏ qua lỗi dư dấu cách thừa).
- Không bắt buộc trùng y hệt từ ngữ hoặc cấu trúc gợi ý nếu thí sinh dùng cách viết khác nhưng vẫn đúng nghĩa, đúng ngữ pháp, đúng từ vựng và không sai chính tả.
- Nếu câu có lỗi chính tả, sai từ vựng hoặc sai ngữ pháp thì trừ điểm tương ứng và nêu rõ lỗi nào. Nếu bỏ trống thì cho 0.0 điểm.

Danh sách câu hỏi:
${JSON.stringify(payloadQuestions, null, 2)}

Trả về JSON thuần (không markdown) theo cấu trúc:
{
  "results": [
    {
      "number": number,
      "score": number,
      "isCorrect": boolean,
      "reason": "nhận xét ngắn gọn về nghĩa, ngữ pháp, từ vựng và chính tả"
    }
  ]
}`;

    try {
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

      if (res.ok) {
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
        const parsed = JSON.parse(rawText);
        if (Array.isArray(parsed?.results) && parsed.results.length > 0) {
          let totalPts = 0;
          let fullCount = 0;
          const items = payloadQuestions.map((pq, idx) => {
            const matched =
              parsed.results.find((r) => Number(r?.number) === Number(pq.number)) ||
              parsed.results[idx] ||
              {};
            const score = !pq.userAnswer ? 0 : roundHalf(matched.score, 2.0);
            const isCorrect = score >= 1.5 || Boolean(matched.isCorrect && score > 0);
            if (score >= 2.0) fullCount += 1;
            totalPts += score;

            return {
              number: pq.number,
              sourceSentence: pq.sourceSentence,
              userAnswer: pq.userAnswer || "(Chưa điền)",
              expectedAnswer: pq.referenceAnswer || "Cách diễn đạt đúng ngữ pháp, từ vựng & chính tả",
              score,
              maxScore: 2.0,
              isCorrect,
              reason:
                matched.reason ||
                (score > 0
                  ? "Đúng nghĩa, ngữ pháp, từ vựng và không sai chính tả."
                  : "Chưa đạt yêu cầu về nghĩa, ngữ pháp, từ vựng hoặc chính tả."),
            };
          });

          return {
            items,
            score: roundHalf(totalPts, 10.0),
            correctCount: fullCount,
          };
        }
      }
    } catch {
      // rơi xuống chấm dự phòng bên dưới
    }
  }

  let fallbackPts = 0;
  let fallbackFull = 0;
  const items = payloadQuestions.map((pq) => {
    const userNorm = normalizeText(pq.userAnswer);
    const validList = [pq.referenceAnswer, ...(pq.acceptedAnswers || [])]
      .filter(Boolean)
      .map(normalizeText);
    const exactMatch = Boolean(userNorm) && validList.includes(userNorm);
    const score = exactMatch ? 2.0 : pq.userAnswer ? 1.0 : 0.0;
    if (score >= 2.0) fallbackFull += 1;
    fallbackPts += score;

    return {
      number: pq.number,
      sourceSentence: pq.sourceSentence,
      userAnswer: pq.userAnswer || "(Chưa điền)",
      expectedAnswer: pq.referenceAnswer || "Cách viết đúng ngữ pháp, từ vựng & chính tả",
      score,
      maxScore: 2.0,
      isCorrect: score >= 1.0,
      reason: !pq.userAnswer
        ? "Bỏ trống đáp án nên đạt 0.0đ."
        : exactMatch
        ? "Khớp đáp án chuẩn, đúng ngữ pháp và chính tả."
        : `Chấm linh hoạt dự phòng (1.0đ) — đối chiếu gợi ý: "${pq.referenceAnswer}".`,
    };
  });

  return {
    items,
    score: roundHalf(fallbackPts, 10.0),
    correctCount: fallbackFull,
  };
}

async function gradeWritingPart2Email({ essayPart, essayText, wordCount, apiKey }) {
  if (!essayText || essayText.trim().length === 0) {
    return {
      score: 0.0,
      criteria: [
        { name: "Hoàn thành yêu cầu & đủ ý bắt buộc", score: 0, max: 5.0, reason: "Chưa làm bài email." },
        { name: "Độ dài từ (35-45 từ) & bố cục email", score: 0, max: 4.0, reason: "Chưa làm bài email." },
        { name: "Từ vựng & cách diễn đạt B1", score: 0, max: 5.5, reason: "Chưa làm bài email." },
        { name: "Ngữ pháp, chính tả & dấu câu", score: 0, max: 5.5, reason: "Chưa làm bài email." },
      ],
      feedback: "Thí sinh chưa viết email Part 2 nên đạt 0.0/20.0 điểm.",
    };
  }

  const c2Default = wordCount >= 35 && wordCount <= 45 ? 3.5 : wordCount >= 20 ? 2.5 : 1.5;
  const fallbackCriteria = [
    {
      name: "Hoàn thành yêu cầu & đủ ý bắt buộc",
      score: 3.5,
      max: 5.0,
      reason: "Đã có bài viết hoàn chỉnh; chấm dự phòng khi AI không phản hồi.",
    },
    {
      name: "Độ dài từ (35-45 từ) & bố cục email",
      score: c2Default,
      max: 4.0,
      reason: `Bài viết dài ${wordCount} từ (mục tiêu 35–45 từ).`,
    },
    {
      name: "Từ vựng & cách diễn đạt B1",
      score: 3.5,
      max: 5.5,
      reason: "Diễn đạt ở mức cơ bản/B1; chấm dự phòng khi AI không phản hồi.",
    },
    {
      name: "Ngữ pháp, chính tả & dấu câu",
      score: 3.5,
      max: 5.5,
      reason: "Đã ghi nhận bài viết; chấm dự phòng khi AI không phản hồi.",
    },
  ];
  const fallbackScore = roundHalf(
    fallbackCriteria.reduce((acc, item) => acc + item.score, 0),
    20.0
  );

  if (apiKey) {
    const prompt = `Bạn là giám khảo chấm thi B1 NNKC. Chấm bài viết email ngắn (mục tiêu 35-45 từ) trên thang điểm tối đa 20.0 (bước nhảy 0.5), chia 4 tiêu chí:
1) taskAchievement (tối đa 5.0): đáp ứng đủ các ý đề bài
2) lengthAndFormat (tối đa 4.0): độ dài sát 35-45 từ và bố cục thư
3) vocabulary (tối đa 5.5): từ vựng B1, không sai chính tả
4) grammarAndMechanics (tối đa 5.5): ngữ pháp, chính tả, dấu câu

Đề bài: ${essayPart?.question?.context || ""} ${essayPart?.question?.prompt || ""}
Các ý bắt buộc: ${(essayPart?.question?.bullets || []).join("; ")}
Số từ: ${wordCount} từ.
Bài viết:
"""
${essayText}
"""
Trả về JSON thuần (không markdown):
{
  "taskAchievement": {"score": number, "reason": "lý do cụ thể"},
  "lengthAndFormat": {"score": number, "reason": "lý do cụ thể"},
  "vocabulary": {"score": number, "reason": "lý do cụ thể"},
  "grammarAndMechanics": {"score": number, "reason": "lý do cụ thể"},
  "overallReason": "lý do tổng quát mức điểm"
}`;

    try {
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

      if (res.ok) {
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
        const parsed = JSON.parse(rawText);

        const c1 = roundHalf(parsed?.taskAchievement?.score, 5.0);
        const c2 = roundHalf(parsed?.lengthAndFormat?.score, 4.0);
        const c3 = roundHalf(parsed?.vocabulary?.score, 5.5);
        const c4 = roundHalf(parsed?.grammarAndMechanics?.score, 5.5);
        const sumScore = roundHalf(c1 + c2 + c3 + c4, 20.0);

        if (sumScore > 0 || parsed?.overallReason) {
          return {
            score: sumScore > 0 ? sumScore : fallbackScore,
            criteria: [
              {
                name: "Hoàn thành yêu cầu & đủ ý bắt buộc",
                score: c1 > 0 ? c1 : 3.5,
                max: 5.0,
                reason: parsed?.taskAchievement?.reason || "Đã đánh giá mức độ đáp ứng yêu cầu đề.",
              },
              {
                name: "Độ dài từ (35-45 từ) & bố cục email",
                score: c2 > 0 ? c2 : c2Default,
                max: 4.0,
                reason: parsed?.lengthAndFormat?.reason || `Bài viết dài ${wordCount} từ.`,
              },
              {
                name: "Từ vựng & cách diễn đạt B1",
                score: c3 > 0 ? c3 : 3.5,
                max: 5.5,
                reason: parsed?.vocabulary?.reason || "Đã đánh giá từ vựng và cách diễn đạt.",
              },
              {
                name: "Ngữ pháp, chính tả & dấu câu",
                score: c4 > 0 ? c4 : 3.5,
                max: 5.5,
                reason: parsed?.grammarAndMechanics?.reason || "Đã đánh giá ngữ pháp và chính tả.",
              },
            ],
            feedback:
              parsed?.overallReason ||
              `Đạt ${(sumScore > 0 ? sumScore : fallbackScore).toFixed(1)}/20.0 điểm (${wordCount} từ).`,
          };
        }
      }
    } catch {
      // dùng fallback bên dưới
    }
  }

  return {
    score: fallbackScore,
    criteria: fallbackCriteria,
    feedback: `Đạt ${fallbackScore.toFixed(1)}/20.0 điểm (${wordCount} từ — chấm dự phòng do kết nối AI gián đoạn).`,
  };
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

    try {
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

      if (res.ok) {
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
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
      }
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
        detail: "Chấm theo thời lượng nói (chưa gắn GEMINI_API_KEY hoặc AI gián đoạn).",
      },
      { label: "Độ trôi chảy & thời lượng nói", detail: `Thời lượng ghi âm: ${sec} giây.` },
      {
        label: "Từ vựng, ngữ pháp & phát âm",
        detail: "Cần GEMINI_API_KEY hợp lệ để AI nghe phát âm và từ vựng trực tiếp.",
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

    // 3. Writing Part 1: 5 câu x 2.0đ = 10đ (chấm linh hoạt theo nghĩa, ngữ pháp, từ vựng, chính tả)
    const rewritePart = (exam?.sections?.writing || []).find((p) => p.type === "rewrite");
    const w1Questions = rewritePart?.questions || [];
    const {
      items: part1Items,
      score: writingPart1Score,
      correctCount: w1Correct,
    } = await gradeWritingPart1Flexible({
      questions: w1Questions,
      answers: answers || {},
      apiKey,
    });

    // 4. Writing Part 2: tối đa 20đ + 4 tiêu chí
    const essayPart = (exam?.sections?.writing || []).find((p) => p.type === "essay");
    const essayId = essayPart?.question?.id || "w2_q6";
    const essayText = (answers?.[essayId] || "").trim();
    const wordCount = essayText ? essayText.split(/\s+/).length : 0;

    const part2Result = await gradeWritingPart2Email({
      essayPart,
      essayText,
      wordCount,
      apiKey,
    });

    const writingPart2Score = part2Result.score;
    const writingCriteria = part2Result.criteria;
    const writingSummaryReason = part2Result.feedback;
    const writingScore = roundHalf(writingPart1Score + writingPart2Score, 30);

    // 5. Speaking: 2 part x 10đ = 20đ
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
        part1Detail: `${w1Correct}/5 câu đạt tối đa`,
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
