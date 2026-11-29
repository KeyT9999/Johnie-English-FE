import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Clock, FileText, Layers, Loader2 } from 'lucide-react';
import {
  GRADE_LEVELS,
  type ExamSummaryDto,
  type GradeLevelCode,
  type UnitDto,
} from '../types/exam';
import { fetchExamTree } from '../services/api';

interface StudentExamCatalogProps {
  onStartExamId: (examId: string) => void;
}

export const StudentExamCatalog: React.FC<StudentExamCatalogProps> = ({ onStartExamId }) => {
  const [units, setUnits] = useState<UnitDto[]>([]);
  const [exams, setExams] = useState<ExamSummaryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGrade, setSelectedGrade] = useState<'ALL' | GradeLevelCode>('ALL');

  useEffect(() => {
    let active = true;
    fetchExamTree()
      .then((data) => {
        if (!active) return;
        setUnits(data.units);
        setExams(data.exams.filter((e) => e.status === 'PUBLISHED'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const gradesWithExams = useMemo(() => {
    const set = new Set(exams.map((e) => e.gradeCode));
    return GRADE_LEVELS.filter((g) => set.has(g.code));
  }, [exams]);

  const filteredUnits = useMemo(() => {
    return units
      .filter((u) => {
        const hasExams = exams.some((e) => e.unitId === u.id);
        if (!hasExams) return false;
        return selectedGrade === 'ALL' || u.gradeCode === selectedGrade;
      })
      .sort((a, b) => a.unitNumber - b.unitNumber);
  }, [units, exams, selectedGrade]);

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#FFF9ED] py-6 pb-16">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono-num text-[11px] font-bold uppercase text-[#536632]">
              LUYỆN ĐỀ TỰ DO · LỚP → UNIT → ĐỀ
            </div>
            <h1 className="font-display font-black text-2xl text-[#141414] mt-0.5">
              Kho Đề luyện tập theo Khối & Unit
            </h1>
          </div>

          {gradesWithExams.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedGrade('ALL')}
                className={`px-3 py-1.5 border-2 border-[#141414] font-display font-bold text-xs nb-focus ${
                  selectedGrade === 'ALL'
                    ? 'bg-[#141414] text-white'
                    : 'bg-white text-[#141414] hover:bg-[#FFE566]'
                }`}
              >
                Tất cả ({exams.length})
              </button>
              {gradesWithExams.map((g) => (
                <button
                  key={g.code}
                  type="button"
                  onClick={() => setSelectedGrade(g.code)}
                  className={`px-3 py-1.5 border-2 border-[#141414] font-display font-bold text-xs nb-focus ${
                    selectedGrade === g.code
                      ? 'bg-[#141414] text-white'
                      : 'bg-white text-[#141414] hover:bg-[#FFE566]'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {loading ? (
          <div className="bg-white border-[3px] border-[#141414] p-12 flex items-center justify-center gap-2 font-display font-bold text-sm text-[#4A443B]">
            <Loader2 className="w-5 h-5 animate-spin text-[#536632]" />
            <span>Đang tải kho đề...</span>
          </div>
        ) : filteredUnits.length === 0 ? (
          <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-10 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-[#6B655B] mx-auto" />
            <div className="font-display font-black text-lg text-[#141414]">
              Chưa có đề luyện tập nào từ giáo viên của bạn
            </div>
            <p className="text-xs font-semibold text-[#4A443B] max-w-md mx-auto">
              Hãy tham gia lớp học bằng mã lớp 6 ký tự từ giáo viên. Các Unit và đề thi mà giáo
              viên của bạn xuất bản sẽ tự động hiển thị tại đây.
            </p>
            <Link
              to="/student"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FFE566] text-[#141414] nb-btn font-display font-extrabold text-xs uppercase"
            >
              <span>Về Trang chủ nhập mã lớp</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredUnits.map((unit) => {
              const unitExams = exams.filter((e) => e.unitId === unit.id);
              return (
                <div key={unit.id} className="bg-white nb-card overflow-hidden">
                  <div className="px-5 py-3.5 bg-[#FFF9E3] border-b-2 border-[#141414] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono-num text-xs font-black px-2 py-0.5 bg-[#536632] text-white">
                        {unit.gradeLabel}
                      </span>
                      <span className="font-mono-num text-xs font-black px-2 py-0.5 bg-[#141414] text-[#FFE566]">
                        UNIT {unit.unitNumber}
                      </span>
                      <h2 className="font-display font-black text-base text-[#141414]">
                        {unit.title}
                      </h2>
                      {unit.teacherName && (
                        <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-white border border-[#141414] text-[#4A443B]">
                          GV: {unit.teacherName}
                        </span>
                      )}
                    </div>
                    <span className="font-mono-num text-xs font-bold text-[#4A443B] inline-flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5" />
                      {unitExams.length} đề
                    </span>
                  </div>

                  <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {unitExams.map((ex) => (
                      <div
                        key={ex.id}
                        className="p-4 bg-[#FFF9ED] border-2 border-[#141414] shadow-[4px_4px_0_#141414] flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="font-mono-num text-[10px] font-bold px-1.5 py-0.5 bg-white border border-[#141414]">
                              {ex.code}
                            </span>
                            <span className="font-mono-num text-[11px] font-bold text-[#4A443B] inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {ex.durationMinutes}p
                            </span>
                          </div>
                          <h3 className="font-display font-black text-sm text-[#141414] leading-snug">
                            {ex.title}
                          </h3>
                          {ex.subtitle && (
                            <p className="text-xs font-semibold text-[#4A443B] mt-1 line-clamp-2">
                              {ex.subtitle}
                            </p>
                          )}
                        </div>

                        <div className="pt-3 border-t border-dashed border-[#141414] flex items-center justify-between gap-2">
                          <span className="font-mono-num text-xs font-bold text-[#15803D] inline-flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5" />
                            {ex.questionCount} câu
                          </span>
                          <button
                            type="button"
                            onClick={() => onStartExamId(ex.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#141414] text-white border-2 border-[#141414] font-display font-extrabold text-xs hover:bg-[#536632] nb-focus"
                          >
                            <span>Làm bài</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#FFE566]" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
