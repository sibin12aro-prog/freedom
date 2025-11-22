import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

// --- Type Definitions (Must match home.tsx) ---
interface Category {
    id: number;
    name: string;
    imageUri: string | null;
    isDynamic: boolean;
}

// Keys for AsyncStorage
const WRITING_CATEGORIES_KEY = 'writing_categories'; 
const VIDEOGRAPHY_CATEGORIES_KEY = 'videography_categories';
const PICTURE_CATEGORIES_KEY = 'picture_categories';

// Function to generate user-specific keys (Matches home.tsx)
const getKey = (userId: string, key: string) => `@${userId}_${key}`;

// Helper to determine the correct storage key based on type
const getStorageKey = (userId: string, type: string) => {
    let baseKey = '';
    if (type === 'writing') baseKey = WRITING_CATEGORIES_KEY;
    else if (type === 'videography') baseKey = VIDEOGRAPHY_CATEGORIES_KEY;
    else if (type === 'picture') baseKey = PICTURE_CATEGORIES_KEY;
    
    return getKey(userId, baseKey);
};


const AddCategoryScreen = () => {
    const params = useLocalSearchParams();
    
    const userId = params.userId as string;
    const categoryType = params.categoryType as 'writing' | 'videography' | 'picture';
    
    // List of ALL categories passed from home.tsx (5 fixed + any previous dynamic ones)
    const initialCategories: Category[] = JSON.parse(params.currentCategories as string || '[]');

    const [newCategoryName, setNewCategoryName] = useState('');
    const [newCategoryImageUri, setNewCategoryImageUri] = useState<string | null>(null);
    const [existingCategories] = useState<Category[]>(initialCategories); 

    // --- Handlers ---

    const handlePickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Required', 'We need camera roll permissions to upload a picture!');
            return;
        }
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3], 
            quality: 0.8,
        });

        if (!result.canceled) {
            setNewCategoryImageUri(result.assets[0].uri);
        }
    };

    const handleSaveNewCategory = async () => {
        const trimmedName = newCategoryName.trim();
        
        if (!trimmedName || !newCategoryImageUri) {
            Alert.alert('Missing Info', 'Please provide both a Category Name and an Image.');
            return;
        }
        if (!userId) { 
             Alert.alert('Error', 'User ID not found. Cannot save.');
             return;
        }

        // 1. Create the new category object
        const newCat: Category = {
            // Ensure ID is unique
            id: Math.max(...existingCategories.map(c => c.id), 0) + 1, 
            name: trimmedName,
            imageUri: newCategoryImageUri,
            isDynamic: false, 
        };

        // 2. Create the combined list of all categories
        const updatedCategories = [...existingCategories, newCat];
        
        // 3. Determine the storage key using the DYNAMIC userId
        const storageKey = getStorageKey(userId, categoryType);

        // 4. Save the new list to the user-specific storage key
        try {
            await AsyncStorage.setItem(storageKey, JSON.stringify(updatedCategories));
            Alert.alert('Success', `Category "${trimmedName}" saved!`);
            
            // Go back to the home screen
            router.back(); 

        } catch (e) {
            console.error("Failed to save new category for user:", userId, e);
            Alert.alert('Error', 'Failed to save category. Please try again.');
        }
    };

    const renderExistingCategory = (category: Category) => (
        <TouchableOpacity
            key={category.id}
            style={styles.categoryBox}
            onPress={() => console.log('Viewing/Editing Category:', category.name)}
        >
            {/* Display Image */}
            {category.imageUri ? (
                <Image source={{ uri: category.imageUri }} style={styles.categoryImage} />
            ) : (
                <View style={styles.imagePlaceholder}>
                    <Text style={styles.categoryTextPlaceholder}>{category.name[0]}</Text>
                </View>
            )}
            
            {/* Category Name Text overlay */}
            <Text style={styles.categoryText}>{category.name}</Text>

            {/* Edit Icon */}
            <TouchableOpacity
                style={styles.editIcon}
                onPress={() => console.log('Opening edit modal for:', category.name)}
            >
                <Ionicons name="create-outline" size={18} color="white" />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    // --- Component JSX ---
    return (
        <ScrollView style={styles.outerContainer} contentContainerStyle={styles.container}>
            <View style={styles.headerContainer}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>MY {categoryType ? categoryType.toUpperCase() : 'CATEGORIES'}</Text>
            </View>

            {/* List of Existing Categories (Scrollable) */}
            <View style={styles.existingCategoriesContainer}>
                {existingCategories.map(renderExistingCategory)}
            </View>

            {/* --- Create Next Category Section --- */}
            <Text style={styles.subTitle}>Create your next category</Text>
            
            <View style={styles.addBoxContainer}>
                
                {/* Upload Picture Area */}
                <TouchableOpacity 
                    style={styles.imagePicker} 
                    onPress={handlePickImage}
                >
                    {newCategoryImageUri ? (
                        <Image source={{ uri: newCategoryImageUri }} style={styles.imagePreview} />
                    ) : (
                        <>
                            <Ionicons name="image-outline" size={30} color="#999" />
                            <Text style={styles.imagePlaceholderText}>Upload Picture</Text>
                        </>
                    )}
                </TouchableOpacity>

                <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Category Name:</Text>
                    <TextInput
                        style={styles.textInput}
                        placeholder="e.g., Travel, Hobbies"
                        value={newCategoryName}
                        onChangeText={setNewCategoryName}
                    />
                    <TouchableOpacity
                        style={styles.saveButton}
                        onPress={handleSaveNewCategory}
                    >
                        <Text style={styles.saveButtonText}>SAVE NEW CATEGORY</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    );
};

