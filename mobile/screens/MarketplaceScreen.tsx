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
import { useStrings } from '../utils/i18n';
import { getAppLanguage } from '../utils/languageStore';
import { listingDescription, listingTitle, toGuideProduct } from '../utils/listingText';
import { askMinion, type GuideProduct } from '../utils/minionApi';
import { setMinionListings } from '../utils/minionStore';

const COLORS = {
  primary: '#005454',
  onPrimary: '#FFFFFF',
  primaryContainer: '#0D6E6E',
  onPrimaryContainer: '#FFFFFF',
  secondary: '#904D00',
  secondaryContainer: '#FD9839',
  onSecondaryContainer: '#693600',
  surface: '#F7FAF9',
  surfaceContainerLowest: '#FFFFFF',
  onSurface: '#181C1C',
  onSurfaceVariant: '#3E4948',
  outlineVariant: '#BEC9C8',
};

const CATEGORIES = [
  { key: 'mkCatAll', match: '' },
  { key: 'mkCatBrass', match: 'brass' },
  { key: 'mkCatHandloom', match: 'handloom' },
  { key: 'mkCatClay', match: 'clay' },
];

const SAMPLE_PRODUCTS = [
  {
    id: 'sample-1',
    titleKey: 'homeListing1',
    price: 1400,
    image_url:
      'https://lh3.googleusercontent.com/aida/ALJJyrBiVTYk_1nXjrrwKBwDm4fs9sMml0yZWZ-9QXn2vBgoxa2NY6v9RBB6rirco1qX5j6qfChnnr69DhgOdBjunWgaJ2BHGPnlSCx6dTDtjmPGmlvD1CdWOPF2v1K-WvRaiCbbiSZk0O570RiAbWFIBs922HvWlv3c35t1tlAtOOqq-GbTGIkzVr8PiZQ8OMcd4XMjO0NipLTI5HGlt2zgBhKEMX60yl7iEkbsqvXAZ3efXN4w7WWG3YQ1MxiOUDo',
  },
  {
    id: 'sample-2',
    titleKey: 'homeListing2',
    price: 650,
    image_url:
      'https://lh3.googleusercontent.com/aida/ALJJyrAwJkopkSV-I8aBl-cxSsoLyJdiTaf2SK0C_SN5xpyQ4lfEkv_Md4f9J2yX_aXEyDdK7G7akTSp6I5sl7J5eRRoCwiHrt0BC17-B8KP0ryjP61f2I22aGz09_dThCsVs0DbsdrGFfUcdtXSeg3fwaiTRrC8d58X5KC-CKOUEgw9EfWoAQZ9Kx66hc0gtCVN0Wwv3yz-KpCVvyRasIDnNXBSCqFp3vzmwjEtbzbLCVGrS6X9vCMhEUZgIA',
  },
  {
    id: 'sample-3',
    titleKey: 'homeListing3',
    price: 450,
    image_url:
      'https://lh3.googleusercontent.com/aida/ALJJyrB1UJs-XNUMGNCN59S-_SjtwBsIMlY-LqdUiTxZpV4q9vZ9sHCt7NIsQeWX2HBZnKLY2O7ttN-IW6dhi8QmxB6SVJbLDhXGiPpM28Jdfo_y6dz6PFQzgnCFzHkT9OiYZJwBIDk0l68O6riIVH-AEbil329shEGjkB07WJf5-4WR8Hf12cOJd-uyqvw2T7u1KoNplUePGsfm5Y25gBULL6yH2Kezw2jv1SiNUd-IMywfi52pFSVMZVWyYEB9rx8o',
  },
];

