"use client";

import { useEffect, useRef, useState } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────
interface Skill { name: string; pct: number; color: string; }
interface Milestone { icon: string; name: string; date: string; bg: string; border: string; tc: string; }
interface Session { dot: string; title: string; time: string; tagLabel: string; tagStyle: string; }
interface Activity { dot: string; title: string; desc: string; ts: string; }

interface MateriTip { icon: string; text: string; }
interface MateriItem {
    id: string; icon: string; title: string; color: string; bg: string; border: string;
    tag: string; tagColor: string; desc: string;
    tips: MateriTip[];
    steps: string[];
    warning?: string;
}

// ─── Materi Terapis Data ──────────────────────────────────────────────────────
const MATERI: MateriItem[] = [
    {
        id: "sensori",
        icon: "🌀",
        title: "Sensori Sensitif",
        color: "#8b5cf6",
        bg: "#faf5ff",
        border: "#e9d5ff",
        tag: "Sensorik",
        tagColor: "bg-purple-100 text-purple-800",
        desc: "Anak dengan sensori sensitif memiliki kepekaan berlebih terhadap rangsangan dari lingkungan seperti suara, cahaya, tekstur, atau sentuhan. Hal ini dapat menyebabkan reaksi berlebihan atau penghindaran terhadap situasi tertentu.",
        tips: [
            { icon: "🎧", text: "Kurangi stimulasi berlebih: matikan TV saat makan, hindari tempat ramai tanpa persiapan" },
            { icon: "👕", text: "Pilih pakaian tanpa label & bahan lembut. Biarkan anak memilih tekstur yang nyaman" },
            { icon: "💡", text: "Gunakan lampu redup di sore hari. Hindari lampu fluoresen berkedip" },
            { icon: "🧸", text: "Sediakan 'sudut tenang' dengan bantal berat, selimut, atau mainan fidget" },
            { icon: "🖐️", text: "Lakukan deep pressure: pelukan kuat, rolling dengan bola besar, atau selimut berat sebelum tidur" },
        ],
        steps: [
            "Catat pemicu sensori anak selama 1 minggu (suara, tekstur, cahaya, bau, rasa)",
            "Buat 'sensory diet' harian bersama terapis OT — jadwal aktivitas sensori terstruktur",
            "Perkenalkan sensori baru secara bertahap: mulai dari jarak jauh, lalu dekat, lalu sentuh sebentar",
            "Beri pujian spesifik saat anak berhasil toleransi situasi baru",
            "Evaluasi setiap 2 minggu dan sesuaikan dengan perkembangan anak",
        ],
        warning: "Jangan pernah memaksa anak menyentuh/mengalami hal yang membuatnya panik. Ini dapat memperburuk sensitivitas.",
    },
    {
        id: "bermain",
        icon: "🎮",
        title: "Cara Bermain & Interaksi",
        color: "#00c853",
        bg: "#f0fdf4",
        border: "#86efac",
        tag: "Sosial",
        tagColor: "bg-green-100 text-green-800",
        desc: "Anak dengan keterlambatan perkembangan sering menunjukkan pola bermain yang berbeda: bermain sendiri, tidak menggunakan mainan sesuai fungsinya, atau sulit bermain bersama teman. Intervensi dini melalui bermain terstruktur sangat efektif.",
        tips: [
            { icon: "🤝", text: "Floor time: turun ke lantai, ikuti lead anak, jangan arahkan — biarkan anak yang memimpin" },
            { icon: "🎲", text: "Mulai dengan paralel play: bermain di samping anak tanpa mengintervensi selama 10–15 menit" },
            { icon: "🔄", text: "Latihan giliran sederhana: gelindingkan bola bolak-balik, susun balok bergantian" },
            { icon: "🗣️", text: "Komentari apa yang anak lakukan tanpa memberikan instruksi: 'Wah, mobilnya jalan cepat!'" },
            { icon: "😄", text: "Buat momen lucu dan tertawa bersama — koneksi emosional mendorong keinginan berinteraksi" },
        ],
        steps: [
            "Pilih 1 aktivitas favorit anak sebagai pintu masuk (misal: truk, puzzle, air)",
            "Masuk perlahan ke area bermain anak tanpa mengganggu selama 5 menit pertama",
            "Tiru gerakan atau suara anak untuk membangun koneksi (imitasi mendorong imitasi balik)",
            "Tambahkan elemen sederhana: 'Truknya mau ke mana? Ini ada jalan!' sambil letakkan rintangan",
            "Tingkatkan durasi bermain bersama 5 menit setiap minggu hingga mencapai 30 menit",
        ],
    },
    {
        id: "gerakan",
        icon: "🔁",
        title: "Gerakan & Perilaku Berulang",
        color: "#eab308",
        bg: "#fefce8",
        border: "#fde047",
        tag: "Perilaku",
        tagColor: "bg-yellow-100 text-yellow-800",
        desc: "Stimming (self-stimulatory behavior) seperti mengepak tangan, berputar, mengayun, atau mengulangi kata/frasa adalah cara anak meregulasi emosi dan sensorik. Tujuan intervensi bukan menghilangkan, tapi mengelola agar tidak mengganggu fungsi sehari-hari.",
        tips: [
            { icon: "✅", text: "Identifikasi fungsi stimming: apakah untuk excitement, ketenangan, atau menghindari situasi?" },
            { icon: "↔️", text: "Alihkan ke stimming yang lebih sosial: tepuk tangan bersama, lompat di trampolin mini" },
            { icon: "⏱️", text: "Sediakan 'waktu stimming' terjadwal — 10 menit bebas setelah sesi belajar/terapi" },
            { icon: "🚫", text: "Hanya intervensi jika stimming menyebabkan cedera diri atau sangat mengganggu orang lain" },
            { icon: "📓", text: "Catat pola: jam berapa, setelah kegiatan apa, berapa lama. Ini data penting untuk terapis" },
        ],
        steps: [
            "Selama 1 minggu, observasi dan catat jenis stimming, pemicu, dan durasinya tanpa intervensi",
            "Diskusikan pola dengan terapis ABA untuk menentukan apakah perlu pengurangan atau pengelolaan",
            "Jika perlu dikurangi: terapkan 'competing response' — kegiatan fisik yang tidak kompatibel dengan stimming",
            "Jangan hukum atau marahkan anak saat stimming — ini meningkatkan kecemasan dan memperburuk perilaku",
            "Rayakan setiap progress kecil: durasi berkurang, anak bisa redirect sendiri",
        ],
        warning: "Stimming yang menyebabkan cedera (memukul kepala, menggigit tangan) perlu segera dikonsultasikan ke terapis ABA.",
    },
    {
        id: "kontak",
        icon: "👁️",
        title: "Kontak Mata",
        color: "#195B94",
        bg: "#eff6ff",
        border: "#93c5fd",
        tag: "Sosial",
        tagColor: "bg-blue-100 text-blue-800",
        desc: "Kontak mata adalah fondasi komunikasi sosial. Banyak anak dengan ASD atau keterlambatan perkembangan menghindari kontak mata bukan karena tidak peduli, tapi karena terlalu banyak informasi sensorik yang diproses secara bersamaan. Latihan harus dilakukan secara alami dan tidak dipaksa.",
        tips: [
            { icon: "🎯", text: "Posisikan wajah Anda setinggi mata anak saat berbicara — jangan bicara dari atas" },
            { icon: "🎁", text: "Pegang benda menarik di dekat mata Anda: 'Di sini, lihat ini!' untuk menarik pandangan" },
            { icon: "⏳", text: "Tunggu 3–5 detik setelah anak dekat wajah Anda sebelum memberi reward — beri waktu untuk kontak mata terjadi secara alami" },
            { icon: "🌟", text: "Puji dengan antusias saat ada kontak mata, meski hanya sedetik: 'Hore, kamu lihat mama!'" },
            { icon: "🪞", text: "Latihan di depan cermin bersama: tunjuk mata di cermin, beri nama anggota tubuh sambil bersenang-senang" },
        ],
        steps: [
            "Mulai dengan 'expectant waiting': diam sambil tunggu anak melihat ke arah Anda sebelum berikan sesuatu yang diinginkan",
            "Gunakan preferensi anak: jika suka gelembung sabun, tiup gelembung tepat di dekat mata Anda",
            "Target awal: 1 detik kontak mata 3x sehari. Naikkan ke 3 detik setelah konsisten 1 minggu",
            "Latihan saat momen alami: saat makan, bermain, sebelum tidur — bukan hanya sesi terapi formal",
            "Dokumentasikan dengan video mingguan untuk melihat progress yang sering tidak terlihat sehari-hari",
        ],
    },
    {
        id: "bicara",
        icon: "🗣️",
        title: "Keterlambatan Bicara",
        color: "#f15b5b",
        bg: "#fef2f2",
        border: "#fca5a5",
        tag: "Komunikasi",
        tagColor: "bg-red-100 text-red-800",
        desc: "Keterlambatan bicara bisa berupa terlambat mengucapkan kata pertama, kosakata terbatas, kesulitan membentuk kalimat, atau echolalia (mengulang kata orang lain). Intervensi dini sebelum usia 5 tahun memberikan hasil paling optimal karena plastisitas otak yang tinggi.",
        tips: [
            { icon: "🔊", text: "Terapkan 'self-talk': ceritakan apa yang Anda lakukan dengan keras — 'Mama cuci piring, gluk gluk gluk'" },
            { icon: "🎵", text: "Gunakan lagu dan ritme — otak anak lebih mudah memproses kata dalam melodi dibanding bicara biasa" },
            { icon: "📖", text: "Baca buku bergambar dengan suara ekspresif dan beri jeda untuk anak menyelesaikan kalimat" },
            { icon: "✋", text: "Jangan terlalu cepat memenuhi keinginan anak — beri momen agar anak mencoba komunikasi dulu" },
            { icon: "🗺️", text: "Gunakan visual support: kartu gambar, PECS, atau AAC app jika anak belum bisa verbal" },
        ],
        steps: [
            "Dokumentasikan semua kata/suara yang bisa dibuat anak saat ini — ini adalah baseline Anda",
            "Target 1 kata lebih dari baseline setiap 2 minggu. Jangan terlalu ambisius di awal",
            "Terapkan teknik 'expansion': jika anak bilang 'mau', Anda tambahkan 'Mau minum? Mau minum susu?'",
            "Kurangi pertanyaan yes/no, ganti dengan pilihan: 'Mau apel atau pisang?' untuk mendorong respons verbal",
            "Rutinkan sesi terapi wicara 2–3x seminggu dan terapkan latihan 15–20 menit setiap hari di rumah",
        ],
        warning: "Jika anak belum ada kata sama sekali di usia 16 bulan, atau kehilangan kata yang sudah bisa diucapkan, segera konsultasi ke dokter tumbuh kembang.",
    },
];