// --- Styles ---
const styles = StyleSheet.create({
    outerContainer: { flex: 1, backgroundColor: '#FF6347' },
    container: { paddingTop: 40, paddingBottom: 50, alignItems: 'center' },
    headerContainer: { flexDirection: 'row', alignItems: 'center', width: '100%', paddingHorizontal: 20, marginBottom: 30 },
    backButton: { paddingRight: 15 },
    headerTitle: { fontSize: 24, fontWeight: 'bold', color: 'white' },
    subTitle: { fontSize: 18, fontWeight: 'bold', color: 'white', marginBottom: 15, alignSelf: 'flex-start', marginLeft: '10%', marginTop: 30 },
    existingCategoriesContainer: { flexDirection: 'row', flexWrap: 'wrap', width: '90%', justifyContent: 'space-around', paddingHorizontal: 5, marginBottom: 10 },
    categoryBox: { width: '30%', aspectRatio: 1, backgroundColor: 'white', borderRadius: 10, justifyContent: 'center', alignItems: 'center', elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, marginBottom: 15, position: 'relative', overflow: 'hidden' },
    categoryImage: { width: '100%', height: '100%', borderRadius: 10, position: 'absolute', top: 0, left: 0 },
    imagePlaceholder: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center', backgroundColor: '#eee', borderRadius: 10 },
    categoryText: { fontSize: 12, fontWeight: 'bold', color: 'white', textAlign: 'center', position: 'absolute', bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', width: '100%', paddingVertical: 3 },
    categoryTextPlaceholder: { fontSize: 30, fontWeight: 'bold', color: '#FF6347' },
    editIcon: { position: 'absolute', top: 5, right: 5, padding: 2 },
    addBoxContainer: { width: '80%', flexDirection: 'row', backgroundColor: 'white', borderRadius: 10, padding: 15, elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84 },
    imagePicker: { width: '40%', aspectRatio: 1, backgroundColor: '#f0f0f0', borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 15, overflow: 'hidden' },
    imagePreview: { width: '100%', height: '100%' },
    imagePlaceholderText: { fontSize: 12, color: '#777', marginTop: 5 },
    inputContainer: { flex: 1, justifyContent: 'space-between' },
    inputLabel: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 5 },
    textInput: { width: '100%', borderColor: '#ccc', borderWidth: 1, borderRadius: 5, padding: 10, marginBottom: 10 },
    saveButton: { backgroundColor: '#FF6347', borderRadius: 5, padding: 10, alignItems: 'center' },
    saveButtonText: { color: 'white', fontWeight: 'bold', fontSize: 14 }
});

export default AddCategoryScreen;