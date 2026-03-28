'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

// ─── Brand Colors ──────────────────────────────────────────────────────────
const C = {
    red: '#f15b5b',
    blue: '#195B94',
    yellow: '#F2FF00',
    redDark: '#c43e3e',
    blueDark: '#0f3d66',
    green: '#00ED64',
};

// ─── Types ─────────────────────────────────────────────────────────────────
export interface QuizAnswer {
    questionIndex: number;
    answer: 'ya' | 'tidak';
}

interface ResultContainerProps {
    answers: QuizAnswer[];
    childName?: string;
    onRetake?: () => void;
}

// ─── M-CHAT Scoring Logic ──────────────────────────────────────────────────
const AT_RISK_TIDAK = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 19];
const AT_RISK_YA = [11, 12, 13, 14, 15, 16, 17, 18];
const CRITICAL_IDX = [1, 2, 4, 6, 8, 10];

const QUESTIONS_TEXT = [
    'Tertarik pada anak-anak lain',
    'Menunjuk dengan jari telunjuk',
    'Membawa benda untuk ditunjukkan',
    'Meniru tindakan orang lain',
    'Merespons saat dipanggil namanya',
    'Bermain pura-pura',
    'Menunjuk sesuatu yang menarik',
    'Berjalan dengan baik',
    'Menatap mata saat berbicara',
    'Sensitif terhadap kebisingan',
    'Tersenyum sebagai respons',
    'Kehilangan kemampuan berbicara',
    'Berjalan berjinjit',
    'Gerakan tangan tidak biasa',
    'Melihat dari sudut tidak biasa',
    'Memperhatikan benda kecil',
    'Tidak merasakan sakit',
    'Menatap sesuatu lama',
    'Minat pada cahaya/benda berputar',
    'Merespons senyuman',
];

// ─── 5 Weakness Categories ─────────────────────────────────────────────────
// Maps question indices → category
const WEAKNESS_CATEGORIES = {
    bicaraKomunikasi: {
        indices: [1, 2, 6, 11],
        label: 'Keterlambatan Bicara & Komunikasi',
        icon: '💬',
        color: '#6366f1',
        bg: '#eef2ff',
        border: '#a5b4fc',
        textColor: '#3730a3',
        desc: 'Anak belum menunjukkan minat berkomunikasi atau menggunakan gestur untuk berbagi informasi.',
        therapyName: 'Terapi Wicara (Speech Therapy)',
        therapyDesc: 'Sesi intensif bersama terapis wicara untuk melatih vokalisasi, pemahaman bahasa, dan komunikasi fungsional.',
        programDays: 45,
        pageSlug: '/terapi/wicara',
        activities: ['Latihan vokal & suara', 'Permainan sebut-nama benda', 'Bacakan buku dengan ekspresi'],
    },
    perilakuBerulang: {
        indices: [12, 13, 17, 18],
        label: 'Perilaku Berulang (Repetitive)',
        icon: '🔄',
        color: '#f59e0b',
        bg: '#fffbeb',
        border: '#fcd34d',
        textColor: '#78350f',
        desc: 'Anak menunjukkan gerakan atau minat yang berulang-ulang secara tidak biasa.',
        therapyName: 'Terapi ABA (Applied Behavior Analysis)',
        therapyDesc: 'Pendekatan berbasis data untuk membentuk perilaku baru dan mengurangi perilaku yang menghambat perkembangan.',
        programDays: 60,
        pageSlug: '/terapi/aba',
        activities: ['Jadwal rutinitas visual', 'Pengalihan minat bertahap', 'Reinforcement positif'],
    },
    kontakMata: {
        indices: [4, 8, 10, 19],
        label: 'Kontak Mata & Respons Sosial',
        icon: '👁️',
        color: '#0ea5e9',
        bg: '#f0f9ff',
        border: '#7dd3fc',
        textColor: '#0c4a6e',
        desc: 'Anak kurang merespons saat dipanggil, menghindari kontak mata, atau tidak bereaksi terhadap ekspresi wajah.',
        therapyName: 'Terapi DIR/Floortime',
        therapyDesc: 'Terapi berbasis hubungan yang mengikuti minat anak untuk membangun koneksi emosional dan kontak mata alami.',
        programDays: 30,
        pageSlug: '/terapi/floortime',
        activities: ['Sesi eye-contact game harian', 'Face-to-face play 10 menit', 'Nyanyikan lagu sambil bertatapan'],
    },
    caraBermain: {
        indices: [0, 3, 5],
        label: 'Cara Bermain & Interaksi Sosial',
        icon: '🧩',
        color: '#10b981',
        bg: '#ecfdf5',
        border: '#6ee7b7',
        textColor: '#064e3b',
        desc: 'Anak kurang tertarik bermain bersama orang lain, meniru, atau bermain pura-pura.',
        therapyName: 'Terapi Bermain (Play Therapy)',
        therapyDesc: 'Sesi bermain terstruktur bersama terapis untuk melatih giliran bermain, imitasi, dan imajinasi sosial.',
        programDays: 30,
        pageSlug: '/terapi/bermain',
        activities: ['Permainan giliran sederhana', 'Bermain peran boneka', 'Aktivitas seni & kreasi bersama'],
    },
    sensoriSensitif: {
        indices: [9, 14, 15, 16],
        label: 'Sensori Sensitif',
        icon: '🌊',
        color: '#ec4899',
        bg: '#fdf2f8',
        border: '#f9a8d4',
        textColor: '#831843',
        desc: 'Anak menunjukkan reaksi tidak biasa terhadap suara, cahaya, tekstur, atau sensasi fisik.',
        therapyName: 'Terapi Integrasi Sensorik (OT)',
        therapyDesc: 'Terapi okupasi khusus untuk membantu sistem saraf anak memproses dan merespons rangsangan sensorik secara seimbang.',
        programDays: 45,
        pageSlug: '/terapi/sensorik',
        activities: ['Aktivitas proprioseptif harian', 'Sensory diet pagi & sore', 'Permainan tekstur & air'],
    },
} as const;