// ─── Static Data ─────────────────────────────────────────────────────────────
const SKILLS: Skill[] = [
    { name: "Kontak Mata & Respons Sosial", pct: 58, color: "#195B94" },
    { name: "Bicara & Komunikasi", pct: 42, color: "#f15b5b" },
    { name: "Cara Bermain & Interaksi", pct: 71, color: "#00c853" },
    { name: "Perilaku Berulang", pct: 35, color: "#eab308" },
    { name: "Sensori Sensitif", pct: 64, color: "#8b5cf6" },
];

const MILESTONES: Milestone[] = [
    { icon: "👁️", name: "Kontak Mata", date: "12 Mar", bg: "#eff6ff", border: "#93c5fd", tc: "#1e40af" },
    { icon: "🗣️", name: 'Ucap "Mama"', date: "20 Mar", bg: "#f0fdf4", border: "#86efac", tc: "#166534" },
    { icon: "🤝", name: "Giliran Main", date: "24 Mar", bg: "#fef9c3", border: "#fde047", tc: "#713f12" },
    { icon: "👋", name: "Melambaikan", date: "25 Mar", bg: "#fdf4ff", border: "#e9d5ff", tc: "#6b21a8" },
    { icon: "🎯", name: "Tunjuk Benda", date: "27 Mar", bg: "#fff7ed", border: "#fed7aa", tc: "#7c2d12" },
    { icon: "🌟", name: "Senyum Respon", date: "Hari ini", bg: "#fef2f2", border: "#fca5a5", tc: "#991b1b" },
];

