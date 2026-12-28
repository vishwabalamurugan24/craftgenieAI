import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  TextInput,
  ScrollView,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { BACKEND_URL } from '../utils/config';

const COLORS = {
  primary: '#141558',
  onPrimary: '#FFFFFF',
  primaryContainer: '#2B2D6E',
  onPrimaryContainer: '#FFFFFF',
  secondary: '#A53C1A',
  secondaryContainer: '#FFDBD1',
  onSecondaryContainer: '#5E1600',
  surface: '#FFF8F3',
  surfaceContainerLowest: '#FFFFFF',
  onSurface: '#1F1B17',
  onSurfaceVariant: '#464650',
  outlineVariant: '#C7C5D2',
};

const CATEGORIES = ['All Crafts', 'Brass & Metal', 'Handloom', 'Clay & Wood'];

const SAMPLE_PRODUCTS = [
  {
    id: 'sample-1',
    title: 'Banarasi Silk Stole',
    price: 1400,
    image_url:
      'https://lh3.googleusercontent.com/aida/ALJJyrBiVTYk_1nXjrrwKBwDm4fs9sMml0yZWZ-9QXn2vBgoxa2NY6v9RBB6rirco1qX5j6qfChnnr69DhgOdBjunWgaJ2BHGPnlSCx6dTDtjmPGmlvD1CdWOPF2v1K-WvRaiCbbiSZk0O570RiAbWFIBs922HvWlv3c35t1tlAtOOqq-GbTGIkzVr8PiZQ8OMcd4XMjO0NipLTI5HGlt2zgBhKEMX60yl7iEkbsqvXAZ3efXN4w7WWG3YQ1MxiOUDo',
  },
  {
    id: 'sample-2',
    title: 'Kondapalli Toy Elephant',
    price: 650,
    image_url:
      'https://lh3.googleusercontent.com/aida/ALJJyrAwJkopkSV-I8aBl-cxSsoLyJdiTaf2SK0C_SN5xpyQ4lfEkv_Md4f9J2yX_aXEyDdK7G7akTSp6I5sl7J5eRRoCwiHrt0BC17-B8KP0ryjP61f2I22aGz09_dThCsVs0DbsdrGFfUcdtXSeg3fwaiTRrC8d58X5KC-CKOUEgw9EfWoAQZ9Kx66hc0gtCVN0Wwv3yz-KpCVvyRasIDnNXBSCqFp3vzmwjEtbzbLCVGrS6X9vCMhEUZgIA',
  },
  {
    id: 'sample-3',
    title: 'Terracotta Diya Set',
    price: 450,
    image_url:
      'https://lh3.googleusercontent.com/aida/ALJJyrB1UJs-XNUMGNCN59S-_SjtwBsIMlY-LqdUiTxZpV4q9vZ9sHCt7NIsQeWX2HBZnKLY2O7ttN-IW6dhi8QmxB6SVJbLDhXGiPpM28Jdfo_y6dz6PFQzgnCFzHkT9OiYZJwBIDk0l68O6riIVH-AEbil329shEGjkB07WJf5-4WR8Hf12cOJd-uyqvw2T7u1KoNplUePGsfm5Y25gBULL6yH2Kezw2jv1SiNUd-IMywfi52pFSVMZVWyYEB9rx8o',
  },
];

