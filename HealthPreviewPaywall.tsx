import * as React from "react"
import { addPropertyControls, ControlType } from "framer"
// ---------------------------------------------------------
// 1) Types / Bands
// ---------------------------------------------------------
type HealthCategory =
    | "mito"
    | "stress"
    | "gaba"
    | "serotonin"
    | "dopamine"
    | "insulin"
    | "thyroid"
    | "fatty_acids"
    | "pms"
type ScoreBandKey = "0_24" | "25_49" | "50_74" | "75_100"
type BandLabel = "Optimized" | "Improving" | "Needs Attention" | "High Priority"
const clampScore = (n: number) => Math.max(0, Math.min(100, Math.round(n)))
const toDisplayScore = (rawScore: number) => clampScore(100 - rawScore)
const getBandLabelFromDisplayScore = (displayScore: number): BandLabel => {
    if (displayScore >= 75) return "Optimized"
    if (displayScore >= 50) return "Improving"
    if (displayScore >= 25) return "Needs Attention"
    return "High Priority"
}
const getBandKeyFromRawScore = (rawScore: number): ScoreBandKey => {
    const s = clampScore(rawScore)
    if (s <= 24) return "0_24"
    if (s <= 49) return "25_49"
    if (s <= 74) return "50_74"
    return "75_100"
}
// ---------------------------------------------------------
// 2) Survey Keys
// ---------------------------------------------------------
const CATEGORY_SURVEY_KEYS: Record<HealthCategory, string[]> = {
    mito: [
        "Mito1",
        "Mito2",
        "Mito3",
        "Mito4",
        "Mito5",
        "Mito6",
        "Mito7",
        "Mito8",
        "Mito9",
        "Mito10",
    ],
    stress: [
        "Stress1",
        "Stress2",
        "Stress3",
        "Stress4",
        "Stress5",
        "Stress6",
        "Stress7",
        "Stress8",
        "Stress9",
        "Stress10",
    ],
    gaba: [
        "GABA1",
        "GABA2",
        "GABA3",
        "GABA4",
        "GABA5",
        "GABA6",
        "GABA7",
        "GABA8",
        "GABA9",
        "GABA10",
    ],
    serotonin: [
        "Serotonin1",
        "Serotonin2",
        "Serotonin3",
        "Serotonin4",
        "Serotonin5",
        "Serotonin6",
        "Serotonin7",
        "Serotonin8",
        "Serotonin9",
        "Serotonin10",
    ],
    dopamine: [
        "Dopamine1",
        "Dopamine2",
        "Dopamine3",
        "Dopamine4",
        "Dopamine5",
        "Dopamine6",
        "Dopamine7",
        "Dopamine8",
        "Dopamine9",
        "Dopamine10",
    ],
    insulin: [
        "Insulin1",
        "Insulin2",
        "Insulin3",
        "Insulin4",
        "Insulin5",
        "Insulin6",
        "Insulin7",
        "Insulin8",
        "Insulin9",
        "Insulin10",
    ],
    thyroid: [
        "Thyroid1",
        "Thyroid2",
        "Thyroid3",
        "Thyroid4",
        "Thyroid5",
        "Thyroid6",
        "Thyroid7",
        "Thyroid8",
        "Thyroid9",
        "Thyroid10",
    ],
    fatty_acids: [
        "FA1",
        "FA2",
        "FA3",
        "FA4",
        "FA5",
        "FA6",
        "FA7",
        "FA8",
        "FA9",
        "FA10",
    ],
    pms: [
        "PMS1",
        "PMS2",
        "PMS3",
        "PMS4",
        "PMS5",
        "PMS6",
        "PMS7",
        "PMS8",
        "PMS9",
        "PMS10",
    ],
}
const convertAnswerToScore = (answer: any): number => {
    if (typeof answer === "number") return answer
    const map: Record<string, number> = {
        "Strongly Agree": 5,
        Agree: 4,
        Neutral: 3,
        Disagree: 2,
        "Strongly Disagree": 1,
    }
    return map[answer] || 0
}
// ---------------------------------------------------------
// 3) Score Ring
// ---------------------------------------------------------
function ScoreRing({
    score,
    size = 92,
    stroke = 10,
    trackOpacity = 0.22,
}: {
    score: number
    size?: number
    stroke?: number
    trackOpacity?: number
}) {
    const s = clampScore(score)
    const r = (size - stroke) / 2
    const c = 2 * Math.PI * r
    const dash = (s / 100) * c
    return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            <circle
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={`rgba(255,255,255,${trackOpacity})`}
                strokeWidth={stroke}
            />
            <circle
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke="rgba(255,255,255,0.92)"
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={`${dash} ${c - dash}`}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                style={{ transition: "stroke-dasharray 600ms ease-out" }}
            />
            <text
                x="50%"
                y="50%"
                dominantBaseline="middle"
                textAnchor="middle"
                fill="#fff"
                fontSize={28}
                fontWeight={900}
                style={{ letterSpacing: "-0.02em" }}
            >
                {s}
            </text>
            <text
                x="50%"
                y="66%"
                dominantBaseline="middle"
                textAnchor="middle"
                fill="rgba(255,255,255,0.9)"
                fontSize={11}
                fontWeight={800}
            >
                / 100
            </text>
        </svg>
    )
}
// ---------------------------------------------------------
// 3.5) Countdown Timer Hook
// ---------------------------------------------------------
function useCountdown(minutes: number) {
    const [totalSeconds, setTotalSeconds] = React.useState(minutes * 60)
    React.useEffect(() => {
        if (totalSeconds <= 0) return
        const interval = setInterval(() => {
            setTotalSeconds((prev) => Math.max(0, prev - 1))
        }, 1000)
        return () => clearInterval(interval)
    }, [totalSeconds])
    const mins = Math.floor(totalSeconds / 60)
    const secs = totalSeconds % 60
    return {
        minutes: String(mins).padStart(2, "0"),
        seconds: String(secs).padStart(2, "0"),
        isExpired: totalSeconds <= 0,
    }
}
// ---------------------------------------------------------
// 4) Copy schema
// ---------------------------------------------------------
type CopyBullets = string[]
interface BandCopy {
    heroOneliner: string
    insightBullets: CopyBullets
    unlockBullets: CopyBullets
}
interface CategoryCopy {
    displayName: string
    icon: string
    scoreTitle: string
    bands: Record<ScoreBandKey, BandCopy>
}
const DEFAULT_UNLOCK_BULLETS: CopyBullets = [
    "A clear explanation of what your answers may be signaling",
    "Your top 3 focus areas (food, habits and supplements) to start improving within a month",
    "A simple worksheet you can actually follow",
]
const DEFAULT_INSIGHT_BULLETS: CopyBullets = [
    "We look for patterns across daily signals (energy, appetite, mood, focus)",
    "Not a medical diagnosis — this is wellness guidance based on your answers",
]
const CONTENT_DATABASE: Record<HealthCategory, CategoryCopy> = {
    mito: {
        displayName: "Cellular Energy",
        icon: "⚡",
        scoreTitle: "Energy Resilience Score",
        bands: {
            "0_24": {
                heroOneliner:
                    "You're in a solid range. Small upgrades can make you feel even sharper day-to-day.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "25_49": {
                heroOneliner:
                    "Your body may be spending extra energy just to get through the day — we'll pinpoint the likely drivers.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "50_74": {
                heroOneliner:
                    "If you're running on willpower, not energy, your answers may explain why — and what to do first.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "75_100": {
                heroOneliner:
                    "Your answers suggest your energy engine is under strain. Let's identify the highest-impact levers first.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
        },
    },
    stress: {
        displayName: "Stress Regulation",
        icon: "🧘",
        scoreTitle: "Stress Load Score",
        bands: {
            "0_24": {
                heroOneliner:
                    "Your stress resilience looks strong — we'll show how to keep it that way.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "25_49": {
                heroOneliner:
                    "You may be more 'wired' than you realize — we'll map the patterns and reset points.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "50_74": {
                heroOneliner:
                    "If rest doesn't feel like recovery, your answers may reveal what's keeping you stuck.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "75_100": {
                heroOneliner:
                    "Your answers suggest your stress load is high. We'll prioritize the quickest stabilizers first.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
        },
    },
    gaba: {
        displayName: "Calming / Relaxation",
        icon: "😌",
        scoreTitle: "Calm & Unwind Score",
        bands: {
            "0_24": {
                heroOneliner:
                    "You're in a good place — we'll help you keep sleep and recovery consistent.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "25_49": {
                heroOneliner:
                    "If your mind won't 'turn off', your answers may point to a few fixable drivers.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "50_74": {
                heroOneliner:
                    "If you feel tense even when nothing is happening, we'll identify what your body is reacting to.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "75_100": {
                heroOneliner:
                    "Your answers suggest your nervous system is stuck on 'high alert'. Let's find a calmer baseline.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
        },
    },
    serotonin: {
        displayName: "Mood Stability",
        icon: "😊",
        scoreTitle: "Mood Balance Score",
        bands: {
            "0_24": {
                heroOneliner:
                    "You're in a healthy range — we'll show simple habits that protect that stability.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "25_49": {
                heroOneliner:
                    "Your answers may reveal why your mood dips — and what supports it consistently.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "50_74": {
                heroOneliner:
                    "If you feel 'off' without a clear reason, we'll pinpoint likely drivers from your answers.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "75_100": {
                heroOneliner:
                    "Your answers suggest your mood balance is under strain. We'll prioritize stabilizing steps first.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
        },
    },
    dopamine: {
        displayName: "Motivation & Focus",
        icon: "🎯",
        scoreTitle: "Focus & Drive Score",
        bands: {
            "0_24": {
                heroOneliner:
                    "You're in a solid range — we'll help you keep momentum without burnout.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "25_49": {
                heroOneliner:
                    "If you start strong then fade, your answers can reveal the pattern — and the fix.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "50_74": {
                heroOneliner:
                    "If everything feels harder than it used to, we'll identify what's draining your drive.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "75_100": {
                heroOneliner:
                    "Your answers suggest you're operating in 'low bandwidth'. Let's find the biggest levers first.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
        },
    },
    insulin: {
        displayName: "Blood Sugar Regulation",
        icon: "📈",
        scoreTitle: "Blood Sugar Balance Score",
        bands: {
            "0_24": {
                heroOneliner:
                    "You're in a good range. Small upgrades can keep cravings and energy stable.",
                insightBullets: [
                    "We look at patterns like crashes, cravings, and meal responses",
                    "Not a diagnosis — this is wellness guidance from your answers",
                ],
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "25_49": {
                heroOneliner:
                    "If you get hungry quickly or crave sweets, your answers may explain the 'why' — and next steps.",
                insightBullets: [
                    "Common signals: snack urges, energy dips, inconsistent appetite",
                    "We'll map likely drivers and simple stabilizers to test first",
                ],
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "50_74": {
                heroOneliner:
                    "If you crash after meals or rely on sugar/caffeine to function, your answers may reveal the pattern behind it.",
                insightBullets: [
                    "Common signals: post-meal crashes, strong sweet cravings, afternoon slump",
                    "We'll prioritize food timing + starter habits that stabilize energy",
                ],
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "75_100": {
                heroOneliner:
                    "This pattern often shows up as cravings, energy swings, and 'crash-and-recover' days. We'll highlight high-impact fixes first.",
                insightBullets: [
                    "Common signals: strong cravings, post-meal sleepiness, 3PM crashes",
                    "We'll identify top triggers from your answers and give a focused reset plan",
                    "Not a diagnosis — a pattern-based wellness signal",
                ],
                unlockBullets: [
                    "Your personalized stability plan (meals + habits) to reduce crashes",
                    "The top 3 triggers likely driving cravings and swings",
                    "A simple 7-day reset checklist to test and track results",
                ],
            },
        },
    },
    thyroid: {
        displayName: "Metabolic Function",
        icon: "📈",
        scoreTitle: "Metabolic Signal Score",
        bands: {
            "0_24": {
                heroOneliner:
                    "You're in a good range — we'll show how to keep your baseline strong.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "25_49": {
                heroOneliner:
                    "If your progress feels slow, we'll identify the small blockers that add up.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "50_74": {
                heroOneliner:
                    "If you're doing the right things but results lag, your answers can explain the likely why.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "75_100": {
                heroOneliner:
                    "Your answers suggest your system is working harder than it should. We'll prioritize high-impact levers first.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
        },
    },
    fatty_acids: {
        displayName: "Essential Fatty Acid Balance",
        icon: "🥑",
        scoreTitle: "Inflammation Signal Score",
        bands: {
            "0_24": {
                heroOneliner:
                    "You're in a solid range — small upgrades can protect long-term balance.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "25_49": {
                heroOneliner:
                    "Dryness and recovery signals can be pattern-driven — we'll map likely drivers.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "50_74": {
                heroOneliner:
                    "If your body feels inflamed or 'stuck', your answers may show which levers matter most.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "75_100": {
                heroOneliner:
                    "Your answers suggest this area deserves focus. We'll prioritize stabilizers first.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
        },
    },
    pms: {
        displayName: "Hormonal Rhythm / Cycle Balance",
        icon: "🌸",
        scoreTitle: "Cycle Balance Score",
        bands: {
            "0_24": {
                heroOneliner:
                    "You're in a healthy range — we'll show how to keep this steady month-to-month.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "25_49": {
                heroOneliner:
                    "If symptoms cluster at certain times, your answers can help pinpoint likely drivers.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "50_74": {
                heroOneliner:
                    "If you feel noticeably worse before your period, we'll map a targeted support plan from your answers.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
            "75_100": {
                heroOneliner:
                    "Your answers suggest your cycle balance is under strain. We'll prioritize practical steps first.",
                insightBullets: DEFAULT_INSIGHT_BULLETS,
                unlockBullets: DEFAULT_UNLOCK_BULLETS,
            },
        },
    },
}

// ---------------------------------------------------------
// 5) Remote copy
// ---------------------------------------------------------
type RemoteCopyShape = Record<
    HealthCategory,
    {
        displayName: string
        icon: string
        scoreTitle: string
        bands: Record<
            ScoreBandKey,
            {
                heroOneliner: string
                insightBullets: string[]
                unlockBullets: string[]
            }
        >
    }
>
const __remoteCache: { ts: number; url: string; data?: RemoteCopyShape } = {
    ts: 0,
    url: "",
}
// ---------------------------------------------------------
// 6) Props
// ---------------------------------------------------------
type Props = {
    defaultCategory: HealthCategory
    useRealSurveyData: boolean
    manualScore?: number
    useRemoteCopy: boolean
    remoteCopyUrl: string
    remoteCacheMinutes: number
    paymentUrl: string
    awaitRedirect: boolean
    heroHeadline: string
    infoTitle: string
    infoText: string
    ctaText: string
    disclaimerText: string
    purchaseHeadline: string
    originalPrice: string
    discountedPrice: string
    discountPercent: string
    timerMinutes: number
    timerBannerText: string
    primaryColor: string
    backgroundColor: string
    textColor: string
    heroBgColor?: string
    heroTextColor?: string
    contentMaxWidth: number
    pagePadding: number
    sectionGap: number
    titleSize: number
    subtitleSize: number
    infoTitleSize: number
    infoTextSize: number
    ctaSize: number
    showTestimonials: boolean
    testimonialTitle: string
    testimonial1Text: string
    testimonial1Author: string
    testimonial2Text: string
    testimonial2Author: string
}
export default function HealthPreviewPaywall(props: Props) {
    const {
        defaultCategory,
        useRealSurveyData,
        manualScore,
        useRemoteCopy,
        remoteCopyUrl,
        remoteCacheMinutes,
        paymentUrl,
        awaitRedirect,
        heroHeadline,
        infoTitle,
        infoText,
        ctaText,
        disclaimerText,
        purchaseHeadline,
        originalPrice,
        discountedPrice,
        discountPercent,
        timerMinutes,
        timerBannerText,
        primaryColor,
        backgroundColor,
        textColor,
        heroBgColor,
        heroTextColor,
        contentMaxWidth,
        pagePadding,
        sectionGap,
        titleSize,
        subtitleSize,
        infoTitleSize,
        infoTextSize,
        ctaSize,
        showTestimonials,
        testimonialTitle,
        testimonial1Text,
        testimonial1Author,
        testimonial2Text,
        testimonial2Author,
    } = props
    const [isLoading, setIsLoading] = React.useState(false)
    const [progressWidth, setProgressWidth] = React.useState("80%")
    const [activeCategory, setActiveCategory] =
        React.useState<HealthCategory>(defaultCategory)
    const [activeRawScore, setActiveRawScore] = React.useState<number>(
        clampScore(manualScore ?? 50)
    )
    const [remoteCopy, setRemoteCopy] = React.useState<RemoteCopyShape | null>(
        null
    )
    const [remoteCopyError, setRemoteCopyError] = React.useState("")
    const countdown = useCountdown(timerMinutes || 10)
    React.useEffect(() => {
        const t = setTimeout(() => setProgressWidth("100%"), 450)
        return () => clearTimeout(t)
    }, [])
    React.useEffect(() => {
        if (!useRealSurveyData) {
            setActiveCategory(defaultCategory)
            setActiveRawScore(clampScore(manualScore ?? 50))
            return
        }
        const STORAGE_KEY = "podohealth_v1"
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) {
            setActiveCategory(defaultCategory)
            setActiveRawScore(clampScore(manualScore ?? 50))
            return
        }
        try {
            const parsed = JSON.parse(raw)
            const storedCategory = parsed.category as HealthCategory
            if (storedCategory && CATEGORY_SURVEY_KEYS[storedCategory]) {
                setActiveCategory(storedCategory)
                const keys = CATEGORY_SURVEY_KEYS[storedCategory] || []
                let total = 0
                let count = 0
                keys.forEach((k) => {
                    const a = parsed[k]
                    if (a !== undefined && a !== null && a !== "") {
                        total += convertAnswerToScore(a)
                        count++
                    }
                })
                const max = keys.length * 5
                const finalRawScore =
                    count > 0
                        ? Math.round((total / max) * 100)
                        : clampScore(manualScore ?? 50)
                setActiveRawScore(clampScore(finalRawScore))
            } else {
                setActiveCategory(defaultCategory)
                setActiveRawScore(clampScore(manualScore ?? 50))
            }
        } catch {
            setActiveCategory(defaultCategory)
            setActiveRawScore(clampScore(manualScore ?? 50))
        }
    }, [useRealSurveyData, defaultCategory, manualScore])
    React.useEffect(() => {
        let cancelled = false
        const shouldFetch =
            useRemoteCopy &&
            remoteCopyUrl &&
            remoteCopyUrl.trim().length > 10 &&
            remoteCopyUrl.startsWith("http")
        if (!shouldFetch) {
            setRemoteCopy(null)
            setRemoteCopyError("")
            return
        }
        const now = Date.now()
        const ttl = Math.max(1, remoteCacheMinutes || 10) * 60 * 1000
        if (
            __remoteCache.data &&
            __remoteCache.url === remoteCopyUrl &&
            now - __remoteCache.ts < ttl
        ) {
            setRemoteCopy(__remoteCache.data)
            setRemoteCopyError("")
            return
        }
        ;(async () => {
            try {
                setRemoteCopyError("")
                const res = await fetch(remoteCopyUrl, { method: "GET" })
                if (!res.ok)
                    throw new Error(`Remote copy failed: ${res.status}`)
                const json = (await res.json()) as RemoteCopyShape
                if (!json || typeof json !== "object")
                    throw new Error("Remote copy invalid JSON")
                __remoteCache.ts = now
                __remoteCache.url = remoteCopyUrl
                __remoteCache.data = json
                if (!cancelled) setRemoteCopy(json)
            } catch (err: any) {
                if (!cancelled) {
                    setRemoteCopy(null)
                    setRemoteCopyError(err?.message || "Remote copy error")
                }
            }
        })()
        return () => {
            cancelled = true
        }
    }, [useRemoteCopy, remoteCopyUrl, remoteCacheMinutes])
    const handleUnlockReport = async () => {
        try {
            setIsLoading(true)
            if (paymentUrl && paymentUrl.trim().length > 0) {
                if (awaitRedirect) await new Promise((r) => setTimeout(r, 650))
                window.location.href = paymentUrl
            } else {
                alert("Payment Link is missing! Configure it in Framer props.")
            }
        } finally {
            setIsLoading(false)
        }
    }
    const categorySource: CategoryCopy = (() => {
        const fallback =
            CONTENT_DATABASE[activeCategory] || CONTENT_DATABASE.mito
        if (remoteCopy && remoteCopy[activeCategory]) {
            const r = remoteCopy[activeCategory]
            return {
                displayName: r.displayName,
                icon: r.icon,
                scoreTitle: r.scoreTitle,
                bands: r.bands as any,
            }
        }
        return fallback
    })()
    const bandKey = getBandKeyFromRawScore(activeRawScore)
    const bandCopy = categorySource.bands[bandKey]
    const displayScore = toDisplayScore(activeRawScore)
    const statusLabel = getBandLabelFromDisplayScore(displayScore)
    const content = {
        icon: categorySource.icon,
        heroHeadline,
        heroSubtitle: bandCopy.heroOneliner,
        scoreTitle: categorySource.scoreTitle,
        statusLabel,
        categoryName: categorySource.displayName,
        displayScore,
        insightBullets: bandCopy.insightBullets || [],
        unlockBullets: bandCopy.unlockBullets || DEFAULT_UNLOCK_BULLETS,
    }

    // ---------------------------------------------------------
    // Styles
    // ---------------------------------------------------------
    const effectiveHeroBg = heroBgColor || primaryColor
    const effectiveHeroText = heroTextColor || "#fff"
    const pageStyle: React.CSSProperties = {
        width: "100%",
        minHeight: "100vh",
        background: backgroundColor,
        color: textColor,
        fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif",
    }
    const wrapStyle: React.CSSProperties = {
        width: "100%",
        maxWidth: `${Math.max(320, contentMaxWidth || 500)}px`,
        margin: "0 auto",
        padding: `${pagePadding}px`,
        boxSizing: "border-box",
    }
    const heroOuterStyle: React.CSSProperties = {
        width: "100%",
        background: `linear-gradient(135deg, ${effectiveHeroBg} 0%, ${effectiveHeroBg} 100%)`,
        color: effectiveHeroText,
        padding: `${sectionGap}px 0`,
    }
    const heroInnerStyle: React.CSSProperties = {
        ...wrapStyle,
        paddingTop: sectionGap,
        paddingBottom: sectionGap,
        textAlign: "center",
    }
    const heroIconStyle: React.CSSProperties = {
        fontSize: "52px",
        marginBottom: "12px",
        filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.18))",
    }
    const heroTitleStyle: React.CSSProperties = {
        fontSize: `${titleSize}px`,
        fontWeight: 900,
        lineHeight: 1.18,
        margin: "0 0 10px 0",
        letterSpacing: "-0.02em",
    }
    const heroSubtitleStyle: React.CSSProperties = {
        fontSize: `${subtitleSize}px`,
        opacity: 0.92,
        lineHeight: 1.45,
        margin: "0 0 18px 0",
    }
    const scoreCardStyle: React.CSSProperties = {
        width: "100%",
        background: "rgba(255,255,255,0.14)",
        border: "1px solid rgba(255,255,255,0.26)",
        borderRadius: "20px",
        padding: "16px",
        backdropFilter: "blur(10px)",
        boxSizing: "border-box",
        textAlign: "center",
    }
    const scoreCardTitleStyle: React.CSSProperties = {
        fontSize: "18px",
        fontWeight: 900,
        margin: "0 0 12px 0",
        textAlign: "center",
        letterSpacing: "-0.01em",
    }
    const scoreCardBodyStyle: React.CSSProperties = {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "14px",
        flexWrap: "wrap",
    }
    const metaWrapStyle: React.CSSProperties = {
        flex: "1 1 220px",
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "10px",
    }
    const pillRowStyle: React.CSSProperties = {
        display: "flex",
        gap: "10px",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "center",
    }
    const pillStyle: React.CSSProperties = {
        background: "rgba(255,255,255,0.18)",
        border: "1px solid rgba(255,255,255,0.30)",
        color: effectiveHeroText,
        padding: "8px 12px",
        borderRadius: "999px",
        fontSize: "13px",
        fontWeight: 800,
        display: "inline-flex",
        alignItems: "center",
        gap: "8px",
        whiteSpace: "normal",
        lineHeight: 1.2,
    }
    const ringWrapStyle: React.CSSProperties = {
        flex: "0 0 auto",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    }
    const cardStyle: React.CSSProperties = {
        background: "#FFFFFF",
        border: "1px solid rgba(33,150,243,0.12)",
        borderRadius: "18px",
        padding: "18px",
        boxShadow: "0 6px 18px rgba(0,0,0,0.05)",
        borderTop: `4px solid ${primaryColor}`,
    }
    const cardTitleStyle: React.CSSProperties = {
        fontSize: `${infoTitleSize}px`,
        fontWeight: 900,
        color: primaryColor,
        margin: "0 0 10px 0",
        textAlign: "center",
        letterSpacing: "-0.01em",
    }
    const cardTextStyle: React.CSSProperties = {
        fontSize: `${infoTextSize}px`,
        color: `${textColor}CC`,
        lineHeight: 1.55,
        margin: "0",
        textAlign: "center",
    }
    const bulletsWrapStyle: React.CSSProperties = {
        marginTop: "14px",
        display: "grid",
        gap: "10px",
    }
    const bulletStyle: React.CSSProperties = {
        background: "rgba(33,150,243,0.06)",
        border: "1px solid rgba(33,150,243,0.10)",
        borderRadius: "12px",
        padding: "12px",
        fontSize: "14px",
        color: `${textColor}DD`,
        display: "flex",
        gap: "10px",
        alignItems: "flex-start",
    }
    const bulletDotStyle: React.CSSProperties = {
        width: "22px",
        height: "22px",
        borderRadius: "999px",
        background: "rgba(33,150,243,0.14)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 900,
        color: primaryColor,
        flex: "0 0 22px",
        marginTop: "1px",
    }
    // Timer Banner — soft, muted tone
    const timerBannerStyle: React.CSSProperties = {
        width: "100%",
        background: "rgba(33,150,243,0.06)",
        border: "1px solid rgba(33,150,243,0.12)",
        borderRadius: "14px",
        padding: "12px 16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        boxSizing: "border-box",
    }
    const timerLabelStyle: React.CSSProperties = {
        fontSize: "13px",
        fontWeight: 700,
        color: `${textColor}AA`,
        lineHeight: 1.3,
    }
    const timerDigitBoxStyle: React.CSSProperties = {
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
    }
    const timerDigitStyle: React.CSSProperties = {
        background: primaryColor,
        color: "#fff",
        fontWeight: 900,
        fontSize: "18px",
        borderRadius: "8px",
        padding: "6px 10px",
        minWidth: "36px",
        textAlign: "center",
        letterSpacing: "0.02em",
    }
    const timerSeparatorStyle: React.CSSProperties = {
        fontSize: "18px",
        fontWeight: 900,
        color: primaryColor,
    }
    // Purchase Card styles
    const purchaseCardOuterStyle: React.CSSProperties = {
        background: "#FFFFFF",
        border: "1px solid rgba(33,150,243,0.12)",
        borderRadius: "20px",
        padding: "24px 20px",
        boxShadow: "0 8px 28px rgba(0,0,0,0.07)",
        textAlign: "center",
    }
    const purchaseHeadlineStyle: React.CSSProperties = {
        fontSize: "20px",
        fontWeight: 900,
        color: textColor,
        margin: "0 0 20px 0",
        lineHeight: 1.3,
        letterSpacing: "-0.01em",
    }
    const priceRowStyle: React.CSSProperties = {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "12px",
        marginBottom: "6px",
    }
    const originalPriceStyle: React.CSSProperties = {
        fontSize: "18px",
        fontWeight: 600,
        color: `${textColor}88`,
        textDecoration: "line-through",
    }
    const discountedPriceStyle: React.CSSProperties = {
        fontSize: "32px",
        fontWeight: 900,
        color: primaryColor,
        letterSpacing: "-0.02em",
    }
    const discountBadgeStyle: React.CSSProperties = {
        background: "rgba(33,150,243,0.10)",
        color: primaryColor,
        fontWeight: 800,
        fontSize: "12px",
        padding: "4px 10px",
        borderRadius: "999px",
        display: "inline-block",
        marginBottom: "16px",
    }
    const purchaseCtaStyle: React.CSSProperties = {
        width: "100%",
        background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor} 100%)`,
        color: "#fff",
        border: "none",
        padding: "16px 22px",
        borderRadius: "14px",
        fontSize: `${ctaSize}px`,
        fontWeight: 900,
        cursor: "pointer",
        boxShadow: "0 10px 24px rgba(0,0,0,0.15)",
        transition: "transform 0.18s ease, opacity 0.18s ease",
        opacity: isLoading ? 0.75 : 1,
        marginTop: "4px",
    }
    const purchaseFeatureRowStyle: React.CSSProperties = {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "16px",
        marginTop: "14px",
        flexWrap: "wrap",
    }
    const purchaseFeatureStyle: React.CSSProperties = {
        fontSize: "12px",
        color: `${textColor}99`,
        fontWeight: 600,
        display: "flex",
        alignItems: "center",
        gap: "4px",
    }
    const finePrintStyle: React.CSSProperties = {
        marginTop: "10px",
        fontSize: "12px",
        lineHeight: 1.45,
        color: `${textColor}99`,
        textAlign: "center",
    }
    const testimonialSectionStyle: React.CSSProperties = {
        ...wrapStyle,
        paddingTop: Math.round(sectionGap * 0.8),
        paddingBottom: sectionGap,
    }
    const testimonialTitleStyle: React.CSSProperties = {
        textAlign: "center",
        fontSize: "18px",
        fontWeight: 900,
        margin: "0 0 16px 0",
    }
    const testimonialStyle: React.CSSProperties = {
        background: "#fff",
        borderRadius: "14px",
        padding: "16px",
        marginBottom: "12px",
        borderLeft: `4px solid ${primaryColor}`,
        boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
    }
    const testimonialTextStyle: React.CSSProperties = {
        fontSize: "14px",
        color: `${textColor}DD`,
        lineHeight: 1.6,
        margin: "0 0 10px 0",
        fontStyle: "italic",
    }
    const testimonialAuthorStyle: React.CSSProperties = {
        fontSize: "12px",
        color: `${textColor}99`,
        fontWeight: 800,
        margin: 0,
    }
    const footerStyle: React.CSSProperties = {
        ...wrapStyle,
        paddingTop: 16,
        paddingBottom: 18,
        textAlign: "center",
        color: `${textColor}99`,
        fontSize: "12px",
        borderTop: "1px solid rgba(0,0,0,0.06)",
    }
    const loadingOverlayStyle: React.CSSProperties = {
        position: "fixed",
        inset: 0,
        background: "rgba(255, 255, 255, 0.75)",
        display: isLoading ? "flex" : "none",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
    }
    const spinnerStyle: React.CSSProperties = {
        width: "44px",
        height: "44px",
        border: "4px solid rgba(0,0,0,0.08)",
        borderTop: `4px solid ${primaryColor}`,
        borderRadius: "50%",
        animation: "spin 1s linear infinite",
    }
    // ---------------------------------------------------------
    // Render
    // ---------------------------------------------------------
    return (
        <div style={pageStyle}>
            <div style={loadingOverlayStyle}>
                <div style={spinnerStyle} />
            </div>
            {/* Hero */}
            <div style={heroOuterStyle}>
                <div style={heroInnerStyle}>
                    <div style={heroIconStyle}>{content.icon}</div>
                    <h1 style={heroTitleStyle}>{content.heroHeadline}</h1>
                    <p style={heroSubtitleStyle}>{content.heroSubtitle}</p>
                    <div className="score-card" style={scoreCardStyle}>
                        <div style={scoreCardTitleStyle}>
                            {content.scoreTitle}
                        </div>
                        <div className="score-body" style={scoreCardBodyStyle}>
                            <div style={ringWrapStyle}>
                                <ScoreRing
                                    score={content.displayScore}
                                    size={92}
                                    stroke={10}
                                />
                            </div>
                            <div style={metaWrapStyle}>
                                <div style={pillRowStyle}>
                                    <div style={pillStyle}>
                                        <span style={{ opacity: 0.9 }}>
                                            Status
                                        </span>
                                        <span>{content.statusLabel}</span>
                                    </div>
                                    <div style={pillStyle}>
                                        {content.categoryName}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {remoteCopyError ? (
                        <div
                            style={{
                                marginTop: 10,
                                fontSize: 12,
                                opacity: 0.85,
                            }}
                        >
                            (Remote copy error: {remoteCopyError})
                        </div>
                    ) : null}
                </div>
            </div>
            {/* Body Content */}
            <div style={{ ...wrapStyle, paddingTop: sectionGap }}>
                <div style={{ display: "grid", gap: sectionGap }}>
                    {/* Timer Banner */}
                    <div style={timerBannerStyle}>
                        <div style={timerLabelStyle}>
                            {timerBannerText ||
                                `${discountPercent} discount reserved for:`}
                        </div>
                        <div style={timerDigitBoxStyle}>
                            <span style={timerDigitStyle}>
                                {countdown.minutes}
                            </span>
                            <span style={timerSeparatorStyle}>:</span>
                            <span style={timerDigitStyle}>
                                {countdown.seconds}
                            </span>
                        </div>
                    </div>
                    {/* Purchase Card */}
                    <div style={purchaseCardOuterStyle}>
                        <h2 style={purchaseHeadlineStyle}>
                            {purchaseHeadline}
                        </h2>
                        <div style={priceRowStyle}>
                            <span style={originalPriceStyle}>
                                {originalPrice}
                            </span>
                            <span style={discountedPriceStyle}>
                                {discountedPrice}
                            </span>
                        </div>
                        <div style={discountBadgeStyle}>
                            SAVE {discountPercent}
                        </div>
                        <button
                            style={purchaseCtaStyle}
                            onClick={handleUnlockReport}
                            disabled={isLoading}
                            onMouseDown={(e) =>
                                (e.currentTarget.style.transform =
                                    "scale(0.985)")
                            }
                            onMouseUp={(e) =>
                                (e.currentTarget.style.transform = "scale(1)")
                            }
                        >
                            {ctaText}
                        </button>
                        <div style={purchaseFeatureRowStyle}>
                            <span style={purchaseFeatureStyle}>
                                Secure payment
                            </span>
                            <span style={purchaseFeatureStyle}>
                                Instant delivery
                            </span>
                            <span style={purchaseFeatureStyle}>
                                Support included
                            </span>
                        </div>
                    </div>
                    {/* Info Cards */}
                    <div style={cardStyle}>
                        <h2 style={cardTitleStyle}>{infoTitle}</h2>
                        <p style={cardTextStyle}>{infoText}</p>
                        {content.insightBullets?.length ? (
                            <div style={bulletsWrapStyle}>
                                {content.insightBullets
                                    .slice(0, 3)
                                    .map((t, idx) => (
                                        <div
                                            style={bulletStyle}
                                            key={`ins-${idx}`}
                                        >
                                            <div style={bulletDotStyle}>
                                                {idx + 1}
                                            </div>
                                            <div>{t}</div>
                                        </div>
                                    ))}
                            </div>
                        ) : null}
                    </div>
                    <div style={cardStyle}>
                        <h2 style={cardTitleStyle}>What you'll get</h2>
                        <p style={cardTextStyle}>
                            A focused plan built from your answers — clear,
                            practical, and easy to follow.
                        </p>
                        <div style={bulletsWrapStyle}>
                            {(content.unlockBullets?.length
                                ? content.unlockBullets
                                : DEFAULT_UNLOCK_BULLETS
                            )
                                .slice(0, 3)
                                .map((t, idx) => (
                                    <div style={bulletStyle} key={`un-${idx}`}>
                                        <div style={bulletDotStyle}>✓</div>
                                        <div>{t}</div>
                                    </div>
                                ))}
                        </div>
                    </div>
                </div>
            </div>
            {/* Testimonials */}
            {showTestimonials ? (
                <div style={testimonialSectionStyle}>
                    <h3 style={testimonialTitleStyle}>{testimonialTitle}</h3>
                    <div style={testimonialStyle}>
                        <p style={testimonialTextStyle}>{testimonial1Text}</p>
                        <p style={testimonialAuthorStyle}>
                            {testimonial1Author}
                        </p>
                    </div>
                    <div style={testimonialStyle}>
                        <p style={testimonialTextStyle}>{testimonial2Text}</p>
                        <p style={testimonialAuthorStyle}>
                            {testimonial2Author}
                        </p>
                    </div>
                </div>
            ) : null}
            {disclaimerText?.trim()?.length ? (
                <div style={{ ...wrapStyle }}>
                    <div style={finePrintStyle}>{disclaimerText}</div>
                </div>
            ) : null}
            <div style={footerStyle}>
                Secure payment | Instant email delivery | Support included
            </div>
            <style jsx>{`
                @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                @media (max-width: 380px) { .score-card { padding: 14px !important; } .score-body { justify-content: center !important; } }
            `}</style>
        </div>
    )
}

// ---------------------------------------------------------
// 7) Property Controls
// ---------------------------------------------------------
addPropertyControls(HealthPreviewPaywall, {
    paymentUrl: {
        type: ControlType.String,
        title: "Payment Link",
        placeholder: "https://pay.dodopayments.com/buy/...",
        defaultValue: "",
    },
    defaultCategory: {
        type: ControlType.Enum,
        title: "Default Category",
        options: [
            "mito",
            "stress",
            "gaba",
            "serotonin",
            "dopamine",
            "insulin",
            "thyroid",
            "fatty_acids",
            "pms",
        ],
        defaultValue: "thyroid",
    },
    useRealSurveyData: {
        type: ControlType.Boolean,
        title: "Use Survey Data",
        defaultValue: true,
    },
    manualScore: {
        type: ControlType.Number,
        title: "Manual Raw Score (0-100)",
        defaultValue: 88,
        min: 0,
        max: 100,
        hidden: (props) => props.useRealSurveyData === true,
    },
    useRemoteCopy: {
        type: ControlType.Boolean,
        title: "Use Remote Copy",
        defaultValue: false,
    },
    remoteCopyUrl: {
        type: ControlType.String,
        title: "Remote Copy URL",
        placeholder: "https://script.google.com/macros/s/XXXX/exec",
        defaultValue: "",
        hidden: (props) => props.useRemoteCopy === false,
    },
    remoteCacheMinutes: {
        type: ControlType.Number,
        title: "Remote Cache (min)",
        defaultValue: 10,
        min: 1,
        max: 120,
        hidden: (props) => props.useRemoteCopy === false,
    },
    awaitRedirect: {
        type: ControlType.Boolean,
        title: "Await Redirect",
        defaultValue: true,
    },
    heroHeadline: {
        type: ControlType.String,
        title: "Hero Headline",
        defaultValue: "Your Personalized Health Insights Are Ready",
    },
    ctaText: {
        type: ControlType.String,
        title: "CTA Button Text",
        defaultValue: "Unlock My Full Report",
    },
    infoTitle: {
        type: ControlType.String,
        title: "Info Title",
        defaultValue: "Why this matters",
    },
    infoText: {
        type: ControlType.String,
        title: "Info Text",
        defaultValue:
            "We'll summarize what your answers may be signaling — then give you a clear, practical plan to start improving.",
    },
    purchaseHeadline: {
        type: ControlType.String,
        title: "Purchase Headline",
        defaultValue: "Get your lifetime health guide",
    },
    originalPrice: {
        type: ControlType.String,
        title: "Original Price",
        defaultValue: "$19.99",
    },
    discountedPrice: {
        type: ControlType.String,
        title: "Discounted Price",
        defaultValue: "$9.99",
    },
    discountPercent: {
        type: ControlType.String,
        title: "Discount %",
        defaultValue: "50%",
    },
    timerMinutes: {
        type: ControlType.Number,
        title: "Timer (minutes)",
        defaultValue: 10,
        min: 1,
        max: 60,
    },
    timerBannerText: {
        type: ControlType.String,
        title: "Timer Banner Text",
        defaultValue: "",
        placeholder: "Custom text (leave empty for default)",
    },
    disclaimerText: {
        type: ControlType.String,
        title: "Disclaimer",
        defaultValue:
            "Not medical advice or diagnosis. For educational wellness guidance only.",
    },
    primaryColor: {
        type: ControlType.Color,
        title: "Primary Color",
        defaultValue: "#2196F3",
    },
    backgroundColor: {
        type: ControlType.Color,
        title: "Background Color",
        defaultValue: "#F6F4F0",
    },
    textColor: {
        type: ControlType.Color,
        title: "Text Color",
        defaultValue: "#333333",
    },
    heroBgColor: {
        type: ControlType.Color,
        title: "Hero BG Color",
        defaultValue: "#2196F3",
    },
    heroTextColor: {
        type: ControlType.Color,
        title: "Hero Text Color",
        defaultValue: "#ffffff",
    },
    contentMaxWidth: {
        type: ControlType.Number,
        title: "Content Max Width",
        defaultValue: 500,
        min: 320,
        max: 700,
        step: 10,
    },
    pagePadding: {
        type: ControlType.Number,
        title: "Page Padding",
        defaultValue: 24,
        min: 14,
        max: 40,
        step: 2,
    },
    sectionGap: {
        type: ControlType.Number,
        title: "Section Gap",
        defaultValue: 28,
        min: 16,
        max: 48,
        step: 4,
    },
    titleSize: {
        type: ControlType.Number,
        title: "Title Size",
        defaultValue: 22,
        min: 16,
        max: 30,
    },
    subtitleSize: {
        type: ControlType.Number,
        title: "Subtitle Size",
        defaultValue: 15,
        min: 12,
        max: 20,
    },
    infoTitleSize: {
        type: ControlType.Number,
        title: "Info Title Size",
        defaultValue: 18,
        min: 14,
        max: 24,
    },
    infoTextSize: {
        type: ControlType.Number,
        title: "Info Text Size",
        defaultValue: 15,
        min: 12,
        max: 18,
    },
    ctaSize: {
        type: ControlType.Number,
        title: "CTA Size",
        defaultValue: 16,
        min: 14,
        max: 20,
    },
    showTestimonials: {
        type: ControlType.Boolean,
        title: "Show Testimonials",
        defaultValue: true,
    },
    testimonialTitle: {
        type: ControlType.String,
        title: "Testimonial Title",
        defaultValue: "Real user stories",
        hidden: (props) => props.showTestimonials === false,
    },
    testimonial1Text: {
        type: ControlType.String,
        title: "Testimonial 1",
        defaultValue:
            "I used to crash every afternoon and thought it was just 'stress'. The report showed the pattern in my meals and cravings. After the first week, my energy finally felt stable.",
        hidden: (props) => props.showTestimonials === false,
    },
    testimonial1Author: {
        type: ControlType.String,
        title: "Testimonial 1 Author",
        defaultValue: "- Sarah K., 32",
        hidden: (props) => props.showTestimonials === false,
    },
    testimonial2Text: {
        type: ControlType.String,
        title: "Testimonial 2",
        defaultValue:
            "I kept guessing what supplements to take. The plan made it simple and specific. I stopped overthinking and started seeing consistent changes.",
        hidden: (props) => props.showTestimonials === false,
    },
    testimonial2Author: {
        type: ControlType.String,
        title: "Testimonial 2 Author",
        defaultValue: "- Michael P., 28",
        hidden: (props) => props.showTestimonials === false,
    },
})
