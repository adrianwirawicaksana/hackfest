'use client';

import React, { useEffect, useState } from 'react';

// ─── Types ─────────────────────────────────────────────────────────────────
export interface HeroProfile {
    name: string;
    age: string;
    gender: 'laki-laki' | 'perempuan' | '';
    diagnosisStatus: 'sudah' | 'belum' | 'proses' | '';
    concerns: string[];
}

interface IntroPopupProps {
    onComplete: (profile: HeroProfile) => void;
}

// ─── Brand Colors ──────────────────────────────────────────────────────────
const C = {
    red: '#f15b5b',
    blue: '#195B94',
    yellow: '#F2FF00',
    redDark: '#c43e3e',
    blueDark: '#0f3d66',
    yellowDark: '#b8c200',
};

// ─── Static Data ───────────────────────────────────────────────────────────
const AGE_OPTIONS = [
    { value: '2 tahun', label: '2 tahun', sub: 'M-CHAT-R' },
    { value: '3 taKhun', label: '3 tahun', sub: 'Skrining Lanjut' },
    { value: '4 tahun', label: '4 tahun', sub: 'Evaluasi Penuh' },
];

const CONCERN_OPTIONS = [
    { id: 'speech', label: 'Keterlambatan Bicara' },
    { id: 'unknown', label: 'Belum Tahu' },
    { id: 'behavior', label: 'Perilaku Berulang' },
    { id: 'sensory', label: 'Sensori Sensitif' },
    { id: 'eye-contact', label: 'Kontak Mata' },
    { id: 'play', label: 'Cara Bermain' },
];

const DIAGNOSIS_OPTIONS = [
    { val: 'belum' as const, label: 'Belum Didiagnosis', sub: 'Ingin mulai skrining awal' },
    { val: 'proses' as const, label: 'Sedang Proses Evaluasi', sub: 'Menunggu hasil dari profesional' },
    { val: 'sudah' as const, label: 'Sudah Terdiagnosis ASD', sub: 'Sudah memiliki diagnosis resmi' },
];

const PROGRESS_LABELS = ['Nama', 'Usia', 'Kelamin', 'Riwayat'];
const TOTAL_STEPS = 4;

const EMPTY_PROFILE: HeroProfile = {
    name: '', age: '', gender: '', diagnosisStatus: '', concerns: [],
};

// ─── MongoDB-style primary button style ────────────────────────────────────
const styleMongoPrimary = (pressed: boolean, hovered: boolean): React.CSSProperties => ({
    background: pressed ? '#00c853' : hovered ? '#00ff6e' : '#00ED64',
    border: '2px solid #000',
    boxShadow: pressed
        ? '2px 2px 0 #000'
        : hovered
            ? '5px 5px 0 #000'
            : '4px 4px 0 #000',
    transform: pressed ? 'translate(2px, 2px)' : hovered ? 'translate(-1px, -1px)' : 'translate(0, 0)',
    transition: 'transform 0.12s ease, box-shadow 0.12s ease, background 0.12s ease',
    color: '#000',
    borderRadius: '10px',
});

const styleMongoDisabled: React.CSSProperties = {
    background: '#d1d5db',
    border: '2px solid #9ca3af',
    boxShadow: '3px 3px 0 #9ca3af',
    transform: 'translate(0, 0)',
    cursor: 'not-allowed',
    opacity: 0.55,
    color: '#6b7280',
    borderRadius: '10px',
};

