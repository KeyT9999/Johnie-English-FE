import React from 'react';
import type { ExamQuestion, OptionId } from '../types/exam';

interface RichTextProps {
  text: string;
  answers?: Record<number, OptionId>;
  questionsById?: Map<number, ExamQuestion>;
  activeQuestionId?: number | null;
  submitted?: boolean;
  onSelectBlank?: (questionId: number) => void;
}

/**
 * Parses lightweight inline markup used in extracted exam passages & prompts:
 * - {{blank:N}}   -> interactive clickable cloze blank pill synced with Question N
 * - {{hl:phrase}} -> bold + underlined target word/sentence highlighted in warm yellow
 * - {{marker:[I]}}-> crisp mono insertion badge
 * - **bold**      -> bold text
 * - *italic*      -> italic text
 */
export const RichText: React.FC<RichTextProps> = ({
  text,
  answers,
  questionsById,
  activeQuestionId,
  submitted = false,
  onSelectBlank,
}) => {
  const tokenRegex =
    /(\{\{blank:\d+\}\}|\{\{hl:[^}]+\}\}|\{\{marker:[^}]+\}\}|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex);

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;

        // Interactive Cloze Blank {{blank:12}}
        const blankMatch = part.match(/^\{\{blank:(\d+)\}\}$/);
        if (blankMatch) {
          const qId = Number(blankMatch[1]);
          const chosenId = answers?.[qId];
          const question = questionsById?.get(qId);
          const chosenOpt = question?.options.find((o) => o.id === chosenId);
          const isActive = activeQuestionId === qId;
          const isCorrect = submitted && question && chosenId === question.correctOptionId;
          const isWrong = submitted && question && chosenId !== question.correctOptionId;

          let pillStyle =
            'bg-[#FFF9ED] text-[#141414] border-[#141414] hover:bg-[#FFE566]';
          if (isCorrect) {
            pillStyle = 'bg-[#ECFDF5] text-[#15803D] border-[#15803D]';
          } else if (isWrong) {
            pillStyle = 'bg-[#FEF2F2] text-[#C81E1E] border-[#C81E1E]';
          } else if (isActive) {
            pillStyle = 'bg-[#FFE566] text-[#141414] border-[#141414] ring-2 ring-[#2F63E0]';
          } else if (chosenId) {
            pillStyle = 'bg-[#ECFDF5] text-[#141414] border-[#15803D]';
          }

          const shortFill = chosenOpt
            ? chosenOpt.text.length > 36
              ? `${chosenId}. ${chosenOpt.text.slice(0, 34)}…`
              : chosenOpt.text
            : '________';

          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectBlank?.(qId)}
              title={`Chuyển tới Câu ${qId}`}
              className={`inline-flex items-center gap-1.5 mx-1 my-0.5 px-2 py-0.5 border-2 font-body font-bold text-[0.92em] leading-snug align-baseline transition-colors nb-focus ${pillStyle}`}
            >
              <span className="font-mono-num text-[0.78em] font-bold px-1 py-0 bg-[#141414] text-white">
                {qId}
              </span>
              <span className={chosenId ? 'underline decoration-dotted underline-offset-2' : 'text-[#6B655B]'}>
                {shortFill}
              </span>
            </button>
          );
        }

        // Highlighted Reading Target {{hl:...}}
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

        // Insertion Marker {{marker:[I]}}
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

        // **bold**
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={idx} className="font-extrabold text-[#141414]">
              {part.slice(2, -2)}
            </strong>
          );
        }

        // *italic*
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
