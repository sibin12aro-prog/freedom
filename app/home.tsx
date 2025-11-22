import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

// Define the structure for a category item
interface Category {
    id: number;
    name: string;
    imageUri: string | null;
    isDynamic: boolean;
}

// ====================================================================
// CRITICAL SESSION MANAGEMENT KEYS
// ====================================================================
const CURRENT_USER_SESSION_KEY = '@current_user_id'; 

// Function to fetch the ID of the person currently logged in
const getActiveUserId = async (): Promise<string | null> => {
    return await AsyncStorage.getItem(CURRENT_USER_SESSION_KEY);
};

// Function to generate user-specific keys (e.g., @9876543210_user_name)
const getKey = (userId: string, key: string) => `@${userId}_${key}`;

// Keys for AsyncStorage
const USER_NAME_KEY = 'user_name';
const ABOUT_ME_KEY = 'about_me';
const PROFILE_IMAGE_KEY = 'profile_image';
const WRITING_CATEGORIES_KEY = 'writing_categories';
const VIDEOGRAPHY_CATEGORIES_KEY = 'videography_categories';
const PICTURE_CATEGORIES_KEY = 'picture_categories';


const HomeScreen = () => {
    // --- State ---
    const [activeUserId, setActiveUserId] = useState<string | null>(null); 
    const [name, setName] = useState<string | null>(null);
    const [aboutMe, setAboutMe] = useState<string | null>(null);
    const [profileImageUri, setProfileImageUri] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [postsCount] = useState<number>(4); // Displayed posts count
    
    // Modals
    const [isAboutMeModalVisible, setAboutMeModalVisible] = useState<boolean>(false);
    const [tempAboutMe, setTempAboutMe] = useState<string>('');
    
    // --- Category Defaults (Base 5 Categories + 1 Dynamic Add Box) ---
    const getCategoryDefaults = (idStart: number, names: string[]): Category[] => [
        ...names.map((name, index) => ({ id: idStart + index, name, imageUri: null, isDynamic: false })),
        { id: idStart + names.length, name: '', imageUri: null, isDynamic: true } // Dynamic Add Box (+)
    ];

    const defaultWritingCategories = getCategoryDefaults(1, ['Poetry', 'Fiction', 'Essays', 'Politics', 'Science']);
    const defaultVideographyCategories = getCategoryDefaults(101, ['Vlogs', 'Short Films', 'Tutorials', 'Travel', 'Reviews']);
    const defaultPictureCategories = getCategoryDefaults(201, ['Portraits', 'Landscapes', 'Street', 'Abstract', 'Events']);

    const [writingCategories, setWritingCategories] = useState<Category[]>(defaultWritingCategories);
    const [videographyCategories, setVideographyCategories] = useState<Category[]>(defaultVideographyCategories);
    const [pictureCategories, setPictureCategories] = useState<Category[]>(defaultPictureCategories);


    // --- Data Loading and Saving Functions ---

    useEffect(() => {
        const loadAllUserData = async () => {
            setIsLoading(true);
            
            // 1. Get the ID of the current session user
            const userId = await getActiveUserId();
            
            if (!userId) {
                // If no user ID is found, redirect to login screen
                router.replace('/login'); 
                return;
            }
            
            setActiveUserId(userId);

            try {
                // 2. Load all data using the retrieved userId
                const load = async (key: string) => await AsyncStorage.getItem(getKey(userId, key));
                
                setName(await load(USER_NAME_KEY) || 'Enter Your Name');
                setAboutMe(await load(ABOUT_ME_KEY) || 'Tell us about yourself...');
                setProfileImageUri(await load(PROFILE_IMAGE_KEY));

                const loadCategories = async (key: string, defaults: Category[], setState: React.Dispatch<React.SetStateAction<Category[]>>) => {
                    const storedData = await load(key);
                    
                    if (storedData) {
                        const loadedCats: Category[] = JSON.parse(storedData);
                        
                        // Add the dynamic '+' box back to the end of the loaded list for display
                        const dynamicBox = defaults.find(c => c.isDynamic)!;
                        setState([...loadedCats, dynamicBox]);
                    } else {
                        setState(defaults);
                    }
                };

                await loadCategories(WRITING_CATEGORIES_KEY, defaultWritingCategories, setWritingCategories);
                await loadCategories(VIDEOGRAPHY_CATEGORIES_KEY, defaultVideographyCategories, setVideographyCategories);
                await loadCategories(PICTURE_CATEGORIES_KEY, defaultPictureCategories, setPictureCategories);

            } catch (e) {
                console.error("Failed to load user data from storage", e);
            } finally {
                setIsLoading(false);
            }
        };
        // This should run on mount/focus to check the session
        loadAllUserData(); 
    }, []); 

    const saveName = async (newName: string) => {
        if (!activeUserId) return;
        setName(newName);
        try {
            await AsyncStorage.setItem(getKey(activeUserId, USER_NAME_KEY), newName);
        } catch (e) {
            console.error("Failed to save name to storage", e);
        }
    };
    
    const handleSaveAboutMe = async () => {
        if (!activeUserId) return;
        setAboutMe(tempAboutMe);
        try {
            await AsyncStorage.setItem(getKey(activeUserId, ABOUT_ME_KEY), tempAboutMe);
        } catch (e) {
            console.error("Failed to save about me to storage", e);
        }
        setAboutMeModalVisible(false);
    };

    const handleOpenAboutMe = () => {
        setTempAboutMe(aboutMe || '');
        setAboutMeModalVisible(true);
    };

    const handleUploadProfilePicture = () => {
        Alert.alert('Upload Photo', 'Upload functionality needs to be implemented here. Remember to save the URI to AsyncStorage using the activeUserId.');
        // Example: saveProfileImageUri(newUri);
    };

    const handleLogout = async () => {
        Alert.alert(
            "Logout", 
            "Are you sure you want to log out? Your session will be cleared.",
            [
                { text: "Cancel", style: "cancel" },
                { 
                    text: "Logout", 
                    onPress: async () => {
                        // CRITICAL: Remove the session ID, forcing the app to treat the user as logged out
                        await AsyncStorage.removeItem(CURRENT_USER_SESSION_KEY);
                        router.replace('/login'); 
                    },
                    style: "destructive"
                }
            ]
        );
    };
    
    // --- Category Navigation Handler ---
    
    const handleCategoryPress = (category: Category, currentCategoryList: Category[], type: 'writing' | 'videography' | 'picture') => {
        if (!activeUserId) return;

        if (category.isDynamic) {
            // Filter out the dynamic '+' box before passing the list for saving
            const categoriesWithoutDynamic = currentCategoryList.filter(c => !c.isDynamic);
            
            router.push({
                pathname: 'add-category',
                params: { 
                    currentCategories: JSON.stringify(categoriesWithoutDynamic), // Pass ALL existing categories for this user
                    categoryType: type,
                    userId: activeUserId // Pass the dynamic user ID
                } 
            });
        } else {
            // Navigate to category detail page
            router.push({
                pathname: 'category-detail',
                params: { categoryName: category.name }
            });
        }
    };
    
    const openEditModal = (category: Category, type: 'writing' | 'videography' | 'picture') => {
        Alert.alert('Edit Feature', `Opening edit modal for: ${category.name}.`);
    };
    
    const renderCategorySection = (title: string, categories: Category[], type: 'writing' | 'videography' | 'picture') => (
        <>
            <Text style={[styles.sectionTitleLeft, { marginTop: title === "MY WRITINGS" ? 0 : 30 }]}>{title}</Text>
            <View style={styles.categoriesContainer}>
                {categories.map(cat => (
                    <TouchableOpacity
                        key={cat.id}
                        style={styles.categoryBox}
                        onPress={() => handleCategoryPress(cat, categories, type)} 
                    >
                        {/* Image or Add Icon */}
                        {cat.imageUri ? (
                            <Image source={{ uri: cat.imageUri }} style={styles.categoryImage} />
                        ) : cat.isDynamic ? (
                            <Ionicons name="add-circle" size={40} color="lightgray" />
                        ) : (
                            <Text style={styles.categoryTextPlaceholder}>{cat.name[0]}</Text> 
                        )}
                        
                        {/* Category Name Text overlay for non-dynamic boxes */}
                        {!cat.isDynamic && (
                            <Text style={styles.categoryText}>{cat.name}</Text>
                        )}

                        {/* Edit Icon for all non-dynamic boxes */}
                        {!cat.isDynamic && (
                            <TouchableOpacity
                                style={styles.editIcon}
                                onPress={() => openEditModal(cat, type)}
                            >
                                <Ionicons name="create-outline" size={18} color="white" />
                            </TouchableOpacity>
                        )}
                    </TouchableOpacity>
                ))}
            </View>
        </>
    );


    // --- Component JSX ---
    if (isLoading || !activeUserId) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#FFF" />
                <Text style={styles.loadingText}>Loading Profile...</Text>
            </View>
        );
    }
    
    return (
        <ScrollView style={styles.outerContainer} contentContainerStyle={styles.container}>
            
            <View style={styles.headerContainer}>
                <Text style={styles.profileHeader}>Profile</Text>
                {/* Logout Button */}
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                     <Ionicons name="log-out-outline" size={24} color="white" />
                </TouchableOpacity>
            </View>

            {/* Profile Picture Upload Box */}
            <TouchableOpacity 
                style={styles.pictureBox}
                onPress={handleUploadProfilePicture}
            >
                {profileImageUri ? (
                    <Image source={{ uri: profileImageUri }} style={styles.profileImage} />
                ) : (
                    <Ionicons name="camera-outline" size={40} color="#ccc" />
                )}
            </TouchableOpacity>

            {/* Editable Name and Dynamic Post Count Section */}
            <View style={styles.profileDetails}>
                <TextInput
                    style={styles.profileNameInput}
                    value={name ?? ''} 
                    onChangeText={saveName}
                    placeholder="Enter Your Name" 
                    placeholderTextColor="#f0f0f0"
                />
                <Text style={styles.postsText}>{postsCount} Posts</Text>
            </View>

            {/* About Me Box (Editable) */}
            <Text style={styles.sectionTitleLeft}>ABOUT ME</Text>
            <TouchableOpacity 
                style={styles.aboutMeBox}
                onPress={handleOpenAboutMe}
            >
                <Text style={styles.aboutMeText} numberOfLines={3}>{aboutMe || 'Tell us about yourself...'}</Text>
            </TouchableOpacity>
            
            {/* Render Category Sections */}
            {renderCategorySection("MY WRITINGS", writingCategories, 'writing')}
            {renderCategorySection("MY VIDEOGRAPHY", videographyCategories, 'videography')}
            {renderCategorySection("MY PICTURES", pictureCategories, 'picture')} 

            {/* ABOUT ME MODAL */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={isAboutMeModalVisible}
                onRequestClose={() => setAboutMeModalVisible(false)}
            >
                <Pressable style={styles.centeredView} onPress={() => setAboutMeModalVisible(false)}>
                    <Pressable style={styles.modalView} onPress={(event) => event.stopPropagation()}>
                        <Text style={styles.modalTitle}>Edit About Me</Text>
                        <TextInput
                            style={styles.modalTextInput}
                            multiline
                            placeholder="Tell us something about yourself..."
                            value={tempAboutMe}
                            onChangeText={setTempAboutMe}
                        />
                        <TouchableOpacity
                            style={[styles.modalButton, styles.buttonSave]}
                            onPress={handleSaveAboutMe}
                        >
                            <Text style={styles.textStyle}>Save Changes</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.modalButton, styles.buttonClose]}
                            onPress={() => setAboutMeModalVisible(false)}
                        >
                            <Text style={styles.textStyle}>Cancel</Text>
                        </TouchableOpacity>
                    </Pressable>
                </Pressable>
            </Modal>
        </ScrollView>
    );
};