const SESSIONS: Session[] = [
    { dot: "#f15b5b", title: "Terapi Wicara", time: "Senin, 09.00–10.00", tagLabel: "✓ Selesai", tagStyle: "bg-green-100 text-green-800" },
    { dot: "#195B94", title: "Terapi ABA", time: "Rabu, 13.00–14.30", tagLabel: "✓ Selesai", tagStyle: "bg-green-100 text-green-800" },
    { dot: "#eab308", title: "Terapi Sensorik (OT)", time: "Jumat, 10.00–11.00", tagLabel: "⏳ Besok", tagStyle: "bg-yellow-100 text-yellow-800" },
    { dot: "#888", title: "Konsul Dokter Anak", time: "Sabtu, 14.00", tagLabel: "📅 Minggu ini", tagStyle: "bg-blue-50 text-blue-800" },
];

const ACTIVITIES: Activity[] = [
    { dot: "#00c853", title: "Kontak Mata Spontan", desc: "Raffi menatap mata saat dipanggil namanya — 2x berturut-turut 👏", ts: "08:45" },
    { dot: "#195B94", title: "Bermain Bersama Kakak", desc: "Ikut bermain giliran selama ±15 menit tanpa tantrum", ts: "10:20" },
    { dot: "#eab308", title: "Perilaku Berulang Terdeteksi", desc: "Mengepak-ngepakkan tangan ±5 menit setelah makan siang", ts: "12:35" },
    { dot: "#f15b5b", title: "Latihan Vokal", desc: 'Berhasil menyebut "mama" dan "mau" secara spontan — milestone!', ts: "15:10" },
    { dot: "#888", title: "Tidur Siang", desc: "Tidur lebih mudah hari ini, tanpa drama. Durasi 90 menit.", ts: "13:00" },
];

const DATES = [
    { label: "Sen, 23", disabled: false },
    { label: "Sel, 24", disabled: false },
    { label: "Rab, 25", disabled: false },
    { label: "Kam, 26", disabled: false },
    { label: "Jum, 27", disabled: false },
    { label: "Sab, 28", disabled: false, defaultActive: true },
    { label: "Min, 29", disabled: true },
];

const NAV_ITEMS = [
    { icon: "📊", label: "Dashboard", section: "Utama" },
    { icon: "📋", label: "Skrining", section: "Utama" },
    { icon: "📚", label: "Materi Terapis", section: "Utama" },
    { icon: "📈", label: "Perkembangan", section: "Utama" },
    { icon: "📅", label: "Jadwal", section: "Tools" },
    { icon: "📝", label: "Catatan Harian", section: "Tools" },
    { icon: "🔔", label: "Notifikasi", section: "Tools", badge: 2 },
    { icon: "⚙️", label: "Pengaturan", section: "Akun" },
];

const BOTTOM_NAV = [
    { icon: "📊", label: "Dashboard" },
    { icon: "📋", label: "Skrining" },
    { icon: "📚", label: "Materi", },
    { icon: "🔔", label: "Notifikasi", badge: 2 },
    { icon: "⚙️", label: "Lainnya" },
];

// ─── Shared UI Components ─────────────────────────────────────────────────────
function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={`bg-white border-2 border-black rounded-2xl shadow-[4px_4px_0_#000] overflow-hidden ${className}`}>
            {children}
        </div>
    );
}

function CardHeader({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
    return (
        <div className="px-4 pt-3.5 pb-3 border-b border-[#f0ece5] flex items-center justify-between gap-2">
            <div className="min-w-0">
                <div className="text-sm font-black text-gray-900 truncate">{title}</div>
                {sub && <div className="text-[11px] text-gray-400 font-medium mt-0.5">{sub}</div>}
            </div>
            {right && <div className="flex-shrink-0">{right}</div>}
        </div>
    );
}

function MetricCard({ accentFrom, accentTo, icon, label, value, delta, deltaType }: {
    accentFrom: string; accentTo: string; icon: string; label: string;
    value: string; delta: string; deltaType: "up" | "down" | "neutral";
}) {
    const dc = deltaType === "up" ? "text-green-600" : deltaType === "down" ? "text-red-600" : "text-gray-400";
    return (
        <div className="relative bg-white border-2 border-black rounded-2xl p-3 sm:p-4 overflow-hidden shadow-[4px_4px_0_#000] transition-all hover:-translate-x-px hover:-translate-y-px hover:shadow-[6px_6px_0_#000]">
            <div className="absolute top-0 left-0 right-0 h-1" style={{ background: `linear-gradient(90deg,${accentFrom},${accentTo})` }} />
            <div className="text-xl sm:text-2xl mb-1.5">{icon}</div>
            <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1 leading-tight">{label}</div>
            <div className="text-2xl sm:text-3xl font-black text-gray-900 leading-none mb-1" style={{ fontFamily: "'Space Mono',monospace" }}>{value}</div>
            <div className={`text-[10px] sm:text-[11px] font-bold leading-tight ${dc}`}>{delta}</div>
        </div>
    );
}

function SkillBar({ skill, animate }: { skill: Skill; animate: boolean }) {
    return (
        <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center gap-2">
                <span className="text-xs font-bold text-gray-900 leading-tight">{skill.name}</span>
                <span className="text-[11px] font-bold flex-shrink-0" style={{ color: skill.color, fontFamily: "'Space Mono',monospace" }}>{skill.pct}%</span>
            </div>
            <div className="h-2.5 bg-[#f0ece5] rounded-full border border-[#e0dbd2] overflow-hidden">
                <div className="h-full rounded-full transition-all duration-[1200ms] ease-[cubic-bezier(.4,0,.2,1)]"
                    style={{ width: animate ? `${skill.pct}%` : "0%", background: skill.color }} />
            </div>
        </div>
    );
}

function ScoreRing({ animate }: { animate: boolean }) {
    const C = 2 * Math.PI * 28;
    return (
        <div className="flex items-center gap-3">
            <div className="relative w-[70px] h-[70px] flex-shrink-0">
                <svg width="70" height="70" style={{ transform: "rotate(-90deg)" }}>
                    <circle cx="35" cy="35" r="28" fill="none" stroke="#f0ece5" strokeWidth="7" />
                    <circle cx="35" cy="35" r="28" fill="none" stroke="#f15b5b" strokeWidth="7"
                        strokeLinecap="round" strokeDasharray={C}
                        strokeDashoffset={animate ? C * (1 - 7 / 20) : C}
                        style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)" }} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-base font-black text-red-500" style={{ fontFamily: "'Space Mono',monospace" }}>7</span>
                    <span className="text-[9px] text-gray-400 font-medium">dari 20</span>
                </div>
            </div>
            <div>
                <div className="text-[13px] font-black text-yellow-900">Risiko Sedang</div>
                <div className="text-[11px] text-yellow-800 mt-0.5">Turun dari 9 (3 minggu lalu)</div>
                <div className="text-[10px] text-gray-400 mt-1.5" style={{ fontFamily: "'Space Mono',monospace" }}>Skrining: 7 Mar 2026</div>
            </div>
        </div>
    );
}

