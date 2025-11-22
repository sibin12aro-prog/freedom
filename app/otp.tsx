import { router, useLocalSearchParams } from 'expo-router';
import React, { createRef, useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const handleVerifyOtp = (otp: string, createdPassword?: string, emailOrMobile?: string) => {
    if (otp === '1234') { 
        Alert.alert("Success", "Account verified!");
        
        router.replace({ 
            pathname: 'login', 
            params: { createdPassword: createdPassword, emailOrMobile: emailOrMobile } 
        });
    } else {
        Alert.alert("Error", "Invalid OTP. Please try again.");
    }
};

const OtpScreen = () => {
    const params = useLocalSearchParams();
    const createdPassword = params.createdPassword as string | undefined;
    const emailOrMobile = params.emailOrMobile as string | undefined;

    const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '']); 
    const otpInputRefs = useRef<Array<React.RefObject<TextInput>>>([]);
    otpInputRefs.current = otpDigits.map((_, i) => otpInputRefs.current[i] ?? createRef());

    useEffect(() => {
        otpInputRefs.current[0]?.current?.focus();
    }, []);

    const handleOtpChange = (text: string, index: number) => {
        const newOtpDigits = [...otpDigits];
        newOtpDigits[index] = text.replace(/[^0-9]/g, '');
        setOtpDigits(newOtpDigits);

        if (text && index < otpDigits.length - 1) {
            otpInputRefs.current[index + 1]?.current?.focus();
        }
        if (!text && index > 0 && otpDigits[index] === '') {
            otpInputRefs.current[index - 1]?.current?.focus();
        }
    };
    
    return (
        <KeyboardAvoidingView 
            style={styles.flexContainer}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <View style={styles.container}>
                <Text style={styles.header}>Verify Your Account</Text>
                
                <Text style={styles.subHeader}>
                    An OTP has been sent to your account. (Use 1234)
                </Text>

                <View style={styles.otpContainer}>
                    {otpDigits.map((digit, index) => (
                        <TextInput
                            key={index}
                            ref={otpInputRefs.current[index]}
                            style={styles.otpInput}
                            value={digit}
                            onChangeText={(text) => handleOtpChange(text, index)}
                            onKeyPress={({ nativeEvent }) => {
                                if (nativeEvent.key === 'Backspace' && otpDigits[index] === '' && index > 0) {
                                    otpInputRefs.current[index - 1]?.current?.focus();
                                }
                            }}
                            keyboardType="number-pad"
                            maxLength={1}
                            textAlign="center"
                            selectionColor="#FF6347"
                        />
                    ))}
                </View>

                <TouchableOpacity 
                    style={styles.verifyButton} 
                    onPress={() => handleVerifyOtp(otpDigits.join(''), createdPassword, emailOrMobile)}
                >
                    <Text style={styles.verifyButtonText}>VERIFY & CONTINUE</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.resendButton}>
                    <Text style={styles.resendButtonText}>Resend OTP</Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    flexContainer: { flex: 1 },
    container: {
        flexGrow: 1,
        padding: 20,
        backgroundColor: '#FF6347', 
        alignItems: 'center',
        paddingTop: 80, 
    },
    header: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
        color: 'white', 
    },
    subHeader: {
        fontSize: 16,
        color: 'white',
        textAlign: 'center',
        marginBottom: 40,
    },
    otpContainer: { 
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '80%', 
        marginBottom: 30,
    },
    otpInput: { 
        width: 50, 
        height: 50,
        borderColor: 'white',
        borderWidth: 2,
        borderRadius: 8,
        fontSize: 24,
        fontWeight: 'bold',
        color: 'black',
        backgroundColor: 'white',
        textAlign: 'center',
    },
    verifyButton: {
        width: '100%',
        backgroundColor: 'white', 
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 15, 
    },
    verifyButtonText: {
        color: 'black', 
        fontSize: 18,
        fontWeight: 'bold',
    },
    resendButton: {
        marginTop: 10,
        padding: 10,
    },
    resendButtonText: {
        color: 'white',
        fontSize: 16,
        textDecorationLine: 'underline',
    }
});

export default OtpScreen;