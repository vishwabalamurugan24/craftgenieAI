import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { TRANSLATIONS } from '../utils/translations';
import { BACKEND_URL } from '../utils/config';

export default function MarketplaceScreen({ navigation, route }: any) {
  const t = route.params?.t || TRANSLATIONS.en;
  const [listings, setListings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/listings/all`);
      const data = await response.json();
      if (response.ok) {
        setListings(data.listings);
      }
    } catch (error) {
      console.error("Failed to fetch listings", error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.card}>
      <Image source={{ uri: item.image_url }} style={styles.cardImage} />
      <View style={styles.cardContent}>
        <Text style={styles.cardPrice}>₹ {item.price}</Text>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {item.title}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Discover Handcrafts</Text>
        <Text style={styles.headerSubtitle}>Support local artisans</Text>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color="#8B4513" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={listings}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No products listed yet.</Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fdf8f0' },
  header: { padding: 24, alignItems: 'center', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e8d5b7' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#8B4513' },
  headerSubtitle: { fontSize: 14, color: '#666', marginTop: 4 },
  listContent: { padding: 16 },
  row: { justifyContent: 'space-between', marginBottom: 16 },
  card: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e8d5b7',
    elevation: 2,
  },
  cardImage: { width: '100%', aspectRatio: 1, backgroundColor: '#f0f0f0' },
  cardContent: { padding: 12 },
  cardPrice: { fontSize: 18, fontWeight: 'bold', color: '#2e7d32', marginBottom: 4 },
  cardTitle: { fontSize: 14, color: '#333' },
  emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#666' },
});