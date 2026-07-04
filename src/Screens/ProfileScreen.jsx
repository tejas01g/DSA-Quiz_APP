import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    ScrollView,
    Platform,
    Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const PURPLE = '#7C3AED';
const PURPLE_LIGHT = '#F3F0FF';

// Mock recent quiz history (replace with Firestore later)
const MOCK_HISTORY = [
    { category: 'Arrays', pts: 38, correct: 6, total: 8, when: 'Today' },
    { category: 'Trees', pts: 30, correct: 5, total: 8, when: 'Yesterday' },
    { category: 'Linked List', pts: 42, correct: 7, total: 8, when: '2d ago' },
];

const ProfileScreen = ({ navigation }) => {
    const [soundOn, setSoundOn] = useState(true);
    const [notifOn, setNotifOn] = useState(false);
    const [darkOn, setDarkOn] = useState(false);

    const handleLogout = () => {
        // TODO: Firebase signOut() here
        navigation.replace('Login');
    };

    return (
        <SafeAreaView style={styles.safe}>
            <StatusBar barStyle="light-content" backgroundColor={PURPLE} />

            <ScrollView
                contentContainerStyle={styles.scroll}
                showsVerticalScrollIndicator={false}>

                {/* Purple profile header */}
                <View style={styles.profileHeader}>
                    {/* Avatar + info row */}
                    <View style={styles.profileTop}>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>TG</Text>
                        </View>
                        <View style={styles.profileInfo}>
                            <Text style={styles.profileName}>Tejas Garg</Text>
                            <Text style={styles.profileSub}>@tejasvigarg · MCA 2026</Text>
                        </View>
                        <TouchableOpacity style={styles.editBtn} activeOpacity={0.8}>
                            <Text style={styles.editBtnText}>Edit</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Stats row */}
                    <View style={styles.profileStats}>
                        {[
                            { val: '850', lbl: 'Score' },
                            { val: '18', lbl: 'Quizzes' },
                            { val: '74%', lbl: 'Accuracy' },
                            { val: '5', lbl: 'Streak' },
                        ].map((s, i, arr) => (
                            <View
                                key={s.lbl}
                                style={[
                                    styles.pStat,
                                    i < arr.length - 1 && styles.pStatBorder,
                                ]}>
                                <Text style={styles.pStatVal}>{s.val}</Text>
                                <Text style={styles.pStatLbl}>{s.lbl}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Recent quizzes */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Recent quizzes</Text>
                    {MOCK_HISTORY.map((h, idx) => (
                        <View
                            key={idx}
                            style={[
                                styles.histRow,
                                idx === MOCK_HISTORY.length - 1 && { borderBottomWidth: 0 },
                            ]}>
                            <Text style={styles.histCat}>{h.category}</Text>
                            <Text style={styles.histScore}>
                                {h.pts} pts · {h.correct}/{h.total}
                            </Text>
                            <Text style={styles.histDate}>{h.when}</Text>
                        </View>
                    ))}
                </View>

                {/* Settings */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Settings</Text>

                    <View style={styles.settingRow}>
                        <Text style={styles.settingLabel}>Sound effects</Text>
                        <Switch
                            value={soundOn}
                            onValueChange={setSoundOn}
                            trackColor={{ false: '#E5E5E5', true: PURPLE }}
                            thumbColor="#fff"
                            ios_backgroundColor="#E5E5E5"
                        />
                    </View>

                    <View style={styles.settingRow}>
                        <Text style={styles.settingLabel}>Notifications</Text>
                        <Switch
                            value={notifOn}
                            onValueChange={setNotifOn}
                            trackColor={{ false: '#E5E5E5', true: PURPLE }}
                            thumbColor="#fff"
                            ios_backgroundColor="#E5E5E5"
                        />
                    </View>

                    <View style={[styles.settingRow, { borderBottomWidth: 0 }]}>
                        <Text style={styles.settingLabel}>Dark mode</Text>
                        <Switch
                            value={darkOn}
                            onValueChange={setDarkOn}
                            trackColor={{ false: '#E5E5E5', true: PURPLE }}
                            thumbColor="#fff"
                            ios_backgroundColor="#E5E5E5"
                        />
                    </View>
                </View>

                {/* Logout */}
                <TouchableOpacity
                    style={styles.logoutBtn}
                    onPress={handleLogout}
                    activeOpacity={0.8}>
                    <Text style={styles.logoutText}>Log out</Text>
                </TouchableOpacity>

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

                            <TouchableOpacity
                                style={styles.navTab}
                                onPress={() => navigation.navigate('LeaderBoardScreen')}
                                activeOpacity={0.7}>
                                <Text style={styles.navIcon}>🏆</Text>
                                <Text style={styles.navLabel}>Ranks</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.navTab} activeOpacity={0.7}>
                                <Text style={styles.navIcon}>👤</Text>
                                <Text style={[styles.navLabel, styles.navLabelActive]}>Profile</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: '#F5F5F5' },
    scroll: { paddingBottom: 20 },

    // ── Profile Header ────────────────────────────────────────────────────────────
    profileHeader: {
        backgroundColor: PURPLE,
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 20,
    },
    profileTop: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        gap: 12,
    },
    avatar: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.35)',
    },
    avatarText: { fontSize: 16, fontWeight: '700', color: '#fff' },
    profileInfo: { flex: 1 },
    profileName: { fontSize: 16, fontWeight: '700', color: '#fff' },
    profileSub: { fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 2 },
    editBtn: {
        backgroundColor: 'rgba(255,255,255,0.18)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.35)',
        borderRadius: 8,
        paddingHorizontal: 14,
        paddingVertical: 6,
    },
    editBtnText: { fontSize: 12, fontWeight: '600', color: '#fff' },

    profileStats: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255,255,255,0.12)',
        borderRadius: 12,
        overflow: 'hidden',
    },
    pStat: { flex: 1, alignItems: 'center', paddingVertical: 12 },
    pStatBorder: {
        borderRightWidth: 1,
        borderRightColor: 'rgba(255,255,255,0.2)',
    },
    pStatVal: { fontSize: 16, fontWeight: '700', color: '#fff' },
    pStatLbl: { fontSize: 10, color: 'rgba(255,255,255,0.6)', marginTop: 2 },

    // ── Cards ─────────────────────────────────────────────────────────────────────
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        marginHorizontal: 16,
        marginTop: 14,
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 4,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    cardTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#111',
        marginBottom: 8,
    },

    // History rows
    histRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 11,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
        gap: 8,
    },
    histCat: { flex: 1, fontSize: 13, fontWeight: '600', color: '#222' },
    histScore: { fontSize: 12, fontWeight: '600', color: PURPLE },
    histDate: { fontSize: 11, color: '#ccc', width: 60, textAlign: 'right' },

    // Settings rows
    settingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
    },
    settingLabel: { flex: 1, fontSize: 13, color: '#333', fontWeight: '500' },

    // Logout
    logoutBtn: {
        backgroundColor: '#FEF2F2',
        borderRadius: 14,
        marginHorizontal: 16,
        marginTop: 14,
        paddingVertical: 14,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#FEE2E2',
    },
    logoutText: { fontSize: 14, fontWeight: '700', color: '#DC2626' },

    // ── Liquid Glass Navbar ───────────────────────────────────────────────────────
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

export default ProfileScreen;