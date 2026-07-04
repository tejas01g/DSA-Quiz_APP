import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    ScrollView,
    Platform,
    Animated,
    useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import HapticFeedback from 'react-native-haptic-feedback';

const BG = '#1a1d24';
const TEXT_PRIMARY = '#f0efe9';
const TEXT_MUTED = 'rgba(240,239,233,0.55)';
const ACCENT = '#7f77dd';

const hapticOptions = {
    enableVibrateFallback: true,
    ignoreAndroidSystemSettings: false,
};

const triggerHaptic = (type = 'impactLight') => {
    HapticFeedback.trigger(type, hapticOptions);
};

// ── Mock leaderboard data (replace with Firestore later) ──────────────────────
const MOCK_TOP3 = [
    { rank: 2, initials: 'RK', name: 'Rahul K.', pts: 720, color: 'rgba(55,138,221,0.16)', textColor: '#85B7EB' },
    { rank: 1, initials: 'TG', name: 'You', pts: 850, color: ACCENT, textColor: '#fff', isMe: true },
    { rank: 3, initials: 'AS', name: 'Ankit S.', pts: 610, color: 'rgba(29,158,117,0.16)', textColor: '#5DCAA5' },
];
const MOCK_REST = [
    { rank: 4, initials: 'PV', name: 'Priya V.', pts: 580, avatarBg: 'rgba(239,68,68,0.16)', avatarText: '#FCA5A5' },
    { rank: 5, initials: 'SK', name: 'Shiv K.', pts: 540, avatarBg: 'rgba(29,158,117,0.16)', avatarText: '#5DCAA5' },
    { rank: 6, initials: 'MR', name: 'Mohan R.', pts: 490, avatarBg: 'rgba(127,119,221,0.16)', avatarText: '#CECBF6' },
];
const FILTERS = ['All', 'Arrays', 'Trees', 'DP'];
const PODIUM_HEIGHTS = { 1: 70, 2: 50, 3: 36 }; // rank → bar height

// ── Floating orb background (matches other screens) ──────────────────────────────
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

const LeaderboardScreen = ({ navigation }) => {
    const { width, height } = useWindowDimensions();
    const [activeFilter, setActiveFilter] = useState('All');

    const handleFilterPress = (f) => {
        triggerHaptic('impactLight');
        setActiveFilter(f);
    };

    const handleHomePress = () => {
        triggerHaptic('impactLight');
        navigation.navigate('HomeScreen');
    };

    const handleRanksPress = () => {
        triggerHaptic('impactLight');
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
                            opacity: 0.26,
                        },
                    ]}
                />
                <FloatingOrb
                    distance={12}
                    duration={4000}
                    style={[
                        styles.orb,
                        {
                            bottom: -height * 0.02,
                            right: -width * 0.16,
                            width: width * 0.36,
                            height: width * 0.36,
                            backgroundColor: '#d4537e',
                            opacity: 0.28,
                        },
                    ]}
                />
            </View>

            {/* Glass header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Leaderboard</Text>
                <Text style={styles.headerSub}>Top performers this week</Text>
            </View>

            <ScrollView
                contentContainerStyle={styles.scroll}
                showsVerticalScrollIndicator={false}>

                {/* Category filter pills */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.filterScroll}
                    contentContainerStyle={styles.filterContent}>
                    {FILTERS.map(f => (
                        <TouchableOpacity
                            key={f}
                            style={[styles.filterPill, activeFilter === f && styles.filterPillActive]}
                            onPress={() => handleFilterPress(f)}
                            activeOpacity={0.7}>
                            <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>
                                {f}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Podium top 3 */}
                <View style={styles.podiumWrap}>
                    {MOCK_TOP3.map(user => (
                        <View key={user.rank} style={styles.podCol}>
                            {/* Avatar */}
                            <View style={[
                                styles.podAvatar,
                                { backgroundColor: user.color },
                                user.isMe && styles.podAvatarMe,
                            ]}>
                                <Text style={[styles.podAvatarText, { color: user.textColor }]}>
                                    {user.initials}
                                </Text>
                            </View>
                            {/* Bar */}
                            <View style={[
                                styles.podBar,
                                {
                                    height: PODIUM_HEIGHTS[user.rank],
                                    backgroundColor: user.isMe ? ACCENT : user.color,
                                },
                            ]} />
                            {/* Name + pts */}
                            <Text style={[styles.podName, user.isMe && { color: '#CECBF6', fontWeight: '700' }]}>
                                {user.name}
                            </Text>
                            <Text style={[styles.podPts, user.isMe && { color: '#CECBF6' }]}>
                                {user.pts} pts
                            </Text>
                        </View>
                    ))}
                </View>

                {/* Rest of leaderboard */}
                <View style={styles.listCard}>
                    {MOCK_REST.map((user, idx) => (
                        <View
                            key={user.rank}
                            style={[
                                styles.lbRow,
                                idx === MOCK_REST.length - 1 && { borderBottomWidth: 0 },
                            ]}>
                            <Text style={styles.lbRank}>#{user.rank}</Text>
                            <View style={[styles.lbAvatar, { backgroundColor: user.avatarBg }]}>
                                <Text style={[styles.lbAvatarText, { color: user.avatarText }]}>
                                    {user.initials}
                                </Text>
                            </View>
                            <Text style={styles.lbName}>{user.name}</Text>
                            <Text style={styles.lbScore}>{user.pts} pts</Text>
                        </View>
                    ))}
                </View>

                {/* My rank strip */}
                <View style={styles.myRankStrip}>
                    <Text style={styles.myRankLabel}>Your global rank</Text>
                    <Text style={styles.myRankVal}>#2</Text>
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>

            {/* Glass bottom nav (dark themed) */}
            <View style={styles.navbarContainer}>
                <View style={styles.glassShadow}>
                    <View style={styles.glassOuter}>
                        <View style={styles.shimmerLine} />
                        <View style={styles.glassFrost}>
                            <TouchableOpacity
                                style={styles.navTab}
                                onPress={handleHomePress}
                                activeOpacity={0.7}>
                                <Text style={styles.navIcon}>🏠</Text>
                                <Text style={styles.navLabel}>Home</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.navTab}
                                onPress={handleRanksPress}
                                activeOpacity={0.7}>
                                <Text style={styles.navIcon}>🏆</Text>
                                <Text style={[styles.navLabel, styles.navLabelActive]}>Ranks</Text>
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

    scroll: { paddingTop: 0 },

    // Filter
    filterScroll: { marginTop: 14, marginBottom: 4 },
    filterContent: { paddingHorizontal: 20, gap: 8 },
    filterPill: {
        paddingHorizontal: 16,
        paddingVertical: 7,
        borderRadius: 99,
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.15)',
        backgroundColor: 'rgba(255,255,255,0.06)',
    },
    filterPillActive: { backgroundColor: ACCENT, borderColor: ACCENT },
    filterText: { fontSize: 13, color: TEXT_MUTED, fontWeight: '500' },
    filterTextActive: { color: '#fff', fontWeight: '700' },

    // Podium
    podiumWrap: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'center',
        gap: 10,
        paddingHorizontal: 20,
        marginTop: 20,
        marginBottom: 20,
        height: 140,
    },
    podCol: { alignItems: 'center', flex: 1 },
    podAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 6,
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    podAvatarMe: { width: 42, height: 42, borderRadius: 21, borderColor: ACCENT },
    podAvatarText: { fontSize: 11, fontWeight: '700' },
    podBar: { width: '100%', borderRadius: 8, marginBottom: 0 },
    podName: {
        fontSize: 11,
        fontWeight: '500',
        color: TEXT_PRIMARY,
        marginTop: 6,
        textAlign: 'center',
    },
    podPts: { fontSize: 10, color: TEXT_MUTED, textAlign: 'center' },

    // List
    listCard: {
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderRadius: 16,
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.15)',
        marginHorizontal: 20,
        paddingHorizontal: 14,
        marginBottom: 12,
    },
    lbRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 0.5,
        borderBottomColor: 'rgba(255,255,255,0.1)',
        gap: 10,
    },
    lbRank: { fontSize: 13, fontWeight: '700', color: '#CECBF6', width: 28 },
    lbAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    lbAvatarText: { fontSize: 11, fontWeight: '700' },
    lbName: { flex: 1, fontSize: 13, fontWeight: '600', color: TEXT_PRIMARY },
    lbScore: { fontSize: 13, fontWeight: '700', color: '#CECBF6' },

    // My rank strip
    myRankStrip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(127,119,221,0.14)',
        borderRadius: 12,
        borderWidth: 0.5,
        borderColor: 'rgba(127,119,221,0.4)',
        marginHorizontal: 20,
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    myRankLabel: { flex: 1, fontSize: 13, fontWeight: '600', color: '#CECBF6' },
    myRankVal: { fontSize: 18, fontWeight: '700', color: '#CECBF6' },

    // Glass Navbar (dark themed)
    navbarContainer: {
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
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
        top: 0, left: 16, right: 16,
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
    navTab: { flex: 1, alignItems: 'center', paddingVertical: 4, gap: 3 },
    navIcon: { fontSize: 21 },
    navLabel: { fontSize: 11, color: TEXT_MUTED, fontWeight: '500' },
    navLabelActive: { color: '#CECBF6', fontWeight: '700' },
});

export default LeaderboardScreen;