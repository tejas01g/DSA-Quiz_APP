import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    StatusBar,
} from 'react-native';
import Sound from 'react-native-sound';

import arraysData from '../data/arrays.json';

const DATA_MAP = {
    arrays: arraysData,
};

const PURPLE = '#7C3AED';
const PURPLE_LIGHT = '#F3F0FF';
const CORRECT_BG = '#F0FDF4';
const CORRECT_BDR = '#22C55E';
const WRONG_BG = '#FEF2F2';
const WRONG_BDR = '#EF4444';
const TIMER_MAX = 5;
const LETTERS = ['A', 'B', 'C', 'D'];

// Enable playback in silence mode (iOS) — safe to call once at module level
Sound.setCategory('Playback');

const pickQuestions = (data, n = 8) =>
    [...data].sort(() => Math.random() - 0.5).slice(0, Math.min(n, data.length));

// ── Pure RN circular timer using border trick ──────────────────────────────────
// We render a full circle, then overlay a white arc that shrinks as time passes.
// No SVG, no external packages — works on Android & iOS.
const CircularTimer = ({ timeLeft, total }) => {
    const pct = timeLeft / total;          // 1.0 → 0.0
    const isRed = timeLeft <= 2;
    const color = isRed ? '#EF4444' : PURPLE;
    const SIZE = 68;
    const HALF = SIZE / 2;
    const THICK = 5;

    // We fake the ring using 4 quarter-circle Views clipped with overflow:hidden.
    // Each quadrant is either filled (active) or empty (consumed).
    // Simpler approach: use borderWidth with selective colors.
    // borderTopColor, borderRightColor, borderBottomColor, borderLeftColor
    // At pct=1 → all sides purple
    // At pct=0.75 → 3 sides purple, 1 light
    // etc.
    const getBorderColors = () => {
        if (pct > 0.75) return { top: color, right: color, bottom: color, left: color };
        if (pct > 0.5) return { top: PURPLE_LIGHT, right: color, bottom: color, left: color };
        if (pct > 0.25) return { top: PURPLE_LIGHT, right: PURPLE_LIGHT, bottom: color, left: color };
        if (pct > 0) return { top: PURPLE_LIGHT, right: PURPLE_LIGHT, bottom: PURPLE_LIGHT, left: color };
        return { top: PURPLE_LIGHT, right: PURPLE_LIGHT, bottom: PURPLE_LIGHT, left: PURPLE_LIGHT };
    };

    const bc = getBorderColors();

    return (
        <View style={timerStyles.wrap}>
            {/* Ring using border trick */}
            <View style={[
                timerStyles.ring,
                {
                    borderTopColor: bc.top,
                    borderRightColor: bc.right,
                    borderBottomColor: bc.bottom,
                    borderLeftColor: bc.left,
                    borderWidth: THICK,
                    transform: [{ rotate: '-45deg' }],
                },
            ]} />
            {/* Number on top */}
            <Text style={[timerStyles.num, isRed && { color: '#EF4444' }]}>
                {timeLeft}
            </Text>
        </View>
    );
};

const timerStyles = StyleSheet.create({
    wrap: {
        width: 68,
        height: 68,
        alignItems: 'center',
        justifyContent: 'center',
    },
    ring: {
        position: 'absolute',
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'transparent',
    },
    num: {
        fontSize: 22,
        fontWeight: '700',
        color: PURPLE,
    },
});

