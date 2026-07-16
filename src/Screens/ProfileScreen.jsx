import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    ScrollView,
    Platform,
    Switch,
    Animated,
    useWindowDimensions,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import HapticFeedback from 'react-native-haptic-feedback';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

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

const getInitials = (name) => {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
};

// Category label to keep it readable e.g. "arrays" -> "Arrays", "linked_list" -> "Linked List"
const formatCategory = (cat) => {
    if (!cat) return 'General';
    return cat
        .split(/[_-]/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
};

// Firestore Timestamp -> "Today" / "Yesterday" / "Nd ago"
const formatRelativeDate = (timestamp) => {
    if (!timestamp || !timestamp.toDate) return '';
    const date = timestamp.toDate();
    const now = new Date();
    const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const diffDays = Math.round(
        (startOfDay(now) - startOfDay(date)) / (1000 * 60 * 60 * 24)
    );
    if (diffDays <= 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays}d ago`;
};

// Consecutive-day streak based on createdAt dates of quizResults (already sorted desc)
const computeStreak = (docsDesc) => {
    if (!docsDesc.length) return 0;

    const dayKeys = new Set(
        docsDesc
            .filter((d) => d.createdAt && d.createdAt.toDate)
            .map((d) => {
                const dt = d.createdAt.toDate();
                return `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`;
            })
    );

    const keyFor = (date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

    let streak = 0;
    let cursor = new Date();

    // Today's quiz not attempted yet is fine — streak still counts from yesterday backward
    if (!dayKeys.has(keyFor(cursor))) {
        cursor.setDate(cursor.getDate() - 1);
    }

    while (dayKeys.has(keyFor(cursor))) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
    }

    return streak;
};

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

const ProfileScreen = ({ navigation }) => {
    const { width, height } = useWindowDimensions();

    const [soundOn, setSoundOn] = useState(true);
    const [notifOn, setNotifOn] = useState(false);
    const [darkOn, setDarkOn] = useState(true);

    const [userInfo, setUserInfo] = useState({ name: '', email: '' });
    const [loadingUser, setLoadingUser] = useState(true);
    const [loggingOut, setLoggingOut] = useState(false);

    const [stats, setStats] = useState({
        totalScore: 0,
        quizCount: 0,
        accuracyPct: 0,
        streak: 0,
    });
    const [history, setHistory] = useState([]);
    const [loadingStats, setLoadingStats] = useState(true);

    // ── Fetch current user's name + email from the `users` collection ──
    useEffect(() => {
        let isMounted = true;

        const fetchUser = async () => {
            const currentUser = auth().currentUser;

            if (!currentUser) {
                if (isMounted) setLoadingUser(false);
                return;
            }

            try {
                const doc = await firestore()
                    .collection('users')
                    .doc(currentUser.uid)
                    .get();

                if (isMounted) {
                    if (doc.exists) {
                        const data = doc.data();
                        setUserInfo({
                            name: data.name || currentUser.displayName || 'User',
                            email: data.email || currentUser.email || '',
                        });
                    } else {
                        setUserInfo({
                            name: currentUser.displayName || 'User',
                            email: currentUser.email || '',
                        });
                    }
                }
            } catch (error) {
                console.log('Failed to fetch user profile', error);
                if (isMounted) {
                    setUserInfo({
                        name: currentUser.displayName || 'User',
                        email: currentUser.email || '',
                    });
                }
            } finally {
                if (isMounted) setLoadingUser(false);
            }
        };

        fetchUser();

        return () => {
            isMounted = false;
        };
    }, []);

    // ── Fetch quizResults subcollection: build stats + recent history ──
    useEffect(() => {
        let isMounted = true;

        const fetchQuizResults = async () => {
            const currentUser = auth().currentUser;

            if (!currentUser) {
                if (isMounted) setLoadingStats(false);
                return;
            }

            try {
                const snapshot = await firestore()
                    .collection('users')
                    .doc(currentUser.uid)
                    .collection('quizResults')
                    .orderBy('createdAt', 'desc')
                    .get();

                const docs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

                if (!isMounted) return;

                if (docs.length === 0) {
                    setStats({ totalScore: 0, quizCount: 0, accuracyPct: 0, streak: 0 });
                    setHistory([]);
                    setLoadingStats(false);
                    return;
                }

                const quizCount = docs.length;
                const totalScore = docs.reduce((sum, d) => sum + (d.score || 0), 0);

                // accuracy: sum(correct) / sum(total) across all attempts
                const totalCorrect = docs.reduce((sum, d) => sum + (d.correct || 0), 0);
                const totalQuestions = docs.reduce((sum, d) => sum + (d.total || 0), 0);
                const accuracyPct = totalQuestions > 0
                    ? Math.round((totalCorrect / totalQuestions) * 100)
                    : 0;

                const streak = computeStreak(docs);

                setStats({ totalScore, quizCount, accuracyPct, streak });

                setHistory(
                    docs.slice(0, 5).map((d) => ({
                        category: formatCategory(d.category),
                        pts: d.score || 0,
                        correct: d.correct || 0,
                        total: d.total || 0,
                        when: formatRelativeDate(d.createdAt),
                    }))
                );
            } catch (error) {
                console.log('Failed to fetch quiz results', error);
                if (isMounted) {
                    setStats({ totalScore: 0, quizCount: 0, accuracyPct: 0, streak: 0 });
                    setHistory([]);
                }
            } finally {
                if (isMounted) setLoadingStats(false);
            }
        };

        fetchQuizResults();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleLogout = async () => {
        if (loggingOut) return;
        triggerHaptic('impactMedium');
        setLoggingOut(true);
        try {
            await auth().signOut();
            navigation.replace('LoginScreen');
        } catch (error) {
            console.log('Logout failed', error);
            setLoggingOut(false);
        }
    };

    const handleEditPress = () => {
        triggerHaptic('impactLight');
    };

    const handleToggleSound = (val) => {
        triggerHaptic('impactLight');
        setSoundOn(val);
    };

    const handleToggleNotif = (val) => {
        triggerHaptic('impactLight');
        setNotifOn(val);
    };

    const handleToggleDark = (val) => {
        triggerHaptic('impactLight');
        setDarkOn(val);
    };

    const handleHomePress = () => {
        triggerHaptic('impactLight');
        navigation.navigate('HomeScreen');
    };

    const handleRanksPress = () => {
        triggerHaptic('impactLight');
        navigation.navigate('LeaderBoardScreen');
    };

    const handleProfilePress = () => {
        triggerHaptic('impactLight');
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
                            top: height * 0.18,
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
                            bottom: height * 0.32,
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

            <ScrollView
                contentContainerStyle={styles.scroll}
                showsVerticalScrollIndicator={false}>

                {/* Glass profile header */}
                <View style={styles.profileHeader}>
                    <View style={styles.profileTop}>
                        <View style={styles.avatar}>
                            {loadingUser ? (
                                <ActivityIndicator size="small" color={TEXT_PRIMARY} />
                            ) : (
                                <Text style={styles.avatarText}>{getInitials(userInfo.name)}</Text>
                            )}
                        </View>
                        <View style={styles.profileInfo}>
                            <Text style={styles.profileName}>
                                {loadingUser ? 'Loading…' : userInfo.name}
                            </Text>
                            <Text style={styles.profileSub}>
                                {loadingUser ? '' : userInfo.email}
                            </Text>
                        </View>
                        <TouchableOpacity style={styles.editBtn} onPress={handleEditPress} activeOpacity={0.8}>
                            <Text style={styles.editBtnText}>Edit</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Stats row */}
                    <View style={styles.profileStats}>
                        {[
                            { val: loadingStats ? '—' : String(stats.totalScore), lbl: 'Score' },
                            { val: loadingStats ? '—' : String(stats.quizCount), lbl: 'Quizzes' },
                            { val: loadingStats ? '—' : `${stats.accuracyPct}%`, lbl: 'Accuracy' },
                            { val: loadingStats ? '—' : String(stats.streak), lbl: 'Streak' },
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
                    {loadingStats ? (
                        <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                            <ActivityIndicator size="small" color={TEXT_MUTED} />
                        </View>
                    ) : history.length === 0 ? (
                        <Text style={[styles.histDate, { textAlign: 'left', paddingVertical: 14 }]}>
                            No quizzes attempted yet
                        </Text>
                    ) : (
                        history.map((h, idx) => (
                            <View
                                key={idx}
                                style={[
                                    styles.histRow,
                                    idx === history.length - 1 && { borderBottomWidth: 0 },
                                ]}>
                                <Text style={styles.histCat}>{h.category}</Text>
                                <Text style={styles.histScore}>
                                    {h.pts} pts · {h.correct}/{h.total}
                                </Text>
                                <Text style={styles.histDate}>{h.when}</Text>
                            </View>
                        ))
                    )}
                </View>

                {/* Settings */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Settings</Text>

                    <View style={styles.settingRow}>
                        <Text style={styles.settingLabel}>Sound effects</Text>
                        <Switch
                            value={soundOn}
                            onValueChange={handleToggleSound}
                            trackColor={{ false: 'rgba(255,255,255,0.15)', true: ACCENT }}
                            thumbColor="#f0efe9"
                            ios_backgroundColor="rgba(255,255,255,0.15)"
                        />
                    </View>

                    <View style={styles.settingRow}>
                        <Text style={styles.settingLabel}>Notifications</Text>
                        <Switch
                            value={notifOn}
                            onValueChange={handleToggleNotif}
                            trackColor={{ false: 'rgba(255,255,255,0.15)', true: ACCENT }}
                            thumbColor="#f0efe9"
                            ios_backgroundColor="rgba(255,255,255,0.15)"
                        />
                    </View>

                    <View style={[styles.settingRow, { borderBottomWidth: 0 }]}>
                        <Text style={styles.settingLabel}>Dark mode</Text>
                        <Switch
                            value={darkOn}
                            onValueChange={handleToggleDark}
                            trackColor={{ false: 'rgba(255,255,255,0.15)', true: ACCENT }}
                            thumbColor="#f0efe9"
                            ios_backgroundColor="rgba(255,255,255,0.15)"
                        />
                    </View>
                </View>

                {/* Logout */}
                <TouchableOpacity
                    style={styles.logoutBtn}
                    onPress={handleLogout}
                    disabled={loggingOut}
                    activeOpacity={0.8}>
                    {loggingOut ? (
                        <ActivityIndicator size="small" color="#FCA5A5" />
                    ) : (
                        <Text style={styles.logoutText}>Log out</Text>
                    )}
                </TouchableOpacity>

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
                                <Text style={styles.navLabel}>Ranks</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.navTab}
                                onPress={handleProfilePress}
                                activeOpacity={0.7}>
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
    scroll: { paddingBottom: 20 },

    profileHeader: {
        backgroundColor: 'rgba(127,119,221,0.14)',
        borderBottomWidth: 0.5,
        borderBottomColor: 'rgba(255,255,255,0.15)',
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
        backgroundColor: 'rgba(255,255,255,0.1)',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    avatarText: { fontSize: 16, fontWeight: '700', color: TEXT_PRIMARY },
    profileInfo: { flex: 1 },
    profileName: { fontSize: 16, fontWeight: '700', color: TEXT_PRIMARY },
    profileSub: { fontSize: 11, color: TEXT_MUTED, marginTop: 2 },
    editBtn: {
        backgroundColor: 'rgba(255,255,255,0.08)',
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.3)',
        borderRadius: 8,
        paddingHorizontal: 14,
        paddingVertical: 6,
    },
    editBtnText: { fontSize: 12, fontWeight: '600', color: TEXT_PRIMARY },

    profileStats: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderRadius: 12,
        overflow: 'hidden',
    },
    pStat: { flex: 1, alignItems: 'center', paddingVertical: 12 },
    pStatBorder: {
        borderRightWidth: 0.5,
        borderRightColor: 'rgba(255,255,255,0.15)',
    },
    pStatVal: { fontSize: 16, fontWeight: '700', color: TEXT_PRIMARY },
    pStatLbl: { fontSize: 10, color: TEXT_MUTED, marginTop: 2 },

    card: {
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderRadius: 16,
        marginHorizontal: 16,
        marginTop: 14,
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 4,
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.15)',
    },
    cardTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: TEXT_PRIMARY,
        marginBottom: 8,
    },

    histRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 11,
        borderBottomWidth: 0.5,
        borderBottomColor: 'rgba(255,255,255,0.1)',
        gap: 8,
    },
    histCat: { flex: 1, fontSize: 13, fontWeight: '600', color: TEXT_PRIMARY },
    histScore: { fontSize: 12, fontWeight: '600', color: '#CECBF6' },
    histDate: { fontSize: 11, color: TEXT_MUTED, width: 60, textAlign: 'right' },

    settingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 0.5,
        borderBottomColor: 'rgba(255,255,255,0.1)',
    },
    settingLabel: { flex: 1, fontSize: 13, color: TEXT_PRIMARY, fontWeight: '500' },

    logoutBtn: {
        backgroundColor: 'rgba(239,68,68,0.14)',
        borderRadius: 14,
        marginHorizontal: 16,
        marginTop: 14,
        paddingVertical: 14,
        alignItems: 'center',
        borderWidth: 0.5,
        borderColor: 'rgba(239,68,68,0.4)',
    },
    logoutText: { fontSize: 14, fontWeight: '700', color: '#FCA5A5' },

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

export default ProfileScreen;