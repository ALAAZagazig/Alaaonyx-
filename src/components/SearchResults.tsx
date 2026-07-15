import React from "react";
import { Search, Compass, BookOpen, Sparkles, FileText, ArrowLeft, CheckCircle } from "lucide-react";
import { AnalysisResult } from "../types";

interface SearchResultsProps {
  query: string;
  result: AnalysisResult;
  onNavigateTab: (tab: "summary" | "grammar" | "vocabulary" | "beauty" | "exercises") => void;
}

interface SearchMatch {
  type: "summary" | "grammar" | "vocabulary" | "beauty";
  sectionName: string;
  title: string;
  subtitle?: string;
  matchedText: string;
}

export default function SearchResults({ query, result, onNavigateTab }: SearchResultsProps) {
  const cleanQuery = query.trim().toLowerCase();

  if (!cleanQuery) {
    return (
      <div className="bg-white rounded-3xl border border-natural-border p-10 text-center text-natural-muted">
        <Search className="w-12 h-12 mx-auto mb-4 opacity-40 text-natural-muted" />
        <p className="font-serif text-lg">أدخل كلمة أو جملة في صندوق البحث للبدء...</p>
        <p className="text-xs mt-1">يمكنك البحث عن أي قاعدة نحوية، مفردة لغوية، أو موطن جمال بلاغي.</p>
      </div>
    );
  }

  // Perform search
  const matches: SearchMatch[] = [];

  // 1. Search in Summary
  if (result.summary.toLowerCase().includes(cleanQuery)) {
    // Extract snippet
    const lines = result.summary.split("\n");
    const matchedLine = lines.find(line => line.toLowerCase().includes(cleanQuery)) || "";
    matches.push({
      type: "summary",
      sectionName: "تلخيص الدرس",
      title: "ملخص مضمون الدرس",
      matchedText: matchedLine.trim() || result.summary.substring(0, 150) + "..."
    });
  }

  // 2. Search in Grammar
  result.linguisticRules.forEach(rule => {
    let matchedText = "";
    let isMatch = false;

    if (rule.rule.toLowerCase().includes(cleanQuery)) {
      isMatch = true;
      matchedText = `اسم القاعدة: ${rule.rule}`;
    } else if (rule.explanation.toLowerCase().includes(cleanQuery)) {
      isMatch = true;
      matchedText = rule.explanation;
    } else {
      const matchedEx = rule.examples.find(ex => 
        ex.sentence.toLowerCase().includes(cleanQuery) || 
        ex.analysis.toLowerCase().includes(cleanQuery)
      );
      if (matchedEx) {
        isMatch = true;
        matchedText = `في المثال: "${matchedEx.sentence}" - الإعراب: ${matchedEx.analysis}`;
      }
    }

    if (isMatch) {
      matches.push({
        type: "grammar",
        sectionName: "القواعد والإعراب",
        title: rule.rule,
        subtitle: "قاعدة نحوية",
        matchedText
      });
    }
  });

  // 3. Search in Vocabulary
  result.vocabulary.forEach(vocab => {
    let matchedText = "";
    let isMatch = false;

    if (vocab.word.toLowerCase().includes(cleanQuery)) {
      isMatch = true;
      matchedText = `المفردة: ${vocab.word} - المعنى: ${vocab.meaning}`;
    } else if (vocab.meaning.toLowerCase().includes(cleanQuery)) {
      isMatch = true;
      matchedText = `معناها: ${vocab.meaning}`;
    } else if (vocab.context && vocab.context.toLowerCase().includes(cleanQuery)) {
      isMatch = true;
      matchedText = `في السياق: "${vocab.context}"`;
    } else if (vocab.antonym && vocab.antonym.toLowerCase().includes(cleanQuery)) {
      isMatch = true;
      matchedText = `المضاد (العكس): ${vocab.antonym}`;
    } else if (vocab.plural && vocab.plural.toLowerCase().includes(cleanQuery)) {
      isMatch = true;
      matchedText = `الجمع: ${vocab.plural}`;
    }

    if (isMatch) {
      matches.push({
        type: "vocabulary",
        sectionName: "معجم المفردات",
        title: vocab.word,
        subtitle: `معنى ومفردات` + (vocab.plural ? ` | جمع: ${vocab.plural}` : ""),
        matchedText
      });
    }
  });

  // 4. Search in Beauty Points
  result.beautyPoints.forEach(beauty => {
    let matchedText = "";
    let isMatch = false;

    if (beauty.phrase.toLowerCase().includes(cleanQuery)) {
      isMatch = true;
      matchedText = `التعبير: "${beauty.phrase}"`;
    } else if (beauty.type.toLowerCase().includes(cleanQuery)) {
      isMatch = true;
      matchedText = `النوع: ${beauty.type} - الشرح: ${beauty.explanation}`;
    } else if (beauty.explanation.toLowerCase().includes(cleanQuery)) {
      isMatch = true;
      matchedText = beauty.explanation;
    }

    if (isMatch) {
      matches.push({
        type: "beauty",
        sectionName: "مواطن الجمال",
        title: beauty.phrase,
        subtitle: `جمال بلاغي | ${beauty.type}`,
        matchedText
      });
    }
  });

  const highlightText = (text: string, search: string) => {
    if (!search) return text;
    const parts = text.split(new RegExp(`(${search})`, "gi"));
    return (
      <>
        {parts.map((part, index) =>
          part.toLowerCase() === search.toLowerCase() ? (
            <mark key={index} className="bg-amber-200 text-natural-text px-1 rounded font-bold">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </>
    );
  };

  const getSectionIcon = (type: string) => {
    switch (type) {
      case "summary":
        return <FileText className="w-5 h-5 text-emerald-700" />;
      case "grammar":
        return <Compass className="w-5 h-5 text-[#5A5A40]" />;
      case "vocabulary":
        return <BookOpen className="w-5 h-5 text-[#8B7E66]" />;
      case "beauty":
        return <Sparkles className="w-5 h-5 text-amber-500" />;
      default:
        return <Search className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-[32px] border border-natural-border shadow-xs text-right">
        <div className="flex items-center justify-between border-b border-natural-border/60 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-natural-olive/10 rounded-xl flex items-center justify-center text-natural-olive">
              <Search className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-natural-olive">نتائج البحث المتقدم</h3>
              <p className="text-natural-muted text-xs mt-0.5">البحث الفوري عن "{query}" في كافة تبويبات الدرس المستخلص</p>
            </div>
          </div>
          <span className="text-xs font-bold text-natural-sand bg-[#FAF9F6] border border-natural-border px-3 py-1.5 rounded-full">
            تم العثور على {matches.length} نتيجة
          </span>
        </div>

        {matches.length === 0 ? (
          <div className="text-center py-12 space-y-4">
            <p className="text-natural-muted font-serif text-lg">لم نعثر على أي تطابق للبحث عن "{query}"</p>
            <p className="text-xs text-slate-400">تأكد من كتابة الكلمة بشكل صحيح، أو ابحث عن كلمة عامة مثل "الوطن"، "الشباب"، "مبتدأ"، "استعارة".</p>
          </div>
        ) : (
          <div className="space-y-4">
            {matches.map((match, idx) => (
              <div
                key={idx}
                className="bg-[#FAF9F6] border border-natural-border/50 rounded-2xl p-5 hover:border-natural-olive hover:bg-white transition-all duration-300 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex items-center gap-1 text-xs font-bold text-natural-olive bg-natural-olive/10 px-2.5 py-1 rounded-lg">
                      {getSectionIcon(match.type)}
                      <span>{match.sectionName}</span>
                    </span>
                    {match.subtitle && (
                      <span className="text-xs text-natural-muted font-medium bg-natural-border/20 px-2.5 py-1 rounded-lg">
                        {match.subtitle}
                      </span>
                    )}
                  </div>

                  <h4 className="text-lg font-bold text-natural-text font-serif">
                    {highlightText(match.title, query)}
                  </h4>

                  <p className="text-sm text-[#6B6358] leading-relaxed">
                    {highlightText(match.matchedText, query)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigateTab(match.type)}
                  className="px-4 py-2 text-xs font-bold text-natural-olive border border-natural-border rounded-xl hover:bg-natural-bg/10 self-start md:self-center flex items-center gap-1.5 cursor-pointer"
                >
                  <span>عرض في التبويب</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
