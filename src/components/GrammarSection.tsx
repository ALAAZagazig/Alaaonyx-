import React, { useState } from "react";
import { BookMarked, ChevronDown, ChevronUp, AlignRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { LinguisticRule } from "../types";

interface GrammarSectionProps {
  rules: LinguisticRule[];
}

export default function GrammarSection({ rules }: GrammarSectionProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  if (!rules || rules.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-natural-border p-8 text-center text-natural-muted">
        لا توجد قواعد مستخرجة في هذا النطاق. جرب رفع نص آخر يحتوي على قواعد نحوية وصرفية.
      </div>
    );
  }

  return (
    <div className="space-y-6" id="grammar-section">
      <div className="bg-white p-6 rounded-[32px] border border-natural-border shadow-xs">
        <div className="flex items-center gap-4 mb-6 border-b border-natural-border/60 pb-4">
          <div className="w-10 h-10 bg-natural-olive/10 rounded-xl flex items-center justify-center text-natural-olive font-extrabold text-xl">
            أ
          </div>
          <div>
            <h3 className="text-xl font-bold text-natural-olive">القواعد اللغوية والنحوية</h3>
            <p className="text-natural-muted text-xs mt-0.5">القواعد النحوية والصرفية المستخلصة من النطاق المحدد مع شرح ميسر وإعراب الأمثلة</p>
          </div>
        </div>

        <div className="space-y-4">
          {rules.map((item, idx) => {
            const isExpanded = expandedIndex === idx;
            return (
              <div
                key={idx}
                className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
                  isExpanded
                    ? "border-natural-olive bg-natural-bg/15 shadow-xs"
                    : "border-natural-border/60 bg-[#FAF9F6] hover:bg-white"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between text-right font-bold text-natural-text cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-natural-olive text-white text-xs flex items-center justify-center font-serif">
                      {idx + 1}
                    </span>
                    <span className="font-serif text-lg text-natural-olive">{item.rule}</span>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-natural-olive" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-natural-muted" />
                  )}
                </button>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 pt-1 border-t border-natural-border/40 space-y-4">
                        {/* Explanation */}
                        <div className="bg-white rounded-xl p-4 border border-natural-border/30">
                          <h4 className="text-xs font-bold uppercase tracking-widest text-natural-sand mb-2 flex items-center gap-1.5">
                            <AlignRight className="w-4 h-4" />
                            الشرح والتوضيح المبسط:
                          </h4>
                          <p className="text-sm text-natural-text leading-relaxed font-sans">
                            {item.explanation}
                          </p>
                        </div>

                        {/* Examples & Syntax Analysis */}
                        <div className="space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-widest text-natural-olive flex items-center gap-1.5">
                            <BookMarked className="w-4 h-4" />
                            شواهد وأمثلة مع الإعراب:
                          </h4>
                          <div className="grid grid-cols-1 gap-3">
                            {item.examples.map((example, eIdx) => (
                              <div
                                key={eIdx}
                                className="bg-[#FAF9F6]/60 border border-natural-border/40 rounded-xl p-4 space-y-2"
                              >
                                <div className="text-base font-bold text-natural-olive border-r-2 border-natural-sand pr-2.5 font-serif">
                                  {example.sentence}
                                </div>
                                <div className="text-xs text-natural-text/90 leading-relaxed bg-white/80 p-2.5 rounded-lg border border-natural-border/20 font-mono">
                                  <span className="font-bold text-natural-sand block mb-1">التحليل الإعرابي واللغوي:</span>
                                  {example.analysis}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
