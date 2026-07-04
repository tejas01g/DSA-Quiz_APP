import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator,
    Alert,
    Animated,
    useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import HapticFeedback from 'react-native-haptic-feedback';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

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

const getAuthErrorMessage = (code) => {
    switch (code) {
        case 'auth/email-already-in-use':
            return 'An account already exists with this email.';
        case 'auth/invalid-email':
            return 'That email address looks invalid.';
        case 'auth/weak-password':
            return 'Password should be at least 6 characters.';
        case 'auth/network-request-failed':
            return 'Network error. Check your connection.';
        default:
            return 'Something went wrong. Please try again.';
    }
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

const SignupScreen = ({ navigation }) => {
    const { width, height } = useWindowDimensions();
    const isSmallScreen = height < 700;
    const isCompactWidth = width < 360;

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const validate = () => {
        if (!name.trim()) {
            Alert.alert('Missing name', 'Please enter your Full name.');
            return false;
        }
        if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
            Alert.alert('Invalid email', 'Please enter a valid email address.');
            return false;
        }
        if (!password || password.length < 6) {
            Alert.alert('Weak password', 'Password must be at least 6 characters.');
            return false;
        }
        return true;
    };

    const handleSignup = async () => {
        if (!validate() || loading) return;

        setLoading(true);
        try {
            const userCredential = await auth().createUserWithEmailAndPassword(
                email.trim(),
                password
            );
            const { uid } = userCredential.user;

            await userCredential.user.updateProfile({ displayName: name.trim() });

            await firestore().collection('users').doc(uid).set({
                name: name.trim(),
                email: email.trim(),
                createdAt: firestore.FieldValue.serverTimestamp(),
            });

            Alert.alert('Account created', 'Please log in with your new account.');
            navigation.replace('LoginScreen');
        } catch (error) {
            Alert.alert('Signup failed', getAuthErrorMessage(error.code));
        } finally {
            setLoading(false);
        }
    };

    const handleSignupPress = () => {
        triggerHaptic('impactMedium');
        handleSignup();
    };

    const handleLoginPress = () => {
        triggerHaptic('impactLight');
        navigation.navigate('LoginScreen');
    };

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.orbLayer} pointerEvents="none">
                <FloatingOrb
                    distance={14}
                    duration={3200}
                    style={[
                        styles.orb,
                        {
                            top: height * 0.03,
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
                            top: height * 0.19,
                            right: -width * 0.18,
                            width: width * 0.34,
                            height: width * 0.34,
                            backgroundColor: '#5dcaa5',
                            opacity: 0.35,
                        },
                    ]}
                />
                <FloatingOrb
                    distance={10}
                    duration={2800}
                    style={[
                        styles.orb,
                        {
                            bottom: height * 0.36,
                            left: -width * 0.03,
                            width: width * 0.21,
                            height: width * 0.21,
                            backgroundColor: '#f0997b',
                            opacity: 0.35,
                        },
                    ]}
                />
                <FloatingOrb
                    distance={8}
                    duration={2400}
                    style={[
                        styles.orb,
                        {
                            top: height * 0.4,
                            right: width * 0.06,
                            width: width * 0.13,
                            height: width * 0.13,
                            backgroundColor: '#ef9f27',
                            opacity: 0.4,
                        },
                    ]}
                />
                <FloatingOrb
                    distance={12}
                    duration={4000}
                    style={[
                        styles.orb,
                        {
                            bottom: height * 0.08,
                            right: -width * 0.14,
                            width: width * 0.29,
                            height: width * 0.29,
                            backgroundColor: '#d4537e',
                            opacity: 0.3,
                        },
                    ]}
                />
            </View>

            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
                <ScrollView
                    contentContainerStyle={[
                        styles.container,
                        {
                            paddingHorizontal: isCompactWidth ? 18 : 24,
                            paddingTop: isSmallScreen ? 28 : 48,
                        },
                    ]}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}>

                    <View style={styles.logoWrap}>
                        <View style={styles.logoBlur} />
                    </View>

                    <Text style={styles.title}>create account</Text>
                    <Text style={styles.subtitle}>start mastering DSA, one question at a time</Text>

                    <View style={styles.glassCard}>
                        <View
                            style={[
                                styles.glassCardBorder,
                                { borderColor: `${ACCENT}55`, padding: isCompactWidth ? 16 : 22 },
                            ]}>

                            <Text style={styles.label}>Full name</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="your name"
                                placeholderTextColor="rgba(240,239,233,0.35)"
                                value={name}
                                onChangeText={setName}
                                autoCapitalize="words"
                                autoCorrect={false}
                                editable={!loading}
                            />

                            <Text style={styles.label}>Email</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="you@example.com"
                                placeholderTextColor="rgba(240,239,233,0.35)"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                editable={!loading}
                            />

                            <Text style={styles.label}>Password</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="••••••••"
                                placeholderTextColor="rgba(240,239,233,0.35)"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                                editable={!loading}
                            />

                            <TouchableOpacity
                                style={[
                                    styles.signupBtn,
                                    { backgroundColor: ACCENT },
                                    loading && styles.signupBtnDisabled,
                                ]}
                                onPress={handleSignupPress}
                                activeOpacity={0.85}
                                disabled={loading}>
                                {loading ? (
                                    <ActivityIndicator color="#FFFFFF" />
                                ) : (
                                    <Text style={styles.signupBtnText}>sign up</Text>
                                )}
                            </TouchableOpacity>

                            <View style={styles.loginRow}>
                                <Text style={styles.loginText}>already have an account? </Text>
                                <TouchableOpacity onPress={handleLoginPress} disabled={loading}>
                                    <Text style={styles.loginLink}>log in</Text>
                                </TouchableOpacity>
                            </View>

                        </View>
                    </View>

                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safe: {
        flex: 1,
        backgroundColor: BG,
    },
    flex: {
        flex: 1,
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

    container: {
        flexGrow: 1,
        paddingBottom: 32,
    },

    logoWrap: {
        alignItems: 'center',
        marginBottom: 14,
    },
    logoBlur: {
        width: 52,
        height: 52,
        borderRadius: 26,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.25)',
        backgroundColor: 'rgba(255,255,255,0.08)',
    },

    title: {
        fontSize: 26,
        fontWeight: '600',
        color: TEXT_PRIMARY,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: TEXT_MUTED,
        textAlign: 'center',
        marginTop: 6,
        marginBottom: 24,
    },

    glassCard: {
        borderRadius: 22,
        overflow: 'hidden',
        backgroundColor: 'rgba(20,20,28,0.72)',
    },
    glassCardBorder: {
        borderWidth: 0.5,
        borderRadius: 22,
    },

    label: {
        fontSize: 15,
        color: TEXT_MUTED,
        marginBottom: 8,
    },
    input: {
        width: '100%',
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.15)',
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 13,
        fontSize: 17,
        color: TEXT_PRIMARY,
        marginBottom: 16,
    },

    signupBtn: {
        width: '100%',
        paddingVertical: 13,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 4,
        marginBottom: 16,
        minHeight: 46,
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.25)',
    },
    signupBtnDisabled: {
        opacity: 0.7,
    },
    signupBtnText: {
        fontSize: 17,
        fontWeight: '600',
        color: '#FFFFFF',
    },

    loginRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loginText: {
        fontSize: 15,
        color: TEXT_MUTED,
    },
    loginLink: {
        fontSize: 15,
        color: TEXT_PRIMARY,
        fontWeight: '600',
    },
});

export default SignupScreen;