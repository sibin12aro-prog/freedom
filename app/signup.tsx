import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const CURRENT_USER_SESSION_KEY = '@current_user_id'; 

const SignupScreen = () => {
    const [mobile, setMobile] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);

    const validatePassword = (pwd: string) => {
        // Enforce all criteria from your input
        if (pwd.length < 8) return false;
        if (!/[A-Z]/.test(pwd)) return false; // At least 1 Capital letter
        if (!/[a-z]/.test(pwd)) return false; // At least 1 Small letter
        if (!/[0-9]/.test(pwd)) return false; // At least 1 Number
        if (!/[!@#$%^&*()]/.test(pwd)) return false; // At least 1 Special character
        return true;
    };

    const handleSignup = async () => {
        if (mobile.length !== 10) {
            Alert.alert('Invalid Mobile', 'Please enter a valid 10-digit mobile number.');
            return;
        }
        if (!validatePassword(password)) {
            Alert.alert('Invalid Password', 'Password must meet all criteria (min 8 chars, mixed case, number, special char).');
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert('Mismatch', 'Passwords do not match.');
            return;
        }

        setIsLoading(true);

        // --- REGISTRATION LOGIC (MOCK) ---
        try {
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // MOCK SUCCESS: Assume registration succeeds
            
            // CRITICAL: Save the unique user ID (mobile number) to the session key
            await AsyncStorage.setItem(CURRENT_USER_SESSION_KEY, mobile);

            Alert.alert('Success', 'Registration successful! You are now logged in.');
            router.replace('/home'); 
            
        } catch (error) {
            Alert.alert('Error', 'An error occurred during registration. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
            <Text style={styles.header}>Create Your Account</Text>

            <TextInput
                style={styles.input}
                placeholder="Mobile Number"
                placeholderTextColor="#A0A0A0"
                keyboardType="phone-pad"
                maxLength={10}
                value={mobile}
                onChangeText={setMobile}
            />

            <View style={styles.passwordContainer}>
                <TextInput
                    style={styles.passwordInput}
                    placeholder="Create Password"
                    placeholderTextColor="#A0A0A0"
                    secureTextEntry={!isPasswordVisible}
                    value={password}
                    onChangeText={setPassword}
                />
                 <TouchableOpacity 
                    onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                    style={styles.eyeIcon}
                >
                    <Ionicons 
                        name={isPasswordVisible ? "eye-off" : "eye"} 
                        size={24} 
                        color="#A0A0A0" 
                    />
                </TouchableOpacity>
            </View>

            <View style={[styles.passwordContainer, { marginBottom: 15 }]}>
                <TextInput
                    style={styles.passwordInput}
                    placeholder="Confirm Password"
                    placeholderTextColor="#A0A0A0"
                    secureTextEntry={!isConfirmPasswordVisible}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                />
                 <TouchableOpacity 
                    onPress={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)}
                    style={styles.eyeIcon}
                >
                    <Ionicons 
                        name={isConfirmPasswordVisible ? "eye-off" : "eye"} 
                        size={24} 
                        color="#A0A0A0" 
                    />
                </TouchableOpacity>
            </View>

            <View style={styles.passwordHintBox}>
                <Text style={styles.passwordHint}>Password must meet the following criteria:</Text>
                <Text style={styles.passwordHint}>• At least 8 characters</Text>
                <Text style={styles.passwordHint}>• At least 1 Small letter / 1 Capital letter</Text>
                <Text style={styles.passwordHint}>• At least 1 Number</Text>
                <Text style={styles.passwordHint}>• At least 1 Special character (@, #, $, %, ^, etc.)</Text>
            </View>

            <TouchableOpacity style={styles.button} onPress={handleSignup} disabled={isLoading}>
                {isLoading ? (
                    <ActivityIndicator color="#FF6347" />
                ) : (
                    <Text style={styles.buttonText}>SIGN UP</Text>
                )}
            </TouchableOpacity>

            <View style={styles.footer}>
                <Text style={styles.footerText}>Already have an account? </Text>
                <TouchableOpacity onPress={() => router.push('/login')}>
                    <Text style={styles.loginLink}>Log In</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: '#FF6347',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 30,
    },
    header: {
        fontSize: 32,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 40,
    },
    input: {
        width: '100%',
        backgroundColor: 'white',
        borderRadius: 8,
        padding: 15,
        marginBottom: 15,
        fontSize: 16,
        color: '#333',
    },
    passwordContainer: {
        flexDirection: 'row',
        width: '100%',
        backgroundColor: 'white',
        borderRadius: 8,
        alignItems: 'center',
    },
    passwordInput: {
        flex: 1,
        padding: 15,
        fontSize: 16,
        color: '#333',
    },
    eyeIcon: {
        padding: 10,
    },
    passwordHintBox: {
        width: '100%',
        padding: 15,
        marginBottom: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 5,
    },
    passwordHint: {
        color: 'white',
        fontSize: 13,
        lineHeight: 18,
    },
    button: {
        width: '100%',
        backgroundColor: 'white',
        borderRadius: 8,
        padding: 15,
        alignItems: 'center',
        marginTop: 10,
        minHeight: 50,
        justifyContent: 'center',
    },
    buttonText: {
        color: '#FF6347',
        fontSize: 18,
        fontWeight: 'bold',
    },
    footer: {
        flexDirection: 'row',
        marginTop: 30,
    },
    footerText: {
        color: 'white',
        fontSize: 16,
    },
    loginLink: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        textDecorationLine: 'underline',
    },
});

export default SignupScreen;