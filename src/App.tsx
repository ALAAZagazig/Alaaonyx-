import React, { useState } from "react";
import { BookOpen, Sparkles, AlertCircle, Info, Heart, ChevronLeft, ChevronRight, HelpCircle, FileText, Compass, ListTodo, Award, Search, HelpCircle as HelpIcon } from "lucide-react";
import { motion } from "motion/react";
import UploadSection from "./components/UploadSection";
import SummarySection from "./components/SummarySection";
import GrammarSection from "./components/GrammarSection";
import VocabularySection from "./components/VocabularySection";
import BeautySection from "./components/BeautySection";
import ExercisesSection from "./components/ExercisesSection";
import SearchResults from "./components/SearchResults";
import { AnalysisResult } from "./types";

// Pre-loaded high-quality sample data of Ibrahim Touqan's poem "Mawtini" to let the user play with it immediately!
const DEMO_DATA: AnalysisResult = {
  summary: `## قصيدة "موطني" للشاعر إبراهيم طوقان

تعتبر قصيدة **موطني** للشاعر الفلسطيني **إبراهيم طوقان** واحدة من أشهر الأناشيد الوطنية والقصائد الحماسية في الوطن العربي. 

### محاور القصيدة الأساسية:
- **تمجيد الوطن والاعتزاز بمجده الجغرافي والأدبي**: يصور الشاعر موطنه كمنبع دائم للجلال والجمال والسناء والبهاء.
- **شباب الوطن كقوة دافعة**: يصف الشاعر الشباب بأنهم درع الوطن الحصين، المصرّون على الاستقلال والسيادة، والذين يرفضون الذل والعبودية كلياً.
- **تأكيد معاني السيادة والاستقلال**: يشدد الشاعر على تفاؤله وأمله بمستقبل حر كريم وخروج المستعمر لينعم أبناء شعبه بالأمان والرخاء والسلام.`,
  linguisticRules: [
    {
      rule: "أسلوب النداء وغرضه البلاغي",
      explanation: "النداء هو طلب إقبال المنادى أو انتباهه باستخدام أحد حروف النداء مثل (يا). في قوله (موطني)، تم حذف أداة النداء (يا) لقرب المنادى الشديد من قلب الشاعر ووجدانه.",
      examples: [
        {
          sentence: "موطني.. موطني",
          analysis: "موطني: منادى مضاف منصوب وعلامة نصبه الفتحة المقدرة على ما قبل ياء المتكلم، والياء ضمير متصل مبني في محل جر مضاف إليه. حُذفت أداة النداء للدلالة على القرب النفسي والوجداني."
        }
      ]
    },
    {
      rule: "الجملة الاسمية والخبر المقدم والمبتدأ المؤخر",
      explanation: "الأصل في الجملة الاسمية أن تبتدئ بالمبتدأ ثم يليه الخبر. ولكن قد يتقدم الخبر وجوباً أو جوازاً إذا كان شبه جملة (جار ومجرور أو ظرف) والمبتدأ معرفة أو نكرة.",
      examples: [
        {
          sentence: "في رباك الجلال والجمال",
          analysis: "في رباك: في حرف جر، رباك اسم مجرور والجار والمجرور شبه جملة في محل رفع خبر مقدم. الجلال: مبتدأ مؤخر مرفوع وعلامة رفعه الضمة الظاهرة على آخره."
        }
      ]
    },
    {
      rule: "لا النافية للجنس وعملها النحوي",
      explanation: "تعمل لا النافية للجنس عمل (إنّ) وأخواتها، فتنصب المبتدأ ويسمى اسمها، وترفع الخبر ويسمى خبرها، بشرط أن يكون اسمها نكرة، وألا يفصل بينها وبينه فاصل.",
      examples: [
        {
          sentence: "لا نريد ذلنا.. لا نريد",
          analysis: "نريد: فعل مضارع مرفوع، والفاعل مستتر تقديره نحن. الجملة هنا نفي عادي باستخدام (لا) النافية غير العاملة التي تدخل على الفعل المضارع فلا تؤثر في حركته الإعرابية."
        }
      ]
    }
  ],
  vocabulary: [
    {
      word: "الخفّاق",
      meaning: "كثير الحركة والاضطراب والتموج، وهي صيغة مبالغة تدل على حيوية العلم ورفعته الدائمة.",
      context: "رايتك في علّاك.. قاهراً عداك.. خفّاقاً يلوح",
      antonym: "الساكن أو الراكد",
      plural: "خفّاقون"
    },
    {
      word: "السناء والبهاء",
      meaning: "السناء هو الضياء المرتفع والنور الساطع، والبهاء هو الحسن والجمال والرونق البديع.",
      context: "الجلال والجمال.. والسناء والبهاء.. في رباك",
      antonym: "الظلمة والقبح"
    },
    {
      word: "الردى",
      meaning: "الهلاك والموت والفناء.",
      context: "ولا نريد.. أن نموت في الردى.. بل نريد عيشنا المؤبدا",
      antonym: "الحياة والخلود"
    },
    {
      word: "الرُّبى",
      meaning: "جمع رَبْوَة، وهي المكان المرتفع المستوي من الأرض.",
      context: "في رباك.. الجلال والجمال",
      antonym: "الوهاد أو السهول المنخفضة",
      plural: "رُبى ومفردها رَبوة"
    }
  ],
  beautyPoints: [
    {
      phrase: "في رباك الجلال والجمال",
      type: "تقديم وتأخير بلاغي",
      explanation: "تقديم شبه الجملة 'في رباك' على المبتدأ يفيد القصر والتخصيص والتوكيد، أي أن الجلال والجمال مقتصران ومتركزان في ربى هذا الوطن العزيز."
    },
    {
      phrase: "الشباب لم يكلّ.. يبتغي استقلالك",
      type: "استعارة مكنية بليغة",
      explanation: "شبه الشاعر الشباب بجسد مادي لا يتعب ولا يمسه الإعياء لخدمة وطنه، حيث حذف المشبه به وأبقى صفة من صفاته (لم يكلّ) على سبيل الاستعارة المكنية التي تدل على العزم الصلب."
    },
    {
      phrase: "موطني.. موطني",
      type: "تكرار لفظي بلاغي",
      explanation: "تكرار الكلمة يفيد تأكيد شدة التعلق بالوطن، وإثارة حماس المستمعين والتركيز على محور القصيدة الأوحد وهو محبة الموطن والذود عنه."
    }
  ],
  exercises: [
    {
      question: "ما الموقع الإعرابي لكلمة 'الجلال' في الجملة: 'في رباك الجلال والجمال'؟",
      options: [
        "فاعل مرفوع بالضمة",
        "مبتدأ مؤخر مرفوع بالضمة",
        "خبر مرفوع بالضمة",
        "اسم مجرور بالكسرة"
      ],
      correctAnswer: "مبتدأ مؤخر مرفوع بالضمة",
      explanation: "تقدم الخبر 'في رباك' وهو شبه جملة جار ومجرور على المبتدأ المعرفة 'الجلال'، ولذلك تعرب كلمة الجلال مبتدأ مؤخراً مرفوعاً."
    },
    {
      question: "ماذا يقصد الشاعر بلفظة 'الردى' في قصيدته؟",
      options: [
        "المجد العالي والشرف",
        "الموت والهلال والفناء",
        "طريق العودة والتحرر",
        "السهول المنبسطة الواسعة"
      ],
      correctAnswer: "الموت والهلال والفناء",
      explanation: "الردى في اللغة هو الموت والهلاك، وقد أراد الشاعر الإشارة إلى رفض الموت بذل والحرص على العيش العزيز المؤبد للوطن."
    },
    {
      question: "ما الغرض البلاغي من حذف أداة النداء في قوله 'موطني'؟",
      options: [
        "ضيق المساحة الشعرية في الوزن",
        "للدلالة على شدة قرب الوطن من قلب الشاعر ووجدانه",
        "لتعظيم خصوم الأمة وأعدائها",
        "الدلالة على البعد الجغرافي للمنادى"
      ],
      correctAnswer: "للدلالة على شدة قرب الوطن من قلب الشاعر ووجدانه",
      explanation: "يُحذف حرف النداء بلاغةً للدلالة على القرب النفسي والمكاني والوجداني للمنادى من نفس المتكلم."
    },
    {
      question: "ما نوع الصورة الفنية في عبارة 'الشباب لم يكلّ'؟",
      options: [
        "تشبيه بليغ صريح",
        "استعارة مكنية",
        "مجاز مرسل",
        "كناية عن موصوف"
      ],
      correctAnswer: "استعارة مكنية",
      explanation: "شبه الشباب بإنسان لا يصيبه التعب أو الملل، وحذف المشبه به وأبقى شيئاً من لوازمه وهو 'لم يكلّ' على سبيل الاستعارة المكنية."
    },
    {
      question: "ما الفائدة البلاغية من التكرار اللفظي لكلمة 'موطني' في بداية النشيد؟",
      options: [
        "تأكيد محبة الوطن وتوطيد التعلق العاطفي به وإيقاظ الهمم",
        "توضيح القواعد النحوية الصعبة للمتعلم",
        "تجميل السجع الموسيقي الخارجي فقط",
        "تصغير من شأن المنادى"
      ],
      correctAnswer: "تأكيد محبة الوطن وتوطيد التعلق العاطفي به وإيقاظ الهمم",
      explanation: "التكرار من الأساليب البلاغية المتبعة لتثبيت الفكرة وتأكيد شدة التعلق والحب وإيقاظ المشاعر والهمم الوطنية."
    }
  ]
};