// ─── Selection button style (unchanged) ───────────────────────────────────
const style3dSel = (selected: boolean, pressed: boolean, hovered: boolean): React.CSSProperties => {
    const depth = pressed ? 2 : 5;
    const lift = pressed ? 'translateY(3px)' : hovered ? 'translateY(-3px)' : 'translateY(0)';
    if (selected) return {
        background: `linear-gradient(135deg, ${C.red} 0%, ${C.blue} 100%)`,
        boxShadow: pressed
            ? `0 2px 0 ${C.blueDark}, 0 4px 10px rgba(25,91,148,0.25)`
            : hovered
                ? `0 8px 0 ${C.blueDark}, 0 12px 22px rgba(25,91,148,0.40)`
                : `0 ${depth}px 0 ${C.blueDark}, 0 ${depth + 2}px 14px rgba(25,91,148,0.30)`,
        transform: lift,
        transition: 'transform 0.18s cubic-bezier(.34,1.56,.64,1), box-shadow 0.18s ease',
        border: `2px solid ${C.blue}`,
        color: '#fff',
    };
    return {
        background: '#f8f7ff',
        boxShadow: pressed
            ? '0 2px 0 #c8c4e0, 0 3px 6px rgba(0,0,0,0.06)'
            : hovered
                ? '0 8px 0 #b5b0d4, 0 10px 18px rgba(0,0,0,0.13)'
                : `0 ${depth}px 0 #c8c4e0, 0 ${depth + 1}px 10px rgba(0,0,0,0.07)`,
        transform: lift,
        transition: 'transform 0.18s cubic-bezier(.34,1.56,.64,1), box-shadow 0.18s ease',
        border: '2px solid #e2dfef',
        color: '#1e293b',
    };
};

// ─── Gender SVG Icons ──────────────────────────────────────────────────────
const IconMale = ({ selected }: { selected: boolean }) => (
    <svg
        viewBox="0 0 64 64"
        className="w-14 h-14 mx-auto mb-3"
        style={{
            animation: selected ? 'genderBounce 0.6s cubic-bezier(.36,1.56,.64,1)' : 'none',
            filter: selected ? 'drop-shadow(0 4px 8px rgba(25,91,148,0.35))' : 'none',
            transition: 'filter 0.2s ease',
        }}
    >
        <style>{`
            @keyframes genderBounce {
                0%   { transform: scale(1) translateY(0); }
                35%  { transform: scale(1.22) translateY(-8px); }
                65%  { transform: scale(0.94) translateY(2px); }
                85%  { transform: scale(1.06) translateY(-3px); }
                100% { transform: scale(1) translateY(0); }
            }
        `}</style>
        <circle cx="32" cy="20" r="12" fill={selected ? '#fff' : C.blue} />
        <circle cx="28" cy="18" r="1.6" fill={selected ? C.blue : '#fff'} />
        <circle cx="36" cy="18" r="1.6" fill={selected ? C.blue : '#fff'} />
        <path d="M27 23 Q32 27 37 23" stroke={selected ? C.blue : '#fff'} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <rect x="24" y="34" width="16" height="18" rx="6" fill={selected ? '#fff' : C.blue} />
        <rect x="24" y="50" width="6" height="10" rx="3" fill={selected ? '#fff' : C.blue} />
        <rect x="34" y="50" width="6" height="10" rx="3" fill={selected ? '#fff' : C.blue} />
        <rect x="13" y="35" width="11" height="5" rx="2.5" fill={selected ? '#fff' : C.blue} />
        <rect x="40" y="35" width="11" height="5" rx="2.5" fill={selected ? '#fff' : C.blue} />
        <circle cx="52" cy="10" r="4.5" fill="none" stroke={selected ? '#F2FF00' : C.red} strokeWidth="2.2" />
        <line x1="55.2" y1="6.8" x2="59" y2="3" stroke={selected ? '#F2FF00' : C.red} strokeWidth="2.2" strokeLinecap="round" />
        <line x1="55.5" y1="3" x2="59" y2="3" stroke={selected ? '#F2FF00' : C.red} strokeWidth="2.2" strokeLinecap="round" />
        <line x1="59" y1="3" x2="59" y2="6.5" stroke={selected ? '#F2FF00' : C.red} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
);

