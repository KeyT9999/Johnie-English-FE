import React, { useId, useMemo } from 'react';

interface ExamWatermarkProps {
  studentFullName?: string | null;
  studentEmail?: string | null;
  examCode?: string | null;
  enabled?: boolean;
}

/**
 * Subtle diagonal identity watermark rendered across the active exam viewport.
 * Keeps exam text 100% readable while embedding student identity into any screenshot.
 */
export const ExamWatermark: React.FC<ExamWatermarkProps> = ({
  studentFullName,
  studentEmail,
  examCode,
  enabled = true,
}) => {
  const rawId = useId();
  const patternId = useMemo(() => `exam-wm-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`, [rawId]);

  const watermarkLabel = useMemo(() => {
    const parts = [
      studentFullName?.trim() || '',
      studentEmail?.trim() || '',
      examCode?.trim() || '',
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(' · ') : 'Johnie English · Phòng thi giám sát';
  }, [studentFullName, studentEmail, examCode]);

  if (!enabled) return null;

  // Dynamically size tile width to guarantee long names/emails are never clipped
  const tileWidth = Math.max(420, Math.min(760, watermarkLabel.length * 9 + 120));
  const tileHeight = 190;

  return (
    <div
      aria-hidden="true"
      data-testid="exam-watermark"
      className="pointer-events-none select-none fixed inset-0 z-20 overflow-hidden"
    >
      <svg
        className="w-full h-full text-[#141414]/[0.055]"
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="100%"
      >
        <defs>
          <pattern
            id={patternId}
            width={tileWidth}
            height={tileHeight}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-28)"
          >
            <text
              x="16"
              y="62"
              fill="currentColor"
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="13"
              fontWeight="700"
              letterSpacing="0.03em"
            >
              {watermarkLabel}
            </text>
            <text
              x={Math.round(tileWidth / 2)}
              y="156"
              fill="currentColor"
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="13"
              fontWeight="700"
              letterSpacing="0.03em"
            >
              {watermarkLabel}
            </text>
            <text
              x={Math.round(tileWidth / 2) - tileWidth}
              y="156"
              fill="currentColor"
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="13"
              fontWeight="700"
              letterSpacing="0.03em"
            >
              {watermarkLabel}
            </text>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
};
