import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    StatusBar,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CATEGORIES = [
    { id: 'arrays', name: 'Arrays', icon: '📦', count: 8 },
    { id: 'linked_list', name: 'Linked List', icon: '🔗', count: 8 },
    { id: 'trees', name: 'Trees', icon: '🌳', count: 8 },
    { id: 'dp', name: 'Dynamic Prog.', icon: '🧩', count: 8 },
];

const PURPLE = '#7C3AED';
const PURPLE_LIGHT = '#F3F0FF';


const HomeScreen = ({ navigation }) => {
    const [selectedCat, setSelectedCat] = useState('arrays');

    const selected = CATEGORIES.find(c => c.id === selectedCat);

    const handleStart = () => {
        navigation.navigate('QuizScreen', { category: selectedCat });
    };

    return (
        <SafeAreaView style={styles.safe}>
            <StatusBar barStyle="dark-content" backgroundColor="#F9F9F9" />

            <ScrollView
                contentContainerStyle={styles.scroll}
                showsVerticalScrollIndicator={false}>

                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.avatarWrap}>
                        <Text style={styles.avatarText}>TG</Text>
                    </View>
                    <View style={styles.headerInfo}>
                        <Text style={styles.greeting}>Hey, Tejas!</Text>
                        <Text style={styles.greetingSub}>Ready to grind?</Text>
                    </View>
                    <View style={styles.streakBadge}>
                        <Text style={styles.streakText}>5 days</Text>
                    </View>
                </View>

                {/* Stats Row */}
                <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                        <Text style={styles.statVal}>450</Text>
                        <Text style={styles.statLabel}>Score</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statVal}>18</Text>
                        <Text style={styles.statLabel}>Quizzes</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statVal}>74%</Text>
                        <Text style={styles.statLabel}>Accuracy</Text>
                    </View>
                </View>

                {/* Category Section */}
                <Text style={styles.sectionTitle}>Pick a category</Text>
                <View style={styles.catGrid}>
                    {CATEGORIES.map(cat => (
                        <TouchableOpacity
                            key={cat.id}
                            style={[
                                styles.catCard,
                                selectedCat === cat.id && styles.catCardSelected,
                            ]}
                            onPress={() => setSelectedCat(cat.id)}
                            activeOpacity={0.7}>
                            <Text style={styles.catIcon}>{cat.icon}</Text>
                            <Text
                                style={[
                                    styles.catName,
                                    selectedCat === cat.id && styles.catNameSelected,
                                ]}>
                                {cat.name}
                            </Text>
                            <Text style={styles.catCount}>{cat.count} questions</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Start Button */}
                <TouchableOpacity
                    style={styles.startBtn}
                    onPress={handleStart}
                    activeOpacity={0.85}>
                    <Text style={styles.startText}>
                        Start {selected?.name} quiz
                    </Text>
                </TouchableOpacity>

                {/* Bottom padding so content not hidden behind navbar */}
                <View style={{ height: 100 }} />
            </ScrollView>

            {/* Liquid Glass Bottom Navbar — zero external packages */}
            <View style={styles.navbarContainer} pointerEvents="box-none">
                {/* Drop shadow layer */}
                <View style={styles.glassShadow}>
                    {/* Outer border — subtle purple tint */}
                    <View style={styles.glassOuter}>
                        {/* Top shimmer highlight line */}
                        <View style={styles.shimmerLine} />
                        {/* Inner frost white */}
                        <View style={styles.glassFrost}>
                            <TouchableOpacity
                                style={styles.navTab}
                                activeOpacity={0.7}>
                                <Text style={styles.navIcon}>🏠</Text>
                                <Text style={[styles.navLabel, styles.navLabelActive]}>Home</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.navTab}
                                onPress={() => navigation.navigate('LeaderBoardScreen')}
                                activeOpacity={0.7}>
                                <Text style={styles.navIcon}>🏆</Text>
                                <Text style={styles.navLabel}>Ranks</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.navTab}
                                onPress={() => navigation.navigate('ProfileScreen')}
                                activeOpacity={0.7}>
                                <Text style={styles.navIcon}>👤</Text>
                                <Text style={styles.navLabel}>Profile</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safe: {
        flex: 1,
        backgroundColor: '#F9F9F9',
    },
    scroll: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 20,
        backgroundColor: '#F9F9F9',
    },

    // ── Header ──────────────────────────────────────────
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 14,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    avatarWrap: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: PURPLE_LIGHT,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    avatarText: {
        fontSize: 14,
        fontWeight: '700',
        color: PURPLE,
    },
    headerInfo: {
        flex: 1,
    },
    greeting: {
        fontSize: 16,
        fontWeight: '700',
        color: '#111111',
    },
    greetingSub: {
        fontSize: 12,
        color: '#AAAAAA',
        marginTop: 1,
    },
    streakBadge: {
        backgroundColor: '#FFFBEB',
        borderWidth: 1,
        borderColor: '#FDE68A',
        borderRadius: 99,
        paddingHorizontal: 12,
        paddingVertical: 5,
    },
    streakText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#92400E',
    },

    // ── Stats ────────────────────────────────────────────
    statsRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 22,
    },
    statBox: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        paddingVertical: 14,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    statVal: {
        fontSize: 20,
        fontWeight: '700',
        color: PURPLE,
        marginBottom: 3,
    },
    statLabel: {
        fontSize: 11,
        color: '#AAAAAA',
    },

    // ── Categories ───────────────────────────────────────
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#111111',
        marginBottom: 12,
    },
    catGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 20,
    },
    catCard: {
        width: '47.5%',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    catCardSelected: {
        borderWidth: 2,
        borderColor: PURPLE,
        backgroundColor: PURPLE_LIGHT,
    },
    catIcon: {
        fontSize: 30,
        marginBottom: 10,
    },
    catName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#222222',
        marginBottom: 3,
    },
    catNameSelected: {
        color: PURPLE,
    },
    catCount: {
        fontSize: 11,
        color: '#AAAAAA',
    },

    // ── Start Button ─────────────────────────────────────
    startBtn: {
        width: '100%',
        backgroundColor: PURPLE,
        borderRadius: 16,
        paddingVertical: 16,
        alignItems: 'center',
        // subtle purple glow
        shadowColor: PURPLE,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
        elevation: 8,
    },
    startText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
        letterSpacing: 0.3,
    },

    // ── Liquid Glass Navbar ──────────────────────────────
    // Technique: 3 nested Views — shadow wrap → glass border → frost body
    // No external package needed, works on both Android & iOS.
    navbarContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 16,
        paddingBottom: Platform.OS === 'ios' ? 28 : 14,
        paddingTop: 8,
    },
    // Layer 1 — soft purple shadow
    glassShadow: {
        borderRadius: 26,
        shadowColor: PURPLE,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.18,
        shadowRadius: 24,
        elevation: 16,
    },
    // Layer 2 — thin translucent border (glass edge)
    glassOuter: {
        borderRadius: 26,
        borderWidth: 1,
        borderColor: 'rgba(124,58,237,0.18)',
        overflow: 'hidden',
        backgroundColor: 'rgba(255,255,255,0.15)',
    },
    // Shimmer highlight at very top of glass
    shimmerLine: {
        position: 'absolute',
        top: 0,
        left: 16,
        right: 16,
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderRadius: 99,
        zIndex: 10,
    },
    // Layer 3 — frosted white body
    glassFrost: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 10,
        backgroundColor: 'rgba(255,255,255,0.82)',
    },
    navTab: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 4,
        gap: 3,
    },
    navIcon: {
        fontSize: 21,
    },
    navLabel: {
        fontSize: 11,
        color: '#AAAAAA',
        fontWeight: '500',
    },
    navLabelActive: {
        color: PURPLE,
        fontWeight: '700',
    },
});

export default HomeScreen;