const IconFemale = ({ selected }: { selected: boolean }) => (
    <svg
        viewBox="0 0 64 64"
        className="w-14 h-14 mx-auto mb-3"
        style={{
            animation: selected ? 'genderBounce 0.6s cubic-bezier(.36,1.56,.64,1)' : 'none',
            filter: selected ? 'drop-shadow(0 4px 8px rgba(241,91,91,0.35))' : 'none',
            transition: 'filter 0.2s ease',
        }}
    >
        <circle cx="32" cy="20" r="12" fill={selected ? '#fff' : C.red} />
        <circle cx="28" cy="18" r="1.6" fill={selected ? C.red : '#fff'} />
        <circle cx="36" cy="18" r="1.6" fill={selected ? C.red : '#fff'} />
        <path d="M27 23 Q32 27 37 23" stroke={selected ? C.red : '#fff'} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M24 34 Q20 56 32 58 Q44 56 40 34 Z" fill={selected ? '#fff' : C.red} />
        <rect x="13" y="35" width="11" height="5" rx="2.5" fill={selected ? '#fff' : C.red} />
        <rect x="40" y="35" width="11" height="5" rx="2.5" fill={selected ? '#fff' : C.red} />
        <circle cx="52" cy="10" r="4.5" fill="none" stroke={selected ? '#F2FF00' : C.blue} strokeWidth="2.2" />
        <line x1="52" y1="14.5" x2="52" y2="20" stroke={selected ? '#F2FF00' : C.blue} strokeWidth="2.2" strokeLinecap="round" />
        <line x1="49" y1="17" x2="55" y2="17" stroke={selected ? '#F2FF00' : C.blue} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
);

// ─── Reusable components ───────────────────────────────────────────────────
const StepBadge = ({ step }: { step: number }) => (
    <span
        className="inline-flex items-center gap-1.5 font-extrabold text-xs px-3 py-1 rounded-full mb-4"
        style={{ background: `${C.yellow}`, color: C.blue, border: `1px solid black` }}
    >
        Langkah {step} dari {TOTAL_STEPS}
    </span>
);

const Progress = ({ active }: { active: number }) => (
    <div className="px-8 pb-5">
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
                className="h-full rounded-full transition-[width] duration-500"
                style={{
                    width: `${(active / TOTAL_STEPS) * 100}%`,
                    background: `linear-gradient(90deg, ${C.red}, ${C.blue})`,
                }}
            />
        </div>
        <div className="flex justify-between mt-1.5">
            {PROGRESS_LABELS.map((l, i) => (
                <span
                    key={l}
                    className="text-[10.5px] font-bold transition-colors duration-300"
                    style={{ color: i === active - 1 ? C.blue : '#d1d5db' }}
                >
                    {l}
                </span>
            ))}
        </div>
    </div>
);

/** MongoDB-style primary button */
const Btn3D = ({
    onClick, disabled = false, children,
}: {
    onClick: () => void;
    disabled?: boolean;
    children: React.ReactNode;
}) => {
    const [pressed, setPressed] = useState(false);
    const [hovered, setHovered] = useState(false);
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
            className="px-7 py-3 text-sm font-extrabold select-none"
            style={disabled ? styleMongoDisabled : styleMongoPrimary(pressed, hovered)}
        >
            {children}
        </button>
    );
};

/** Selection button (toggle) — unchanged */
const SelBtn3D = ({
    selected, onClick, className = '', children,
}: {
    selected: boolean;
    onClick: () => void;
    className?: string;
    children: React.ReactNode;
}) => {
    const [pressed, setPressed] = useState(false);
    const [hovered, setHovered] = useState(false);
    return (
        <button
            onClick={onClick}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => { setHovered(false); setPressed(false); }}
            onMouseDown={() => setPressed(true)}
            onMouseUp={() => setPressed(false)}
            onTouchStart={() => setPressed(true)}
            onTouchEnd={() => setPressed(false)}
            className={`cursor-pointer select-none ${className}`}
            style={style3dSel(selected, pressed, hovered)}
        >
            {children}
        </button>
    );
};

const Footer = ({
    step, canProceed, onNext, onBack,
}: {
    step: number;
    canProceed: boolean;
    onNext: () => void;
    onBack?: () => void;
}) => (
    <div className="sticky bottom-0 z-10 border-t border-amber-100/80 flex justify-between items-center px-8 py-4 flex-shrink-0" style={{ background: '#fdf8f2' }}>
        {onBack ? (
            <button
                onClick={onBack}
                className="text-xs font-bold text-gray-900 hover:text-gray-600 transition-colors bg-transparent border-0 cursor-pointer"
            >
                Kembali
            </button>
        ) : <span />}
        <Btn3D onClick={onNext} disabled={!canProceed}>
            {step === TOTAL_STEPS ? 'Mulai Quiz' : 'Lanjut →'}
        </Btn3D>
    </div>
);

