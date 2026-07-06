import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    Animated,
    useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Sound from 'react-native-sound';
import HapticFeedback from 'react-native-haptic-feedback';

import arraysData from '../data/arrays.json';
import { saveQuizAttempt } from '../services/firestoreService'; // NEW

const DATA_MAP = {
    arrays: arraysData,
};

const BG = '#1a1d24';
const TEXT_PRIMARY = '#f0efe9';
const TEXT_MUTED = 'rgba(240,239,233,0.55)';
const ACCENT = '#7f77dd';
const ACCENT_LIGHT = 'rgba(127,119,221,0.16)';
const ACCENT_RING_INACTIVE = 'rgba(127,119,221,0.22)';

const CORRECT_BG = 'rgba(34,197,94,0.14)';
const CORRECT_BDR = '#22C55E';
const CORRECT_TEXT = '#86EFAC';
const WRONG_BG = 'rgba(239,68,68,0.14)';
const WRONG_BDR = '#EF4444';
const WRONG_TEXT = '#FCA5A5';

const TIMER_MAX = 5;
const LETTERS = ['A', 'B', 'C', 'D'];

const hapticOptions = {
    enableVibrateFallback: true,
    ignoreAndroidSystemSettings: false,
};

const triggerHaptic = (type = 'impactLight') => {
    HapticFeedback.trigger(type, hapticOptions);
};

// Enable playback in silence mode (iOS) — safe to call once at module level
Sound.setCategory('Playback');

const pickQuestions = (data, n = 8) =>
    [...data].sort(() => Math.random() - 0.5).slice(0, Math.min(n, data.length));

// ── Floating orb background (matches Login/Signup/Home) ─────────────────────────
const useFloat = (distance, duration) => {
    const anim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(anim, {
                    toValue: 1,
                    duration,
                    useNativeDriver: true,
                }),
                Animated.timing(anim, {
                    toValue: 0,
                    duration,
                    useNativeDriver: true,
                }),
            ])
        );
        loop.start();
        return () => loop.stop();
    }, [anim, duration]);

    return anim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, distance],
    });
};

const FloatingOrb = ({ style, distance = 14, duration = 3000 }) => {
    const translateY = useFloat(distance, duration);
    return <Animated.View style={[style, { transform: [{ translateY }] }]} />;
};

// ── Pure RN circular timer using border trick ──────────────────────────────────
const CircularTimer = ({ timeLeft, total }) => {
    const pct = timeLeft / total;
    const isRed = timeLeft <= 2;
    const color = isRed ? '#EF4444' : ACCENT;
    const THICK = 5;

    const getBorderColors = () => {
        if (pct > 0.75) return { top: color, right: color, bottom: color, left: color };
        if (pct > 0.5) return { top: ACCENT_RING_INACTIVE, right: color, bottom: color, left: color };
        if (pct > 0.25) return { top: ACCENT_RING_INACTIVE, right: ACCENT_RING_INACTIVE, bottom: color, left: color };
        if (pct > 0) return { top: ACCENT_RING_INACTIVE, right: ACCENT_RING_INACTIVE, bottom: ACCENT_RING_INACTIVE, left: color };
        return { top: ACCENT_RING_INACTIVE, right: ACCENT_RING_INACTIVE, bottom: ACCENT_RING_INACTIVE, left: ACCENT_RING_INACTIVE };
    };

    const bc = getBorderColors();

    return (
        <View style={timerStyles.wrap}>
            <View style={timerStyles.glassBase} />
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
            <Text style={[timerStyles.num, isRed && { color: '#EF4444' }]}>
                {timeLeft}
            </Text>
        </View>
    );
};

const timerStyles = StyleSheet.create({
    wrap: {
        width: 76,
        height: 76,
        alignItems: 'center',
        justifyContent: 'center',
    },
    glassBase: {
        position: 'absolute',
        width: 76,
        height: 76,
        borderRadius: 38,
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.15)',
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
        color: TEXT_PRIMARY,
    },
});

