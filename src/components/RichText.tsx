import React from 'react';

export interface BlankStatus {
  label?: string;
  state?: 'empty' | 'answered' | 'correct' | 'wrong';
}

interface RichTextProps {
  text: string;
  blanks?: Record<number, BlankStatus>;
  activeQuestionId?: number | null;
  onSelectBlank?: (questionId: number) => void;
}

export const RichText: React.FC<RichTextProps> = ({
  text,
  blanks,
  activeQuestionId,
  onSelectBlank,
}) => {
  const tokenRegex =
    /(\{\{blank:\d+\}\}|\{\{hl:[^}]+\}\}|\{\{marker:[^}]+\}\}|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex);

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;

        const blankMatch = part.match(/^\{\{blank:(\d+)\}\}$/);
        if (blankMatch) {
          const qId = Number(blankMatch[1]);
          const info = blanks?.[qId];
          const isActive = activeQuestionId === qId;

          let pillStyle = 'bg-[#FFF9ED] text-[#141414] border-[#141414] hover:bg-[#FFE566]';
          if (info?.state === 'correct') {
            pillStyle = 'bg-[#ECFDF5] text-[#15803D] border-[#15803D]';
          } else if (info?.state === 'wrong') {
            pillStyle = 'bg-[#FEF2F2] text-[#C81E1E] border-[#C81E1E]';
          } else if (isActive) {
            pillStyle = 'bg-[#FFE566] text-[#141414] border-[#141414] ring-2 ring-[#2F63E0]';
          } else if (info?.state === 'answered') {
            pillStyle = 'bg-[#ECFDF5] text-[#141414] border-[#15803D]';
          }

          const rawLabel = info?.label ?? '';
          const displayLabel = rawLabel
            ? rawLabel.length > 36
              ? `${rawLabel.slice(0, 34)}…`
              : rawLabel
            : '________';

          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectBlank?.(qId)}
              title={`Chuyển tới Câu ${qId}`}
              className={`inline-flex items-center gap-1.5 mx-1 my-0.5 px-2 py-0.5 border-2 font-body font-bold text-[0.92em] leading-snug align-baseline transition-colors nb-focus ${pillStyle}`}
            >
              <span className="font-mono-num text-[0.78em] font-bold px-1 bg-[#141414] text-white">
                {qId}
              </span>
              <span className={rawLabel ? 'underline decoration-dotted underline-offset-2' : 'text-[#6B655B]'}>
                {displayLabel}
              </span>
            </button>
          );
        }

        const hlMatch = part.match(/^\{\{hl:([^}]+)\}\}$/);
        if (hlMatch) {
          return (
            <mark
              key={idx}
              className="bg-[#FFE566] text-[#141414] font-bold underline decoration-2 decoration-[#141414] underline-offset-4 px-1 py-0.5"
            >
              {hlMatch[1]}
            </mark>
          );
        }

        const markerMatch = part.match(/^\{\{marker:([^}]+)\}\}$/);
        if (markerMatch) {
          return (
            <span
              key={idx}
              className="inline-block mx-1 px-1.5 py-0.5 bg-[#1D2355] text-white font-mono-num text-[0.82em] font-bold border border-[#141414]"
            >
              {markerMatch[1]}
            </span>
          );
        }

        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={idx} className="font-extrabold text-[#141414]">
              {part.slice(2, -2)}
            </strong>
          );
        }

        if (part.startsWith('*') && part.endsWith('*')) {
          return (
            <em key={idx} className="italic font-semibold">
              {part.slice(1, -1)}
            </em>
          );
        }

        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
};