// ─── Main Component ────────────────────────────────────────────────────────
const IntroPopup = ({ onComplete }: IntroPopupProps) => {
    const [step, setStep] = useState(0);
    const [animating, setAnimating] = useState(false);
    const [profile, setProfile] = useState<HeroProfile>(EMPTY_PROFILE);

    useEffect(() => {
        if (step !== 0) return;
        const t = setTimeout(() => goToStep(1), 2800);
        return () => clearTimeout(t);
    }, [step]);

    const goToStep = (next: number) => {
        setAnimating(true);
        setTimeout(() => { setStep(next); setAnimating(false); }, 340);
    };

    const canProceed = () => {
        if (step === 1) return profile.name.trim().length >= 2;
        if (step === 2) return !!profile.age;
        if (step === 3) return !!profile.gender;
        if (step === 4) return !!profile.diagnosisStatus;
        return false;
    };

    const handleNext = () => {
        if (!canProceed()) return;
        if (step < TOTAL_STEPS) goToStep(step + 1);
        else onComplete(profile);
    };

    const toggleConcern = (id: string) =>
        setProfile(p => ({
            ...p,
            concerns: p.concerns.includes(id)
                ? p.concerns.filter(c => c !== id)
                : [...p.concerns, id],
        }));

    const set = <K extends keyof HeroProfile>(key: K, val: HeroProfile[K]) =>
        setProfile(p => ({ ...p, [key]: val }));

    const bodyClass = `px-8 pt-9 pb-6 border-t border-black transition-all duration-300 ${animating ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'}`;

    return (
        <div
            className="rounded-[28px] w-full max-w-[440px] overflow-hidden border border-black flex flex-col max-h-[calc(100dvh-96px)]"
            style={{ background: '#fdf8f2', boxShadow: '0 20px 60px rgba(25,91,148,.14), 0 4px 16px rgba(0,0,0,.06)' }}
        >
            {/* Brand top bar */}
            <div
                className="h-1.5 flex-shrink-0"
                style={{ background: `linear-gradient(90deg, ${C.red}, ${C.blue}, ${C.yellow})` }}
            />

            {/* ── SPLASH ── */}
            {step === 0 && (
                <div className={`${bodyClass} text-center py-10`}>
                    <span className="anim-float text-6xl block mb-4">🦸</span>
                    <p className="text-2xl font-black leading-tight mb-2" style={{ color: C.blue }}>
                        Selamat Datang di<br />Ruang Skrining
                    </p>
                    <p className="text-sm font-semibold text-gray-400">
                        Bersama, kita dukung tumbuh kembang si kecil 💖
                    </p>
                    <div className="flex gap-2 justify-center mt-7">
                        <span className="anim-dot-pulse   w-2.5 h-2.5 rounded-full" style={{ background: C.red }} />
                        <span className="anim-dot-pulse-2 w-2.5 h-2.5 rounded-full" style={{ background: C.blue }} />
                        <span className="anim-dot-pulse-3 w-2.5 h-2.5 rounded-full" style={{ background: C.yellow, border: '1px solid #ccc' }} />
                    </div>
                </div>
            )}

            {/* ── STEP 1: NAMA ── */}
            {step === 1 && (
                <>
                    <div className={bodyClass}>
                        <StepBadge step={1} />
                        <h2 className="text-xl font-black text-slate-900 leading-tight mb-1">
                            Siapa nama pahlawan kecil kita?
                        </h2>
                        <p className="text-xs font-semibold text-gray-400 mb-5">
                            Nama panggilan kesayangan juga boleh!
                        </p>
                        <input
                            className="w-full px-4 py-3.5 border-2 rounded-xl text-base font-bold text-slate-900 outline-none placeholder:text-slate-300 placeholder:font-medium transition-all"
                            style={{ background: '#fef7ee', borderColor: '#e2dfef' }}
                            onFocus={e => (e.target.style.borderColor = C.blue)}
                            onBlur={e => (e.target.style.borderColor = '#e2dfef')}
                            placeholder="Nama si kecil..."
                            value={profile.name}
                            maxLength={30}
                            autoFocus
                            onChange={e => set('name', e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && canProceed() && handleNext()}
                        />
                    </div>
                    <Progress active={1} />
                    <Footer step={1} canProceed={canProceed()} onNext={handleNext} />
                </>
            )}

            {/* ── STEP 2: USIA ── */}
            {step === 2 && (
                <>
                    <div className={bodyClass}>
                        <StepBadge step={2} />
                        <h2 className="text-xl font-black text-slate-900 leading-tight mb-1">
                            Berapa usia {profile.name || 'si kecil'}?
                        </h2>
                        <p className="text-xs font-semibold text-gray-400 mb-5">
                            Mengikuti standar skrining M-CHAT & DSM-5
                        </p>
                        <div className="grid grid-cols-3 gap-3">
                            {AGE_OPTIONS.map(opt => {
                                const sel = profile.age === opt.value;
                                return (
                                    <SelBtn3D
                                        key={opt.value}
                                        selected={sel}
                                        onClick={() => set('age', opt.value)}
                                        className="relative rounded-xl py-3.5 px-2 text-center"
                                    >
                                        {sel && (
                                            <span
                                                className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-black"
                                                style={{ background: C.yellow, color: C.blue }}
                                            >
                                                ✓
                                            </span>
                                        )}
                                        <p className={`text-sm font-extrabold ${sel ? 'text-white' : 'text-gray-700'}`}>
                                            {opt.label}
                                        </p>
                                        <p className={`text-[10px] font-semibold mt-0.5 ${sel ? 'text-white/70' : 'text-gray-400'}`}>
                                            {opt.sub}
                                        </p>
                                    </SelBtn3D>
                                );
                            })}
                        </div>
                    </div>
                    <Progress active={2} />
                    <Footer step={2} canProceed={canProceed()} onNext={handleNext} onBack={() => goToStep(1)} />
                </>
            )}

            {/* ── STEP 3: GENDER ── */}
            {step === 3 && (
                <>
                    <div className={bodyClass}>
                        <StepBadge step={3} />
                        <h2 className="text-xl font-black text-slate-900 leading-tight mb-1">
                            {profile.name || 'Si kecil'} laki-laki atau perempuan?
                        </h2>
                        <p className="text-xs font-semibold text-gray-400 mb-5">
                            Untuk penyesuaian panduan skrining
                        </p>
                        <div className="flex gap-4">
                            {[
                                { val: 'laki-laki' as const, label: 'Laki-laki', sub: 'Putra' },
                                { val: 'perempuan' as const, label: 'Perempuan', sub: 'Putri' },
                            ].map(g => {
                                const sel = profile.gender === g.val;
                                return (
                                    <SelBtn3D
                                        key={g.val}
                                        selected={sel}
                                        onClick={() => set('gender', g.val)}
                                        className="flex-1 rounded-2xl py-6 px-3 text-center"
                                    >
                                        {g.val === 'laki-laki'
                                            ? <IconMale selected={sel} />
                                            : <IconFemale selected={sel} />
                                        }
                                        <p className={`text-base font-black ${sel ? 'text-white' : 'text-slate-900'}`}>
                                            {g.label}
                                        </p>
                                        <p className={`text-[11px] font-semibold mt-1 ${sel ? 'text-white/70' : 'text-gray-400'}`}>
                                            {g.sub}
                                        </p>
                                    </SelBtn3D>
                                );
                            })}
                        </div>
                    </div>
                    <Progress active={3} />
                    <Footer step={3} canProceed={canProceed()} onNext={handleNext} onBack={() => goToStep(2)} />
                </>
            )}

            {/* ── STEP 4: DIAGNOSIS + CONCERNS ── */}
            {step === 4 && (
                <div className="flex flex-col min-h-0">
                    <div className="flex-1 overflow-y-auto overscroll-contain min-h-0">
                        <div className={`${bodyClass} pb-4`}>
                            <StepBadge step={4} />
                            <h2 className="text-xl font-black text-slate-900 leading-tight mb-1">
                                Status diagnosis {profile.name || 'si kecil'}?
                            </h2>
                            <p className="text-xs font-semibold text-gray-400 mb-5">
                                Membantu menyesuaikan panduan yang tepat
                            </p>

                            <div className="space-y-3">
                                {DIAGNOSIS_OPTIONS.map(d => {
                                    const sel = profile.diagnosisStatus === d.val;
                                    return (
                                        <SelBtn3D
                                            key={d.val}
                                            selected={sel}
                                            onClick={() => set('diagnosisStatus', d.val)}
                                            className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-left"
                                        >
                                            <div className="flex-1 text-left">
                                                <p className={`text-sm font-extrabold ${sel ? 'text-white' : 'text-slate-900'}`}>
                                                    {d.label}
                                                </p>
                                                <p className={`text-[11px] font-semibold ${sel ? 'text-white/70' : 'text-gray-400'}`}>
                                                    {d.sub}
                                                </p>
                                            </div>
                                            <div
                                                className="w-[18px] h-[18px] rounded-full border-2 flex-shrink-0 flex items-center justify-center"
                                                style={sel
                                                    ? { borderColor: C.yellow, background: C.yellow }
                                                    : { borderColor: '#d1d5db', background: 'transparent' }
                                                }
                                            >
                                                {sel && <span className="w-1.5 h-1.5 rounded-full block" style={{ background: C.blue }} />}
                                            </div>
                                        </SelBtn3D>
                                    );
                                })}
                            </div>

                            <div className="mt-6 mb-1.5 flex items-baseline gap-1">
                                <span className="text-sm font-extrabold text-gray-700">Apa yang paling diperhatikan?</span>
                                <span className="text-[11px] text-gray-400 font-semibold">(opsional)</span>
                            </div>
                            <p className="text-[11.5px] text-gray-400 font-semibold mb-3">Boleh pilih lebih dari satu</p>

                            <div className="grid grid-cols-2 gap-2.5 pb-2">
                                {CONCERN_OPTIONS.map(c => {
                                    const sel = profile.concerns.includes(c.id);
                                    return (
                                        <SelBtn3D
                                            key={c.id}
                                            selected={sel}
                                            onClick={() => toggleConcern(c.id)}
                                            className="flex items-center justify-center px-3 py-3 rounded-xl"
                                        >
                                            <span className={`text-[12px] font-bold text-center leading-tight ${sel ? 'text-white' : 'text-gray-700'}`}>
                                                {c.label}
                                            </span>
                                        </SelBtn3D>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <Progress active={4} />
                    <Footer step={4} canProceed={canProceed()} onNext={handleNext} onBack={() => goToStep(3)} />
                </div>
            )}

            {/* ── COMPLETION ── */}
            {step === 5 && (
                <div className={`${bodyClass} text-center py-11`}>
                    <span className="anim-pop-in text-7xl block mb-4">🎉</span>
                    <h2 className="text-2xl font-black text-slate-900 mb-2">Halo, {profile.name}!</h2>
                    <p className="text-sm text-gray-400 font-semibold leading-relaxed mb-6">
                        Profil pahlawan kecilmu sudah siap.<br />
                        Kami di sini untuk mendukung perjalanan spesial ini bersama 💜
                    </p>
                    <div
                        className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-extrabold mb-8"
                        style={{ background: `${C.yellow}55`, color: C.blue }}
                    >
                        {profile.name} · {profile.age} · {profile.gender}
                    </div>
                    <div className="flex justify-center">
                        <Btn3D onClick={() => onComplete(profile)}>
                            Mulai Perjalanan Bersama
                        </Btn3D>
                    </div>
                </div>
            )}
        </div>
    );
};

export default IntroPopup;