import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const LoginScreen = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = () => {
        // TODO: Add Firebase auth later
        navigation.replace('HomeScreen');
    };

    const handleGoogleLogin = () => {
        // TODO: Add Google Sign-In later
        navigation.replace('HomeScreen');
    };

    return (
        <SafeAreaView style={styles.safe}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
                <ScrollView
                    contentContainerStyle={styles.container}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}>

                    {/* App Icon */}
                    <View style={styles.iconWrap}>
                        <View style={styles.iconBox} />
                    </View>

                    {/* Title */}
                    <Text style={styles.title}>DSA Quiz</Text>
                    <Text style={styles.subtitle}>Master DSA, one question at a time</Text>

                    {/* Google Button */}
                    <TouchableOpacity
                        style={styles.googleBtn}
                        onPress={handleGoogleLogin}
                        activeOpacity={0.7}>
                        {/* Google G logo SVG via inline unicode trick */}
                        <Text style={styles.googleG}>G</Text>
                        <Text style={styles.googleText}>Continue with Google</Text>
                    </TouchableOpacity>

                    {/* Divider */}
                    <View style={styles.divider}>
                        <View style={styles.divLine} />
                        <Text style={styles.divText}>or</Text>
                        <View style={styles.divLine} />
                    </View>

                    {/* Email Input */}
                    <TextInput
                        style={styles.input}
                        placeholder="Email address"
                        placeholderTextColor="#AAAAAA"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    {/* Password Input */}
                    <TextInput
                        style={styles.input}
                        placeholder="Password"
                        placeholderTextColor="#AAAAAA"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />

                    {/* Login Button */}
                    <TouchableOpacity
                        style={styles.loginBtn}
                        onPress={handleLogin}
                        activeOpacity={0.85}>
                        <Text style={styles.loginText}>Log in</Text>
                    </TouchableOpacity>

                    {/* Sign up link */}
                    <View style={styles.signupRow}>
                        <Text style={styles.signupText}>Don't have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                            <Text style={styles.signupLink}>Sign up</Text>
                        </TouchableOpacity>
                    </View>

                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const PURPLE = '#7C3AED';

const styles = StyleSheet.create({
    safe: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    flex: {
        flex: 1,
    },
    container: {
        flexGrow: 1,
        alignItems: 'center',
        paddingHorizontal: 28,
        paddingTop: 48,
        paddingBottom: 32,
        backgroundColor: '#FFFFFF',
    },

    // Icon
    iconWrap: {
        marginBottom: 20,
    },
    iconBox: {
        width: 80,
        height: 80,
        backgroundColor: PURPLE,
        borderRadius: 22,
    },

    // Title
    title: {
        fontSize: 26,
        fontWeight: '600',
        color: '#111111',
        marginBottom: 6,
        letterSpacing: 0.2,
    },
    subtitle: {
        fontSize: 14,
        color: '#999999',
        marginBottom: 36,
        textAlign: 'center',
    },

    // Google Button
    googleBtn: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        paddingVertical: 13,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E5E5',
        backgroundColor: '#FFFFFF',
        marginBottom: 18,
    },
    googleG: {
        fontSize: 15,
        fontWeight: '700',
        color: '#4285F4',
        fontStyle: 'italic',
    },
    googleText: {
        fontSize: 14,
        color: '#333333',
        fontWeight: '500',
    },

    // Divider
    divider: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 18,
        gap: 10,
    },
    divLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#F0F0F0',
    },
    divText: {
        fontSize: 12,
        color: '#CCCCCC',
    },

    // Inputs
    input: {
        width: '100%',
        backgroundColor: '#F7F7F7',
        borderWidth: 1,
        borderColor: '#EFEFEF',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 13,
        fontSize: 14,
        color: '#222222',
        marginBottom: 12,
    },

    // Login Button
    loginBtn: {
        width: '100%',
        backgroundColor: PURPLE,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 4,
        marginBottom: 20,
    },
    loginText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#FFFFFF',
        letterSpacing: 0.2,
    },

    // Sign up
    signupRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    signupText: {
        fontSize: 13,
        color: '#999999',
    },
    signupLink: {
        fontSize: 13,
        color: PURPLE,
        fontWeight: '600',
    },
});

export default LoginScreen;