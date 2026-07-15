import React, { useRef, useState } from "react";
import { Upload, FileText, Image, BookOpen, Sparkles, X, AlertCircle } from "lucide-react";
import { motion } from "motion/react";
import { FileData } from "../types";

interface UploadSectionProps {
  onAnalyze: (payload: {
    fileBase64?: string;
    fileType?: string;
    fileName?: string;
    textFallback?: string;
    startPage?: number;
    endPage?: number;
  }) => void;
  isLoading: boolean;
}

export default function UploadSection({ onAnalyze, isLoading }: UploadSectionProps) {
  const [file, setFile] = useState<FileData | null>(null);
  const [startPage, setStartPage] = useState<string>("");
  const [endPage, setEndPage] = useState<string>("");
  const [textFallback, setTextFallback] = useState<string>("");
  const [isDragActive, setIsDragActive] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (selectedFile: File) => {
    setErrorMessage("");
    const validTypes = [
      "application/pdf",
      "text/plain",
      "image/png",
      "image/jpeg",
      "image/jpg",
      "image/webp",
    ];

    if (!validTypes.includes(selectedFile.type)) {
      setErrorMessage("عذراً، يدعم التطبيق ملفات PDF، النصية TXT، والصور (PNG, JPEG, WEBP) فقط.");
      return;
    }

    if (selectedFile.size > 50 * 1024 * 1024) {
      setErrorMessage("حجم الملف كبير جداً. يرجى اختيار ملف بحجم أقل من 50 ميجابايت.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64String = (reader.result as string).split(",")[1];
      setFile({
        name: selectedFile.name,
        size: selectedFile.size,
        type: selectedFile.type,
        base64: base64String,
      });
    };
    reader.onerror = () => {
      setErrorMessage("حدث خطأ أثناء قراءة الملف.");
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const removeFile = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file && !textFallback.trim()) {
      setErrorMessage("يرجى رفع كتاب/مستند أو كتابة نص في الحقل البديل للبدء.");
      return;
    }

    onAnalyze({
      fileBase64: file?.base64,
      fileType: file?.type,
      fileName: file?.name,
      textFallback: textFallback.trim() || undefined,
      startPage: startPage ? parseInt(startPage, 10) : undefined,
      endPage: endPage ? parseInt(endPage, 10) : undefined,
    });
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 بكسل";
    const k = 1024;
    const sizes = ["بايت", "كيلوبايت", "ميجابايت"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-xl shadow-slate-100 border border-slate-100 overflow-hidden"
      id="upload-section-card"
    >
      <div className="bg-gradient-to-r from-emerald-800 to-teal-700 px-6 py-5 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/10 rounded-lg backdrop-blur-xs">
            <BookOpen className="w-6 h-6 text-emerald-200" />
          </div>
          <div>
            <h3 className="font-bold text-lg">تحميل مصدر المعرفة</h3>
            <p className="text-emerald-100 text-xs mt-0.5">ارفع الدرس أو حدد صفحات النص المطلوب تيسيره</p>
          </div>
        </div>
        <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Error message */}
        {errorMessage && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-4 flex items-start gap-3 text-sm">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-semibold">تنبيه:</span> {errorMessage}
            </div>
            <button type="button" onClick={() => setErrorMessage("")} className="text-rose-500 hover:text-rose-700">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Drag and Drop File Input */}
        <div className="space-y-2">
          <label className="block text-sm font-bold text-emerald-950">
            الملف التعليمي (PDF, صور، أو ملف نصي)
          </label>
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={!file ? triggerFileInput : undefined}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center min-h-[180px] ${
              isDragActive
                ? "border-emerald-600 bg-emerald-50/50 scale-[0.99]"
                : file
                ? "border-emerald-200 bg-emerald-50/10 cursor-default"
                : "border-slate-300 hover:border-emerald-500 hover:bg-slate-50/50"
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf,.txt,image/*"
              className="hidden"
            />

            {!file ? (
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mx-auto text-emerald-600">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-semibold text-slate-700 text-sm md:text-base">
                    اسحب الملف وأفلته هنا، أو <span className="text-emerald-600 underline">اضغط للتصفح</span>
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    يدعم ملفات PDF، ملفات TXT، أو الصور التوضيحية لصفحات الدروس
                  </p>
                </div>
              </div>
            ) : (
              <div className="w-full flex items-center justify-between bg-emerald-50/30 border border-emerald-100 rounded-lg p-4">
                <div className="flex items-center gap-3 text-right">
                  <div className="p-2.5 bg-emerald-600 text-white rounded-lg">
                    {file.type === "application/pdf" ? (
                      <FileText className="w-6 h-6" />
                    ) : file.type.startsWith("image/") ? (
                      <Image className="w-6 h-6" />
                    ) : (
                      <FileText className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm max-w-[200px] md:max-w-md truncate">
                      {file.name}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">{formatSize(file.size)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={removeFile}
                  className="p-1.5 hover:bg-rose-100 hover:text-rose-600 text-slate-400 rounded-full transition-colors"
                  title="إزالة الملف"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Page range and Text fallback side-by-side or stacked */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Start Page */}
          <div className="space-y-2">
            <label htmlFor="start-page-input" className="block text-sm font-bold text-emerald-950">
              رقم صفحة البداية (اختياري)
            </label>
            <div className="relative">
              <input
                id="start-page-input"
                type="number"
                min="1"
                placeholder="مثال: 1"
                value={startPage}
                onChange={(e) => setStartPage(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:border-emerald-600 text-right pr-9"
              />
              <span className="absolute right-3 top-2.5 text-slate-400 text-xs">من</span>
            </div>
          </div>

          {/* End Page */}
          <div className="space-y-2">
            <label htmlFor="end-page-input" className="block text-sm font-bold text-emerald-950">
              رقم صفحة النهاية (اختياري)
            </label>
            <div className="relative">
              <input
                id="end-page-input"
                type="number"
                min="1"
                placeholder="مثال: 15"
                value={endPage}
                onChange={(e) => setEndPage(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:border-emerald-600 text-right pr-9"
              />
              <span className="absolute right-3 top-2.5 text-slate-400 text-xs">إلى</span>
            </div>
          </div>
        </div>

        {/* Alternative text fallback if no file */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label htmlFor="text-fallback-input" className="block text-sm font-bold text-emerald-950">
              أو الصق النص مباشرة هنا (بديل للملف)
            </label>
            <span className="text-xs text-slate-400">مفيد إذا كنت لا تملك كتاباً إلكترونياً</span>
          </div>
          <textarea
            id="text-fallback-input"
            rows={4}
            placeholder="انسخ النص من قصيدة أو موضوع قراءة والصقه هنا لنقوم بتلخيصه واستخراج النحو والبلاغة منه مباشرة..."
            value={textFallback}
            onChange={(e) => {
              setTextFallback(e.target.value);
              if (e.target.value.trim() && file) {
                // optional notification or hint
              }
            }}
            className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:outline-hidden focus:border-emerald-600 text-right leading-relaxed"
          />
        </div>

        {/* Submit button */}
        <div className="pt-2">
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            type="submit"
            disabled={isLoading}
            className={`w-full py-3.5 px-4 rounded-xl text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-700/10 cursor-pointer transition-all ${
              isLoading
                ? "bg-emerald-800/60 cursor-not-allowed"
                : "bg-emerald-700 hover:bg-emerald-800"
            }`}
          >
            <Sparkles className="w-5 h-5 text-amber-300" />
            <span>{isLoading ? "جاري التحليل والتيسير بذكاء..." : "ابدأ تيسير الدرس واستخلاص القواعد ✨"}</span>
          </motion.button>
        </div>
      </form>
    </motion.div>
  );
}