type WeaknessCategoryKey = keyof typeof WEAKNESS_CATEGORIES;
type RiskLevel = 'rendah' | 'sedang' | 'tinggi';

// ─── Scoring ───────────────────────────────────────────────────────────────
interface WeaknessDetail {
    key: WeaknessCategoryKey;
    triggeredIndices: number[];
    severity: 'ringan' | 'sedang' | 'berat';
}

interface ScoreResult {
    riskScore: number;
    criticalScore: number;
    level: RiskLevel;
    atRiskItems: number[];
    weaknesses: WeaknessDetail[];
}

function calculateScore(answers: QuizAnswer[]): ScoreResult {
    const map: Record<number, 'ya' | 'tidak'> = {};
    answers.forEach(a => { map[a.questionIndex] = a.answer; });

    let riskScore = 0;
    let criticalScore = 0;
    const atRiskItems: number[] = [];

    for (let i = 0; i < 20; i++) {
        const ans = map[i];
        const isAtRisk =
            (AT_RISK_TIDAK.includes(i) && ans === 'tidak') ||
            (AT_RISK_YA.includes(i) && ans === 'ya');
        if (isAtRisk) {
            riskScore++;
            atRiskItems.push(i);
            if (CRITICAL_IDX.includes(i)) criticalScore++;
        }
    }

    let level: RiskLevel = 'rendah';
    if (riskScore >= 8 || criticalScore >= 2) level = 'tinggi';
    else if (riskScore >= 3) level = 'sedang';

    // Detect weaknesses per category
    const weaknesses: WeaknessDetail[] = [];
    (Object.keys(WEAKNESS_CATEGORIES) as WeaknessCategoryKey[]).forEach(key => {
        const cat = WEAKNESS_CATEGORIES[key];
        const triggered = cat.indices.filter(i => atRiskItems.includes(i));
        if (triggered.length > 0) {
            const ratio = triggered.length / cat.indices.length;
            const severity = ratio >= 0.75 ? 'berat' : ratio >= 0.5 ? 'sedang' : 'ringan';
            weaknesses.push({ key, triggeredIndices: triggered, severity });
        }
    });

    return { riskScore, criticalScore, level, atRiskItems, weaknesses };
}

// ─── Helpers ───────────────────────────────────────────────────────────────
function getTotalProgramDays(weaknesses: WeaknessDetail[]): number {
    if (weaknesses.length === 0) return 0;
    const maxDays = Math.max(...weaknesses.map(w => WEAKNESS_CATEGORIES[w.key].programDays));
    return weaknesses.length >= 3 ? maxDays + 15 : maxDays;
}

function getRescriningDays(weaknesses: WeaknessDetail[], level: RiskLevel): number {
    if (level === 'tinggi') return 30;
    return weaknesses.length >= 3 ? 90 : 60;
}

function addDays(days: number): string {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

// ─── Shared Button ─────────────────────────────────────────────────────────
const MongoBtn = ({
    onClick, children, variant = 'green', fullWidth = false,
}: {
    onClick: () => void;
    children: React.ReactNode;
    variant?: 'green' | 'ghost' | 'red' | 'blue';
    fullWidth?: boolean;
}) => {
    const [pressed, setPressed] = useState(false);
    const [hovered, setHovered] = useState(false);

    const styles: Record<string, React.CSSProperties> = {
        green: {
            background: pressed ? '#00c853' : hovered ? '#00ff6e' : C.green,
            border: '2px solid #000',
            boxShadow: pressed ? '2px 2px 0 #000' : hovered ? '5px 5px 0 #000' : '4px 4px 0 #000',
            transform: pressed ? 'translate(2px,2px)' : hovered ? 'translate(-1px,-1px)' : 'none',
            color: '#000',
        },
        ghost: {
            background: pressed ? '#f0f0f0' : hovered ? '#fff' : '#fafafa',
            border: '2px solid #000',
            boxShadow: pressed ? '2px 2px 0 #000' : hovered ? '5px 5px 0 #000' : '4px 4px 0 #000',
            transform: pressed ? 'translate(2px,2px)' : hovered ? 'translate(-1px,-1px)' : 'none',
            color: '#000',
        },
        red: {
            background: pressed ? C.redDark : hovered ? '#ff7070' : C.red,
            border: '2px solid #000',
            boxShadow: pressed ? '2px 2px 0 #000' : hovered ? '5px 5px 0 #000' : '4px 4px 0 #000',
            transform: pressed ? 'translate(2px,2px)' : hovered ? 'translate(-1px,-1px)' : 'none',
            color: '#fff',
        },
        blue: {
            background: pressed ? C.blueDark : hovered ? '#2472b8' : C.blue,
            border: '2px solid #000',
            boxShadow: pressed ? '2px 2px 0 #000' : hovered ? '5px 5px 0 #000' : '4px 4px 0 #000',
            transform: pressed ? 'translate(2px,2px)' : hovered ? 'translate(-1px,-1px)' : 'none',
            color: '#fff',
        },
    };

    return (
        <button
            onClick={onClick}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => { setHovered(false); setPressed(false); }}
            onMouseDown={() => setPressed(true)}
            onMouseUp={() => setPressed(false)}
            onTouchStart={() => setPressed(true)}
            onTouchEnd={() => setPressed(false)}
            className={`px-5 py-3 font-extrabold text-sm select-none flex items-center justify-center gap-2 ${fullWidth ? 'w-full' : ''}`}
            style={{ ...styles[variant], transition: 'all 0.12s ease', borderRadius: 10, cursor: 'pointer' }}
        >
            {children}
        </button>
    );
};

