import React from "react";
import { Sparkles, Bookmark, Lightbulb } from "lucide-react";
import { motion } from "motion/react";
import { BeautyPoint } from "../types";

interface BeautySectionProps {
  beautyPoints: BeautyPoint[];
}

export default function BeautySection({ beautyPoints }: BeautySectionProps) {
  if (!beautyPoints || beautyPoints.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-natural-border p-8 text-center text-natural-muted">
        لم يتم العثور على صور بلاغية أو مواطن جمال في هذا الجزء المحدد. جرب زيادة حجم التحديد أو رفع نصوص شعرية وبلاغية.
      </div>
    );
  }

  return (
    <div className="space-y-6" id="beauty-section">
      <div className="bg-natural-olive text-white p-6 md:p-8 rounded-[32px] border border-natural-olive/20 shadow-lg relative overflow-hidden">
        {/* Calligraphy watermark effect */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-bl-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-tr-full pointer-events-none" />

        <div className="flex items-center gap-4 mb-6 border-b border-white/20 pb-4 relative z-10">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-amber-300 font-extrabold text-xl">
            ✨
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">مواطن الجمال والبيان البلاغي</h3>
            <p className="text-white/70 text-xs mt-0.5">البلاغة والتشبيهات والاستعارات والمحسنات البديعية التي تضفي جمالاً على النص</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
          {beautyPoints.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.08 }}
              className="bg-white/10 hover:bg-white/15 border border-white/10 rounded-2xl p-5 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs bg-amber-400/20 text-amber-300 border border-amber-400/30 font-bold px-3 py-1 rounded-full">
                    {item.type}
                  </span>
                  <span className="text-[10px] text-white/50">موطن جمال</span>
                </div>

                <blockquote className="text-lg font-serif font-bold text-white/95 leading-relaxed border-r-2 border-amber-300 pr-3.5 mb-3">
                  "{item.phrase}"
                </blockquote>

                <p className="text-sm text-white/80 leading-relaxed font-sans mb-1">
                  {item.explanation}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-2 text-amber-300/90 text-xs font-bold">
                <Lightbulb className="w-4 h-4 text-amber-300 shrink-0" />
                <span>سر الجمال: أثر رائع في إبراز وتوضيح المعنى وتأكيده في نفس السامع</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
