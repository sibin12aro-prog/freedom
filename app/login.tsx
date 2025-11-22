import { Ionicons } from '@expo/vector-icons'; // For the eye icon
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const CURRENT_USER_SESSION_KEY = '@current_user_id'; 
const DUMMY_VALID_NUMBER = '9876543210'; // Use this number to simulate a successful login

const LoginScreen = () => {
    const [mobile, setMobile] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const handleLogin = async () => {
        if (mobile.length !== 10 || password.length === 0) {
            Alert.alert('Invalid Input', 'Please enter a valid 10-digit mobile number and your password.');
            return;
        }

        setIsLoading(true);

        try {
            await new Promise(resolve => setTimeout(resolve, 1000));

            // MOCK SUCCESS CHECK: Log in if mobile matches the dummy number
            if (mobile === DUMMY_VALID_NUMBER) {
                // CRITICAL: Save the unique user ID (mobile number) to the session key
                await AsyncStorage.setItem(CURRENT_USER_SESSION_KEY, mobile);
                
                Alert.alert('Success', 'Login successful!');
                router.replace('/home'); 
            } else {
                Alert.alert('Login Failed', 'Invalid mobile number or password.');
            }
        } catch (error) {
            Alert.alert('Error', 'An error occurred during login. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.header}>Welcome Back</Text>

            <TextInput
                style={styles.input}
                placeholder="Mobile Number (Use 9876543210 to login)"
                placeholderTextColor="#A0A0A0"
                keyboardType="phone-pad"
                maxLength={10}
                value={mobile}
                onChangeText={setMobile}
            />

            <View style={styles.passwordContainer}>
                <TextInput
                    style={styles.passwordInput}
                    placeholder="Password"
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


            <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={isLoading}>
                {isLoading ? (
                    <ActivityIndicator color="#FF6347" />
                ) : (
                    <Text style={styles.buttonText}>LOGIN</Text>
                )}
            </TouchableOpacity>

            <View style={styles.footer}>
                <Text style={styles.footerText}>Don't have an account? </Text>
                <TouchableOpacity onPress={() => router.push('/signup')}>
                    <Text style={styles.signupLink}>Sign Up</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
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
        marginBottom: 15,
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
    signupLink: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        textDecorationLine: 'underline',
    },
});

export default LoginScreen;