function TrendChart() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const ready = useRef(false);
    useEffect(() => {
        if (ready.current) return;
        const init = () => {
            const CJS = (window as unknown as { Chart: new (...a: unknown[]) => unknown }).Chart;
            if (!CJS || !canvasRef.current) return;
            ready.current = true;
            new CJS(canvasRef.current.getContext("2d"), {
                type: "line",
                data: {
                    labels: ["Mg 5", "Mg 6", "Mg 7", "Mg 8", "Mg 9", "Mg 10", "Mg 11", "Mg 12"],
                    datasets: [
                        {
                            label: "Skor Risiko", data: [14, 12, 11, 10, 9, 8, 7, 7],
                            borderColor: "#f15b5b", backgroundColor: "rgba(241,91,91,0.08)",
                            borderWidth: 2.5, pointBackgroundColor: "#f15b5b", pointBorderColor: "#fff",
                            pointBorderWidth: 2, pointRadius: 4, tension: 0.4, fill: true
                        },
                        {
                            label: "Sesi Selesai", data: [2, 3, 3, 4, 4, 4, 3, 4],
                            borderColor: "#195B94", backgroundColor: "transparent",
                            borderWidth: 2, pointBackgroundColor: "#195B94", pointBorderColor: "#fff",
                            pointBorderWidth: 2, pointRadius: 3, tension: 0.4, borderDash: [4, 3]
                        },
                    ],
                },
                options: {
                    responsive: true, maintainAspectRatio: false,
                    plugins: {
                        legend: { display: true, position: "top", labels: { font: { size: 10, weight: "700" }, boxWidth: 10, padding: 8, color: "#555" } },
                        tooltip: { backgroundColor: "#0d0d0d", titleFont: { weight: "700", size: 11 }, bodyFont: { size: 10 }, padding: 8 },
                    },
                    scales: {
                        x: { grid: { color: "#f0ece5" }, ticks: { font: { size: 9, weight: "700" }, color: "#888", maxRotation: 0 } },
                        y: { grid: { color: "#f0ece5" }, ticks: { font: { size: 9 }, color: "#888" }, min: 0, max: 20 },
                    },
                },
            });
        };
        if ((window as unknown as { Chart?: unknown }).Chart) init();
        else {
            const s = document.createElement("script");
            s.src = "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.0/chart.umd.min.js";
            s.onload = init;
            document.head.appendChild(s);
        }
    }, []);
    return <div className="relative h-44 sm:h-40"><canvas ref={canvasRef} /></div>;
}