// ── Main QuizScreen ────────────────────────────────────────────────────────────
const QuizScreen = ({ route, navigation }) => {
    const { category = 'arrays' } = route?.params || {};
    const allQuestions = DATA_MAP[category] || arraysData;

    const [questions] = useState(() => pickQuestions(allQuestions));
    const [qIndex, setQIndex] = useState(0);
    const [timeLeft, setTimeLeft] = useState(TIMER_MAX);
    const [answered, setAnswered] = useState(false);
    const [chosen, setChosen] = useState(null);
    const [score, setScore] = useState(0);
    const [results, setResults] = useState([]);

    const timerRef = useRef(null);
    const scoreRef = useRef(0);   // ref to always get latest score in goNext
    const resultsRef = useRef([]);  // ref to always get latest results in goNext

    // ── Sound refs ────────────────────────────────────────────────────────────────
    const correctSoundRef = useRef(null);
    const wrongSoundRef = useRef(null);

    const currentQ = questions[qIndex];

    // ── Preload sounds once on mount ──────────────────────────────────────────────
    useEffect(() => {
        correctSoundRef.current = new Sound('correct.mp3', Sound.MAIN_BUNDLE, (err) => {
            if (err) console.log('Failed to load correct sound', err);
        });
        wrongSoundRef.current = new Sound('wrong.mp3', Sound.MAIN_BUNDLE, (err) => {
            if (err) console.log('Failed to load wrong sound', err);
        });

        return () => {
            correctSoundRef.current?.release();
            wrongSoundRef.current?.release();
        };
    }, []);

    const playCorrect = () => {
        correctSoundRef.current?.stop(() => {
            correctSoundRef.current?.play();
        });
    };

    const playWrong = () => {
        wrongSoundRef.current?.stop(() => {
            wrongSoundRef.current?.play();
        });
    };

    // ── Reset + start timer on each new question ─────────────────────────────────
    useEffect(() => {
        // Stop any leftover sound from the previous question
        correctSoundRef.current?.stop();
        wrongSoundRef.current?.stop();

        setTimeLeft(TIMER_MAX);
        setAnswered(false);
        setChosen(null);

        timerRef.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timerRef.current);
                    onTimeout();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timerRef.current);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [qIndex]);

    const onTimeout = () => {
        setAnswered(true);
        setChosen(null);
        playWrong();
        const newResults = [...resultsRef.current, { correct: false, skipped: true }];
        resultsRef.current = newResults;
        setResults(newResults);
        setTimeout(() => advance(newResults, scoreRef.current), 1600);
    };

    const handleAnswer = idx => {
        if (answered) return;
        clearInterval(timerRef.current);

        const isCorrect = idx === currentQ.ans;
        isCorrect ? playCorrect() : playWrong();

        const pts = isCorrect ? Math.max(1, timeLeft) : 0;
        const newScore = scoreRef.current + pts;
        const newResults = [...resultsRef.current, { correct: isCorrect, skipped: false, chosen: idx }];

        scoreRef.current = newScore;
        resultsRef.current = newResults;

        setChosen(idx);
        setAnswered(true);
        setScore(newScore);
        setResults(newResults);

        setTimeout(() => advance(newResults, newScore), 1600);
    };

    const advance = (latestResults, latestScore) => {
        const next = qIndex + 1;
        if (next >= questions.length) {
            navigation.replace('ResultScreen', {
                questions,
                results: latestResults,
                score: latestScore,
                category,
            });
        } else {
            setQIndex(next);
        }
    };

    // ── Style helpers ─────────────────────────────────────────────────────────────
    const optContainerStyle = idx => {
        if (!answered) return styles.opt;
        if (idx === currentQ.ans) return [styles.opt, styles.optCorrect];
        if (idx === chosen) return [styles.opt, styles.optWrong];
        return styles.opt;
    };
    const optLetterStyle = idx => {
        if (!answered) return styles.optLetter;
        if (idx === currentQ.ans) return [styles.optLetter, styles.optLetterCorrect];
        if (idx === chosen) return [styles.optLetter, styles.optLetterWrong];
        return styles.optLetter;
    };
    const optLetterTextStyle = idx => {
        if (!answered) return styles.optLetterText;
        if (idx === currentQ.ans) return [styles.optLetterText, { color: '#166534' }];
        if (idx === chosen) return [styles.optLetterText, { color: '#991B1B' }];
        return styles.optLetterText;
    };
    const optTextStyle = idx => {
        if (!answered) return styles.optText;
        if (idx === currentQ.ans) return [styles.optText, { color: '#166534' }];
        if (idx === chosen) return [styles.optText, { color: '#991B1B' }];
        return styles.optText;
    };

    const suffix = idx => {
        if (!answered) return '';
        if (idx === currentQ.ans) return '  ✓';
        if (idx === chosen && idx !== currentQ.ans) return '  ✗';
        return '';
    };

    // ── Feedback bar ──────────────────────────────────────────────────────────────
    const renderFeedback = () => {
        if (!answered) return null;
        if (chosen === null)
            return (
                <View style={[styles.feedback, styles.feedbackWrong]}>
                    <Text style={styles.feedbackText}>
                        ⏰  Time's up! Answer was {LETTERS[currentQ.ans]}
                    </Text>
                </View>
            );
        if (chosen === currentQ.ans)
            return (
                <View style={[styles.feedback, styles.feedbackCorrect]}>
                    <Text style={styles.feedbackText}>
                        Correct!  +{Math.max(1, timeLeft)} points
                    </Text>
                </View>
            );
        return (
            <View style={[styles.feedback, styles.feedbackWrong]}>
                <Text style={styles.feedbackText}>
                    Wrong!  Correct answer: {LETTERS[currentQ.ans]}
                </Text>
            </View>
        );
    };

    const progressPct = (qIndex / questions.length) * 100;
    const catLabel = category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());

    return (
        <SafeAreaView style={styles.safe}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />

            {/* Top bar */}
            <View style={styles.topBar}>
                <Text style={styles.qCounter}>Q {qIndex + 1} / {questions.length}</Text>
                <Text style={styles.scoreText}>Score: {score}</Text>
            </View>

            {/* Progress bar */}
            <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
            </View>

            {/* Timer */}
            <View style={styles.timerWrap}>
                <CircularTimer timeLeft={timeLeft} total={TIMER_MAX} />
            </View>

            {/* Body */}
            <View style={styles.body}>
                {/* Category pill */}
                <View style={styles.categoryPill}>
                    <Text style={styles.categoryText}>{catLabel}</Text>
                </View>

                {/* Question */}
                <Text style={styles.questionText}>{currentQ.q}</Text>

                {/* Options */}
                <View style={styles.optionsWrap}>
                    {currentQ.opts.map((opt, idx) => (
                        <TouchableOpacity
                            key={idx}
                            style={optContainerStyle(idx)}
                            onPress={() => handleAnswer(idx)}
                            disabled={answered}
                            activeOpacity={0.75}>
                            <View style={optLetterStyle(idx)}>
                                <Text style={optLetterTextStyle(idx)}>
                                    {LETTERS[idx]}
                                </Text>
                            </View>
                            <Text style={optTextStyle(idx)}>
                                {opt}{suffix(idx)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Feedback */}
                {renderFeedback()}
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safe: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 6,
    },
    qCounter: {
        fontSize: 13,
        color: '#AAAAAA',
        fontWeight: '500',
    },
    scoreText: {
        fontSize: 13,
        color: PURPLE,
        fontWeight: '700',
    },
    progressTrack: {
        height: 4,
        backgroundColor: PURPLE_LIGHT,
        marginHorizontal: 20,
        borderRadius: 99,
        marginBottom: 20,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: PURPLE,
        borderRadius: 99,
    },
    timerWrap: {
        alignItems: 'center',
        marginBottom: 20,
    },
    body: {
        flex: 1,
        paddingHorizontal: 20,
    },
    categoryPill: {
        alignSelf: 'flex-start',
        backgroundColor: PURPLE_LIGHT,
        borderRadius: 99,
        paddingHorizontal: 14,
        paddingVertical: 5,
        marginBottom: 14,
    },
    categoryText: {
        fontSize: 12,
        color: PURPLE,
        fontWeight: '600',
    },
    questionText: {
        fontSize: 17,
        fontWeight: '600',
        color: '#111111',
        lineHeight: 26,
        marginBottom: 22,
    },
    optionsWrap: {
        gap: 10,
    },
    opt: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderWidth: 1.5,
        borderColor: '#EFEFEF',
        borderRadius: 14,
        paddingVertical: 13,
        paddingHorizontal: 14,
        gap: 12,
    },
    optCorrect: {
        backgroundColor: CORRECT_BG,
        borderColor: CORRECT_BDR,
    },
    optWrong: {
        backgroundColor: WRONG_BG,
        borderColor: WRONG_BDR,
    },
    optLetter: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: PURPLE_LIGHT,
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    optLetterCorrect: {
        backgroundColor: '#DCFCE7',
    },
    optLetterWrong: {
        backgroundColor: '#FEE2E2',
    },
    optLetterText: {
        fontSize: 12,
        fontWeight: '700',
        color: PURPLE,
    },
    optText: {
        fontSize: 14,
        color: '#333333',
        fontWeight: '500',
        flex: 1,
    },
    feedback: {
        marginTop: 16,
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 16,
        alignItems: 'center',
    },
    feedbackCorrect: {
        backgroundColor: CORRECT_BG,
    },
    feedbackWrong: {
        backgroundColor: WRONG_BG,
    },
    feedbackText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
    },
});

export default QuizScreen;