export default function MarketplaceScreen({ navigation, route }: any) {
  const isPreview = route?.params?.preview === true;
  const t = useStrings();
  const lang = getAppLanguage() || 'en';
  const [listings, setListings] = useState<any[]>(isPreview ? SAMPLE_PRODUCTS : []);
  const [isLoading, setIsLoading] = useState(!isPreview);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('mkCatAll');
  const [aiQuery, setAiQuery] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const itemTitle = (item: any) => (item.titleKey ? t[item.titleKey] : listingTitle(item, lang));
  const itemDescription = (item: any) =>
    item.titleKey ? '' : listingDescription(item, lang) || item.description || '';

  const fetchListings = useCallback(async () => {
    setLoadError(false);
    setIsLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/listings/all`);
      const data = await response.json();
      if (!response.ok) throw new Error('Could not load listings');
      setListings(data.listings || []);
    } catch (error) {
      console.error('Failed to fetch listings', error);
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isPreview) void fetchListings();
  }, [fetchListings, isPreview]);

  // Share the shop catalog with the Minion guide.
  useEffect(() => {
    setMinionListings(isPreview ? [] : listings);
    return () => setMinionListings([]);
  }, [listings, isPreview]);

  const handleBuy = (item: any) => {
    navigation?.navigate('ProductDetail', { product: item });
  };

  const activeCategory = CATEGORIES.find((c) => c.key === category) || CATEGORIES[0];

  const filtered = listings.filter((item) => {
    const text = `${itemTitle(item) || ''} ${item.title_local || ''} ${item.title || ''} ${(item.tags || []).join(' ')} ${item.description_en || ''} ${item.description_local || ''}`.toLowerCase();
    const matchQuery = !query.trim() || text.includes(query.trim().toLowerCase());
    const matchCategory = !activeCategory.match || text.includes(activeCategory.match);
    return matchQuery && matchCategory;
  });

  const askShop = async () => {
    if (aiBusy) return;
    const question = aiQuery.trim() || t.aiAskMk;
    setAiQuery('');
    setAiBusy(true);
    setAiAnswer('');
    const words = question
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 2);
    const match = listings.find((item) => {
      const text = `${item.title || ''} ${item.title_local || ''} ${(item.tags || []).join(' ')} ${item.description_en || ''} ${item.description_local || ''}`.toLowerCase();
      return words.some((w) => text.includes(w));
    });
    const catalog = listings
      .slice(0, 12)
      .map((item) => ({ ...toGuideProduct(item, lang), title: itemTitle(item) }))
      .filter(Boolean) as GuideProduct[];
    try {
      const reply = await askMinion({
        question,
        page: '/marketplace',
        language: lang,
        role: 'buyer',
        product: match ? { ...toGuideProduct(match, lang), title: itemTitle(match) } : undefined,
        catalog,
      });
      setAiAnswer(reply.answer);
    } catch {
      setAiAnswer(t.aiError);
    } finally {
      setAiBusy(false);
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => handleBuy(item)}
      activeOpacity={0.85}
      accessibilityLabel={`${t.mkBuy} ${itemTitle(item)}`}
    >
      <View style={styles.cardTop}>
        <Image
          source={{ uri: item.image_url || SAMPLE_PRODUCTS[0].image_url }}
          style={styles.cardImage}
        />
        <Text style={styles.cardTitle} numberOfLines={2}>
          {itemTitle(item)}
        </Text>
      </View>
      <View style={styles.cardBottom}>
        <Text style={styles.cardPrice}>₹ {item.price}</Text>
        <View style={styles.buyChip}>
          <Text style={styles.buyChipText}>{t.mkBuy}</Text>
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
            accessibilityLabel={t.navHome}
          >
            <MaterialIcons name="storefront" size={24} color={COLORS.onPrimary} />
          </TouchableOpacity>
          <Text style={styles.brandText}>{t.mkTitle}</Text>
        </View>
        <View style={styles.topActions}>
          <TouchableOpacity
            style={styles.iconButton}
            activeOpacity={0.7}
            accessibilityLabel={t.mkTitle}
            onPress={() => navigation?.navigate('ShoppingCart')}
          >
            <MaterialIcons name="shopping-cart" size={24} color={COLORS.onSurface} />
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>2</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.profileButton}
            activeOpacity={0.7}
            accessibilityLabel={t.pfTitle}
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
              placeholder={t.mkSearchPlaceholder}
              placeholderTextColor={COLORS.onSurfaceVariant}
              accessibilityLabel={t.mkSearchPlaceholder}
            />
          </View>
          <TouchableOpacity
            style={styles.micButton}
            activeOpacity={0.85}
            accessibilityLabel={t.mkSearchByVoice}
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
            const active = cat.key === category;
            return (
              <TouchableOpacity
                key={cat.key}
                style={[styles.pill, active && styles.pillActive]}
                onPress={() => setCategory(cat.key)}
                activeOpacity={0.85}
              >
                <Text style={[styles.pillText, active && styles.pillTextActive]}>{t[cat.key]}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Minion AI search */}
        <View style={styles.aiCard}>
          <View style={styles.aiHeader}>
            <MaterialIcons name="smart-toy" size={20} color={COLORS.primary} />
            <Text style={styles.aiTitle}>{t.aiTitle}</Text>
          </View>
          {aiBusy ? (
            <Text style={styles.aiThinking}>{t.aiThinking}</Text>
          ) : aiAnswer ? (
            <Text style={styles.aiAnswer}>{aiAnswer}</Text>
          ) : null}
          <View style={styles.aiRow}>
            <TextInput
              style={styles.aiInput}
              value={aiQuery}
              onChangeText={setAiQuery}
              onSubmitEditing={askShop}
              returnKeyType="send"
              placeholder={t.aiAskMk}
              placeholderTextColor={COLORS.onSurfaceVariant}
              accessibilityLabel={t.aiAskMk}
              editable={!aiBusy}
            />
            <TouchableOpacity
              style={[styles.aiButton, aiBusy && styles.aiButtonDisabled]}
              onPress={askShop}
              disabled={aiBusy}
              activeOpacity={0.85}
              accessibilityLabel={t.aiAsk}
            >
              <Text style={styles.aiButtonText}>{t.aiAsk}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {loadError && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{t.mkLoadErr}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => void fetchListings()}
              activeOpacity={0.85}
            >
              <Text style={styles.retryButtonText}>{t.mkRetry}</Text>
            </TouchableOpacity>
          </View>
        )}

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
              <Text style={styles.emptyText}>{t.mkEmpty}</Text>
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
  cartBadgeText: { fontSize: 12, fontFamily: 'FiraCode_500Medium', fontWeight: '700', color: COLORS.onPrimary },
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
    fontFamily: 'InstrumentSans_400Regular',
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
    backgroundColor: '#F1F4F3',
  },
  cardTitle: { fontSize: 14, lineHeight: 18, fontWeight: '700', color: COLORS.onSurface },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  cardPrice: { fontSize: 16, lineHeight: 22, fontFamily: 'FiraCode_500Medium', fontWeight: '600', color: COLORS.primary },
  buyChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
    backgroundColor: COLORS.primary,
  },
  buyChipText: { fontSize: 12, lineHeight: 16, letterSpacing: 0.2, fontWeight: '700', color: COLORS.onPrimary },
  emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: COLORS.onSurfaceVariant },
  aiCard: {
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 12,
    gap: 8,
  },
  aiHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  aiTitle: { fontSize: 15, fontWeight: '700', color: COLORS.onSurface },
  aiThinking: { fontSize: 13, color: COLORS.onSurfaceVariant },
  aiAnswer: { fontSize: 14, lineHeight: 20, color: COLORS.onSurfaceVariant },
  aiRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  aiInput: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    fontSize: 14,
    fontFamily: 'InstrumentSans_400Regular',
    color: COLORS.onSurface,
  },
  aiButton: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiButtonDisabled: { opacity: 0.5 },
  aiButtonText: { fontSize: 14, fontWeight: '700', color: COLORS.onPrimary },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#FFDAD6',
  },
  errorText: { flex: 1, fontSize: 14, color: '#93000A' },
  retryButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
  },
  retryButtonText: { fontSize: 13, fontWeight: '700', color: COLORS.onPrimary },
});
