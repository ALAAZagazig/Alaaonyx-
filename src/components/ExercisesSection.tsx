import React, { useState, useEffect } from "react";
import { CheckCircle2, AlertCircle, RefreshCw, Award, HelpCircle, ArrowLeft, ArrowRight, Settings, Sparkles, Check, X, HelpCircle as HelpIcon, FileQuestion, FileDown, Printer } from "lucide-react";
import { motion } from "motion/react";
import { MCQQuestion } from "../types";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

interface ExercisesSectionProps {
  questions: MCQQuestion[];
  summary: string;
  linguisticRules: any[];
  vocabulary: any[];
  beautyPoints: any[];
}

export default function ExercisesSection({
  questions,
  summary,
  linguisticRules,
  vocabulary,
  beautyPoints,
}: ExercisesSectionProps) {
  // Local active questions state, initialized with prop questions
  const [questionsList, setQuestionsList] = useState<MCQQuestion[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [showExplanation, setShowExplanation] = useState<Record<number, boolean>>({});
  const [quizFinished, setQuizFinished] = useState(false);

  // Quiz Creator configuration states
  const [showConfig, setShowConfig] = useState(false);
  const [questionType, setQuestionType] = useState<"mcq" | "boolean" | "mixed">("mixed");
  const [quizFocus, setQuizFocus] = useState<"all" | "grammar" | "vocabulary" | "beauty">("all");
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "advanced">("medium");
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState("");

  // PDF download state
  const [isDownloadingPDF, setIsDownloadingPDF] = useState(false);

  // Sync state when input prop changes
  useEffect(() => {
    if (questions && questions.length > 0) {
      setQuestionsList(questions);
    } else {
      setQuestionsList([]);
    }
    setCurrentQuestionIdx(0);
    setSelectedAnswers({});
    setShowExplanation({});
    setQuizFinished(false);
    setShowConfig(false);
    setGenError("");
  }, [questions]);

  const handleOptionSelect = (option: string) => {
    if (selectedAnswers[currentQuestionIdx] !== undefined) return; // Answered already

    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestionIdx]: option,
    });
    setShowExplanation({
      ...showExplanation,
      [currentQuestionIdx]: true,
    });
  };

  const nextQuestion = () => {
    if (currentQuestionIdx < questionsList.length - 1) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIdx > 0) {
      setCurrentQuestionIdx(currentQuestionIdx - 1);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestionIdx(0);
    setSelectedAnswers({});
    setShowExplanation({});
    setQuizFinished(false);
  };

  const handleGenerateCustomQuiz = async () => {
    setIsGenerating(true);
    setGenError("");
    try {
      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          summary,
          linguisticRules,
          vocabulary,
          beautyPoints,
          questionType,
          focus: quizFocus,
          count: questionCount,
          difficulty,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "فشل توليد الاختبار مخصص بالذكاء الاصطناعي.");
      }

      if (!data || data.length === 0) {
        throw new Error("لم يتم تلقي أسئلة من الذكاء الاصطناعي، يرجى المحاولة مرة أخرى.");
      }

      setQuestionsList(data);
      setCurrentQuestionIdx(0);
      setSelectedAnswers({});
      setShowExplanation({});
      setQuizFinished(false);
      setShowConfig(false);
    } catch (error: any) {
      console.error(error);
      setGenError(error.message || "حدث خطأ غير متوقع أثناء الاتصال بالخادم وتوليد الأسئلة.");
    } finally {
      setIsGenerating(false);
    }
  };

  const calculateScore = () => {
    let score = 0;
    questionsList.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctAnswer) {
        score++;
      }
    });
    return score;
  };

  // PDF Generator using html2canvas & jsPDF
  const handleDownloadPDF = async () => {
    if (questionsList.length === 0) return;
    setIsDownloadingPDF(true);

    try {
      const printableElement = document.getElementById("quiz-pdf-printable-container");
      if (!printableElement) {
        throw new Error("عنصر الطباعة غير موجود في الصفحة.");
      }

      // Briefly scroll element to top or make sure it has proper visibility before rendering
      const canvas = await html2canvas(printableElement, {
        scale: 2, // High DPI for crystal-clear text quality
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#FFFFFF",
        windowWidth: 800,
        logging: false,
      });

      const imgData = canvas.toDataURL("image/jpeg", 0.98);
      
      const pdfWidth = 595.28; // Standard A4 width in pt
      const pdfHeight = 841.89; // Standard A4 height in pt
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "pt",
        format: "a4",
      });

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight, undefined, "FAST");
      heightLeft -= pdfHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight, undefined, "FAST");
        heightLeft -= pdfHeight;
      }

      const diffLabel = 
        difficulty === "easy" ? "سهل" : 
        difficulty === "advanced" ? "متقدم" : "متوسط";
      
      pdf.save(`اختبار_اللغة_العربية_${diffLabel}_${Date.now()}.pdf`);
    } catch (error: any) {
      console.error("Failed to generate PDF:", error);
      alert("عذراً، فشل تصدير الملف كـ PDF. يرجى التأكد من اكتمال تحميل الصفحة وإعادة المحاولة.");
    } finally {
      setIsDownloadingPDF(false);
    }
  };

  if (isGenerating) {
    return (
      <div className="bg-white p-12 rounded-[32px] border border-natural-border shadow-xs text-center flex flex-col items-center justify-center min-h-[400px]">
        <div className="relative w-16 h-16 mb-6">
          <div className="absolute inset-0 rounded-full border-4 border-[#FAF9F6] border-t-[#5A5A40] animate-spin"></div>
          <div className="absolute inset-2 rounded-full border-4 border-[#FAF9F6] border-b-[#8B7E66] animate-spin duration-1000"></div>
        </div>
        <Sparkles className="w-8 h-8 text-[#8B7E66] animate-pulse mb-3" />
        <h3 className="text-lg font-bold text-[#5A5A40] font-serif">جاري نسج أسئلة اختبارك المخصص...</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mt-2 leading-relaxed">
          يقوم المعلم الذكي بفحص معطيات الدرس وقواعد النحو وجماليات البيان لصياغة أسئلة تقييمية تفاعلية بذكاء واحترافية وفق المستوى المطلوب.
        </p>
      </div>
    );
  }

  if (questionsList.length === 0) {
    return (
      <div className="bg-white rounded-[32px] border border-natural-border p-12 text-center flex flex-col items-center justify-center min-h-[350px]">
        <div className="w-16 h-16 bg-[#FAF9F6] border border-natural-border rounded-2xl flex items-center justify-center mb-4 text-[#A0937D]">
          <FileQuestion className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-natural-olive font-serif mb-1">لا توجد أسئلة نشطة</h3>
        <p className="text-xs text-natural-muted max-w-xs mx-auto mb-6">
          يرجى تحليل مستند أو إدخال نص أولاً لتوليد الأسئلة، أو البدء بإنشاء اختبار مخصص بالذكاء الاصطناعي الآن.
        </p>
        <button
          type="button"
          onClick={() => setShowConfig(true)}
          className="px-5 py-2.5 bg-natural-olive text-white font-bold text-xs rounded-xl hover:bg-natural-olive/95 transition-all flex items-center gap-2 cursor-pointer shadow-xs"
        >
          <Settings className="w-4 h-4" />
          <span>توليد اختبار مخصص بالذكاء الاصطناعي</span>
        </button>
      </div>
    );
  }

  const currentQuestion = questionsList[currentQuestionIdx];
  const selectedAnswer = selectedAnswers[currentQuestionIdx];
  const isAnswered = selectedAnswer !== undefined;
  const isCorrect = isAnswered && selectedAnswer === currentQuestion.correctAnswer;
  const arabicLetters = ["أ", "ب", "ج", "د"];

  // Detect True/False question based on options being exactly ["صواب", "خطأ"] or similar
  const isTrueFalseQuestion = currentQuestion.options.length === 2 && 
    (currentQuestion.options.includes("صواب") || currentQuestion.options.includes("صح")) &&
    currentQuestion.options.includes("خطأ");

  const focusLabel = 
    quizFocus === "grammar" ? "القواعد النحوية والإعراب" :
    quizFocus === "vocabulary" ? "معاني المفردات واللغويات" :
    quizFocus === "beauty" ? "مواطن الجمال والبلاغة" : "شامل لجميع المحاور";

  const difficultyLabel = 
    difficulty === "easy" ? "سهل ومباشر" :
    difficulty === "advanced" ? "متقدم ومتعمق (للمتميزين)" : "متوسط الصعوبة";

  return (
    <div className="space-y-6" id="exercises-section">
      <div className="bg-white p-6 rounded-[32px] border border-natural-border shadow-xs">
        {/* Main Header with control toggle */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-natural-border/60 pb-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-natural-olive/15 rounded-xl flex items-center justify-center text-natural-olive font-extrabold text-xl">
              ✍️
            </div>
            <div>
              <h3 className="text-xl font-bold text-natural-olive">الأسئلة والتدريبات التفاعلية</h3>
              <p className="text-natural-muted text-xs mt-0.5">اختبر مدى فهمك واستيعابك للدرس مع إظهار فوري للتصحيح والتعليل التعليمي</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-end xl:self-auto">
            {!quizFinished && (
              <div className="text-xs font-bold text-natural-sand bg-natural-bg/50 border border-natural-border px-3 py-1.5 rounded-full">
                السؤال {currentQuestionIdx + 1} من {questionsList.length}
              </div>
            )}

            {/* NEW: Download printable PDF button */}
            <button
              type="button"
              disabled={isDownloadingPDF}
              onClick={handleDownloadPDF}
              className={`px-3 py-1.5 text-xs font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer border ${
                isDownloadingPDF 
                  ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
                  : "bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200"
              }`}
              title="تحميل ورقة الاختبار كاملة مع الإجابات بصيغة PDF للطباعة وحلها ورقياً"
            >
              {isDownloadingPDF ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>جاري توليد الـ PDF...</span>
                </>
              ) : (
                <>
                  <FileDown className="w-3.5 h-3.5" />
                  <span>تحميل الاختبار كـ PDF 📄</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowConfig(!showConfig);
                setGenError("");
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer border ${
                showConfig
                  ? "bg-rose-50 border-rose-200 text-rose-700"
                  : "bg-[#FAF9F6] border-natural-border text-natural-sand hover:text-natural-olive hover:border-natural-olive"
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>{showConfig ? "إغلاق الإعدادات" : "إنشاء اختبار مخصص"}</span>
            </button>
          </div>
        </div>

        {/* Configuration Panel */}
        {showConfig && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="mb-8 p-6 bg-[#FAF9F6] rounded-2xl border border-natural-border/80 space-y-5 overflow-hidden"
          >
            <div className="flex items-center gap-2 border-b border-natural-border/40 pb-2">
              <Sparkles className="w-4 h-4 text-natural-sand" />
              <h4 className="text-sm font-bold text-natural-olive font-serif">لوحة إعداد اختبار مخصص ذكي</h4>
            </div>

            {genError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl p-3 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{genError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Question Type */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-natural-sand block">نوع الأسئلة المطلوبة:</label>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => setQuestionType("mixed")}
                    className={`p-2.5 rounded-xl border text-right text-xs font-bold transition-all cursor-pointer ${
                      questionType === "mixed"
                        ? "bg-natural-olive border-natural-olive text-white"
                        : "bg-white border-natural-border/60 text-natural-text hover:bg-natural-bg/20"
                    }`}
                  >
                    📝 مزيج (اختيار + صواب/خطأ)
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuestionType("mcq")}
                    className={`p-2.5 rounded-xl border text-right text-xs font-bold transition-all cursor-pointer ${
                      questionType === "mcq"
                        ? "bg-natural-olive border-natural-olive text-white"
                        : "bg-white border-natural-border/60 text-natural-text hover:bg-natural-bg/20"
                    }`}
                  >
                    🔘 اختيار من متعدد فقط
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuestionType("boolean")}
                    className={`p-2.5 rounded-xl border text-right text-xs font-bold transition-all cursor-pointer ${
                      questionType === "boolean"
                        ? "bg-natural-olive border-natural-olive text-white"
                        : "bg-white border-natural-border/60 text-natural-text hover:bg-natural-bg/20"
                    }`}
                  >
                    ✔️ صواب وخطأ فقط
                  </button>
                </div>
              </div>

              {/* Quiz Focus */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-natural-sand block">موضوع وتركيز الاختبار:</label>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => setQuizFocus("all")}
                    className={`p-2.5 rounded-xl border text-right text-xs font-bold transition-all cursor-pointer ${
                      quizFocus === "all"
                        ? "bg-natural-olive border-natural-olive text-white"
                        : "bg-white border-natural-border/60 text-natural-text hover:bg-natural-bg/20"
                    }`}
                  >
                    📚 شامل لجميع عناصر الدرس
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuizFocus("grammar")}
                    className={`p-2.5 rounded-xl border text-right text-xs font-bold transition-all cursor-pointer ${
                      quizFocus === "grammar"
                        ? "bg-natural-olive border-natural-olive text-white"
                        : "bg-white border-natural-border/60 text-natural-text hover:bg-natural-bg/20"
                    }`}
                  >
                    ⚖️ القواعد النحوية والإعراب
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuizFocus("vocabulary")}
                    className={`p-2.5 rounded-xl border text-right text-xs font-bold transition-all cursor-pointer ${
                      quizFocus === "vocabulary"
                        ? "bg-natural-olive border-natural-olive text-white"
                        : "bg-white border-natural-border/60 text-natural-text hover:bg-natural-bg/20"
                    }`}
                  >
                    📖 معاني المفردات واللغويات
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuizFocus("beauty")}
                    className={`p-2.5 rounded-xl border text-right text-xs font-bold transition-all cursor-pointer ${
                      quizFocus === "beauty"
                        ? "bg-natural-olive border-natural-olive text-white"
                        : "bg-white border-natural-border/60 text-natural-text hover:bg-natural-bg/20"
                    }`}
                  >
                    🎨 مواطن الجمال والبلاغة
                  </button>
                </div>
              </div>

              {/* Question Count */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-natural-sand block">عدد الأسئلة المطلوبة:</label>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => setQuestionCount(3)}
                    className={`p-2.5 rounded-xl border text-right text-xs font-bold transition-all cursor-pointer ${
                      questionCount === 3
                        ? "bg-natural-olive border-natural-olive text-white"
                        : "bg-white border-natural-border/60 text-natural-text hover:bg-natural-bg/20"
                    }`}
                  >
                    ⚡ 3 أسئلة (اختبار سريع)
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuestionCount(5)}
                    className={`p-2.5 rounded-xl border text-right text-xs font-bold transition-all cursor-pointer ${
                      questionCount === 5
                        ? "bg-natural-olive border-natural-olive text-white"
                        : "bg-[#FAF9F6] border-natural-border/60 text-natural-text hover:bg-natural-bg/20"
                    }`}
                  >
                    📐 5 أسئلة (اختبار قياسي)
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuestionCount(10)}
                    className={`p-2.5 rounded-xl border text-right text-xs font-bold transition-all cursor-pointer ${
                      questionCount === 10
                        ? "bg-natural-olive border-natural-olive text-white"
                        : "bg-[#FAF9F6] border-natural-border/60 text-natural-text hover:bg-natural-bg/20"
                    }`}
                  >
                    🏆 10 أسئلة (تحدي شامل)
                  </button>
                </div>
              </div>

              {/* Difficulty Level */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-natural-sand block">مستوى صعوبة الأسئلة:</label>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => setDifficulty("easy")}
                    className={`p-2.5 rounded-xl border text-right text-xs font-bold transition-all cursor-pointer ${
                      difficulty === "easy"
                        ? "bg-natural-olive border-natural-olive text-white"
                        : "bg-white border-natural-border/60 text-natural-text hover:bg-natural-bg/20"
                    }`}
                  >
                    🟢 سهل ومباشر
                  </button>
                  <button
                    type="button"
                    onClick={() => setDifficulty("medium")}
                    className={`p-2.5 rounded-xl border text-right text-xs font-bold transition-all cursor-pointer ${
                      difficulty === "medium"
                        ? "bg-natural-olive border-natural-olive text-white"
                        : "bg-white border-natural-border/60 text-natural-text hover:bg-natural-bg/20"
                    }`}
                  >
                    🟡 متوسط الصعوبة
                  </button>
                  <button
                    type="button"
                    onClick={() => setDifficulty("advanced")}
                    className={`p-2.5 rounded-xl border text-right text-xs font-bold transition-all cursor-pointer ${
                      difficulty === "advanced"
                        ? "bg-natural-olive border-natural-olive text-white"
                        : "bg-white border-natural-border/60 text-natural-text hover:bg-natural-bg/20"
                    }`}
                  >
                    🔴 متقدم ومتعمق
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={handleGenerateCustomQuiz}
                className="w-full sm:w-auto px-6 py-3 bg-natural-olive hover:bg-natural-olive/90 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-amber-200" />
                <span>إنشاء وتوليد الاختبار بالذكاء الاصطناعي الآن</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* Quiz Body */}
        {!quizFinished ? (
          <div className="space-y-6">
            {/* Question Text */}
            <div className="bg-[#FAF9F6] border border-natural-border/40 rounded-2xl p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 h-1 bg-natural-sand/20" style={{ width: `${((currentQuestionIdx + 1) / questionsList.length) * 100}%` }}></div>
              <h4 className="text-base md:text-lg font-bold text-natural-text font-serif leading-relaxed text-right flex gap-3">
                <HelpCircle className="w-6 h-6 text-natural-sand shrink-0 mt-0.5" />
                <span>{currentQuestion.question}</span>
              </h4>
              <div className="flex flex-wrap gap-2 mt-3">
                {isTrueFalseQuestion && (
                  <span className="inline-block px-2.5 py-1 text-[10px] font-black tracking-wider bg-amber-50 text-amber-800 border border-amber-200/60 rounded-md">
                    سؤال صواب أو خطأ ✔️❌
                  </span>
                )}
                <span className="inline-block px-2.5 py-1 text-[10px] font-bold tracking-wider bg-slate-100 text-slate-700 border border-slate-200 rounded-md">
                  المستوى: {difficulty === "easy" ? "🟢 سهل" : difficulty === "advanced" ? "🔴 متقدم" : "🟡 متوسط"}
                </span>
              </div>
            </div>

            {/* Options */}
            <div className={`grid grid-cols-1 ${isTrueFalseQuestion ? "sm:grid-cols-2" : "md:grid-cols-2"} gap-4`}>
              {currentQuestion.options.map((option, idx) => {
                const isThisOptionSelected = selectedAnswer === option;
                const isThisOptionCorrect = currentQuestion.correctAnswer === option;

                let optionStyle = "border-natural-border bg-white hover:bg-natural-bg/10 text-natural-text";
                if (isAnswered) {
                  if (isThisOptionCorrect) {
                    optionStyle = "border-emerald-600 bg-emerald-50 text-emerald-950 font-bold shadow-xs";
                  } else if (isThisOptionSelected) {
                    optionStyle = "border-rose-300 bg-rose-50 text-rose-950 font-bold";
                  } else {
                    optionStyle = "border-natural-border/30 bg-white opacity-60 text-natural-text/70";
                  }
                } else {
                  // Custom hovering effects for true/false buttons specifically
                  if (isTrueFalseQuestion) {
                    if (option === "صواب") {
                      optionStyle = "border-natural-border bg-white hover:border-emerald-200 hover:bg-emerald-50/10 text-natural-text";
                    } else if (option === "خطأ") {
                      optionStyle = "border-natural-border bg-white hover:border-rose-200 hover:bg-rose-50/10 text-natural-text";
                    }
                  }
                }

                // Custom icon indicators
                let iconNode = (
                  <span className="w-5 h-5 rounded-full border border-natural-border flex items-center justify-center text-[10px] font-bold shrink-0 bg-white text-natural-sand">
                    {arabicLetters[idx] || (idx + 1)}
                  </span>
                );

                if (isTrueFalseQuestion) {
                  if (option === "صواب") {
                    iconNode = (
                      <span className="w-5 h-5 rounded-full border border-emerald-300 flex items-center justify-center text-emerald-600 shrink-0 bg-emerald-50">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    );
                  } else if (option === "خطأ") {
                    iconNode = (
                      <span className="w-5 h-5 rounded-full border-rose-300 flex items-center justify-center text-rose-600 shrink-0 bg-rose-50">
                        <X className="w-3.5 h-3.5" />
                      </span>
                    );
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleOptionSelect(option)}
                    className={`w-full p-4 rounded-xl border text-right text-sm font-medium transition-all duration-200 cursor-pointer ${optionStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      {iconNode}
                      <span className="flex-1 font-sans">{option}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Answer feedback & Explanation (Immediate Feedback) */}
            {isAnswered && showExplanation[currentQuestionIdx] && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl p-5 border ${
                  isCorrect
                    ? "bg-emerald-50/50 border-emerald-200 text-emerald-900"
                    : "bg-amber-50/50 border-amber-200 text-amber-900"
                }`}
              >
                <div className="flex items-center gap-2.5 mb-2 font-bold text-sm">
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      <span>إجابة صحيحة! أحسنت صنعاً وتفوقاً.</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                      <span>إجابة غير دقيقة. الإجابة الصحيحة هي: "{currentQuestion.correctAnswer}"</span>
                    </>
                  )}
                </div>
                <p className="text-xs md:text-sm leading-relaxed mt-2 pl-2">
                  <span className="font-bold underline text-natural-olive">التعليل والشرح اللغوي:</span> {currentQuestion.explanation}
                </p>
              </motion.div>
            )}

            {/* Navigation buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-natural-border/40">
              <button
                type="button"
                onClick={prevQuestion}
                disabled={currentQuestionIdx === 0}
                className="px-4 py-2 text-xs font-bold text-natural-text border border-natural-border rounded-xl hover:bg-[#FAF9F6] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
                <span>السابق</span>
              </button>

              <button
                type="button"
                onClick={nextQuestion}
                disabled={!isAnswered}
                className={`px-5 py-2 text-xs font-bold rounded-xl flex items-center gap-2 cursor-pointer ${
                  !isAnswered
                    ? "bg-natural-sand/40 text-white cursor-not-allowed"
                    : "bg-natural-olive text-white hover:bg-natural-olive/90"
                }`}
              >
                <span>{currentQuestionIdx === questionsList.length - 1 ? "إنهاء الاختبار والنتيجة" : "السؤال التالي"}</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          /* Finished Quiz Screen */
          <div className="text-center py-10 space-y-6">
            <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto text-amber-500 border border-amber-200 shadow-xs">
              <Award className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h4 className="text-2xl font-black text-natural-olive font-serif">تهانينا! لقد أتممت الاختبار بنجاح</h4>
              <p className="text-sm text-natural-muted">
                لقد أجبت بشكل صحيح على <span className="font-bold text-emerald-600 text-lg">{calculateScore()}</span> أسئلة من أصل <span className="font-bold text-natural-olive text-lg">{questionsList.length}</span> أسئلة.
              </p>
            </div>

            {/* Score interpretation */}
            <div className="max-w-md mx-auto p-4 bg-[#FAF9F6] border border-natural-border/60 rounded-xl text-sm text-natural-text leading-relaxed">
              {calculateScore() === questionsList.length ? (
                <span>ما شاء الله! أنت عبقري لغة عربية متمكن ومبدع تماماً. استمر بهذا المستوى الباهر! 🌟</span>
              ) : calculateScore() >= questionsList.length / 2 ? (
                <span>عمل ممتاز! لديك فهم جيد جداً للدرس وقواعده، وقراءتك الدقيقة للتعليلات المرفقة ستوصلك للإتقان التام. 👍</span>
              ) : (
                <span>بداية جيدة! لغتنا الجميلة غنية وعميقة؛ ننصحك بمراجعة تلخيص الدرس والكلمات الصعبة ثم إعادة المحاولة لرفع مستواك. 📚</span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <button
                type="button"
                onClick={resetQuiz}
                className="w-full sm:w-auto px-6 py-3 bg-[#FAF9F6] border border-natural-border text-natural-olive font-bold text-xs rounded-xl hover:bg-white transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>إعادة نفس الاختبار</span>
              </button>

              <button
                type="button"
                disabled={isDownloadingPDF}
                onClick={handleDownloadPDF}
                className="w-full sm:w-auto px-6 py-3 bg-emerald-600 text-white font-bold text-xs rounded-xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <FileDown className="w-4 h-4" />
                <span>تحميل نسخة PDF للطباعة الورقية 📄</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowConfig(true);
                  setGenError("");
                }}
                className="w-full sm:w-auto px-6 py-3 bg-natural-olive text-white font-bold text-xs rounded-xl hover:bg-natural-olive/90 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Settings className="w-4 h-4" />
                <span>تخصيص وإنشاء اختبار جديد بالكامل</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
          HIDDEN PRINTABLE CONTAINER - Caputured dynamically via html2canvas to PDF
          ========================================================================= */}
      <div
        id="quiz-pdf-printable-container"
        className="bg-white p-12 text-slate-800 font-sans"
        style={{
          position: "absolute",
          left: "-9999px",
          top: "-9999px",
          width: "820px",
          direction: "rtl",
        }}
      >
        {/* Border Frame */}
        <div className="border-[3px] border-[#5A5A40] p-8 rounded-[24px] space-y-8 bg-white">
          {/* Header */}
          <div className="border-b-2 border-dashed border-[#5A5A40]/40 pb-6 text-center space-y-2 relative">
            <div className="text-right text-[10px] font-bold text-slate-400 absolute top-0 right-0">
              مشكاة علاء مختار التعليمية الذكية
            </div>
            <div className="text-left text-[10px] font-bold text-slate-400 absolute top-0 left-0">
              مُستخرج بواسطة الذكاء الاصطناعي
            </div>
            
            <h1 className="text-2xl font-extrabold text-[#5A5A40] tracking-wide" style={{ fontFamily: "Amiri, Cairo, serif" }}>
              🕌 مشكاة علاء مختار للغة العربية والآداب 🕌
            </h1>
            <p className="text-sm font-semibold text-slate-600">
              ورقة عمل واختبار قياسي شامل لمستند مصادر المعرفة المُرفق
            </p>
          </div>

          {/* Student Fields */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs font-bold text-slate-700">
            <div className="space-y-3">
              <div>اسم الطالب/الطالبة: ..............................................................</div>
              <div>المدرسة/الصف: ..............................................................</div>
            </div>
            <div className="space-y-3">
              <div>التاريخ: ...........................................</div>
              <div>الدرجة الكلية: ..................... / {questionsList.length}</div>
            </div>
          </div>

          {/* Specifications Tag */}
          <div className="flex items-center justify-between text-[11px] bg-[#FAF9F6] border border-[#E5D3B3] px-4 py-2 rounded-lg text-[#5A5A40] font-bold">
            <span>🎯 موضوع التركيز: {focusLabel}</span>
            <span>📊 مستوى الصعوبة: {difficultyLabel}</span>
            <span>📝 عدد الأسئلة: {questionsList.length}</span>
          </div>

          <div className="space-y-6 pt-2">
            <h3 className="text-sm font-bold text-[#5A5A40] border-b border-[#5A5A40]/20 pb-1.5">
              أولاً: أجب عن الأسئلة التالية بوضع علامة (✓) داخل الخيار المناسب:
            </h3>

            {/* Questions Loop */}
            {questionsList.map((q, idx) => {
              const isTF = q.options.length === 2 && 
                (q.options.includes("صواب") || q.options.includes("صح")) &&
                q.options.includes("خطأ");

              return (
                <div key={idx} className="space-y-3 p-4 bg-slate-50/40 rounded-xl border border-slate-100 break-inside-avoid">
                  <div className="flex gap-2 text-sm font-extrabold text-slate-800 leading-relaxed">
                    <span className="text-[#5A5A40] shrink-0">س {idx + 1}:</span>
                    <span>{q.question}</span>
                  </div>

                  <div className={`grid ${isTF ? "grid-cols-2" : "grid-cols-2"} gap-3 pl-4 pr-6 pt-1`}>
                    {q.options.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
                        <div className="w-4 h-4 rounded-full border-2 border-slate-400 flex items-center justify-center shrink-0"></div>
                        <span>
                          <strong className="text-slate-400 font-mono ml-1">({arabicLetters[optIdx] || (optIdx + 1)})</strong>
                          {opt}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Answers & Explanations on a clean separated section (detaches nicely for printing) */}
          <div className="pt-8 border-t-2 border-dashed border-[#5A5A40]/30 space-y-6 break-before-page break-inside-avoid">
            <div className="text-center space-y-1">
              <h3 className="text-base font-extrabold text-[#5A5A40] font-serif">
                🗝️ إصدار المعلم - دليل الإجابات النموذجية والتعليل
              </h3>
              <p className="text-[10px] text-slate-500">
                (يستخدم هذا الدليل للمراجعة الذاتية أو بواسطة معلم المادة لتصحيح أوراق العمل)
              </p>
            </div>

            <div className="space-y-5 text-xs text-slate-700">
              {questionsList.map((q, idx) => (
                <div key={idx} className="p-3.5 bg-emerald-50/30 rounded-xl border border-emerald-100/60 space-y-1.5">
                  <div className="flex justify-between font-bold text-slate-800">
                    <span>إجابة السؤال ({idx + 1}):</span>
                    <span className="text-emerald-800 bg-emerald-100/80 px-2.5 py-0.5 rounded-full text-[10px]">
                      {q.correctAnswer}
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-600 pl-1">
                    <strong className="text-slate-700 underline">التعليل والشرح:</strong> {q.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Footer of sheet */}
          <div className="text-center text-[10px] text-slate-400 pt-4 border-t border-slate-100">
            تم الإنشاء بنجاح بواسطة منصة "مشكاة علاء مختار للغة العربية" المدعومة بالذكاء الاصطناعي التوليدي.
          </div>
        </div>
      </div>
    </div>
  );
}
