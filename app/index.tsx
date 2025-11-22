import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const LandingScreen = () => {
    const router = useRouter(); 

    const handleUnlockPress = () => {
        router.push('/login'); 
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>FREEDOM</Text>
            
            <TouchableOpacity 
                style={styles.button}
                onPress={handleUnlockPress}
            >
                <Text style={styles.buttonText}>UNLOCK YOURSELF</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FF6347', 
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontSize: 48,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 50,
    },
    button: {
        backgroundColor: 'white',
        paddingVertical: 15,
        paddingHorizontal: 40,
        borderRadius: 8,
    },
    buttonText: {
        color: '#FF6347',
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default LandingScreen;