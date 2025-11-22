import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const CategoryDetailScreen = () => {
  const params = useLocalSearchParams();
  const categoryName = params.categoryName || 'Category Detail';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{categoryName}</Text>
      </View>
      
      <View style={styles.content}>
        <Text style={styles.contentText}>This is the detail page for the category: {categoryName}.</Text>
        <Text style={styles.contentText}>Here you would list all the posts under this topic.</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FF6347',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50, 
    paddingHorizontal: 10,
    paddingBottom: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.2)', 
  },
  backButton: {
    padding: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginLeft: 10,
  },
  content: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentText: {
    fontSize: 18,
    color: 'white',
    textAlign: 'center',
    marginBottom: 10,
  }
});

export default CategoryDetailScreen;