// --- Styles ---
const styles = StyleSheet.create({
    outerContainer: { flex: 1, backgroundColor: '#FF6347' },
    container: { alignItems: 'center', paddingTop: 40, paddingBottom: 50 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FF6347' },
    loadingText: { color: 'white', marginTop: 10, fontSize: 18 },
    headerContainer: { flexDirection: 'row', width: '100%', justifyContent: 'center', alignItems: 'center', marginBottom: 30, paddingHorizontal: 20 },
    profileHeader: { fontSize: 32, fontWeight: 'bold', color: 'white', flex: 1, textAlign: 'center' },
    logoutButton: { position: 'absolute', right: 20, top: 0, padding: 5 },
    pictureBox: { width: 120, height: 120, borderRadius: 60, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#ddd', marginBottom: 10, alignSelf: 'center', overflow: 'hidden' },
    profileImage: { width: '100%', height: '100%' },
    profileDetails: { marginBottom: 30, alignItems: 'center' },
    profileNameInput: { fontSize: 20, fontWeight: 'bold', color: 'white', marginBottom: 5, borderBottomWidth: 1, borderBottomColor: 'white', paddingHorizontal: 10, minWidth: 150, textAlign: 'center' },
    postsText: { fontSize: 14, color: '#f0f0f0' },
    sectionTitleLeft: { fontSize: 18, fontWeight: 'bold', color: 'white', marginBottom: 10, alignSelf: 'flex-start', marginLeft: '10%' },
    aboutMeBox: { width: '80%', backgroundColor: 'white', borderRadius: 8, padding: 15, minHeight: 80, justifyContent: 'flex-start', alignItems: 'flex-start', borderWidth: 1, borderColor: '#ccc', marginBottom: 30 },
    aboutMeText: { fontSize: 14, color: '#333' },
    categoriesContainer: { flexDirection: 'row', flexWrap: 'wrap', width: '90%', justifyContent: 'space-around', paddingHorizontal: 5 },
    categoryBox: { width: '30%', aspectRatio: 1, backgroundColor: 'white', borderRadius: 10, justifyContent: 'center', alignItems: 'center', elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, marginBottom: 15, position: 'relative', overflow: 'hidden' },
    categoryImage: { width: '100%', height: '100%', borderRadius: 10, position: 'absolute', top: 0, left: 0 },
    categoryText: { fontSize: 12, fontWeight: 'bold', color: 'white', textAlign: 'center', position: 'absolute', bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', width: '100%', paddingVertical: 3 },
    categoryTextPlaceholder: { fontSize: 30, fontWeight: 'bold', color: '#FF6347' },
    editIcon: { position: 'absolute', top: 5, right: 5, padding: 2 },
    centeredView: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: 'rgba(0, 0, 0, 0.5)' },
    modalView: { margin: 20, backgroundColor: "white", borderRadius: 20, padding: 35, alignItems: "center", width: '85%' },
    modalTitle: { marginBottom: 15, textAlign: "center", fontSize: 20, fontWeight: 'bold', color: '#333' },
    modalTextInput: { width: '100%', minHeight: 40, borderColor: '#ccc', borderWidth: 1, borderRadius: 8, padding: 10, marginBottom: 10, textAlignVertical: 'top', color: '#333' },
    modalButton: { borderRadius: 8, padding: 10, elevation: 2, width: '100%', marginBottom: 10, alignItems: 'center' },
    buttonSave: { backgroundColor: '#FF6347' },
    buttonClose: { backgroundColor: '#A0A0A0' },
    textStyle: { color: "white", fontWeight: "bold", textAlign: "center" }
});

export default HomeScreen;