export default function App() {
  const [result, setResult] = useState<AnalysisResult | null>(DEMO_DATA);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"summary" | "grammar" | "vocabulary" | "beauty" | "exercises" | "search">("summary");
  const [showDemoNotice, setShowDemoNotice] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const handleAnalyze = async (payload: {
    fileBase64?: string;
    fileType?: string;
    fileName?: string;
    textFallback?: string;
    startPage?: number;
    endPage?: number;
  }) => {
    setIsLoading(true);
    setErrorMessage("");
    setShowDemoNotice(false);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "فشل تحليل المستند من قبل الذكاء الاصطناعي.");
      }

      setResult(data);
      setActiveTab("summary"); // default back to summary
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error.message || "حدث خطأ غير متوقع أثناء الاتصال بالخادم.");
    } finally {
      setIsLoading(false);
    }
  };

  const loadDemo = () => {
    setResult(DEMO_DATA);
    setActiveTab("summary");
    setErrorMessage("");
    setShowDemoNotice(true);
  };

  return (
    <div className="bg-[#FDFCF0] min-h-screen flex flex-col font-sans text-[#3A3530] selection:bg-[#E5D3B3] selection:text-[#3A3530]" dir="rtl">
      {/* Header */}
      <header className="h-20 border-b border-[#E5D3B3] flex items-center justify-between px-6 md:px-10 bg-white/50 backdrop-blur-md sticky top-0 z-40">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 bg-[#5A5A40] rounded-full flex items-center justify-center text-white font-serif font-bold text-lg shadow-sm">
            م
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black text-[#5A5A40] font-serif tracking-wide">مِشْكَاةُ عَلَاء مُخْتَار لِلُّغَةِ الْعَرَبِيَّةِ</h1>
            <p className="text-[10px] text-slate-500 font-medium font-sans">لتيسير نصوص وقواعد اللغة العربية بالذكاء الاصطناعي</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button
            onClick={loadDemo}
            className="text-xs font-bold text-[#5A5A40] border border-[#E5D3B3] px-3.5 py-1.5 rounded-full hover:bg-white bg-[#FDFCF0]/80 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>عرض مثال توضيحي</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Right column: Form and configurations */}
        <aside className="lg:col-span-4 flex flex-col gap-6">
          <UploadSection onAnalyze={handleAnalyze} isLoading={isLoading} />

          {/* System status & Help information card */}
          <div className="bg-[#FAF9F6] p-5 rounded-2xl border border-[#E5D3B3] space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#8B7E66] flex items-center gap-2">
              <Info className="w-4 h-4 text-[#A0937D]" />
              <span>دليل الاستخدام السريع</span>
            </h4>
            <ul className="text-xs space-y-2.5 text-[#6B6358] leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#5A5A40] mt-1.5"></span>
                <span>ارفع أي ملف للدرس أو الدرس كاملاً (PDF، صور صفحات الكتاب، ملفات نصوص).</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#5A5A40] mt-1.5"></span>
                <span>حدد نطاق الصفحات (مثلاً: من صفحة 12 إلى 15) ليركز الذكاء الاصطناعي عليها تماماً.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#5A5A40] mt-1.5"></span>
                <span>إذا لم يكن لديك ملف، الصق نص الدرس مباشرة في الحقل المخصص.</span>
              </li>
            </ul>

            <div className="pt-2 border-t border-[#E5D3B3]/40 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-[11px] font-bold text-[#5A5A40]">الذكاء الاصطناعي (Gemini 3.5) نشط</span>
              </div>
              <span className="text-[10px] text-slate-400">v2.4</span>
            </div>
          </div>
        </aside>

        {/* Left column: Results */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {errorMessage && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-5 flex items-start gap-3.5">
              <AlertCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-base">حدث خطأ أثناء تيسير المحتوى</h4>
                <p className="text-sm mt-1 leading-relaxed">{errorMessage}</p>
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="flex-1 bg-white rounded-[40px] border border-[#E5D3B3] p-12 text-center flex flex-col items-center justify-center min-h-[450px]">
              <div className="relative w-20 h-20 mb-6">
                <div className="absolute inset-0 rounded-full border-4 border-[#FAF9F6] border-t-[#5A5A40] animate-spin"></div>
                <div className="absolute inset-2.5 rounded-full border-4 border-[#FAF9F6] border-b-[#8B7E66] animate-spin duration-1000"></div>
              </div>
              <h3 className="text-xl font-bold text-[#5A5A40] font-serif">جاري الغوص في درر لغتنا العربية...</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-2.5 leading-relaxed">
                نقوم الآن بقراءة وتلخيص النص، واستخراج القواعد النحوية مع إعرابها، وتبيان مواطن البلاغة وسحر البيان، وتوليد تدريبات تفاعلية لك.
              </p>
            </div>
          ) : result ? (
            <div className="flex-1 flex flex-col gap-6">
              {/* Advanced Search Bar */}
              <div className="bg-white p-4 rounded-3xl border border-[#E5D3B3] shadow-xs flex flex-col sm:flex-row items-center gap-3">
                <div className="flex items-center gap-2 text-[#5A5A40] shrink-0 font-bold text-sm">
                  <Search className="w-4 h-4 text-[#A0937D]" />
                  <span>البحث المتقدم:</span>
                </div>
                <div className="relative flex-1 w-full">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSearchQuery(val);
                      if (val.trim()) {
                        setActiveTab("search");
                      } else {
                        setActiveTab("summary");
                      }
                    }}
                    placeholder="ابحث عن كلمة، قاعدة نحوية، مفردة لغوية، أو موطن جمال..."
                    className="w-full bg-[#FAF9F6] border border-[#E5D3B3] rounded-2xl py-2 px-4 text-sm focus:outline-none focus:ring-1 focus:ring-[#5A5A40] focus:border-[#5A5A40] placeholder-[#A0937D]/60 text-right"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setActiveTab("summary");
                      }}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-rose-500 hover:text-rose-700 font-bold"
                    >
                      مسح
                    </button>
                  )}
                </div>
              </div>

              {/* Notification when demo data is active */}
              {showDemoNotice && (
                <div className="bg-[#FAF9F6] border border-[#E5D3B3] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[#3A3530]">
                  <div className="flex items-center gap-3">
                    <span className="p-1.5 bg-[#5A5A40]/10 text-[#5A5A40] rounded-lg text-xs font-bold">نموذج معروض</span>
                    <p className="text-xs font-medium">أنت تتصفح حالياً تحليلاً جاهزاً لـ <strong>نشيد موطني</strong>. جرب رفع ملفك لتستمتع بتحليل مخصص!</p>
                  </div>
                  <button
                    onClick={() => setShowDemoNotice(false)}
                    className="text-xs text-slate-400 hover:text-slate-600 underline font-medium self-end sm:self-auto cursor-pointer"
                  >
                    تجاهل الإشعار
                  </button>
                </div>
              )}

              {/* Navigation Tabs */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-thin border-b border-[#E5D3B3]">
                <button
                  type="button"
                  onClick={() => setActiveTab("summary")}
                  className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                    activeTab === "summary"
                      ? "bg-white text-[#5A5A40] border-t-2 border-x border-[#E5D3B3] -mb-[1px]"
                      : "text-slate-500 hover:text-[#5A5A40]"
                  }`}
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>تلخيص الدرس</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("grammar")}
                  className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                    activeTab === "grammar"
                      ? "bg-white text-[#5A5A40] border-t-2 border-x border-[#E5D3B3] -mb-[1px]"
                      : "text-slate-500 hover:text-[#5A5A40]"
                  }`}
                >
                  <Compass className="w-4 h-4 shrink-0" />
                  <span>القواعد والإعراب</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("vocabulary")}
                  className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                    activeTab === "vocabulary"
                      ? "bg-white text-[#5A5A40] border-t-2 border-x border-[#E5D3B3] -mb-[1px]"
                      : "text-slate-500 hover:text-[#5A5A40]"
                  }`}
                >
                  <ListTodo className="w-4 h-4 shrink-0" />
                  <span>معجم المفردات</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("beauty")}
                  className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                    activeTab === "beauty"
                      ? "bg-white text-[#5A5A40] border-t-2 border-x border-[#E5D3B3] -mb-[1px]"
                      : "text-slate-500 hover:text-[#5A5A40]"
                  }`}
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>مواطن الجمال</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("exercises")}
                  className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                    activeTab === "exercises"
                      ? "bg-white text-[#5A5A40] border-t-2 border-x border-[#E5D3B3] -mb-[1px]"
                      : "text-slate-500 hover:text-[#5A5A40]"
                  }`}
                >
                  <Award className="w-4 h-4 shrink-0" />
                  <span>تدريبات تفاعلية</span>
                </button>

                {searchQuery.trim() && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("search")}
                    className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                      activeTab === "search"
                        ? "bg-[#5A5A40] text-white border-t-2 border-x border-[#5A5A40] -mb-[1px]"
                        : "text-amber-700 bg-amber-50 hover:bg-amber-100/60"
                    }`}
                  >
                    <Search className="w-4 h-4 shrink-0" />
                    <span>نتائج البحث ({searchQuery.trim()})</span>
                  </button>
                )}
              </div>

              {/* Active Tab View rendering */}
              <div className="transition-all duration-300">
                {activeTab === "summary" && <SummarySection summary={result.summary} />}
                {activeTab === "grammar" && <GrammarSection rules={result.linguisticRules} />}
                {activeTab === "vocabulary" && <VocabularySection vocabulary={result.vocabulary} />}
                {activeTab === "beauty" && <BeautySection beautyPoints={result.beautyPoints} />}
                {activeTab === "exercises" && (
                  <ExercisesSection
                    questions={result.exercises}
                    summary={result.summary}
                    linguisticRules={result.linguisticRules}
                    vocabulary={result.vocabulary}
                    beautyPoints={result.beautyPoints}
                  />
                )}
                {activeTab === "search" && (
                  <SearchResults
                    query={searchQuery}
                    result={result}
                    onNavigateTab={(tab) => setActiveTab(tab)}
                  />
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 bg-white rounded-[40px] border border-[#E5D3B3] p-10 text-center flex flex-col items-center justify-center min-h-[400px]">
              <div className="w-16 h-16 bg-[#FAF9F6] border border-[#E5D3B3] rounded-full flex items-center justify-center mb-4 text-[#A0937D]">
                <BookOpen className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-[#5A5A40] font-serif">جاهز لتيسير لغتنا الجميلة</h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto mt-2 leading-relaxed">
                يرجى رفع ملف الكتاب المدرسي، تحديد صفحات البداية والنهاية، ثم الضغط على "تحليل المحتوى الدراسي" لبدء الاستخراج والتلخيص الفوري.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Decorative Natural Footer */}
      <footer className="bg-[#FAF9F6] border-t border-[#E5D3B3] py-6 px-10 flex flex-col sm:flex-row items-center justify-between gap-4 mt-12 text-center text-[11px] text-[#A0937D] font-medium tracking-wide">
        <p>جميع الحقوق محفوظة لمنصة مشكاة علاء مختار للغة العربية وتيسير المناهج التعليمية © 2026</p>
        <div className="flex gap-4 items-center">
          <div className="w-2 h-2 rounded-full bg-[#E5D3B3]"></div>
          <div className="w-2 h-2 rounded-full bg-[#E5D3B3]"></div>
          <div className="w-2 h-2 rounded-full bg-[#5A5A40]"></div>
          <span className="text-[10px] text-slate-400">بكل ❤️ لخدمة لغة الضاد</span>
        </div>
      </footer>
    </div>
  );
}