// ─── Score Ring ─────────────────────────────────────────────────────────────
const ScoreRing = ({ score, total, color }: { score: number; total: number; color: string }) => {
    const [animated, setAnimated] = useState(false);
    useEffect(() => {
        const t = setTimeout(() => setAnimated(true), 200);
        return () => clearTimeout(t);
    }, []);
    const r = 42;
    const circumference = 2 * Math.PI * r;
    const offset = circumference * (1 - (animated ? score / total : 0));
    return (
        <div className="relative flex items-center justify-center" style={{ width: 110, height: 110 }}>
            <svg width="110" height="110" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="55" cy="55" r={r} fill="none" stroke="#e5e7eb" strokeWidth="8" />
                <circle
                    cx="55" cy="55" r={r} fill="none" stroke={color} strokeWidth="8"
                    strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
                    style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.4,0,.2,1)' }}
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-black text-slate-800">{score}</span>
                <span className="text-[10px] font-bold text-gray-400">dari {total}</span>
            </div>
        </div>
    );
};

// ══════════════════════════════════════════════════════════════════════════
// ─── CONTENT PANELS ────────────────────────────────────────────────────────
// ══════════════════════════════════════════════════════════════════════════

// ── Rendah: reassuring, no panic ──────────────────────────────────────────
const LowRiskContent = ({ riskScore, total }: { riskScore: number; total: number }) => (
    <div className="flex flex-col gap-4">
        {/* Positive header */}
        <div
            className="rounded-2xl p-4"
            style={{ background: 'linear-gradient(135deg, #ecfdf5, #f0fdf4)', border: '1.5px solid #86efac' }}
        >
            <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">🎉</span>
                <p className="text-sm font-extrabold text-emerald-800">Tidak perlu khawatir!</p>
            </div>
            <p className="text-xs font-semibold text-emerald-700 leading-relaxed">
                Berdasarkan skrining M-CHAT-R, si kecil tumbuh kembang <strong>sesuai dengan anak seusianya</strong>.
                Skor {riskScore} dari {total} menunjukkan perkembangan sosial dan komunikasi yang baik.
            </p>
        </div>

        {/* What this means */}
        <div>
            <p className="text-[10px] font-extrabold uppercase tracking-widest mb-2" style={{ color: C.blue }}>
                Apa artinya ini?
            </p>
            <div className="flex flex-col gap-1.5">
                {[
                    { icon: '✅', text: 'Kontak mata dan respons sosial berkembang normal' },
                    { icon: '✅', text: 'Kemampuan komunikasi sesuai usia' },
                    { icon: '✅', text: 'Cara bermain dan interaksi sosial terlihat baik' },
                    { icon: '✅', text: 'Tidak ada indikasi sensori yang perlu dikhawatirkan' },
                ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2.5 p-2.5 rounded-xl"
                        style={{ background: '#fff', border: '1.5px solid #d1fae5' }}>
                        <span className="text-sm flex-shrink-0">{item.icon}</span>
                        <p className="text-xs font-semibold text-slate-700">{item.text}</p>
                    </div>
                ))}
            </div>
        </div>

        {/* Tips stimulasi */}
        <div>
            <p className="text-[10px] font-extrabold uppercase tracking-widest mb-2" style={{ color: C.blue }}>
                Tips Stimulasi Harian
            </p>
            <div className="flex flex-col gap-1.5">
                {[
                    { label: 'Bermain bersama', tip: 'Minimal 30 menit sehari bermain interaktif tanpa gadget', day: 'Setiap hari' },
                    { label: 'Baca buku', tip: 'Bacakan buku cerita dengan ekspresi dan tunjuk gambar sambil menyebut nama benda', day: '3× seminggu' },
                    { label: 'Sosialisasi', tip: 'Ajak bermain dengan teman sebaya di taman atau playgroup', day: '2× seminggu' },
                    { label: 'Pantau tumbuh kembang', tip: 'Lakukan pemeriksaan rutin ke dokter anak setiap 3–6 bulan', day: 'Rutin' },
                ].map((item, i) => (
                    <div key={i} className="p-2.5 rounded-xl" style={{ background: '#fff', border: '1.5px solid #e2dfef' }}>
                        <div className="flex items-center justify-between mb-0.5">
                            <p className="text-[10px] font-extrabold uppercase tracking-wide" style={{ color: C.blue }}>{item.label}</p>
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full"
                                style={{ background: '#dcfce7', color: '#166534' }}>{item.day}</span>
                        </div>
                        <p className="text-xs font-semibold text-slate-600 leading-relaxed">{item.tip}</p>
                    </div>
                ))}
            </div>
        </div>

        {/* Re-screen schedule */}
        <div
            className="rounded-xl p-3 flex items-center gap-3"
            style={{ background: '#f0fdf4', border: '1.5px dashed #86efac' }}
        >
            <span className="text-xl flex-shrink-0">📅</span>
            <div>
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-800 mb-0.5">Skrining Berikutnya</p>
                <p className="text-xs font-semibold text-emerald-700">
                    Lakukan skrining ulang dalam <strong>6 bulan</strong> atau saat ada perubahan perilaku yang mencolok.
                </p>
                <p className="text-[10px] font-bold text-emerald-500 mt-0.5">Estimasi: {addDays(180)}</p>
            </div>
        </div>
    </div>
);

