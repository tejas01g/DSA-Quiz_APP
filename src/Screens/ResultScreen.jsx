import React, { useRef, useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    ScrollView,
    Animated,
    useWindowDimensions,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import HapticFeedback from 'react-native-haptic-feedback';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

const BG = '#1a1d24';
const TEXT_PRIMARY = '#f0efe9';
const TEXT_MUTED = 'rgba(240,239,233,0.55)';
const ACCENT = '#7f77dd';
const ACCENT_LIGHT = 'rgba(127,119,221,0.16)';

const GREEN_TEXT = '#86EFAC';
const RED_TEXT = '#FCA5A5';
const AMBER_TEXT = '#FAC775';

const LETTERS = ['A', 'B', 'C', 'D'];

const hapticOptions = {
    enableVibrateFallback: true,
    ignoreAndroidSystemSettings: false,
};

const triggerHaptic = (type = 'impactLight') => {
    HapticFeedback.trigger(type, hapticOptions);
};

// ── Floating orb background (matches Login/Signup/Home/Quiz) ────────────────────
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

const ResultScreen = ({ route, navigation }) => {
    const { width, height } = useWindowDimensions();
    const { questions = [], results = [], score = 0, category = 'arrays' } = route?.params || {};

    const correct = results.filter(r => r.correct).length;
    const wrong = results.filter(r => !r.correct && !r.skipped).length;
    const skipped = results.filter(r => r.skipped).length;
    const total = questions.length;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    // ── Firestore save state ────────────────────────────────────────────────
    const [saveStatus, setSaveStatus] = useState('saving'); // 'saving' | 'saved' | 'error' | 'no-auth'
    const hasSavedRef = useRef(false); // guards against double-write on re-mount / StrictMode

    useEffect(() => {
        const saveResult = async () => {
            if (hasSavedRef.current) return;
            hasSavedRef.current = true;

            const user = auth().currentUser;
            if (!user) {
                setSaveStatus('no-auth');
                return;
            }

            try {
                await firestore()
                    .collection('users')
                    .doc(user.uid)
                    .collection('quizResults')
                    .add({
                        category,
                        score,
                        correct,
                        wrong,
                        skipped,
                        total,
                        accuracy,
                        answers: questions.map((q, idx) => ({
                            questionId: q.id,
                            correct: !!results[idx]?.correct,
                            skipped: !!results[idx]?.skipped,
                        })),
                        createdAt: firestore.FieldValue.serverTimestamp(),
                    });
                setSaveStatus('saved');
            } catch (err) {
                console.error('Failed to save quiz result:', err);
                setSaveStatus('error');
            }
        };

        saveResult();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // run once on mount

    const getEmoji = () => {
        if (accuracy >= 90) return '🔥';
        if (accuracy >= 70) return '🎉';
        if (accuracy >= 50) return '💪';
        return '😅';
    };

    const catLabel = category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());

    const handlePlayAgain = () => {
        triggerHaptic('impactMedium');
        navigation.replace('Quiz', { category });
    };

    const handleBackHome = () => {
        triggerHaptic('impactLight');
        navigation.navigate('HomeScreen');
    };

    const renderSaveStatus = () => {
        if (saveStatus === 'saving') {
            return (
                <View style={styles.saveRow}>
                    <ActivityIndicator size="small" color={TEXT_MUTED} />
                    <Text style={styles.saveText}>Saving result…</Text>
                </View>
            );
        }
        if (saveStatus === 'saved') {
            return (
                <View style={styles.saveRow}>
                    <Text style={[styles.saveText, { color: GREEN_TEXT }]}>✓ Result saved</Text>
                </View>
            );
        }
        if (saveStatus === 'no-auth') {
            return (
                <View style={styles.saveRow}>
                    <Text style={[styles.saveText, { color: AMBER_TEXT }]}>
                        Sign in to save your results
                    </Text>
                </View>
            );
        }
        // error
        return (
            <View style={styles.saveRow}>
                <Text style={[styles.saveText, { color: RED_TEXT }]}>Couldn't save result</Text>
            </View>
        );
    };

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
                            left: -width * 0.18,
                            width: width * 0.42,
                            height: width * 0.42,
                            backgroundColor: '#7f77dd',
                            opacity: 0.38,
                        },
                    ]}
                />
                <FloatingOrb
                    distance={12}
                    duration={3600}
                    style={[
                        styles.orb,
                        {
                            top: height * 0.16,
                            right: -width * 0.2,
                            width: width * 0.4,
                            height: width * 0.4,
                            backgroundColor: '#5dcaa5',
                            opacity: 0.3,
                        },
                    ]}
                />
                <FloatingOrb
                    distance={10}
                    duration={2800}
                    style={[
                        styles.orb,
                        {
                            bottom: height * 0.3,
                            left: -width * 0.14,
                            width: width * 0.28,
                            height: width * 0.28,
                            backgroundColor: '#f0997b',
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
                            bottom: -height * 0.04,
                            right: -width * 0.16,
                            width: width * 0.36,
                            height: width * 0.36,
                            backgroundColor: '#d4537e',
                            opacity: 0.3,
                        },
                    ]}
                />
            </View>

            {/* Glass header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Quiz complete</Text>
                <Text style={styles.headerSub}>{catLabel} · {total} questions</Text>
            </View>

            <ScrollView
                contentContainerStyle={styles.scroll}
                showsVerticalScrollIndicator={false}>

                {/* Score hero card */}
                <View style={styles.heroCard}>
                    <Text style={styles.heroEmoji}>{getEmoji()}</Text>
                    <Text style={styles.heroScore}>{correct} / {total}</Text>
                    <Text style={styles.heroPoints}>{score} points earned</Text>
                    <Text style={styles.heroAcc}>{accuracy}% accuracy</Text>
                    {renderSaveStatus()}
                </View>

                {/* Correct / Wrong / Skipped */}
                <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                        <Text style={[styles.statVal, { color: GREEN_TEXT }]}>{correct}</Text>
                        <Text style={styles.statLabel}>Correct</Text>
                    </View>
                    <View style={[styles.statBox, styles.statBoxMid]}>
                        <Text style={[styles.statVal, { color: RED_TEXT }]}>{wrong}</Text>
                        <Text style={styles.statLabel}>Wrong</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={[styles.statVal, { color: AMBER_TEXT }]}>{skipped}</Text>
                        <Text style={styles.statLabel}>Skipped</Text>
                    </View>
                </View>

                {/* Answer review */}
                <Text style={styles.reviewTitle}>Answer review</Text>
                <View style={styles.reviewCard}>
                    {questions.map((q, idx) => {
                        const res = results[idx];
                        const isCorrect = res?.correct;
                        const isSkipped = res?.skipped;
                        return (
                            <View
                                key={q.id}
                                style={[
                                    styles.reviewRow,
                                    idx === questions.length - 1 && { borderBottomWidth: 0 },
                                ]}>
                                <Text style={styles.reviewQ} numberOfLines={1}>
                                    {q.q.length > 38 ? q.q.slice(0, 38) + '…' : q.q}
                                </Text>
                                <View style={[
                                    styles.reviewBadge,
                                    isCorrect ? styles.badgeCorrect : styles.badgeWrong,
                                ]}>
                                    <Text style={[
                                        styles.reviewBadgeText,
                                        isCorrect ? { color: GREEN_TEXT } : { color: RED_TEXT },
                                    ]}>
                                        {isCorrect ? '✓' : isSkipped ? '–' : '✗'}
                                    </Text>
                                </View>
                            </View>
                        );
                    })}
                </View>

                {/* Buttons */}
                <TouchableOpacity
                    style={styles.primaryBtn}
                    onPress={handlePlayAgain}
                    activeOpacity={0.85}>
                    <Text style={styles.primaryBtnText}>Play again</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={handleBackHome}
                    activeOpacity={0.8}>
                    <Text style={styles.secondaryBtnText}>Back to home</Text>
                </TouchableOpacity>

                <View style={{ height: 20 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: BG },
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
    header: {
        backgroundColor: 'rgba(127,119,221,0.14)',
        borderBottomWidth: 0.5,
        borderBottomColor: 'rgba(255,255,255,0.15)',
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 20,
    },
    headerTitle: { fontSize: 20, fontWeight: '700', color: TEXT_PRIMARY },
    headerSub: { fontSize: 12, color: TEXT_MUTED, marginTop: 3 },

    scroll: { paddingHorizontal: 20, paddingTop: 16 },

    heroCard: {
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderRadius: 18,
        padding: 24,
        alignItems: 'center',
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.15)',
        marginBottom: 14,
    },
    heroEmoji: { fontSize: 40, marginBottom: 8 },
    heroScore: { fontSize: 32, fontWeight: '700', color: '#CECBF6', marginBottom: 4 },
    heroPoints: { fontSize: 14, fontWeight: '600', color: '#CECBF6', marginBottom: 2 },
    heroAcc: { fontSize: 12, color: TEXT_MUTED },

    saveRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 12,
    },
    saveText: {
        fontSize: 12,
        color: TEXT_MUTED,
        fontWeight: '600',
    },

    statsRow: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderRadius: 14,
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.15)',
        marginBottom: 20,
        overflow: 'hidden',
    },
    statBox: { flex: 1, alignItems: 'center', paddingVertical: 14 },
    statBoxMid: {
        borderLeftWidth: 0.5,
        borderRightWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.15)',
    },
    statVal: { fontSize: 20, fontWeight: '700', marginBottom: 3 },
    statLabel: { fontSize: 11, color: TEXT_MUTED },

    reviewTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: TEXT_PRIMARY,
        marginBottom: 10,
    },
    reviewCard: {
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderRadius: 14,
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.15)',
        paddingHorizontal: 14,
        marginBottom: 20,
    },
    reviewRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 0.5,
        borderBottomColor: 'rgba(255,255,255,0.1)',
        gap: 10,
    },
    reviewQ: { flex: 1, fontSize: 13, color: TEXT_PRIMARY, fontWeight: '500' },
    reviewBadge: {
        width: 26,
        height: 26,
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'center',
    },
    badgeCorrect: { backgroundColor: 'rgba(34,197,94,0.18)' },
    badgeWrong: { backgroundColor: 'rgba(239,68,68,0.18)' },
    reviewBadgeText: { fontSize: 12, fontWeight: '700' },

    primaryBtn: {
        backgroundColor: ACCENT,
        borderRadius: 14,
        paddingVertical: 15,
        alignItems: 'center',
        marginBottom: 10,
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.25)',
    },
    primaryBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
    secondaryBtn: {
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderRadius: 14,
        paddingVertical: 14,
        alignItems: 'center',
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.15)',
    },
    secondaryBtnText: { fontSize: 15, fontWeight: '600', color: TEXT_PRIMARY },
});

export default ResultScreen;