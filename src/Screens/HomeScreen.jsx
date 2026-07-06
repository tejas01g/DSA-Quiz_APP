import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    StatusBar,
    Platform,
    Animated,
    useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import HapticFeedback from 'react-native-haptic-feedback';
import { subscribeToUserQuizStats } from '../services/Firestoreservice'; // NEW

const CATEGORIES = [
    { id: 'arrays', name: 'Arrays', icon: '📦', count: 8 },
    { id: 'linked_list', name: 'Linked List', icon: '🔗', count: 8 },
    { id: 'trees', name: 'Trees', icon: '🌳', count: 8 },
    { id: 'dp', name: 'Dynamic Prog.', icon: '🧩', count: 8 },
];

const BG = '#1a1d24';
const TEXT_PRIMARY = '#f0efe9';
const TEXT_MUTED = 'rgba(240,239,233,0.55)';
const ACCENT = '#7f77dd';
const ACCENT_LIGHT = 'rgba(127,119,221,0.16)';

const hapticOptions = {
    enableVibrateFallback: true,
    ignoreAndroidSystemSettings: false,
};

const triggerHaptic = (type = 'impactLight') => {
    HapticFeedback.trigger(type, hapticOptions);
};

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

const HomeScreen = ({ navigation }) => {
    const { width, height } = useWindowDimensions();
    const [selectedCat, setSelectedCat] = useState('arrays');

    // NEW — real stats pulled live from users/{uid} aggregate fields
    const [stats, setStats] = useState({ totalScore: 0, totalQuizzes: 0, accuracy: 0 });

    useEffect(() => {
        const unsubscribe = subscribeToUserQuizStats(setStats);
        return unsubscribe;
    }, []);

    const selected = CATEGORIES.find(c => c.id === selectedCat);

    const handleSelectCategory = (id) => {
        triggerHaptic('impactLight');
        setSelectedCat(id);
    };

    const handleStart = () => {
        triggerHaptic('impactMedium');
        navigation.navigate('QuizScreen', { category: selectedCat });
    };

    const handleHomePress = () => {
        triggerHaptic('impactLight');
    };

    const handleRanksPress = () => {
        triggerHaptic('impactLight');
        navigation.navigate('LeaderBoardScreen');
    };

    const handleProfilePress = () => {
        triggerHaptic('impactLight');
        navigation.navigate('ProfileScreen');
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
                            top: -height * 0.02,
                            left: -width * 0.16,
                            width: width * 0.42,
                            height: width * 0.42,
                            backgroundColor: '#7f77dd',
                            opacity: 0.4,
                        },
                    ]}
                />
                <FloatingOrb
                    distance={12}
                    duration={3600}
                    style={[
                        styles.orb,
                        {
                            top: height * 0.14,
                            right: -width * 0.2,
                            width: width * 0.4,
                            height: width * 0.4,
                            backgroundColor: '#5dcaa5',
                            opacity: 0.32,
                        },
                    ]}
                />
                <FloatingOrb
                    distance={10}
                    duration={2800}
                    style={[
                        styles.orb,
                        {
                            top: height * 0.34,
                            left: -width * 0.14,
                            width: width * 0.26,
                            height: width * 0.26,
                            backgroundColor: '#f0997b',
                            opacity: 0.3,
                        },
                    ]}
                />
                <FloatingOrb
                    distance={12}
                    duration={4000}
                    style={[
                        styles.orb,
                        {
                            bottom: height * 0.1,
                            right: -width * 0.16,
                            width: width * 0.36,
                            height: width * 0.36,
                            backgroundColor: '#d4537e',
                            opacity: 0.28,
                        },
                    ]}
                />
            </View>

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

                {/* Stats Row — now driven by Firestore, not hardcoded */}
                <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                        <Text style={styles.statVal}>{stats.totalScore}</Text>
                        <Text style={styles.statLabel}>Score</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statVal}>{stats.totalQuizzes}</Text>
                        <Text style={styles.statLabel}>Quizzes</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statVal}>{stats.accuracy}%</Text>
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
                            onPress={() => handleSelectCategory(cat.id)}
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

            {/* Glass Bottom Navbar — dark themed, zero external packages */}
            <View style={styles.navbarContainer} pointerEvents="box-none">
                <View style={styles.glassShadow}>
                    <View style={styles.glassOuter}>
                        <View style={styles.shimmerLine} />
                        <View style={styles.glassFrost}>
                            <TouchableOpacity
                                style={styles.navTab}
                                onPress={handleHomePress}
                                activeOpacity={0.7}>
                                <Text style={styles.navIcon}>🏠</Text>
                                <Text style={[styles.navLabel, styles.navLabelActive]}>Home</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.navTab}
                                onPress={handleRanksPress}
                                activeOpacity={0.7}>
                                <Text style={styles.navIcon}>🏆</Text>
                                <Text style={styles.navLabel}>Ranks</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.navTab}
                                onPress={handleProfilePress}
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
    scroll: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 20,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderRadius: 16,
        padding: 14,
        marginBottom: 14,
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.15)',
    },
    avatarWrap: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: ACCENT_LIGHT,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    avatarText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#CECBF6',
    },
    headerInfo: {
        flex: 1,
    },
    greeting: {
        fontSize: 16,
        fontWeight: '700',
        color: TEXT_PRIMARY,
    },
    greetingSub: {
        fontSize: 12,
        color: TEXT_MUTED,
        marginTop: 1,
    },
    streakBadge: {
        backgroundColor: 'rgba(250,238,218,0.14)',
        borderWidth: 0.5,
        borderColor: 'rgba(250,199,117,0.4)',
        borderRadius: 99,
        paddingHorizontal: 12,
        paddingVertical: 5,
    },
    streakText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#FAC775',
    },

    statsRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 22,
    },
    statBox: {
        flex: 1,
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderRadius: 14,
        paddingVertical: 14,
        alignItems: 'center',
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.12)',
    },
    statVal: {
        fontSize: 20,
        fontWeight: '700',
        color: '#AFA9EC',
        marginBottom: 3,
    },
    statLabel: {
        fontSize: 11,
        color: TEXT_MUTED,
    },

    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: TEXT_PRIMARY,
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
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderRadius: 16,
        padding: 16,
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.15)',
    },
    catCardSelected: {
        borderWidth: 2,
        borderColor: ACCENT,
        backgroundColor: ACCENT_LIGHT,
    },
    catIcon: {
        fontSize: 30,
        marginBottom: 10,
    },
    catName: {
        fontSize: 14,
        fontWeight: '600',
        color: TEXT_PRIMARY,
        marginBottom: 3,
    },
    catNameSelected: {
        color: '#CECBF6',
    },
    catCount: {
        fontSize: 11,
        color: TEXT_MUTED,
    },

    startBtn: {
        width: '100%',
        backgroundColor: ACCENT,
        borderRadius: 16,
        paddingVertical: 16,
        alignItems: 'center',
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.25)',
    },
    startText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
        letterSpacing: 0.3,
    },

    navbarContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 16,
        paddingBottom: Platform.OS === 'ios' ? 28 : 14,
        paddingTop: 8,
    },
    glassShadow: {
        borderRadius: 26,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.35,
        shadowRadius: 24,
        elevation: 16,
    },
    glassOuter: {
        borderRadius: 26,
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.18)',
        overflow: 'hidden',
        backgroundColor: 'rgba(255,255,255,0.06)',
    },
    shimmerLine: {
        position: 'absolute',
        top: 0,
        left: 16,
        right: 16,
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.35)',
        borderRadius: 99,
        zIndex: 10,
    },
    glassFrost: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 10,
        backgroundColor: 'rgba(26,29,36,0.75)',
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
        color: TEXT_MUTED,
        fontWeight: '500',
    },
    navLabelActive: {
        color: '#CECBF6',
        fontWeight: '700',
    },
});

export default HomeScreen;