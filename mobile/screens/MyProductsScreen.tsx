import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';

import { BACKEND_URL } from '../utils/config';
import { buildListingText } from '../utils/listingText';
import { TRANSLATIONS } from '../utils/translations';

type Listing = {
  id: string;
  title: string;
  price: number;
  description_en: string;
  description_hi?: string;
  image_url?: string;
  tags?: string[];
  status?: string;
};

export default function MyProductsScreen({ route }: any) {
  const t = route.params?.t || TRANSLATIONS.en;
  const [products, setProducts] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      const [drafts, active] = await Promise.all([
        fetch(`${BACKEND_URL}/api/listings/drafts`).then((r) => (r.ok ? r.json() : { listings: [] })),
        fetch(`${BACKEND_URL}/api/listings/all`).then((r) => (r.ok ? r.json() : { listings: [] })),
      ]);
      setProducts([...(drafts.listings || []), ...(active.listings || [])]);
    } catch (error) {
      console.error(error);
      Alert.alert('Network Error', 'Could not load your products.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const copyText = async (item: Listing) => {
    await Clipboard.setStringAsync(
      buildListingText({
        title: item.title,
        description_en: item.description_en,
        description_hi: item.description_hi,
        price: item.price,
        tags: item.tags,
      })
    );
    Alert.alert('Copied', 'Paste this text into eSARAS or Indiahandmade.');
  };

  const publish = async (item: Listing) => {
    try {
      setBusyId(item.id);
      const response = await fetch(`${BACKEND_URL}/api/listings/${item.id}/publish`, { method: 'POST' });
      if (!response.ok) {
        let message = 'Could not publish.';
        try {
          const error = await response.json();
          message = error.detail || message;
        } catch (e) {
          // ignore
        }
        Alert.alert('Publish failed', message);
        return;
      }
      await fetchProducts();
    } catch (error) {
      Alert.alert('Network Error', 'Could not connect to the server.');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#8B4513" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>My Shop</Text>
      {products.length === 0 ? (
        <Text style={styles.empty}>No products listed yet.</Text>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            const isDraft = item.status === 'draft';
            return (
              <View style={styles.card}>
                {item.image_url && <Image source={{ uri: item.image_url }} style={styles.image} />}
                <View style={styles.info}>
                  <View style={styles.titleRow}>
                    <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                    <View style={[styles.badge, isDraft ? styles.badgeDraft : styles.badgeLive]}>
                      <Text style={styles.badgeText}>{isDraft ? 'DRAFT' : 'LIVE'}</Text>
                    </View>
                  </View>
                  <Text style={styles.price}>₹ {item.price}</Text>
                  <Text style={styles.desc} numberOfLines={2}>{item.description_en}</Text>

                  <View style={styles.actions}>
                    <TouchableOpacity style={styles.smallButton} onPress={() => copyText(item)}>
                      <Text style={styles.smallButtonText}>{t.copyText}</Text>
                    </TouchableOpacity>
                    {isDraft && (
                      <TouchableOpacity
                        style={[styles.smallButton, styles.publishButton]}
                        onPress={() => publish(item)}
                        disabled={busyId === item.id}
                      >
                        {busyId === item.id ? (
                          <ActivityIndicator color="#fff" size="small" />
                        ) : (
                          <Text style={[styles.smallButtonText, styles.publishText]}>Publish</Text>
                        )}
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fdf8f0', padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { fontSize: 28, fontWeight: 'bold', color: '#8B4513', marginTop: 20, marginBottom: 20, textAlign: 'center' },
  empty: { textAlign: 'center', color: '#666', marginTop: 40, fontSize: 16 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: '#e8d5b7' },
  image: { width: '100%', height: 160, borderRadius: 8, backgroundColor: '#eee', marginBottom: 10 },
  info: { justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 17, fontWeight: 'bold', color: '#333', flex: 1, marginRight: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeDraft: { backgroundColor: '#f0dfc0' },
  badgeLive: { backgroundColor: '#d7f0d9' },
  badgeText: { fontSize: 11, fontWeight: '700', color: '#5a4a2f' },
  price: { fontSize: 16, fontWeight: 'bold', color: '#2e7d32', marginVertical: 4 },
  desc: { fontSize: 12, color: '#666' },
  actions: { flexDirection: 'row', marginTop: 10, gap: 10 },
  smallButton: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#8B4513' },
  smallButtonText: { color: '#8B4513', fontWeight: '700' },
  publishButton: { backgroundColor: '#2e7d32', borderColor: '#2e7d32' },
  publishText: { color: '#fff' },
});
