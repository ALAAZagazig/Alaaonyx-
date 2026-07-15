import React from "react";

interface MarkdownLiteProps {
  text: string;
}

export default function MarkdownLite({ text }: MarkdownLiteProps) {
  if (!text) return null;

  // Split text into lines
  const lines = text.split("\n");

  const parseInlineStyles = (lineText: string) => {
    // Basic bold parsing: **text**
    const boldRegex = /\*\*(.*?)\*\*/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = boldRegex.exec(lineText)) !== null) {
      if (match.index > lastIndex) {
        parts.push(lineText.substring(lastIndex, match.index));
      }
      parts.push(
        <strong key={match.index} className="font-bold text-teal-800 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-100">
          {match[1]}
        </strong>
      );
      lastIndex = boldRegex.lastIndex;
    }

    if (lastIndex < lineText.length) {
      parts.push(lineText.substring(lastIndex));
    }

    return parts.length > 0 ? parts : lineText;
  };

  return (
    <div className="space-y-3 text-right">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-2" />;

        // Headers
        if (trimmed.startsWith("### ")) {
          return (
            <h4 key={idx} className="text-lg font-bold text-emerald-900 mt-4 mb-2 flex items-center gap-2 border-b border-emerald-100 pb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              {parseInlineStyles(trimmed.replace("### ", ""))}
            </h4>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h3 key={idx} className="text-xl font-extrabold text-emerald-950 mt-5 mb-3 flex items-center gap-2 border-b-2 border-emerald-100 pb-1.5">
              <span className="w-3 h-3 rounded-md bg-emerald-700 rotate-45" />
              {parseInlineStyles(trimmed.replace("## ", ""))}
            </h3>
          );
        }
        if (trimmed.startsWith("# ")) {
          return (
            <h2 key={idx} className="text-2xl font-black text-emerald-950 mt-6 mb-4 flex items-center gap-2 pb-2">
              <span className="w-4 h-4 rounded-lg bg-emerald-800" />
              {parseInlineStyles(trimmed.replace("# ", ""))}
            </h2>
          );
        }

        // List items
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          const content = trimmed.substring(2);
          return (
            <ul key={idx} className="list-none pr-4 my-1">
              <li className="flex items-start gap-2.5 text-slate-700 leading-relaxed text-sm md:text-base">
                <span className="text-emerald-600 mt-1.5 text-xs select-none">✦</span>
                <span className="flex-1">{parseInlineStyles(content)}</span>
              </li>
            </ul>
          );
        }

        // Regular paragraphs
        return (
          <p key={idx} className="text-slate-700 leading-relaxed text-sm md:text-base text-justify">
            {parseInlineStyles(line)}
          </p>
        );
      })}
    </div>
  );
}