// ── Sedang: weakness categories + therapy referral + program ──────────────
const MediumRiskContent = ({
    weaknesses, riskScore, total,
}: {
    weaknesses: WeaknessDetail[];
    riskScore: number;
    total: number;
}) => {
    const router = useRouter();
    const programDays = getTotalProgramDays(weaknesses);
    const rescreenDays = getRescriningDays(weaknesses, 'sedang');
    const [expanded, setExpanded] = useState<WeaknessCategoryKey | null>(null);

    return (
        <div className="flex flex-col gap-4">
            {/* Summary alert */}
            <div className="rounded-2xl p-3.5" style={{ background: '#fffbeb', border: '1.5px solid #fcd34d' }}>
                <div className="flex items-start gap-2">
                    <span className="text-lg flex-shrink-0">🔍</span>
                    <div>
                        <p className="text-xs font-extrabold text-amber-800 mb-1">Perlu perhatian lebih lanjut</p>
                        <p className="text-xs font-semibold text-amber-700 leading-relaxed">
                            Ditemukan <strong>{weaknesses.length} area</strong> yang perlu distimulasi lebih.
                            Bukan diagnosis — ini panduan untuk membantu si kecil berkembang optimal.
                        </p>
                    </div>
                </div>
            </div>

            {/* Weakness cards with therapy referral */}
            <div>
                <p className="text-[10px] font-extrabold uppercase tracking-widest mb-2" style={{ color: C.red }}>
                    Area yang Perlu Perhatian ({weaknesses.length})
                </p>
                <div className="flex flex-col gap-2">
                    {weaknesses.map((w) => {
                        const cat = WEAKNESS_CATEGORIES[w.key];
                        const isOpen = expanded === w.key;
                        const severityLabel = w.severity === 'berat' ? '⚠️ Berat' : w.severity === 'sedang' ? '🔸 Sedang' : '🔹 Ringan';
                        const severityBg = w.severity === 'berat' ? '#fee2e2' : w.severity === 'sedang' ? '#fef3c7' : '#eff6ff';
                        const severityColor = w.severity === 'berat' ? '#991b1b' : w.severity === 'sedang' ? '#92400e' : '#1e40af';

                        return (
                            <div key={w.key} className="rounded-xl overflow-hidden"
                                style={{ border: `1.5px solid ${cat.border}`, background: cat.bg }}>
                                {/* Header */}
                                <button
                                    className="w-full flex items-center justify-between p-3 text-left"
                                    onClick={() => setExpanded(isOpen ? null : w.key)}
                                    style={{ cursor: 'pointer', background: 'transparent', border: 'none' }}
                                >
                                    <div className="flex items-center gap-2">
                                        <span className="text-base">{cat.icon}</span>
                                        <div>
                                            <p className="text-xs font-extrabold" style={{ color: cat.textColor }}>{cat.label}</p>
                                            <p className="text-[10px] font-semibold text-slate-500">
                                                {w.triggeredIndices.length}/{cat.indices.length} indikator terpicu
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full"
                                            style={{ background: severityBg, color: severityColor }}>{severityLabel}</span>
                                        <span className="text-xs text-gray-400">{isOpen ? '▲' : '▼'}</span>
                                    </div>
                                </button>

                                {/* Expanded detail */}
                                {isOpen && (
                                    <div className="px-3 pb-3 flex flex-col gap-2.5 border-t"
                                        style={{ borderColor: cat.border }}>
                                        <p className="text-xs font-semibold text-slate-600 leading-relaxed pt-2.5">{cat.desc}</p>

                                        {/* Triggered questions */}
                                        <div>
                                            <p className="text-[10px] font-extrabold uppercase mb-1" style={{ color: cat.textColor }}>
                                                Indikator Terdeteksi
                                            </p>
                                            <div className="flex flex-col gap-1">
                                                {w.triggeredIndices.map(idx => (
                                                    <div key={idx} className="flex items-center gap-1.5">
                                                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: cat.color, flexShrink: 0, display: 'inline-block' }} />
                                                        <span className="text-[10px] font-semibold text-slate-600">#{idx + 1} — {QUESTIONS_TEXT[idx]}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Therapy referral */}
                                        <div className="rounded-xl p-2.5"
                                            style={{ background: '#fff', border: `1.5px solid ${cat.border}` }}>
                                            <div className="flex items-start gap-2 mb-2">
                                                <span className="text-sm">🏥</span>
                                                <div>
                                                    <p className="text-[10px] font-extrabold uppercase tracking-wide mb-0.5"
                                                        style={{ color: cat.textColor }}>Rekomendasi Terapi</p>
                                                    <p className="text-xs font-extrabold text-slate-800">{cat.therapyName}</p>
                                                    <p className="text-[10px] font-semibold text-slate-500 mt-0.5 leading-relaxed">{cat.therapyDesc}</p>
                                                </div>
                                            </div>
                                            {/* Program duration badge */}
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full"
                                                    style={{ background: cat.bg, color: cat.textColor, border: `1px solid ${cat.border}` }}>
                                                    ⏱ Program {cat.programDays} Hari
                                                </span>
                                            </div>
                                            {/* Home activities */}
                                            <p className="text-[9px] font-extrabold uppercase tracking-widest text-gray-400 mb-1">Aktivitas Rumah</p>
                                            {cat.activities.map((act, i) => (
                                                <div key={i} className="flex items-center gap-1.5 mb-0.5">
                                                    <span className="text-[10px]">→</span>
                                                    <span className="text-[10px] font-semibold text-slate-600">{act}</span>
                                                </div>
                                            ))}
                                            {/* CTA */}
                                            <button
                                                className="w-full mt-2.5 py-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5"
                                                onClick={() => router.push(cat.pageSlug)}
                                                style={{ background: cat.color, color: '#fff', border: 'none', cursor: 'pointer' }}
                                            >
                                                Lihat Materi Pembelajaran {cat.icon}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Learning program summary */}
            <div className="rounded-xl p-3.5" style={{ background: `${C.blue}10`, border: `1.5px solid ${C.blue}40` }}>
                <p className="text-[10px] font-extrabold uppercase tracking-widest mb-2" style={{ color: C.blue }}>
                    📋 Rencana Program Anda
                </p>
                <div className="flex gap-2">
                    <div className="flex-1 rounded-lg p-2.5" style={{ background: '#fff', border: `1px solid ${C.blue}30` }}>
                        <p className="text-[9px] font-extrabold uppercase text-slate-400 mb-0.5">Durasi Program</p>
                        <p className="text-xl font-black" style={{ color: C.blue }}>{programDays}</p>
                        <p className="text-[10px] font-bold text-slate-500">hari</p>
                    </div>
                    <div className="flex-1 rounded-lg p-2.5" style={{ background: '#fff', border: `1px solid ${C.blue}30` }}>
                        <p className="text-[9px] font-extrabold uppercase text-slate-400 mb-0.5">Area Terapi</p>
                        <p className="text-xl font-black" style={{ color: C.blue }}>{weaknesses.length}</p>
                        <p className="text-[10px] font-bold text-slate-500">kategori</p>
                    </div>
                    <div className="flex-1 rounded-lg p-2.5" style={{ background: '#fff', border: `1px solid ${C.blue}30` }}>
                        <p className="text-[9px] font-extrabold uppercase text-slate-400 mb-0.5">Skrining Ulang</p>
                        <p className="text-xl font-black" style={{ color: C.blue }}>{rescreenDays}</p>
                        <p className="text-[10px] font-bold text-slate-500">hari lagi</p>
                    </div>
                </div>
            </div>

            {/* Rescreening reminder */}
            <div className="rounded-xl p-3 flex items-center gap-3"
                style={{ background: '#fffbeb', border: '1.5px dashed #fcd34d' }}>
                <span className="text-xl flex-shrink-0">📅</span>
                <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-amber-800 mb-0.5">Jadwal Skrining Ulang</p>
                    <p className="text-xs font-semibold text-amber-700">
                        Setelah menyelesaikan program {programDays} hari, lakukan skrining ulang untuk melihat perkembangan.
                    </p>
                    <p className="text-[10px] font-bold text-amber-500 mt-0.5">Target: {addDays(rescreenDays)}</p>
                </div>
            </div>

            {/* Doctor consult nudge */}
            <div className="rounded-xl p-3" style={{ background: '#f0f9ff', border: '1.5px solid #7dd3fc' }}>
                <div className="flex items-start gap-2">
                    <span className="text-base flex-shrink-0">👨‍⚕️</span>
                    <p className="text-xs font-semibold text-sky-800 leading-relaxed">
                        Disarankan juga melakukan <strong>konsultasi dengan dokter anak</strong> atau ahli tumbuh kembang
                        untuk evaluasi langsung. Program di atas bersifat pendukung, bukan pengganti pemeriksaan klinis.
                    </p>
                </div>
            </div>
        </div>
    );
};

// ── Tinggi: weakness + urgent professional referral ───────────────────────
const HighRiskContent = ({
    weaknesses, riskScore, criticalScore,
}: {
    weaknesses: WeaknessDetail[];
    riskScore: number;
    criticalScore: number;
}) => {
    const router = useRouter();

    const REFERRAL_TYPES = [
        {
            title: 'Dokter Spesialis Anak (Sp.A)',
            desc: 'Langkah pertama: minta surat rujukan dan evaluasi tumbuh kembang komprehensif.',
            icon: '🏥',
            urgency: 'Dalam 1 minggu',
            urgencyColor: '#991b1b',
            urgencyBg: '#fee2e2',
            slug: '/rujukan/dokter-anak',
        },
        {
            title: 'Psikiater / Psikolog Anak',
            desc: 'Evaluasi perilaku, kognitif, dan emosional secara mendalam oleh profesional klinis.',
            icon: '🧠',
            urgency: 'Dalam 2 minggu',
            urgencyColor: '#7c2d12',
            urgencyBg: '#fff7ed',
            slug: '/rujukan/psikiater',
        },
        {
            title: 'Pusat Terapi Terpadu',
            desc: 'Penanganan multidisiplin: terapi wicara, OT, ABA, dan psikologi dalam satu tempat.',
            icon: '🌟',
            urgency: 'Segera',
            urgencyColor: '#1e3a5f',
            urgencyBg: '#eff6ff',
            slug: '/rujukan/pusat-terapi',
        },
    ] as const;

    return (
        <div className="flex flex-col gap-4">
            {/* Urgent alert */}
            <div className="rounded-2xl p-3.5" style={{ background: '#fef2f2', border: '2px solid #fca5a5' }}>
                <div className="flex items-start gap-2">
                    <span className="text-lg flex-shrink-0">🚨</span>
                    <div>
                        <p className="text-xs font-extrabold text-red-800 mb-1">Diperlukan Tindakan Segera</p>
                        <p className="text-xs font-semibold text-red-700 leading-relaxed">
                            Skor {riskScore}/20 dengan {criticalScore} item kritis menunjukkan perlunya evaluasi profesional
                            <strong> sesegera mungkin</strong>. Intervensi dini adalah kunci.
                        </p>
                    </div>
                </div>
            </div>

            {/* Key weaknesses found */}
            {weaknesses.length > 0 && (
                <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-widest mb-2" style={{ color: C.red }}>
                        Area Kritis yang Terdeteksi ({weaknesses.length})
                    </p>
                    <div className="flex flex-col gap-1.5">
                        {weaknesses.map((w) => {
                            const cat = WEAKNESS_CATEGORIES[w.key];
                            return (
                                <div key={w.key} className="rounded-xl p-2.5 flex items-start gap-2.5"
                                    style={{ background: cat.bg, border: `1.5px solid ${cat.border}` }}>
                                    <span className="text-base flex-shrink-0">{cat.icon}</span>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between">
                                            <p className="text-[10px] font-extrabold uppercase" style={{ color: cat.textColor }}>
                                                {cat.label}
                                            </p>
                                            <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full"
                                                style={{ background: '#fee2e2', color: C.redDark }}>
                                                {w.severity}
                                            </span>
                                        </div>
                                        <p className="text-[10px] font-semibold text-slate-500 mt-0.5">
                                            {w.triggeredIndices.length} indikator: {w.triggeredIndices.map(i => `#${i + 1}`).join(', ')}
                                        </p>
                                        <p className="text-[10px] font-semibold text-slate-600 mt-0.5 leading-relaxed">{cat.desc}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Professional referral cards */}
            <div>
                <p className="text-[10px] font-extrabold uppercase tracking-widest mb-2" style={{ color: C.blue }}>
                    Rujukan Profesional yang Disarankan
                </p>
                <div className="flex flex-col gap-2">
                    {REFERRAL_TYPES.map((ref, i) => (
                        <div key={i} className="rounded-xl overflow-hidden"
                            style={{ background: '#fff', border: '1.5px solid #e2dfef' }}>
                            <div className="p-3">
                                <div className="flex items-start justify-between gap-2 mb-1.5">
                                    <div className="flex items-center gap-2">
                                        <span className="text-base">{ref.icon}</span>
                                        <p className="text-xs font-extrabold text-slate-800">{ref.title}</p>
                                    </div>
                                    <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full flex-shrink-0"
                                        style={{ background: ref.urgencyBg, color: ref.urgencyColor }}>
                                        ⏰ {ref.urgency}
                                    </span>
                                </div>
                                <p className="text-[10px] font-semibold text-slate-500 leading-relaxed mb-2">{ref.desc}</p>
                                <button
                                    className="w-full py-1.5 rounded-lg text-[10px] font-extrabold flex items-center justify-center gap-1.5"
                                    onClick={() => router.push(ref.slug)}
                                    style={{ background: C.red, color: '#fff', border: 'none', cursor: 'pointer' }}
                                >
                                    Cari {ref.title.split(' ')[0]} Terdekat →
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* What to bring */}
            <div className="rounded-xl p-3" style={{ background: '#f8fafc', border: '1.5px solid #e2e8f0' }}>
                <p className="text-[10px] font-extrabold uppercase tracking-widest mb-2 text-slate-600">
                    📋 Persiapan Sebelum ke Dokter
                </p>
                {[
                    'Catat hasil skrining ini untuk dibawa ke dokter',
                    'Rekam video singkat perilaku anak sehari-hari',
                    'Catat milestone perkembangan sejak lahir',
                    'Bawa riwayat kehamilan & kelahiran',
                ].map((item, i) => (
                    <div key={i} className="flex items-start gap-2 mb-1">
                        <span className="text-xs font-extrabold flex-shrink-0" style={{ color: C.blue }}>✓</span>
                        <p className="text-[10px] font-semibold text-slate-600">{item}</p>
                    </div>
                ))}
            </div>

            {/* Rescreening post-evaluation */}
            <div className="rounded-xl p-3 flex items-center gap-3"
                style={{ background: '#fef2f2', border: '1.5px dashed #fca5a5' }}>
                <span className="text-xl flex-shrink-0">📅</span>
                <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-red-800 mb-0.5">
                        Skrining Ulang Pasca Evaluasi
                    </p>
                    <p className="text-xs font-semibold text-red-700">
                        Setelah mendapat penanganan dari profesional, lakukan skrining ulang dalam <strong>30 hari</strong>.
                    </p>
                    <p className="text-[10px] font-bold text-red-400 mt-0.5">Target: {addDays(30)}</p>
                </div>
            </div>

            {/* Emotional support */}
            <div className="rounded-xl p-3" style={{ background: '#f0f9ff', border: '1.5px solid #7dd3fc' }}>
                <div className="flex items-start gap-2">
                    <span className="text-base flex-shrink-0">💙</span>
                    <p className="text-xs font-semibold text-sky-800 leading-relaxed">
                        Ingat: <strong>ini bukan akhir perjalanan, ini awalnya.</strong> Banyak anak yang mendapat
                        intervensi dini berkembang luar biasa. Anda sudah melakukan langkah terbaik dengan melakukan skrining ini.
                    </p>
                </div>
            </div>
        </div>
    );
};

// ══════════════════════════════════════════════════════════════════════════
// ─── Main Result Component ─────────────────────────────────────────────────
// ══════════════════════════════════════════════════════════════════════════

const LEVEL_META = {
    rendah: {
        label: 'Risiko Rendah', labelEn: 'Low Risk', emoji: '🟢',
        color: '#22c55e', textColor: '#064e3b', bg: '#f0fdf4', border: '#86efac',
        badgeBg: '#dcfce7',
        imageUrl: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=800&h=1000&fit=crop&auto=format',
        heroTitle: 'Tumbuh kembang\nyang menjanjikan ✨',
        ctaLabel: 'Lihat Tips Stimulasi', ctaIcon: '✨', ctaVariant: 'green' as const,
    },
    sedang: {
        label: 'Risiko Sedang', labelEn: 'Medium Risk', emoji: '🟡',
        color: '#eab308', textColor: '#713f12', bg: '#fefce8', border: '#fde047',
        badgeBg: '#fef9c3',
        imageUrl: 'https://images.unsplash.com/photo-1536640712-4d4c36ff0e4e?w=800&h=1000&fit=crop&auto=format',
        heroTitle: 'Perlu perhatian\nlebih lanjut 🔍',
        ctaLabel: 'Mulai Program Terapi', ctaIcon: '🗺️', ctaVariant: 'blue' as const,
    },
    tinggi: {
        label: 'Risiko Tinggi', labelEn: 'High Risk', emoji: '🔴',
        color: '#ef4444', textColor: '#7f1d1d', bg: '#fef2f2', border: '#fca5a5',
        badgeBg: '#fee2e2',
        imageUrl: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&h=1000&fit=crop&auto=format',
        heroTitle: 'Jangan tunda,\nsegera konsultasi 💙',
        ctaLabel: 'Cari Dokter Sekarang', ctaIcon: '📞', ctaVariant: 'red' as const,
    },
};


const ResultContainer = ({ answers, childName = 'si kecil', onRetake }: ResultContainerProps) => {
    const router = useRouter();
    const { riskScore, criticalScore, level, atRiskItems, weaknesses } = calculateScore(answers);
    const meta = LEVEL_META[level];
    const total = 20;

    return (
        /*
         * RESPONSIVE STRATEGY
         * ALL sizes : card is height-capped (100dvh minus nav/padding) — no overflow outside viewport
         * mobile (<md): flex-col · sticky header → single scrollable body (image banner + content stacked)
         * desktop (≥md): flex-row · sticky header → left content scrolls · right image fills height
         *
         * Key: use `100dvh` so mobile browser chrome (address bar) is correctly excluded.
         */
        <div
            className="rounded-2xl sm:rounded-[28px] w-full max-w-[1000px] border border-slate-200/60 flex flex-col overflow-hidden"
            style={{
                background: '#fdf8f2',
                boxShadow: '0 20px 60px rgba(25,91,148,.14), 0 4px 16px rgba(0,0,0,.06)',
                /* cap height on ALL devices — dvh accounts for mobile browser chrome */
                maxHeight: 'calc(100dvh - 80px)',
                height: 'calc(100dvh - 80px)',
            }}
        >
            {/* ── Brand bar ── */}
            <div className="h-1.5 flex-shrink-0"
                style={{ background: `linear-gradient(90deg, ${C.red}, ${C.blue}, ${C.yellow})` }} />

            {/* ── Top header ── */}
            <div className="px-4 sm:px-6 md:px-8 pt-3 pb-2 sm:pt-4 sm:pb-3 flex-shrink-0 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] border border-black sm:text-xs font-extrabold px-2.5 sm:px-3 py-1 rounded-full"
                        style={{ background: `${C.yellow}`, color: C.blue }}>
                        Hasil Skrining
                    </span>
                    <span className="text-[10px] sm:text-xs font-extrabold px-2.5 sm:px-3 py-1 rounded-full"
                        style={{ background: meta.badgeBg, color: meta.textColor, border: `1.5px solid ${meta.border}` }}>
                        {meta.emoji} {meta.label}
                    </span>
                    {weaknesses.length > 0 && level !== 'rendah' && (
                        <span className="text-[10px] sm:text-xs font-extrabold px-2.5 sm:px-3 py-1 rounded-full"
                            style={{ background: '#f1f5f9', color: '#475569', border: '1.5px solid #cbd5e1' }}>
                            {weaknesses.length} area
                        </span>
                    )}
                </div>
                <span className="text-[10px] sm:text-xs font-bold text-gray-400 flex-shrink-0 hidden sm:inline">
                    {total} pertanyaan selesai
                </span>
            </div>

            {/* ── Progress strip ── */}
            <div className="px-4 sm:px-6 md:px-8 pb-3 flex-shrink-0">
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden border border-gray-200">
                    <div className="h-full rounded-full"
                        style={{ width: '100%', background: `linear-gradient(90deg, ${C.red}, ${C.blue})` }} />
                </div>
                <div className="flex gap-1 mt-2 flex-wrap">
                    {Array.from({ length: total }).map((_, i) => (
                        <div key={i} className="rounded-full flex-shrink-0"
                            style={{ width: 8, height: 8, background: atRiskItems.includes(i) ? C.red : C.green }} />
                    ))}
                </div>
                <div className="flex gap-3 mt-1">
                    <span className="text-[10px] font-semibold text-gray-400 flex items-center gap-1">
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: C.green, display: 'inline-block' }} />
                        Aman ({total - riskScore})
                    </span>
                    <span className="text-[10px] font-semibold text-gray-400 flex items-center gap-1">
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: C.red, display: 'inline-block' }} />
                        Perlu perhatian ({riskScore})
                    </span>
                </div>
            </div>

            <div className="mx-4 sm:mx-6 md:mx-8 h-px bg-amber-100 flex-shrink-0" />

            {/*
             * ── Body ──────────────────────────────────────────────────────────
             * mobile  : single column, THIS div is overflow-y-auto (image + content stacked inside)
             * desktop : flex-row, this div is just a row wrapper — scroll lives in left child
             */}
            <div className="flex-1 min-h-0 overflow-y-auto md:overflow-hidden flex flex-col md:flex-row">

                {/* ── IMAGE ──────────────────────────────────────────────────────
                 *  mobile : stacked at top of scroll area, fixed banner height
                 *  desktop: right panel, fills remaining height, NOT scrolling
                 */}
                <div className="order-first md:order-last w-full flex-shrink-0 h-48 sm:h-56 md:h-auto md:flex-1 overflow-hidden relative">
                    <img
                        src={meta.imageUrl}
                        alt={`Ilustrasi hasil ${level}`}
                        className="w-full h-full object-cover block"
                    />
                    {/* Gradient overlay */}
                    <div className="absolute inset-0"
                        style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.1) 60%, transparent 100%)' }} />

                    {/* Hero text */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 md:p-6">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full mb-1.5"
                            style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.3)' }}>
                            <span className="text-white text-[10px] sm:text-xs font-extrabold tracking-wide">
                                Tentang {childName}
                            </span>
                        </div>
                        <p className="text-white text-sm sm:text-base md:text-xl font-black leading-snug drop-shadow-lg whitespace-pre-line">
                            {meta.heroTitle}
                        </p>
                        {level !== 'rendah' && weaknesses.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-1.5">
                                {weaknesses.map(w => (
                                    <span key={w.key} className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                                        style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.3)' }}>
                                        {WEAKNESS_CATEGORIES[w.key].icon} {WEAKNESS_CATEGORIES[w.key].label.split(' ')[0]}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Top-right risk badge */}
                    <div className="absolute top-3 right-3 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full flex items-center gap-1.5"
                        style={{
                            background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(8px)',
                            border: `2px solid ${meta.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                        }}>
                        <span style={{ fontSize: 11 }}>{meta.emoji}</span>
                        <span className="text-[10px] sm:text-xs font-extrabold" style={{ color: meta.textColor }}>{meta.labelEn}</span>
                    </div>
                </div>

                {/* ── CONTENT ────────────────────────────────────────────────────
                 *  mobile : full width, continues below image inside the outer scroll area
                 *  desktop: left half, has its OWN overflow-y-auto (outer body is overflow-hidden on md)
                 */}
                <div
                    className="order-last md:order-first flex flex-col w-full md:w-1/2 md:flex-shrink-0 px-4 sm:px-6 md:px-8 py-4 sm:py-5 gap-4 md:overflow-y-auto"
                    style={{ borderRight: `1px solid ${C.blue}18` }}
                >
                    {/* Score ring row */}
                    <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0">
                        <ScoreRing
                            score={riskScore} total={total}
                            color={level === 'sedang' ? '#eab308' : meta.color}
                        />
                        <div>
                            <p className="text-[10px] font-extrabold uppercase tracking-widest mb-1" style={{ color: C.red }}>
                                Skor Risiko
                            </p>
                            <p className="text-2xl sm:text-3xl font-black text-slate-800 leading-none">
                                {riskScore}
                                <span className="text-sm sm:text-base font-bold text-gray-400 ml-1">/ {total}</span>
                            </p>
                            {level !== 'rendah' && criticalScore > 0 && (
                                <p className="text-[10px] font-bold mt-1" style={{ color: C.red }}>
                                    ⚠️ {criticalScore} item kritis
                                </p>
                            )}
                            <div className="mt-1.5 sm:mt-2 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-extrabold"
                                style={{ background: meta.badgeBg, color: meta.textColor, border: `1.5px solid ${meta.border}` }}>
                                {meta.emoji} {meta.label}
                            </div>
                        </div>
                    </div>

                    <div className="h-px bg-amber-100 flex-shrink-0" />

                    {/* Dynamic content per risk level */}
                    {level === 'rendah' && <LowRiskContent riskScore={riskScore} total={total} />}
                    {level === 'sedang' && <MediumRiskContent weaknesses={weaknesses} riskScore={riskScore} total={total} />}
                    {level === 'tinggi' && <HighRiskContent weaknesses={weaknesses} riskScore={riskScore} criticalScore={criticalScore} />}

                    {/* Disclaimer */}
                    <p className="text-[10px] font-semibold text-gray-400 leading-relaxed border-t border-amber-100 pt-3 flex-shrink-0">
                        ⚠️ Hasil ini bukan diagnosis medis. M-CHAT-R adalah alat skrining awal yang membantu
                        mengidentifikasi anak yang memerlukan evaluasi lebih lanjut.
                    </p>

                    {/* Action buttons */}
                    <div className="flex flex-col gap-2 flex-shrink-0 pb-4 sm:pb-2 md:pb-0">
                        <MongoBtn
                            onClick={() => router.push(level === 'tinggi' ? '/rujukan/dokter-anak' : level === 'sedang' ? '/terapi' : '/stimulasi')}
                            variant={meta.ctaVariant} fullWidth>
                            <span>{meta.ctaIcon}</span>
                            <span>{meta.ctaLabel}</span>
                        </MongoBtn>
                        <div className="flex gap-2">
                            <MongoBtn onClick={() => onRetake ? onRetake() : router.push('/screening/quiz')}
                                variant="ghost" fullWidth>
                                <span>↩</span><span>Ulangi</span>
                            </MongoBtn>
                            <MongoBtn onClick={() => router.push('/main/dashboard')} variant="ghost" fullWidth>
                                <span>🏠</span><span>Dashboard</span>
                            </MongoBtn>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResultContainer;