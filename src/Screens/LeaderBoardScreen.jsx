import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    ScrollView,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const PURPLE = '#7C3AED';
const PURPLE_LIGHT = '#F3F0FF';

// ── Mock leaderboard data (replace with Firestore later) ──────────────────────
const MOCK_TOP3 = [
    { rank: 2, initials: 'RK', name: 'Rahul K.', pts: 720, color: '#E6F1FB', textColor: '#185FA5' },
    { rank: 1, initials: 'TG', name: 'You', pts: 850, color: PURPLE, textColor: '#fff', isMe: true },
    { rank: 3, initials: 'AS', name: 'Ankit S.', pts: 610, color: '#ECFDF5', textColor: '#065F46' },
];
const MOCK_REST = [
    { rank: 4, initials: 'PV', name: 'Priya V.', pts: 580, avatarBg: '#FEF2F2', avatarText: '#991B1B' },
    { rank: 5, initials: 'SK', name: 'Shiv K.', pts: 540, avatarBg: '#ECFDF5', avatarText: '#065F46' },
    { rank: 6, initials: 'MR', name: 'Mohan R.', pts: 490, avatarBg: PURPLE_LIGHT, avatarText: PURPLE },
];
const FILTERS = ['All', 'Arrays', 'Trees', 'DP'];
const PODIUM_HEIGHTS = { 1: 70, 2: 50, 3: 36 }; // rank → bar height

const LeaderboardScreen = ({ navigation }) => {
    const [activeFilter, setActiveFilter] = useState('All');

    return (
        <SafeAreaView style={styles.safe}>
            <StatusBar barStyle="light-content" backgroundColor={PURPLE} />

            {/* Purple header */}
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
                            onPress={() => setActiveFilter(f)}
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
                                    backgroundColor: user.isMe ? PURPLE : user.color,
                                },
                            ]} />
                            {/* Name + pts */}
                            <Text style={[styles.podName, user.isMe && { color: PURPLE, fontWeight: '700' }]}>
                                {user.name}
                            </Text>
                            <Text style={[styles.podPts, user.isMe && { color: PURPLE }]}>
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

            {/* Liquid glass bottom nav */}
            <View style={styles.navbarContainer}>
                <View style={styles.glassShadow}>
                    <View style={styles.glassOuter}>
                        <View style={styles.shimmerLine} />
                        <View style={styles.glassFrost}>
                            <TouchableOpacity
                                style={styles.navTab}
                                onPress={() => navigation.navigate('HomeScreen')}
                                activeOpacity={0.7}>
                                <Text style={styles.navIcon}>🏠</Text>
                                <Text style={styles.navLabel}>Home</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.navTab} activeOpacity={0.7}>
                                <Text style={styles.navIcon}>🏆</Text>
                                <Text style={[styles.navLabel, styles.navLabelActive]}>Ranks</Text>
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
    safe: { flex: 1, backgroundColor: '#F9F9F9' },
    header: {
        backgroundColor: PURPLE,
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 20,
    },
    headerTitle: { fontSize: 20, fontWeight: '700', color: '#fff' },
    headerSub: { fontSize: 12, color: 'rgba(255,255,255,.65)', marginTop: 3 },

    scroll: { paddingTop: 0 },

    // Filter
    filterScroll: { marginTop: 14, marginBottom: 4 },
    filterContent: { paddingHorizontal: 20, gap: 8 },
    filterPill: {
        paddingHorizontal: 16,
        paddingVertical: 7,
        borderRadius: 99,
        borderWidth: 1,
        borderColor: '#E5E5E5',
        backgroundColor: '#fff',
    },
    filterPillActive: { backgroundColor: PURPLE, borderColor: PURPLE },
    filterText: { fontSize: 13, color: '#888', fontWeight: '500' },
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
        borderColor: '#fff',
    },
    podAvatarMe: { width: 42, height: 42, borderRadius: 21, borderColor: PURPLE },
    podAvatarText: { fontSize: 11, fontWeight: '700' },
    podBar: { width: '100%', borderRadius: 8, marginBottom: 0 },
    podName: {
        fontSize: 11,
        fontWeight: '500',
        color: '#444',
        marginTop: 6,
        textAlign: 'center',
    },
    podPts: { fontSize: 10, color: '#aaa', textAlign: 'center' },

    // List
    listCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#F0F0F0',
        marginHorizontal: 20,
        paddingHorizontal: 14,
        marginBottom: 12,
    },
    lbRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
        gap: 10,
    },
    lbRank: { fontSize: 13, fontWeight: '700', color: PURPLE, width: 28 },
    lbAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    lbAvatarText: { fontSize: 11, fontWeight: '700' },
    lbName: { flex: 1, fontSize: 13, fontWeight: '600', color: '#222' },
    lbScore: { fontSize: 13, fontWeight: '700', color: PURPLE },

    // My rank strip
    myRankStrip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: PURPLE_LIGHT,
        borderRadius: 12,
        marginHorizontal: 20,
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    myRankLabel: { flex: 1, fontSize: 13, fontWeight: '600', color: '#5B21B6' },
    myRankVal: { fontSize: 18, fontWeight: '700', color: PURPLE },

    // Liquid Glass Navbar
    navbarContainer: {
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        paddingHorizontal: 16,
        paddingBottom: Platform.OS === 'ios' ? 28 : 14,
        paddingTop: 8,
    },
    glassShadow: {
        borderRadius: 26,
        shadowColor: PURPLE,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.18,
        shadowRadius: 24,
        elevation: 16,
    },
    glassOuter: {
        borderRadius: 26,
        borderWidth: 1,
        borderColor: 'rgba(124,58,237,0.18)',
        overflow: 'hidden',
        backgroundColor: 'rgba(255,255,255,0.15)',
    },
    shimmerLine: {
        position: 'absolute',
        top: 0, left: 16, right: 16,
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderRadius: 99,
        zIndex: 10,
    },
    glassFrost: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 10,
        backgroundColor: 'rgba(255,255,255,0.82)',
    },
    navTab: { flex: 1, alignItems: 'center', paddingVertical: 4, gap: 3 },
    navIcon: { fontSize: 21 },
    navLabel: { fontSize: 11, color: '#AAAAAA', fontWeight: '500' },
    navLabelActive: { color: PURPLE, fontWeight: '700' },
});

export default LeaderboardScreen;