// ─── Materi Terapis Page ──────────────────────────────────────────────────────
function MateriTerapisPage() {
    const [activeId, setActiveId] = useState<string | null>(null);
    const activeMateri = MATERI.find(m => m.id === activeId) || null;

    return (
        <div className="flex flex-col gap-5">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl sm:text-2xl font-black text-gray-900">Materi Terapis</h1>
                    <p className="text-sm text-gray-500 mt-0.5">5 area panduan intervensi untuk Raffi Aditya</p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-[#F2FF00] border-2 border-black shadow-[2px_2px_0_#000]">
                        📖 5 Materi Tersedia
                    </span>
                </div>
            </div>

            {/* Materi Cards Grid */}
            {!activeMateri && (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {MATERI.map((m, i) => (
                        <button
                            key={m.id}
                            onClick={() => setActiveId(m.id)}
                            className="text-left bg-white border-2 border-black rounded-2xl shadow-[4px_4px_0_#000] hover:shadow-[6px_6px_0_#000] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all overflow-hidden cursor-pointer group font-[inherit]"
                        >
                            {/* Accent top bar */}
                            <div className="h-1.5" style={{ background: m.color }} />
                            <div className="p-4 sm:p-5">
                                {/* Icon + numbering */}
                                <div className="flex items-start justify-between mb-3">
                                    <div className="w-12 h-12 rounded-xl border-2 border-black flex items-center justify-center text-2xl flex-shrink-0 shadow-[2px_2px_0_#000]"
                                        style={{ background: m.bg }}>
                                        {m.icon}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${m.tagColor}`}>{m.tag}</span>
                                        <span className="text-[10px] font-bold text-gray-400 font-mono">0{i + 1}</span>
                                    </div>
                                </div>
                                {/* Title & desc */}
                                <div className="text-base font-black text-gray-900 mb-1.5 group-hover:underline" style={{ color: m.color }}>
                                    {m.title}
                                </div>
                                <p className="text-[11px] text-gray-500 leading-relaxed line-clamp-3">{m.desc}</p>
                                {/* Footer */}
                                <div className="mt-4 pt-3 border-t border-[#f0ece5] flex items-center justify-between">
                                    <div className="flex gap-3 text-[10px] font-bold text-gray-400">
                                        <span>💡 {m.tips.length} tips</span>
                                        <span>📋 {m.steps.length} langkah</span>
                                    </div>
                                    <span className="text-[11px] font-bold text-gray-900 flex items-center gap-1 group-hover:gap-2 transition-all">
                                        Baca <span>→</span>
                                    </span>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            )}

            {/* Materi Detail View */}
            {activeMateri && (
                <div className="flex flex-col gap-4">
                    {/* Back button */}
                    <button
                        onClick={() => setActiveId(null)}
                        className="self-start flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 border-black bg-white text-sm font-bold shadow-[2px_2px_0_#000] hover:shadow-[4px_4px_0_#000] hover:-translate-x-px hover:-translate-y-px transition-all font-[inherit] cursor-pointer"
                    >
                        ← Kembali ke semua materi
                    </button>

                    {/* Hero Card */}
                    <div className="rounded-2xl border-2 border-black shadow-[4px_4px_0_#000] overflow-hidden">
                        <div className="h-2" style={{ background: activeMateri.color }} />
                        <div className="p-5 sm:p-6" style={{ background: activeMateri.bg }}>
                            <div className="flex items-start gap-4">
                                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 border-black flex items-center justify-center text-3xl flex-shrink-0 bg-white shadow-[3px_3px_0_#000]">
                                    {activeMateri.icon}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap mb-1">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${activeMateri.tagColor}`}>{activeMateri.tag}</span>
                                    </div>
                                    <h2 className="text-xl sm:text-2xl font-black" style={{ color: activeMateri.color }}>{activeMateri.title}</h2>
                                    <p className="text-sm text-gray-600 mt-2 leading-relaxed">{activeMateri.desc}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Warning box — if exists */}
                    {activeMateri.warning && (
                        <div className="flex items-start gap-3 px-4 py-3 rounded-xl border-2 border-red-300 bg-red-50">
                            <span className="text-lg flex-shrink-0">⚠️</span>
                            <div>
                                <div className="text-[12px] font-black text-red-800 mb-0.5">Perhatian Penting</div>
                                <div className="text-[11px] text-red-700 leading-relaxed">{activeMateri.warning}</div>
                            </div>
                        </div>
                    )}

                    {/* Tips + Steps — 2 col on md+ */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                        {/* Tips */}
                        <Card>
                            <CardHeader title="💡 Tips Praktis" sub="Yang bisa dilakukan orang tua di rumah" />
                            <div className="p-4 flex flex-col gap-3">
                                {activeMateri.tips.map((tip, i) => (
                                    <div key={i} className="flex items-start gap-3 p-3 rounded-xl border border-[#f0ece5] bg-[#fdfaf6]">
                                        <div className="w-8 h-8 rounded-lg border-2 border-black flex items-center justify-center text-base flex-shrink-0 bg-white shadow-[2px_2px_0_#000]">
                                            {tip.icon}
                                        </div>
                                        <p className="text-[12px] text-gray-700 leading-relaxed pt-0.5">{tip.text}</p>
                                    </div>
                                ))}
                            </div>
                        </Card>

                        {/* Steps */}
                        <Card>
                            <CardHeader title="📋 Langkah Intervensi" sub="Panduan terstruktur tahap demi tahap" />
                            <div className="p-4 flex flex-col gap-3">
                                {activeMateri.steps.map((step, i) => (
                                    <div key={i} className="flex items-start gap-3">
                                        <div className="w-7 h-7 rounded-full border-2 border-black flex items-center justify-center text-[11px] font-black flex-shrink-0 mt-0.5 shadow-[2px_2px_0_#000]"
                                            style={{ background: activeMateri.color, color: "#fff" }}>
                                            {i + 1}
                                        </div>
                                        <div className={`flex-1 pb-3 ${i < activeMateri.steps.length - 1 ? "border-b border-[#f0ece5]" : ""}`}>
                                            <p className="text-[12px] text-gray-700 leading-relaxed">{step}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </div>

                    {/* Other materi shortcuts */}
                    <Card>
                        <CardHeader title="Materi Lainnya" sub="Navigasi cepat ke topik lain" />
                        <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {MATERI.filter(m => m.id !== activeMateri.id).map(m => (
                                <button
                                    key={m.id}
                                    onClick={() => setActiveId(m.id)}
                                    className="flex flex-col items-center gap-2 p-3 rounded-xl border-2 border-black bg-white text-center shadow-[2px_2px_0_#000] hover:shadow-[4px_4px_0_#000] hover:-translate-x-px hover:-translate-y-px transition-all cursor-pointer font-[inherit]"
                                >
                                    <div className="w-10 h-10 rounded-xl border-2 border-black flex items-center justify-center text-xl shadow-[2px_2px_0_#000]"
                                        style={{ background: m.bg }}>{m.icon}</div>
                                    <span className="text-[10px] font-bold text-gray-700 leading-tight">{m.title}</span>
                                </button>
                            ))}
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
}

// ─── Dashboard Page ───────────────────────────────────────────────────────────
function DashboardPage({ animated }: { animated: boolean }) {
    const [activeDate, setActiveDate] = useState("Sab, 28");

    return (
        <div className="flex flex-col gap-4 sm:gap-5">
            {/* DATE STRIP */}
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
                {DATES.map(d => (
                    <button key={d.label} disabled={d.disabled}
                        onClick={() => setActiveDate(d.label)}
                        className={[
                            "flex-shrink-0 px-3 py-1.5 rounded-full border-2 border-black text-[11px] sm:text-xs font-bold font-[inherit] transition-all",
                            d.disabled ? "opacity-40 cursor-not-allowed bg-white shadow-[2px_2px_0_#000]" : "cursor-pointer",
                            !d.disabled && activeDate === d.label ? "bg-[#195B94] text-white shadow-[2px_2px_0_#000]" : "",
                            !d.disabled && activeDate !== d.label ? "bg-white shadow-[2px_2px_0_#000] hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_#000]" : "",
                        ].join(" ")}
                    >{d.label}</button>
                ))}
            </div>

            {/* METRICS */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <MetricCard accentFrom="#f15b5b" accentTo="#c43e3e" icon="📊" label="Skor Risiko M-CHAT" value="7" delta="▼ 2 poin dari skrining lalu" deltaType="down" />
                <MetricCard accentFrom="#195B94" accentTo="#0f3d66" icon="🏥" label="Sesi Selesai" value="34" delta="▲ 4 sesi minggu ini" deltaType="up" />
                <MetricCard accentFrom="#00c853" accentTo="#009e40" icon="⭐" label="Milestone Tercapai" value="12" delta="▲ 3 bulan ini" deltaType="up" />
                <MetricCard accentFrom="#F2FF00" accentTo="#d4e000" icon="📅" label="Hari Program" value="83" delta="dari 90 hari target" deltaType="neutral" />
            </div>

            {/* RISK BANNER */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 px-3.5 py-3 rounded-xl border border-yellow-300 bg-yellow-50">
                <div className="flex items-start gap-2.5">
                    <span className="text-xl flex-shrink-0">🔍</span>
                    <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-black text-yellow-900">Risiko Sedang — Pemantauan Aktif</div>
                        <div className="text-[11px] text-yellow-800 mt-0.5 leading-relaxed">3 area dalam pemantauan: Komunikasi, Kontak Mata, Perilaku Berulang. Skrining ulang dijadwal 14 April 2026.</div>
                    </div>
                </div>
                <div className="flex gap-1.5 flex-shrink-0 pl-8 sm:pl-0">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-800">🟡 Sedang</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-800">↓ Membaik</span>
                </div>
            </div>

            {/* TREND + SESSIONS */}
            <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-4">
                <Card>
                    <CardHeader title="Tren Perkembangan" sub="Skor risiko 8 minggu terakhir"
                        right={
                            <select className="text-[11px] font-bold border border-gray-200 rounded-md px-2 py-1 bg-gray-50 cursor-pointer font-[inherit]">
                                <option>8 Minggu</option><option>3 Bulan</option><option>6 Bulan</option>
                            </select>
                        } />
                    <div className="p-4"><TrendChart /></div>
                </Card>
                <Card>
                    <CardHeader title="Sesi Minggu Ini" sub="3 sesi terjadwal" />
                    <div className="p-4 flex flex-col gap-2">
                        {SESSIONS.map(s => (
                            <div key={s.title} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-[#f0ece5] bg-[#fdfaf6] hover:border-[#c8c0b5] transition-colors">
                                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0 border-2 border-black" style={{ background: s.dot }} />
                                <div className="flex-1 min-w-0">
                                    <div className="text-xs font-bold text-gray-900 truncate">{s.title}</div>
                                    <div className="text-[10px] text-gray-400 font-medium">{s.time}</div>
                                </div>
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${s.tagStyle}`}>{s.tagLabel}</span>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            {/* SKILLS + MILESTONES + ALERTS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                    <CardHeader title="Progress per Area" sub="Dibanding baseline awal program" />
                    <div className="p-4 flex flex-col gap-3">
                        {SKILLS.map(s => <SkillBar key={s.name} skill={s} animate={animated} />)}
                    </div>
                </Card>
                <div className="flex flex-col gap-4">
                    <Card>
                        <CardHeader title="Milestone Terbaru" sub="Pencapaian bulan ini" />
                        <div className="p-4 grid grid-cols-3 gap-2">
                            {MILESTONES.map(m => (
                                <div key={m.name} className="p-2.5 rounded-xl border text-center flex flex-col items-center gap-1"
                                    style={{ background: m.bg, borderColor: m.border }}>
                                    <div className="text-lg">{m.icon}</div>
                                    <div className="text-[10px] font-bold leading-tight" style={{ color: m.tc }}>{m.name}</div>
                                    <div className="text-[9px] font-medium opacity-70" style={{ color: m.tc }}>{m.date}</div>
                                </div>
                            ))}
                        </div>
                    </Card>
                    <Card>
                        <CardHeader title="Perhatian" sub="Perlu tindak lanjut" />
                        <div className="p-4 flex flex-col gap-2">
                            <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-xl bg-red-50 border border-red-200">
                                <span className="text-sm flex-shrink-0 mt-0.5">⚠️</span>
                                <div>
                                    <div className="text-[11px] font-bold text-red-800">Jadwal Skrining Ulang</div>
                                    <div className="text-[10px] font-medium text-red-700 mt-0.5">Tersisa 17 hari. Siapkan pertanyaan untuk dokter.</div>
                                </div>
                            </div>
                            <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-xl bg-blue-50 border border-blue-200">
                                <span className="text-sm flex-shrink-0 mt-0.5">💊</span>
                                <div>
                                    <div className="text-[11px] font-bold text-blue-800">Laporan Terapis</div>
                                    <div className="text-[10px] font-medium text-blue-700 mt-0.5">Laporan sesi ABA Rabu belum diterima dari terapis.</div>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            {/* ACTIVITY LOG + SCORE + QUICK ACTIONS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                    <CardHeader title="Log Aktivitas Harian" sub="Catatan perilaku & interaksi"
                        right={
                            <button className="px-2.5 py-1.5 rounded-lg border-2 border-black text-[11px] font-bold cursor-pointer bg-white shadow-[2px_2px_0_#000] hover:shadow-[4px_4px_0_#000] hover:-translate-x-px hover:-translate-y-px transition-all font-[inherit]"
                                onClick={() => alert("Tambah catatan")}>+ Catat</button>
                        } />
                    <div className="p-4">
                        {ACTIVITIES.map((a, i) => (
                            <div key={a.title} className="flex gap-3">
                                <div className="flex flex-col items-center flex-shrink-0">
                                    <div className="w-2 h-2 rounded-full mt-1 border border-black" style={{ background: a.dot }} />
                                    {i < ACTIVITIES.length - 1 && <div className="w-px flex-1 bg-[#e0dbd2] mt-0.5 min-h-[20px]" />}
                                </div>
                                <div className={`flex-1 min-w-0 ${i < ACTIVITIES.length - 1 ? "pb-2.5 border-b border-[#f0ece5]" : ""}`}>
                                    <div className="text-xs font-bold text-gray-900 pt-0.5">{a.title}</div>
                                    <div className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">{a.desc}</div>
                                    <div className="text-[10px] text-gray-300 mt-0.5 pb-0.5" style={{ fontFamily: "'Space Mono',monospace" }}>{a.ts}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                <div className="flex flex-col gap-4">
                    <Card>
                        <CardHeader title="Ringkasan Skor" sub="M-CHAT-R terbaru" />
                        <div className="p-4 flex flex-col gap-3">
                            <ScoreRing animate={animated} />
                            <div className="grid grid-cols-3 gap-1.5">
                                {[
                                    { v: "2", l: "Kritis", bg: "bg-red-50", bd: "border-red-200", tc: "text-red-600", lc: "text-red-800" },
                                    { v: "5", l: "Perhatian", bg: "bg-yellow-50", bd: "border-yellow-200", tc: "text-yellow-600", lc: "text-yellow-800" },
                                    { v: "13", l: "Aman", bg: "bg-green-50", bd: "border-green-200", tc: "text-green-600", lc: "text-green-800" },
                                ].map(c => (
                                    <div key={c.l} className={`text-center px-2 py-2 ${c.bg} rounded-lg border ${c.bd}`}>
                                        <div className={`text-base font-black ${c.tc}`} style={{ fontFamily: "'Space Mono',monospace" }}>{c.v}</div>
                                        <div className={`text-[9px] font-bold uppercase ${c.lc}`}>{c.l}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Card>
                    <Card>
                        <CardHeader title="Aksi Cepat" />
                        <div className="p-4 grid grid-cols-2 gap-2">
                            {[
                                { icon: "📋", label: "Skrining Ulang" },
                                { icon: "👨‍⚕️", label: "Cari Dokter" },
                                { icon: "📚", label: "Materi Terapi" },
                                { icon: "📅", label: "Atur Jadwal" },
                            ].map(q => (
                                <button key={q.label}
                                    className="px-3 py-2.5 rounded-xl border-2 border-black text-[11px] font-bold cursor-pointer flex items-center gap-1.5 bg-white shadow-[2px_2px_0_#000] hover:shadow-[3px_3px_0_#000] hover:-translate-x-px hover:-translate-y-px transition-all font-[inherit]"
                                    onClick={() => alert(q.label)}
                                >{q.icon} <span>{q.label}</span></button>
                            ))}
                        </div>
                    </Card>
                    <div className="rounded-2xl border-2 border-black shadow-[4px_4px_0_#000] p-4"
                        style={{ background: "linear-gradient(135deg,#195B94 0%,#0f3d66 100%)" }}>
                        <div className="text-[10px] font-bold uppercase tracking-widest text-white/50 mb-1.5">Program 90 Hari</div>
                        <div className="text-[26px] font-black text-[#F2FF00]" style={{ fontFamily: "'Space Mono',monospace" }}>7 Hari</div>
                        <div className="text-[11px] text-white/70 mt-0.5 mb-2.5">lagi menuju skrining ulang</div>
                        <div className="h-2 bg-white/15 rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-[#F2FF00]" style={{ width: "92%" }} />
                        </div>
                        <div className="text-[10px] text-white/50 mt-1">83 dari 90 hari selesai (92%)</div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── Root Page ────────────────────────────────────────────────────────────────
export default function TumbuhKembangDashboard() {
    const [activeNav, setActiveNav] = useState("Dashboard");
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [animated, setAnimated] = useState(false);

    useEffect(() => { const t = setTimeout(() => setAnimated(true), 120); return () => clearTimeout(t); }, []);

    const closeDrawer = () => setDrawerOpen(false);

    const pageTitle: Record<string, string> = {
        "Dashboard": "Dashboard Pemantauan",
        "Materi Terapis": "Materi Terapis",
        "Skrining": "Skrining",
        "Perkembangan": "Perkembangan",
        "Jadwal": "Jadwal",
        "Catatan Harian": "Catatan Harian",
        "Notifikasi": "Notifikasi",
        "Pengaturan": "Pengaturan",
    };

    // Map bottom nav "Materi" → "Materi Terapis"
    const handleBottomNav = (label: string) => {
        if (label === "Lainnya") { setDrawerOpen(true); return; }
        if (label === "Materi") { setActiveNav("Materi Terapis"); return; }
        if (label === "Sesi") { setActiveNav("Dashboard"); return; }
        setActiveNav(label);
    };

    const bottomNavActive = (label: string) => {
        if (label === "Materi") return activeNav === "Materi Terapis";
        if (label === "Sesi") return false;
        return activeNav === label;
    };

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700;900&family=Space+Mono:wght@400;700&display=swap');
        *,*::before,*::after{box-sizing:border-box}
        body{font-family:'DM Sans',sans-serif;margin:0;background:#fdf8f2}
        ::-webkit-scrollbar{width:4px;height:4px}
        ::-webkit-scrollbar-thumb{background:#ddd;border-radius:99px}
        .line-clamp-3{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
      `}</style>

            <div className="flex min-h-screen text-[#0d0d0d]">

                {/* Overlay */}
                {drawerOpen && (
                    <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={closeDrawer} />
                )}

                {/* ══════ SIDEBAR ══════ */}
                <aside className={[
                    "fixed top-0 left-0 h-screen w-[240px] bg-[#0f3d66] border-r-2 border-black",
                    "flex flex-col z-50 overflow-y-auto transition-transform duration-300",
                    drawerOpen ? "translate-x-0" : "-translate-x-full",
                    "lg:translate-x-0 lg:z-30",
                ].join(" ")}>
                    {/* Brand */}
                    <div className="px-4 pt-5 pb-4 border-b border-white/10">
                        <div className="flex items-start justify-between">
                            <div>
                                <div className="text-base font-black text-white">Tumbuh Kembang</div>
                                <div className="text-[10px] font-medium text-white/40 uppercase tracking-widest mt-0.5">Pantau Anak Anda</div>
                            </div>
                            <button className="lg:hidden text-white/50 hover:text-white text-lg p-0.5 mt-0.5 border-none bg-transparent cursor-pointer" onClick={closeDrawer}>✕</button>
                        </div>
                    </div>
                    {/* Child card */}
                    <div className="mx-3 my-3 bg-white/[0.08] border border-white/15 rounded-xl p-3 flex items-center gap-2.5 cursor-pointer hover:bg-white/15 transition-colors">
                        <div className="w-9 h-9 rounded-xl bg-[#F2FF00] border-2 border-black flex items-center justify-center text-base flex-shrink-0">🧒</div>
                        <div className="min-w-0">
                            <div className="text-[13px] font-bold text-white">Raffi Aditya</div>
                            <div className="text-[10px] text-white/50">4 tahun 2 bulan</div>
                        </div>
                        <span className="ml-auto text-[9px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-800 flex-shrink-0">Sedang</span>
                    </div>
                    {/* Nav */}
                    {["Utama", "Tools", "Akun"].map(sec => (
                        <div key={sec}>
                            <div className="px-3 pt-2.5 pb-1 text-[9px] font-bold text-white/35 uppercase tracking-[1.5px]">{sec}</div>
                            {NAV_ITEMS.filter(n => n.section === sec).map(item => (
                                <button key={item.label}
                                    onClick={() => { setActiveNav(item.label); closeDrawer(); }}
                                    className={[
                                        "flex items-center gap-2.5 w-[calc(100%-16px)] mx-2 my-0.5 px-3.5 py-2.5 rounded-xl",
                                        "text-[13px] font-medium border-none text-left cursor-pointer font-[inherit] transition-all",
                                        activeNav === item.label
                                            ? "bg-[#F2FF00] text-black font-bold"
                                            : "bg-transparent text-white/60 hover:bg-white/[0.08] hover:text-white",
                                    ].join(" ")}
                                >
                                    <span className="w-5 text-center text-sm flex-shrink-0">{item.icon}</span>
                                    <span>{item.label}</span>
                                    {item.badge && (
                                        <span className="ml-auto w-[18px] h-[18px] rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center flex-shrink-0">
                                            {item.badge}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    ))}
                    {/* Footer */}
                    <div className="mt-auto px-3 py-3.5 border-t border-white/10">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-white/15 border border-white/30 flex items-center justify-center text-xs text-white font-bold flex-shrink-0">SA</div>
                            <div className="min-w-0">
                                <div className="text-xs font-semibold text-white truncate">Siti Aminah</div>
                                <div className="text-[10px] text-white/40">Orang Tua</div>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* ══════ MAIN ══════ */}
                <div className="flex-1 flex flex-col min-w-0 lg:ml-[240px]">

                    {/* TOPBAR */}
                    <header className="bg-white border-b-2 border-black px-4 sm:px-6 h-14 sm:h-[60px] flex items-center justify-between sticky top-0 z-30 gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <button
                                className="lg:hidden flex-shrink-0 w-9 h-9 rounded-lg border-2 border-black bg-white flex items-center justify-center shadow-[2px_2px_0_#000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer border-none"
                                onClick={() => setDrawerOpen(true)} aria-label="Buka menu"
                            >☰</button>
                            <div className="min-w-0">
                                <div className="text-sm sm:text-[17px] font-black text-gray-900 leading-tight truncate">
                                    {pageTitle[activeNav] || activeNav}
                                </div>
                                <div className="hidden sm:block text-[11px] text-gray-500 font-medium mt-0.5">
                                    Sabtu, 28 Maret 2026 · Minggu ke-12 Program
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <button
                                className="relative w-9 h-9 rounded-lg border-2 border-black bg-white flex items-center justify-center shadow-[2px_2px_0_#000] hover:shadow-[4px_4px_0_#000] hover:-translate-x-px hover:-translate-y-px transition-all cursor-pointer"
                                onClick={() => alert("2 notifikasi baru")}
                            >🔔<span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-red-500 border-[1.5px] border-white" /></button>
                            <button
                                className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-lg border-2 border-black text-xs font-bold bg-white shadow-[2px_2px_0_#000] hover:shadow-[4px_4px_0_#000] hover:-translate-x-px hover:-translate-y-px transition-all font-[inherit] cursor-pointer"
                                onClick={() => alert("Ekspor laporan PDF")}
                            >📤 Ekspor</button>
                            <button
                                className="px-3 py-1.5 rounded-lg border-2 border-black text-xs font-bold bg-[#00ED64] text-black shadow-[3px_3px_0_#000] hover:shadow-[5px_5px_0_#000] hover:-translate-x-px hover:-translate-y-px transition-all font-[inherit] cursor-pointer"
                                onClick={() => alert("Catat sesi baru")}
                            >+ Sesi</button>
                        </div>
                    </header>

                    {/* PAGE CONTENT */}
                    <main className="p-4 sm:p-6 pb-24 lg:pb-8">
                        {activeNav === "Dashboard" && <DashboardPage animated={animated} />}
                        {activeNav === "Materi Terapis" && <MateriTerapisPage />}
                        {!["Dashboard", "Materi Terapis"].includes(activeNav) && (
                            <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
                                <div className="text-6xl">🚧</div>
                                <div className="text-xl font-black text-gray-900">{activeNav}</div>
                                <div className="text-sm text-gray-400">Halaman ini sedang dalam pengembangan</div>
                                <button
                                    className="px-4 py-2 rounded-xl border-2 border-black bg-[#F2FF00] font-bold text-sm shadow-[3px_3px_0_#000] hover:shadow-[5px_5px_0_#000] hover:-translate-x-px hover:-translate-y-px transition-all cursor-pointer font-[inherit]"
                                    onClick={() => setActiveNav("Dashboard")}
                                >← Kembali ke Dashboard</button>
                            </div>
                        )}
                    </main>
                </div>

                {/* ══════ BOTTOM NAV ══════ */}
                <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t-2 border-black flex">
                    {BOTTOM_NAV.map(item => (
                        <button key={item.label}
                            onClick={() => handleBottomNav(item.label)}
                            className={[
                                "flex-1 flex flex-col items-center justify-center gap-0.5 py-2 px-1",
                                "text-[9px] font-bold transition-colors border-none cursor-pointer font-[inherit] relative",
                                bottomNavActive(item.label) ? "bg-[#F2FF00] text-black" : "bg-white text-gray-500",
                            ].join(" ")}
                        >
                            {item.badge && (
                                <span className="absolute top-1.5 left-1/2 translate-x-1.5 w-3.5 h-3.5 rounded-full bg-red-500 text-white text-[8px] font-bold flex items-center justify-center">
                                    {item.badge}
                                </span>
                            )}
                            <span className="text-xl leading-none">{item.icon}</span>
                            <span className="leading-none">{item.label}</span>
                        </button>
                    ))}
                </nav>

            </div>
        </>
    );
}