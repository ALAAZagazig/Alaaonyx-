import React, { useState } from "react";
import { Search, Sparkles, HelpCircle, BookOpen } from "lucide-react";
import { motion } from "motion/react";
import { VocabularyWord } from "../types";

interface VocabularySectionProps {
  vocabulary: VocabularyWord[];
}

export default function VocabularySection({ vocabulary }: VocabularySectionProps) {
  const [searchTerm, setSearchTerm] = useState("");

  if (!vocabulary || vocabulary.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-natural-border p-8 text-center text-natural-muted">
        لا توجد مفردات لغوية مستخرجة في هذا النطاق. جرب رفع نص آخر لغني بالمفردات.
      </div>
    );
  }

  const filteredVocab = vocabulary.filter(
    (item) =>
      item.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.meaning.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.context && item.context.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6" id="vocabulary-section">
      <div className="bg-white p-6 rounded-[32px] border border-natural-border shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-natural-border/60 pb-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-natural-sand/15 rounded-xl flex items-center justify-center text-natural-sand font-extrabold text-xl">
              ع
            </div>
            <div>
              <h3 className="text-xl font-bold text-natural-olive">معجم مفردات الدرس</h3>
              <p className="text-natural-muted text-xs mt-0.5">الكلمات والتراكيب الجديدة والصعبة مع معانيها ومضاداتها وجمعها من النص</p>
            </div>
          </div>

          {/* Quick Search */}
          <div className="relative w-full md:w-64">
            <input
              type="text"
              placeholder="ابحث عن كلمة أو معنى..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#FAF9F6] border border-natural-border rounded-xl px-3 py-2 text-xs text-right pr-9 focus:outline-hidden focus:border-natural-olive text-natural-text placeholder-natural-muted/75"
            />
            <Search className="w-4 h-4 text-natural-muted absolute right-3 top-2.5 pointer-events-none" />
          </div>
        </div>

        {filteredVocab.length === 0 ? (
          <div className="text-center py-8 text-natural-muted">
            لا توجد كلمات تطابق بحثك: "{searchTerm}"
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredVocab.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-[#FAF9F6] border border-natural-border/50 rounded-2xl p-5 hover:border-natural-sand hover:bg-white transition-all duration-300 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <h4 className="text-lg font-bold text-natural-olive font-serif border-r-4 border-natural-sand pr-2.5">
                      {item.word}
                    </h4>
                    <div className="flex gap-1.5">
                      {item.plural && (
                        <span className="text-[10px] bg-natural-olive/10 text-natural-olive px-2 py-0.5 rounded-full font-bold">
                          الجمع: {item.plural}
                        </span>
                      )}
                      {item.antonym && (
                        <span className="text-[10px] bg-rose-50 text-rose-800 px-2 py-0.5 rounded-full font-bold border border-rose-100">
                          العكس: {item.antonym}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Meaning */}
                  <p className="text-sm font-semibold text-natural-text mt-2 leading-relaxed">
                    <span className="text-natural-sand font-bold">المعنى:</span> {item.meaning}
                  </p>

                  {/* Context sentence */}
                  {item.context && (
                    <p className="text-xs text-natural-muted mt-3 bg-white/80 p-2.5 rounded-lg border border-natural-border/20 leading-relaxed font-serif italic">
                      <span className="font-bold text-natural-olive/70 not-italic block mb-0.5 text-[10px]">وردت في السياق:</span>
                      "{item.context}"
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
