'use client';

import React, { useState } from 'react';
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

interface QuizContainerProps {
    onComplete: (answers: QuizAnswer[]) => void;
    childName?: string;
}

// ─── Sample Questions (20 pertanyaan M-CHAT style) ─────────────────────────
const QUESTIONS = [
    { id: 1, text: 'Apakah anak Anda tertarik pada anak-anak lain?', imageUrl: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=600&h=400&fit=crop&auto=format' },
    { id: 2, text: 'Apakah anak Anda pernah menggunakan jari telunjuk untuk menunjuk sesuatu?', imageUrl: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=600&h=400&fit=crop&auto=format' },
    { id: 3, text: 'Apakah anak Anda pernah membawa benda untuk ditunjukkan kepada Anda?', imageUrl: 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=600&h=400&fit=crop&auto=format' },
    { id: 4, text: 'Apakah anak Anda dapat meniru (mencontoh) tindakan orang lain?', imageUrl: 'https://images.unsplash.com/photo-1476703993599-0035a21b17a9?w=600&h=400&fit=crop&auto=format' },
    { id: 5, text: 'Apakah anak Anda merespons ketika dipanggil namanya?', imageUrl: 'https://images.unsplash.com/photo-1484820540004-14229fe36ca4?w=600&h=400&fit=crop&auto=format' },
    { id: 6, text: 'Apakah anak Anda pernah melakukan permainan pura-pura (misalnya, berpura-pura menelepon)?', imageUrl: 'https://images.unsplash.com/photo-1560813962-ff3d8fcf59ba?w=600&h=400&fit=crop&auto=format' },
    { id: 7, text: 'Apakah anak Anda pernah menggunakan jari untuk menunjuk pada sesuatu yang menarik?', imageUrl: 'https://images.unsplash.com/photo-1472162072942-cd5147eb3902?w=600&h=400&fit=crop&auto=format' },
    { id: 8, text: 'Apakah anak Anda dapat berjalan dengan baik?', imageUrl: 'https://images.unsplash.com/photo-1591560236538-2d9ca64c7009?w=600&h=400&fit=crop&auto=format' },
    { id: 9, text: 'Apakah anak Anda menatap mata Anda ketika berbicara atau bermain?', imageUrl: 'https://images.unsplash.com/photo-1519340241574-2cec6aef0c01?w=600&h=400&fit=crop&auto=format' },
    { id: 10, text: 'Apakah anak Anda tampak sensitif terhadap kebisingan?', imageUrl: 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=600&h=400&fit=crop&auto=format' },
    { id: 11, text: 'Apakah anak Anda tersenyum sebagai respons terhadap wajah atau senyum Anda?', imageUrl: 'https://images.unsplash.com/photo-1519340241574-2cec6aef0c01?w=600&h=400&fit=crop&auto=format' },
    { id: 12, text: 'Apakah anak Anda pernah kehilangan kemampuan berbicara atau kemampuan sosial yang sebelumnya dimiliki?', imageUrl: 'https://images.unsplash.com/photo-1484820540004-14229fe36ca4?w=600&h=400&fit=crop&auto=format' },
    { id: 13, text: 'Apakah anak Anda pernah berjalan berjinjit?', imageUrl: 'https://images.unsplash.com/photo-1591560236538-2d9ca64c7009?w=600&h=400&fit=crop&auto=format' },
    { id: 14, text: 'Apakah anak Anda membuat gerakan tangan atau jari yang tidak biasa di dekat mata mereka?', imageUrl: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=600&h=400&fit=crop&auto=format' },
    { id: 15, text: 'Apakah anak Anda melihat pada benda-benda dari sudut yang tidak biasa?', imageUrl: 'https://images.unsplash.com/photo-1472162072942-cd5147eb3902?w=600&h=400&fit=crop&auto=format' },
    { id: 16, text: 'Apakah anak Anda memperhatikan benda kecil di sekitar lingkungannya?', imageUrl: 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=600&h=400&fit=crop&auto=format' },
    { id: 17, text: 'Apakah anak Anda tampak tidak merasakan sakit ketika terluka?', imageUrl: 'https://images.unsplash.com/photo-1560813962-ff3d8fcf59ba?w=600&h=400&fit=crop&auto=format' },
    { id: 18, text: 'Apakah anak Anda sering menatap atau memandangi sesuatu dalam waktu lama?', imageUrl: 'https://images.unsplash.com/photo-1476703993599-0035a21b17a9?w=600&h=400&fit=crop&auto=format' },
    { id: 19, text: 'Apakah anak Anda menunjukkan minat pada cahaya atau benda berputar?', imageUrl: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=600&h=400&fit=crop&auto=format' },
    { id: 20, text: 'Apakah anak Anda merespons ketika Anda tersenyum padanya?', imageUrl: 'https://images.unsplash.com/photo-1519340241574-2cec6aef0c01?w=600&h=400&fit=crop&auto=format' },
];

// ─── Right Illustration with real image ───────────────────────────────────
// Mobile: full-width banner at top of question body
// Desktop: large square on the right side
const QuestionImage = ({ imageUrl, alt, mobile = false }: { imageUrl: string; alt?: string; mobile?: boolean }) => {
    if (mobile) {
        return (
            <div
                className="block md:hidden w-full overflow-hidden flex-shrink-0"
                style={{
                    height: 180,
                    borderRadius: 16,
                    border: `2px solid ${C.blue}22`,
                    boxShadow: `0 4px 16px rgba(25,91,148,0.12)`,
                    marginBottom: 16,
                }}
            >
                <img
                    src={imageUrl}
                    alt={alt ?? ''}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    loading="lazy"
                />
            </div>
        );
    }
    return (
        <div
            className="hidden md:flex items-center justify-center flex-shrink-0 overflow-hidden"
            style={{
                width: 140,
                height: 140,
                borderRadius: 20,
                border: `2.5px solid ${C.blue}33`,
                boxShadow: `0 6px 20px rgba(25,91,148,0.15)`,
                background: `${C.blue}11`,
            }}
        >
            <img
                src={imageUrl}
                alt={alt ?? ''}
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 18, display: 'block' }}
                loading="lazy"
            />
        </div>
    );
};

// ─── MongoDB-style button ──────────────────────────────────────────────────
const MongoBtn = ({
    onClick, disabled = false, children, variant = 'green',
}: {
    onClick: () => void;
    disabled?: boolean;
    children: React.ReactNode;
    variant?: 'green' | 'ghost';
}) => {
    const [pressed, setPressed] = useState(false);
    const [hovered, setHovered] = useState(false);

    const baseStyle: React.CSSProperties = variant === 'green' ? {
        background: disabled ? '#d1d5db' : pressed ? '#00c853' : hovered ? '#00ff6e' : C.green,
        border: `2px solid ${disabled ? '#9ca3af' : '#000'}`,
        boxShadow: disabled ? '3px 3px 0 #9ca3af' : pressed ? '2px 2px 0 #000' : hovered ? '5px 5px 0 #000' : '4px 4px 0 #000',
        transform: disabled ? 'none' : pressed ? 'translate(2px,2px)' : hovered ? 'translate(-1px,-1px)' : 'none',
        color: disabled ? '#9ca3af' : '#000',
        transition: 'all 0.12s ease',
        borderRadius: 10,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
    } : {
        background: pressed ? '#f0f0f0' : hovered ? '#fff' : '#fafafa',
        border: '2px solid #000',
        boxShadow: pressed ? '2px 2px 0 #000' : hovered ? '5px 5px 0 #000' : '4px 4px 0 #000',
        transform: pressed ? 'translate(2px,2px)' : hovered ? 'translate(-1px,-1px)' : 'none',
        color: '#000',
        transition: 'all 0.12s ease',
        borderRadius: 10,
        cursor: 'pointer',
    };

    return (
        <button
            onClick={onClick}
            disabled={disabled}
            onMouseEnter={() => !disabled && setHovered(true)}
            onMouseLeave={() => { setHovered(false); setPressed(false); }}
            onMouseDown={() => !disabled && setPressed(true)}
            onMouseUp={() => setPressed(false)}
            onTouchStart={() => !disabled && setPressed(true)}
            onTouchEnd={() => setPressed(false)}
            className="px-5 py-3 font-extrabold text-sm select-none flex items-center gap-2"
            style={baseStyle}
        >
            {children}
        </button>
    );
};

// ─── Answer Button ─────────────────────────────────────────────────────────
const AnswerBtn = ({
    label, emoji, selected, onClick, colorScheme,
}: {
    label: string;
    emoji: string;
    selected: boolean;
    onClick: () => void;
    colorScheme: 'yes' | 'no';
}) => {
    const [pressed, setPressed] = useState(false);
    const [hovered, setHovered] = useState(false);

    const yesColors = { bg: C.green, border: '#000', shadow: '#000', text: '#000' };
    const noColors = { bg: C.red, border: '#000', shadow: '#000', text: '#fff' };
    const col = colorScheme === 'yes' ? yesColors : noColors;

    const style: React.CSSProperties = selected ? {
        background: col.bg,
        border: `2.5px solid ${col.border}`,
        boxShadow: pressed ? `2px 2px 0 ${col.shadow}` : `4px 4px 0 ${col.shadow}`,
        transform: pressed ? 'translate(2px,2px)' : 'none',
        color: col.text,
        transition: 'all 0.12s ease',
    } : {
        background: hovered ? (colorScheme === 'yes' ? '#f0fff8' : '#fff5f5') : '#fdf8f2',
        border: '2.5px solid #e2dfef',
        boxShadow: pressed ? '2px 2px 0 #c8c4e0' : hovered ? '5px 5px 0 #c8c4e0' : '4px 4px 0 #c8c4e0',
        transform: pressed ? 'translate(2px,2px)' : hovered ? 'translate(-1px,-1px)' : 'none',
        color: '#374151',
        transition: 'all 0.12s ease',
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
            className="flex-1 flex flex-col items-center justify-center gap-2 py-4 sm:py-5 px-3 sm:px-4 rounded-2xl font-extrabold text-sm select-none cursor-pointer"
            style={style}
        >
            <span className="text-base font-black tracking-wide">{label}</span>
        </button>
    );
};

// ─── Main Quiz Container ───────────────────────────────────────────────────
const QuizContainer = ({ onComplete, childName = 'si kecil' }: QuizContainerProps) => {
    const router = useRouter();
    const [current, setCurrent] = useState(0);
    const [answers, setAnswers] = useState<Record<number, 'ya' | 'tidak'>>({});
    const [animDir, setAnimDir] = useState<'in' | 'out-left' | 'out-right'>('in');

    const total = QUESTIONS.length;
    const q = QUESTIONS[current];
    const answered = answers[current];
    const progress = ((current + (answered ? 1 : 0)) / total) * 100;

    const navigate = (dir: 'next' | 'prev') => {
        setAnimDir(dir === 'next' ? 'out-left' : 'out-right');
        setTimeout(() => {
            if (dir === 'next') setCurrent(c => Math.min(c + 1, total - 1));
            else setCurrent(c => Math.max(c - 1, 0));
            setAnimDir('in');
        }, 220);
    };

    const handleAnswer = (val: 'ya' | 'tidak') => {
        setAnswers(prev => ({ ...prev, [current]: val }));
    };

    const handleNext = () => {
        if (!answered) return;
        if (current === total - 1) {
            const result: QuizAnswer[] = Object.entries(answers).map(([idx, ans]) => ({
                questionIndex: Number(idx),
                answer: ans,
            }));
            onComplete(result);
        } else {
            navigate('next');
        }
    };

    const handleBack = () => {
        if (current === 0) {
            router.push('/screening/start');
            return;
        }

        setAnswers(prev => {
            const updated = { ...prev };
            delete updated[current];
            return updated;
        });

        navigate('prev');
    };

    const animStyle: React.CSSProperties = {
        transition: 'opacity 0.22s ease, transform 0.22s ease',
        opacity: animDir === 'in' ? 1 : 0,
        transform: animDir === 'in'
            ? 'translateX(0)'
            : animDir === 'out-left'
                ? 'translateX(-24px)'
                : 'translateX(24px)',
    };

    return (
        <div
            className="rounded-[28px] w-full max-w-[600px] overflow-hidden border border-slate-200/60 flex flex-col"
            style={{
                background: '#fdf8f2',
                boxShadow: '0 20px 60px rgba(25,91,148,.14), 0 4px 16px rgba(0,0,0,.06)',
            }}
        >
            {/* Brand top bar */}
            <div
                className="h-1.5 flex-shrink-0"
                style={{ background: `linear-gradient(90deg, ${C.red}, ${C.blue}, ${C.yellow})` }}
            />

            {/* ── Header: progress ── */}
            <div className="px-4 sm:px-6 pt-5 pb-3">
                {/* Label */}
                <div className="flex items-center justify-between mb-2">
                    <span
                        className="text-xs border border-black font-extrabold px-3 py-1 rounded-full"
                        style={{ background: `${C.yellow}`, color: C.blue }}
                    >
                        Pertanyaan {current + 1} dari {total}
                    </span>
                    <span className="text-xs font-bold text-gray-400">
                        {Object.keys(answers).length} terjawab
                    </span>
                </div>

                {/* Progress bar */}
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden border border-gray-200">
                    <div
                        className="h-full rounded-full"
                        style={{
                            width: `${progress}%`,
                            background: `linear-gradient(90deg, ${C.red}, ${C.blue})`,
                            transition: 'width 0.4s cubic-bezier(.4,0,.2,1)',
                        }}
                    />
                </div>

                {/* Step dots (max 20) */}
                <div className="flex gap-1 mt-2.5 flex-wrap">
                    {QUESTIONS.map((_, i) => (
                        <div
                            key={i}
                            className="rounded-full flex-shrink-0"
                            style={{
                                width: 8,
                                height: 8,
                                background: answers[i]
                                    ? (answers[i] === 'ya' ? C.green : C.red)
                                    : i === current
                                        ? C.blue
                                        : '#e2dfef',
                                border: i === current ? `2px solid ${C.blue}` : '2px solid transparent',
                                transition: 'background 0.3s ease',
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* Divider */}
            <div className="mx-4 sm:mx-6 h-px bg-amber-100" />

            {/* ── Question body ── */}
            <div className="px-4 sm:px-6 py-5 flex-1" style={animStyle}>

                {/* Mobile image banner */}
                <QuestionImage imageUrl={q.imageUrl} alt={`Ilustrasi pertanyaan ${q.id}`} mobile />

                <div className="flex items-center gap-4">
                    {/* Question text */}
                    <div className="flex-1 min-w-0">
                        <p
                            className="text-xs font-extrabold mb-2 uppercase tracking-widest"
                            style={{ color: C.red }}
                        >
                            Pertanyaan #{q.id}
                        </p>
                        <p className="text-sm sm:text-base md:text-lg font-black text-slate-800 leading-snug">
                            {q.text}
                        </p>
                        <p className="text-xs text-gray-400 font-semibold mt-1.5">
                            Tentang {childName}
                        </p>
                    </div>

                    {/* Desktop: right image (140×140) */}
                    <QuestionImage imageUrl={q.imageUrl} alt={`Ilustrasi pertanyaan ${q.id}`} />
                </div>

                {/* ── Answer buttons ── */}
                <div className="flex gap-3 sm:gap-4 mt-5">
                    <AnswerBtn
                        label="Ya"
                        emoji=""
                        selected={answered === 'ya'}
                        onClick={() => handleAnswer('ya')}
                        colorScheme="yes"
                    />
                    <AnswerBtn
                        label="Tidak"
                        emoji=""
                        selected={answered === 'tidak'}
                        onClick={() => handleAnswer('tidak')}
                        colorScheme="no"
                    />
                </div>
            </div>

            {/* Divider */}
            <div className="mx-4 sm:mx-6 h-px bg-amber-100" />

            {/* ── Footer navigation ── */}
            <div
                className="flex items-center justify-between px-4 sm:px-6 py-4"
                style={{ background: '#fdf8f2' }}
            >
                {/* Back button */}
                <MongoBtn onClick={handleBack} variant="ghost">
                    <span className="text-base">←</span>
                    <span className="hidden sm:inline">
                        {current === 0 ? 'Kembali ke awal' : 'Kembali'}
                    </span>
                </MongoBtn>

                {/* Center: answered count chip */}
                <span className="text-[11px] font-bold text-gray-400 hidden sm:block">
                    {current + 1} / {total}
                </span>

                {/* Next / Selesai button */}
                <MongoBtn
                    onClick={handleNext}
                    disabled={!answered}
                    variant="green"
                >
                    <span className="hidden sm:inline">
                        {current === total - 1 ? 'Selesai' : 'Lanjut'}
                    </span>
                    <span className="sm:hidden">
                        {current === total - 1 ? '✓' : '→'}
                    </span>
                    <span className="text-base hidden sm:inline">
                        {current === total - 1 ? '🎉' : '→'}
                    </span>
                </MongoBtn>
            </div>
        </div>
    );
};

export default QuizContainer;