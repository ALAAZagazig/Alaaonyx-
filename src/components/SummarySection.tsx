import React from "react";
import { FileText, Award } from "lucide-react";
import { motion } from "motion/react";
import MarkdownLite from "./MarkdownLite";

interface SummarySectionProps {
  summary: string;
}

export default function SummarySection({ summary }: SummarySectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-6 md:p-8 relative overflow-hidden text-right"
    >
      {/* Decorative corner patterns */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-emerald-50 to-transparent rounded-bl-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-teal-50 to-transparent rounded-tr-full pointer-events-none" />

      <div className="flex items-center gap-3 border-b border-emerald-100 pb-4 mb-6">
        <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl">
          <FileText className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-extrabold text-xl text-emerald-950">ملخص مضمون الدرس</h3>
          <p className="text-slate-400 text-xs mt-0.5">موجز وافٍ ومبسط لمحتويات النطاق الذي حددته</p>
        </div>
      </div>

      <div className="bg-emerald-50/20 rounded-xl p-5 md:p-6 border border-emerald-100/50">
        <MarkdownLite text={summary} />
      </div>

      <div className="mt-6 flex items-center gap-2.5 bg-amber-50/50 border border-amber-100 rounded-xl p-4 text-amber-900">
        <Award className="w-5 h-5 text-amber-600 shrink-0" />
        <p className="text-xs md:text-sm leading-relaxed">
          <strong>نصيحة سيبويه:</strong> قراءة التلخيص أولاً تمنحك خارطة ذهنية ممتازة قبل البدء في تعميق فهم القواعد النحوية ومفردات الدرس.
        </p>
      </div>
    </motion.div>
  );
}
