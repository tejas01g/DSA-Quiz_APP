import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const PURPLE = '#7C3AED';
const PURPLE_LIGHT = '#F3F0FF';
const LETTERS = ['A', 'B', 'C', 'D'];

const ResultScreen = ({ route, navigation }) => {
    const { questions = [], results = [], score = 0, category = 'arrays' } = route?.params || {};

    const correct = results.filter(r => r.correct).length;
    const wrong = results.filter(r => !r.correct && !r.skipped).length;
    const skipped = results.filter(r => r.skipped).length;
    const total = questions.length;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    const getEmoji = () => {
        if (accuracy >= 90) return '🔥';
        if (accuracy >= 70) return '🎉';
        if (accuracy >= 50) return '💪';
        return '😅';
    };

    const catLabel = category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());

    return (
        <SafeAreaView style={styles.safe}>
            <StatusBar barStyle="light-content" backgroundColor={PURPLE} />

            {/* Purple header */}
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
                </View>

                {/* Correct / Wrong / Skipped */}
                <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                        <Text style={[styles.statVal, { color: '#16A34A' }]}>{correct}</Text>
                        <Text style={styles.statLabel}>Correct</Text>
                    </View>
                    <View style={[styles.statBox, styles.statBoxMid]}>
                        <Text style={[styles.statVal, { color: '#DC2626' }]}>{wrong}</Text>
                        <Text style={styles.statLabel}>Wrong</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={[styles.statVal, { color: '#D97706' }]}>{skipped}</Text>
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
                                        isCorrect ? { color: '#166534' } : { color: '#991B1B' },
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
                    onPress={() => navigation.replace('Quiz', { category })}
                    activeOpacity={0.85}>
                    <Text style={styles.primaryBtnText}>Play again</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={() => navigation.navigate('HomeScreen')}
                    activeOpacity={0.8}>
                    <Text style={styles.secondaryBtnText}>Back to home</Text>
                </TouchableOpacity>

                <View style={{ height: 20 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: '#F9F9F9' },
    header: {
        backgroundColor: PURPLE,
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 20,
    },
    headerTitle: { fontSize: 20, fontWeight: '700', color: '#fff' },
    headerSub: { fontSize: 12, color: 'rgba(255,255,255,.65)', marginTop: 3 },

    scroll: { paddingHorizontal: 20, paddingTop: 16 },

    heroCard: {
        backgroundColor: '#fff',
        borderRadius: 18,
        padding: 24,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#F0F0F0',
        marginBottom: 14,
    },
    heroEmoji: { fontSize: 40, marginBottom: 8 },
    heroScore: { fontSize: 32, fontWeight: '700', color: PURPLE, marginBottom: 4 },
    heroPoints: { fontSize: 14, fontWeight: '600', color: PURPLE, marginBottom: 2 },
    heroAcc: { fontSize: 12, color: '#AAAAAA' },

    statsRow: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#F0F0F0',
        marginBottom: 20,
        overflow: 'hidden',
    },
    statBox: { flex: 1, alignItems: 'center', paddingVertical: 14 },
    statBoxMid: {
        borderLeftWidth: 1,
        borderRightWidth: 1,
        borderColor: '#F0F0F0',
    },
    statVal: { fontSize: 20, fontWeight: '700', marginBottom: 3 },
    statLabel: { fontSize: 11, color: '#AAAAAA' },

    reviewTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#111',
        marginBottom: 10,
    },
    reviewCard: {
        backgroundColor: '#fff',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#F0F0F0',
        paddingHorizontal: 14,
        marginBottom: 20,
    },
    reviewRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F8F8F8',
        gap: 10,
    },
    reviewQ: { flex: 1, fontSize: 13, color: '#333', fontWeight: '500' },
    reviewBadge: {
        width: 26,
        height: 26,
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'center',
    },
    badgeCorrect: { backgroundColor: '#DCFCE7' },
    badgeWrong: { backgroundColor: '#FEE2E2' },
    reviewBadgeText: { fontSize: 12, fontWeight: '700' },

    primaryBtn: {
        backgroundColor: PURPLE,
        borderRadius: 14,
        paddingVertical: 15,
        alignItems: 'center',
        marginBottom: 10,
        shadowColor: PURPLE,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 6,
    },
    primaryBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
    secondaryBtn: {
        backgroundColor: '#fff',
        borderRadius: 14,
        paddingVertical: 14,
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: '#EBEBEB',
    },
    secondaryBtnText: { fontSize: 15, fontWeight: '600', color: '#555' },
});

export default ResultScreen;