export default function MarketplaceScreen({ navigation, route }: any) {
  const isPreview = route?.params?.preview === true;
  const [listings, setListings] = useState<any[]>(isPreview ? SAMPLE_PRODUCTS : []);
  const [isLoading, setIsLoading] = useState(!isPreview);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All Crafts');

  const fetchListings = useCallback(async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/listings/all`);
      const data = await response.json();
      if (response.ok) {
        setListings(data.listings || []);
      }
    } catch (error) {
      console.error('Failed to fetch listings', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isPreview) void fetchListings();
  }, [fetchListings, isPreview]);

  const handleBuy = (item: any) => {
    navigation?.navigate('ProductDetail', { product: item, t: route?.params?.t });
  };

  const filtered = listings.filter((item) => {
    const text = `${item.title || ''} ${(item.tags || []).join(' ')}`.toLowerCase();
    const matchQuery = !query.trim() || text.includes(query.trim().toLowerCase());
    const matchCategory =
      category === 'All Crafts' ||
      text.includes(category.split(' ')[0].toLowerCase());
    return matchQuery && matchCategory;
  });

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => handleBuy(item)}
      activeOpacity={0.85}
      accessibilityLabel={`Buy ${item.title}`}
    >
      <View style={styles.cardTop}>
        <Image
          source={{ uri: item.image_url || SAMPLE_PRODUCTS[0].image_url }}
          style={styles.cardImage}
        />
        <Text style={styles.cardTitle} numberOfLines={2}>
          {item.title}
        </Text>
      </View>
      <View style={styles.cardBottom}>
        <Text style={styles.cardPrice}>₹ {item.price}</Text>
        <View style={styles.buyChip}>
          <Text style={styles.buyChipText}>Buy</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <View style={styles.brand}>
          <TouchableOpacity
            style={styles.brandIcon}
            onPress={() => navigation?.navigate('Home')}
            activeOpacity={0.85}
            accessibilityLabel="Switch to Seller Home"
          >
            <MaterialIcons name="storefront" size={24} color={COLORS.onPrimary} />
          </TouchableOpacity>
          <Text style={styles.brandText}>Craft Store</Text>
        </View>
        <View style={styles.topActions}>
          <TouchableOpacity
            style={styles.iconButton}
            activeOpacity={0.7}
            accessibilityLabel="View Shopping Cart"
            onPress={() => navigation?.navigate('ShoppingCart', { t: route?.params?.t })}
          >
            <MaterialIcons name="shopping-cart" size={24} color={COLORS.onSurface} />
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>2</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.profileButton}
            activeOpacity={0.7}
            accessibilityLabel="Profile"
          >
            <MaterialIcons name="person" size={24} color={COLORS.onPrimaryContainer} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.main}>
        {/* Search bar */}
        <View style={styles.searchRow}>
          <View style={styles.searchWrap}>
            <MaterialIcons
              name="search"
              size={24}
              color={COLORS.onSurfaceVariant}
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              value={query}
              onChangeText={setQuery}
              placeholder="Search brass, silk, pottery..."
              placeholderTextColor={COLORS.onSurfaceVariant}
              accessibilityLabel="Search crafts"
            />
          </View>
          <TouchableOpacity
            style={styles.micButton}
            activeOpacity={0.85}
            accessibilityLabel="Search by voice"
          >
            <MaterialIcons name="mic" size={24} color={COLORS.onSecondaryContainer} />
          </TouchableOpacity>
        </View>

        {/* Category pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillRow}
          accessibilityRole="tablist"
        >
          {CATEGORIES.map((cat) => {
            const active = cat === category;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.pill, active && styles.pillActive]}
                onPress={() => setCategory(cat)}
                activeOpacity={0.85}
              >
                <Text style={[styles.pillText, active && styles.pillTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Product grid */}
        {isLoading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderItem}
            numColumns={2}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <Text style={styles.emptyText}>No products listed yet.</Text>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineVariant,
    backgroundColor: COLORS.surface,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: { fontSize: 20, fontWeight: '700', color: COLORS.onSurface },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: { fontSize: 12, fontWeight: '700', color: COLORS.onPrimary },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  main: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 16,
  },
  mainScroll: {
    paddingBottom: 112,
  },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchWrap: { flex: 1, justifyContent: 'center' },
  searchIcon: { position: 'absolute', left: 12, zIndex: 1 },
  searchInput: {
    minHeight: 56,
    paddingLeft: 40,
    paddingRight: 16,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: COLORS.outlineVariant,
    fontSize: 16,
    fontFamily: 'Lato_400Regular',
    color: COLORS.onSurface,
  },
  micButton: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: COLORS.secondaryContainer,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillRow: { gap: 4, paddingBottom: 4 },
  pill: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 9999,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: { backgroundColor: COLORS.primary, borderWidth: 0 },
  pillText: { fontSize: 14, lineHeight: 18, letterSpacing: 0.1, fontWeight: '700', color: COLORS.onSurface },
  pillTextActive: { color: COLORS.onPrimary },
  listContent: { paddingBottom: 112 },
  row: { gap: 8 },
  card: {
    flex: 1,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderRadius: 12,
    padding: 8,
    gap: 8,
    justifyContent: 'space-between',
  },
  cardTop: { gap: 4 },
  cardImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 8,
    backgroundColor: '#FBF2EA',
  },
  cardTitle: { fontSize: 14, lineHeight: 18, fontWeight: '700', color: COLORS.onSurface },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  cardPrice: { fontSize: 16, lineHeight: 22, fontWeight: '600', color: COLORS.primary },
  buyChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
    backgroundColor: COLORS.primary,
  },
  buyChipText: { fontSize: 12, lineHeight: 16, letterSpacing: 0.2, fontWeight: '700', color: COLORS.onPrimary },
  emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: COLORS.onSurfaceVariant },
});
