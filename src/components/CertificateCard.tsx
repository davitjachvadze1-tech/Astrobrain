import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Download, Lock } from 'lucide-react';
import { useAstro } from '../context/AstroContext';
import { QUIZZES } from '../data/quizzes';
import { getCosmicRank } from '../lib/utils';

const REQUIRED_CERTIFICATE_LEVEL = 5;
const REQUIRED_CERTIFICATE_XP = (REQUIRED_CERTIFICATE_LEVEL - 1) * 100;

export function CertificateCard() {
  const { user, displayName, xp, level, completedQuizzes } = useAstro();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [downloadUrl, setDownloadUrl] = useState<string>('');

  const learnerName = (user ? displayName : '') || 'მკვლევარი';
  const completedCount = Object.keys(completedQuizzes).length;
  const totalQuizzes = QUIZZES.length;
  const rank = getCosmicRank(xp);

  const isUnlocked = level >= REQUIRED_CERTIFICATE_LEVEL;
  const progressPct = Math.min(100, Math.round((xp / REQUIRED_CERTIFICATE_XP) * 100));
  const xpRemaining = Math.max(0, REQUIRED_CERTIFICATE_XP - xp);

  useEffect(() => {
    if (!isUnlocked) {
      setDownloadUrl('');
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1600;
    const H = 1130;

    // Deep space observatory background
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#050816');
    bgGrad.addColorStop(0.5, '#0A1022');
    bgGrad.addColorStop(1, '#0D152B');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial glow
    const glow = ctx.createRadialGradient(W * 0.5, H * 0.35, 30, W * 0.5, H * 0.35, 620);
    glow.addColorStop(0, 'rgba(52, 120, 246, 0.22)');
    glow.addColorStop(0.6, 'rgba(137, 87, 245, 0.08)');
    glow.addColorStop(1, 'rgba(5, 8, 22, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Outer & inner ceremonial frames
    ctx.strokeStyle = '#3478F6';
    ctx.lineWidth = 5;
    ctx.strokeRect(48, 48, W - 96, H - 96);

    ctx.strokeStyle = 'rgba(137, 87, 245, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(68, 68, W - 136, H - 136);

    // Corner orbital stars
    const stars = [
      [140, 140],
      [1460, 140],
      [140, 990],
      [1460, 990],
      [280, 240],
      [1320, 260],
      [250, 880],
      [1350, 860],
    ];
    stars.forEach(([sx, sy], i) => {
      ctx.fillStyle = i % 2 === 0 ? '#3478F6' : '#8957F5';
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Header
    ctx.textAlign = 'center';
    ctx.fillStyle = '#3478F6';
    ctx.font = '700 28px sans-serif';
    ctx.fillText('ASTROBRAIN · ასტრონომიის აკადემია', W / 2, 165);

    ctx.fillStyle = '#F5F7FF';
    ctx.font = '700 66px sans-serif';
    ctx.fillText('მიღწევის სერტიფიკატი', W / 2, 265);

    // Divider line
    ctx.strokeStyle = 'rgba(52, 120, 246, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W * 0.25, 310);
    ctx.lineTo(W * 0.75, 310);
    ctx.stroke();

    ctx.fillStyle = '#A4AEC4';
    ctx.font = '500 28px sans-serif';
    ctx.fillText('ადასტურებს, რომ კოსმოსის მკვლევარმა', W / 2, 390);

    // Learner Name
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 72px sans-serif';
    ctx.fillText(learnerName, W / 2, 495);

    // Rank badge
    ctx.fillStyle = 'rgba(52, 120, 246, 0.16)';
    ctx.strokeStyle = '#3478F6';
    ctx.lineWidth = 2;
    const badgeW = 540;
    const badgeH = 68;
    ctx.fillRect(W / 2 - badgeW / 2, 545, badgeW, badgeH);
    ctx.strokeRect(W / 2 - badgeW / 2, 545, badgeW, badgeH);

    ctx.fillStyle = '#9BC2FF';
    ctx.font = '600 30px sans-serif';
    ctx.fillText(`წოდება: ${rank.title}`, W / 2, 590);

    // Stats Row
    const stats = [
      { label: 'დაგროვებული XP', value: `${xp} XP` },
      { label: 'მიმდინარე დონე', value: `დონე ${level}` },
      { label: 'დასრულებული ქვიზები', value: `${completedCount} / ${totalQuizzes}` },
    ];

    stats.forEach((st, idx) => {
      const boxW = 360;
      const boxH = 145;
      const startX = W / 2 - (boxW * 3 + 60) / 2 + idx * (boxW + 30);
      const y = 680;
      ctx.fillStyle = '#0D152B';
      ctx.strokeStyle = 'rgba(100, 130, 255, 0.32)';
      ctx.lineWidth = 2;
      ctx.fillRect(startX, y, boxW, boxH);
      ctx.strokeRect(startX, y, boxW, boxH);

      ctx.fillStyle = '#A4AEC4';
      ctx.font = '500 22px sans-serif';
      ctx.fillText(st.label, startX + boxW / 2, y + 52);

      ctx.fillStyle = '#F5F7FF';
      ctx.font = '700 40px sans-serif';
      ctx.fillText(st.value, startX + boxW / 2, y + 108);
    });

    // Footer Signature & Seal
    const today = new Date().toLocaleDateString('ka-GE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    ctx.textAlign = 'left';
    ctx.fillStyle = '#A4AEC4';
    ctx.font = '500 22px sans-serif';
    ctx.fillText(`გაცემის თარიღი: ${today}`, 130, 965);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#3478F6';
    ctx.font = '700 26px sans-serif';
    ctx.fillText('AstroBrain Georgia', W - 130, 965);

    // Seal circle center bottom
    ctx.beginPath();
    ctx.arc(W / 2, 950, 56, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(137, 87, 245, 0.2)';
    ctx.fill();
    ctx.strokeStyle = '#8957F5';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#F5F7FF';
    ctx.font = '700 20px sans-serif';
    ctx.fillText('ASTRO', W / 2, 945);
    ctx.fillStyle = '#A4AEC4';
    ctx.font = '600 16px sans-serif';
    ctx.fillText('VERIFIED', W / 2, 970);

    try {
      setDownloadUrl(canvas.toDataURL('image/png'));
    } catch {
      setDownloadUrl('');
    }
  }, [completedCount, isUnlocked, learnerName, level, rank.title, totalQuizzes, xp]);

  return (
    <div className="astro-surface p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[rgba(100,130,255,0.16)] pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#8957F5]">
            {isUnlocked ? (
              <Award className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Lock className="w-4 h-4 text-[#A4AEC4]" aria-hidden="true" />
            )}
            <span>პერსონალური მიღწევა</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[#F5F7FF]">
            მკვლევარის სერტიფიკატი
          </h2>
          <p className="text-xs sm:text-sm text-[#A4AEC4]">
            {isUnlocked
              ? 'გილოცავ! მიაღწიე საჭირო დონეს. შეგიძლია ჩამოტვირთო შენი სერტიფიკატი PNG ფორმატში.'
              : `სერტიფიკატის ჩამოტვირთვა იხსნება მე-${REQUIRED_CERTIFICATE_LEVEL} დონეზე (${REQUIRED_CERTIFICATE_XP} XP).`}
          </p>
        </div>

        {isUnlocked ? (
          downloadUrl && (
            <a
              href={downloadUrl}
              download={`astrobrain-certificate-${learnerName}.png`}
              className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-[6px] bg-[#3478F6] hover:bg-[#2a67d8] text-white text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors self-start sm:self-auto"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>სერტიფიკატის ჩამოტვირთვა</span>
            </a>
          )
        ) : (
          <div className="inline-flex items-center gap-2 h-10 px-4 rounded-[6px] bg-[#0A1022] border border-[rgba(100,130,255,0.22)] text-xs font-medium text-[#A4AEC4] whitespace-nowrap shrink-0 self-start sm:self-auto">
            <Lock className="w-3.5 h-3.5 text-[#3478F6]" aria-hidden="true" />
            <span className="tabular-nums">
              დონე {level} / {REQUIRED_CERTIFICATE_LEVEL}
            </span>
          </div>
        )}
      </div>

      {isUnlocked ? (
        <div className="rounded-[8px] overflow-hidden border border-[rgba(100,130,255,0.22)] bg-[#050816]">
          <canvas
            ref={canvasRef}
            width={1600}
            height={1130}
            className="w-full h-auto block"
          />
        </div>
      ) : (
        <div className="rounded-[8px] border border-[rgba(100,130,255,0.18)] bg-[#0A1022] p-6 sm:p-8 flex flex-col items-center text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-[#0D152B] border border-[rgba(100,130,255,0.28)] flex items-center justify-center">
            <Lock className="w-6 h-6 text-[#3478F6]" aria-hidden="true" />
          </div>

          <div className="space-y-1.5 max-w-md">
            <h3 className="text-base sm:text-lg font-semibold text-[#F5F7FF]">
              სერტიფიკატი დროებით დაბლოკილია
            </h3>
            <p className="text-xs sm:text-sm text-[#A4AEC4] leading-relaxed">
              დააგროვე {REQUIRED_CERTIFICATE_XP} XP (მე-{REQUIRED_CERTIFICATE_LEVEL} დონე) კურსებისა და ქვიზების გავლით, რომ სერტიფიკატი გაიხსნას.
            </p>
          </div>

          <div className="w-full max-w-md space-y-2">
            <div className="flex items-center justify-between text-xs text-[#A4AEC4] tabular-nums">
              <span>პროგრესი: {xp} / {REQUIRED_CERTIFICATE_XP} XP</span>
              <span>დარჩენილია {xpRemaining} XP</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#050816] border border-[rgba(100,130,255,0.18)] overflow-hidden">
              <div
                className="h-full bg-[#3478F6] rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              to="/learn"
              className="inline-flex items-center justify-center h-10 px-5 rounded-[6px] bg-[#3478F6] hover:bg-[#2a67d8] text-white text-xs sm:text-sm font-medium transition-colors"
            >
              კურსების ნახვა
            </Link>
            <Link
              to="/quiz"
              className="inline-flex items-center justify-center h-10 px-5 rounded-[6px] border border-[rgba(100,130,255,0.24)] hover:border-[#3478F6] text-xs sm:text-sm font-medium text-[#F5F7FF] transition-colors"
            >
              ქვიზების გავლა
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