// ── Main QuizScreen ────────────────────────────────────────────────────────────
const QuizScreen = ({ route, navigation }) => {
    const { width, height } = useWindowDimensions();
    const { category = 'arrays' } = route?.params || {};
    const allQuestions = DATA_MAP[category] || arraysData;

    const [questions] = useState(() => pickQuestions(allQuestions));
    const [qIndex, setQIndex] = useState(0);
    const [timeLeft, setTimeLeft] = useState(TIMER_MAX);
    const [answered, setAnswered] = useState(false);
    const [chosen, setChosen] = useState(null);
    const [score, setScore] = useState(0);
    const [results, setResults] = useState([]);
    const [saving, setSaving] = useState(false); // NEW — optional loading flag for last question

    const timerRef = useRef(null);
    const scoreRef = useRef(0);
    const resultsRef = useRef([]);

    const correctSoundRef = useRef(null);
    const wrongSoundRef = useRef(null);

    const currentQ = questions[qIndex];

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

    useEffect(() => {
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
        triggerHaptic('notificationWarning');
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

        if (isCorrect) {
            triggerHaptic('notificationSuccess');
            playCorrect();
        } else {
            triggerHaptic('notificationError');
            playWrong();
        }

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

    // ── NEW: persists the finished attempt into users/{uid}/{category}/{attemptId} ──
    const persistAttempt = async (latestResults, latestScore) => {
        try {
            setSaving(true);
            await saveQuizAttempt(category, {
                score: latestScore,
                results: latestResults,
                questions,
            });
        } catch (err) {
            // Non-blocking: quiz still ends and shows results even if the
            // save fails (e.g. offline). Consider queueing a retry here.
            console.log('Failed to persist quiz attempt:', err);
        } finally {
            setSaving(false);
        }
    };

    const advance = (latestResults, latestScore) => {
        const next = qIndex + 1;
        if (next >= questions.length) {
            // Fire-and-continue: save to Firestore, then navigate regardless
            persistAttempt(latestResults, latestScore);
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
        if (idx === currentQ.ans) return [styles.optLetterText, { color: CORRECT_TEXT }];
        if (idx === chosen) return [styles.optLetterText, { color: WRONG_TEXT }];
        return styles.optLetterText;
    };
    const optTextStyle = idx => {
        if (!answered) return styles.optText;
        if (idx === currentQ.ans) return [styles.optText, { color: CORRECT_TEXT }];
        if (idx === chosen) return [styles.optText, { color: WRONG_TEXT }];
        return styles.optText;
    };

    const suffix = idx => {
        if (!answered) return '';
        if (idx === currentQ.ans) return '  ✓';
        if (idx === chosen && idx !== currentQ.ans) return '  ✗';
        return '';
    };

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
            <StatusBar barStyle="light-content" backgroundColor={BG} />

            <View style={styles.orbLayer} pointerEvents="none">
                <FloatingOrb
                    distance={14}
                    duration={3200}
                    style={[
                        styles.orb,
                        {
                            top: -height * 0.03,
                            right: -width * 0.2,
                            width: width * 0.4,
                            height: width * 0.4,
                            backgroundColor: '#7f77dd',
                            opacity: 0.35,
                        },
                    ]}
                />
                <FloatingOrb
                    distance={12}
                    duration={3600}
                    style={[
                        styles.orb,
                        {
                            top: height * 0.24,
                            left: -width * 0.22,
                            width: width * 0.38,
                            height: width * 0.38,
                            backgroundColor: '#5dcaa5',
                            opacity: 0.28,
                        },
                    ]}
                />
                <FloatingOrb
                    distance={12}
                    duration={4000}
                    style={[
                        styles.orb,
                        {
                            bottom: height * 0.06,
                            right: -width * 0.18,
                            width: width * 0.34,
                            height: width * 0.34,
                            backgroundColor: '#d4537e',
                            opacity: 0.26,
                        },
                    ]}
                />
            </View>

            {/* Top bar */}
            <View style={styles.topBar}>
                <View style={styles.pill}>
                    <Text style={styles.qCounter}>Q {qIndex + 1} / {questions.length}</Text>
                </View>
                <View style={styles.pill}>
                    <Text style={styles.scoreText}>⭐ Score {score}</Text>
                </View>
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
                <View style={styles.categoryPillWrap}>
                    <View style={styles.categoryPill}>
                        <Text style={styles.categoryText}>{catLabel}</Text>
                    </View>
                </View>

                <Text style={styles.questionText}>{currentQ.q}</Text>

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

                {renderFeedback()}
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safe: {
        flex: 1,
        backgroundColor: BG,
    },
    orbLayer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    orb: {
        position: 'absolute',
        borderRadius: 999,
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 10,
    },
    pill: {
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.15)',
        borderRadius: 999,
        paddingHorizontal: 14,
        paddingVertical: 6,
    },
    qCounter: {
        fontSize: 13,
        color: TEXT_MUTED,
        fontWeight: '500',
    },
    scoreText: {
        fontSize: 13,
        color: '#FAC775',
        fontWeight: '700',
    },
    progressTrack: {
        height: 6,
        backgroundColor: 'rgba(255,255,255,0.08)',
        marginHorizontal: 20,
        borderRadius: 99,
        marginBottom: 20,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: ACCENT,
        borderRadius: 99,
    },
    timerWrap: {
        alignItems: 'center',
        marginBottom: 22,
    },
    body: {
        flex: 1,
        paddingHorizontal: 20,
    },
    categoryPillWrap: {
        alignItems: 'center',
        marginBottom: 16,
    },
    categoryPill: {
        alignSelf: 'center',
        backgroundColor: ACCENT_LIGHT,
        borderWidth: 0.5,
        borderColor: 'rgba(127,119,221,0.4)',
        borderRadius: 99,
        paddingHorizontal: 16,
        paddingVertical: 6,
    },
    categoryText: {
        fontSize: 12,
        color: '#CECBF6',
        fontWeight: '600',
    },
    questionText: {
        fontSize: 18,
        fontWeight: '600',
        color: TEXT_PRIMARY,
        lineHeight: 27,
        marginBottom: 24,
        textAlign: 'center',
    },
    optionsWrap: {
        gap: 10,
    },
    opt: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.15)',
        borderRadius: 14,
        paddingVertical: 14,
        paddingHorizontal: 16,
        gap: 12,
    },
    optCorrect: {
        backgroundColor: CORRECT_BG,
        borderColor: CORRECT_BDR,
        borderWidth: 2,
    },
    optWrong: {
        backgroundColor: WRONG_BG,
        borderColor: WRONG_BDR,
        borderWidth: 2,
    },
    optLetter: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: 'rgba(127,119,221,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    optLetterCorrect: {
        backgroundColor: 'rgba(34,197,94,0.25)',
    },
    optLetterWrong: {
        backgroundColor: 'rgba(239,68,68,0.25)',
    },
    optLetterText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#CECBF6',
    },
    optText: {
        fontSize: 14,
        color: TEXT_PRIMARY,
        fontWeight: '500',
        flex: 1,
    },
    feedback: {
        marginTop: 16,
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 16,
        alignItems: 'center',
        borderWidth: 0.5,
    },
    feedbackCorrect: {
        backgroundColor: CORRECT_BG,
        borderColor: CORRECT_BDR,
    },
    feedbackWrong: {
        backgroundColor: WRONG_BG,
        borderColor: WRONG_BDR,
    },
    feedbackText: {
        fontSize: 14,
        fontWeight: '600',
        color: TEXT_PRIMARY,
    },
});

export default QuizScreen;