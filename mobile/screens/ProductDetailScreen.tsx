import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { supabase } from '../utils/supabase';
import { useStrings } from '../utils/i18n';
import { getAppLanguage } from '../utils/languageStore';
import { BACKEND_URL } from '../utils/config';
import { listingDescription, listingTitle, toGuideProduct } from '../utils/listingText';
import { askMinion } from '../utils/minionApi';
import { setMinionProduct } from '../utils/minionStore';

const COLORS = {
  primary: '#005454',
  onPrimary: '#FFFFFF',
  secondaryContainer: '#FD9839',
  onSecondaryContainer: '#693600',
  surface: '#F7FAF9',
  surfaceContainerLow: '#F1F4F3',
  surfaceContainerLowest: '#FFFFFF',
  onSurface: '#181C1C',
  onSurfaceVariant: '#3E4948',
  outlineVariant: '#BEC9C8',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',
};

const FALLBACK_PRODUCT = {
  id: 'sample-1',
  titleKey: 'homeListing1',
  price: 1400,
  image_url: '',
  language: 'en',
};

export default function ProductDetailScreen({ navigation, route }: any) {
  const t = useStrings();
  const lang = getAppLanguage() || 'en';
  const routeProduct = route?.params?.product || null;
  const isRealListing = !!(routeProduct && routeProduct.id && routeProduct.id !== 'sample-1');
  const [product, setProduct] = useState<any>(routeProduct || FALLBACK_PRODUCT);
  const [loading, setLoading] = useState(isRealListing);
  const [loadError, setLoadError] = useState(false);
  const [aiAnswer, setAiAnswer] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [aiFallback, setAiFallback] = useState(false);
  const [lastQuestion, setLastQuestion] = useState('Explain this product');

  const loadProduct = useCallback(async () => {
    if (!isRealListing) return;
    setLoading(true);
    setLoadError(false);
    try {
      const response = await fetch(`${BACKEND_URL}/api/listings/${routeProduct.id}`);
      if (!response.ok) throw new Error('Could not load listing');
      const data = await response.json();
      if (data?.listing) setProduct(data.listing);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [isRealListing, routeProduct?.id]);

  useEffect(() => {
    void loadProduct();
  }, [loadProduct]);

  // Give the Minion guide the product the buyer is looking at.
  useEffect(() => {
    setMinionProduct(product);
    return () => setMinionProduct(null);
  }, [product]);

  // Explain the product when the page opens, in the buyer's language.
  useEffect(() => {
    let alive = true;
    setAiAnswer('');
    setAiBusy(true);
    setAiFallback(false);
    askMinion({
      question: 'Explain this product',
      page: '/product',
      language: lang,
      role: 'buyer',
      product: toGuideProduct(product, lang),
    })
      .then((reply) => {
        if (!alive) return;
        setAiAnswer(reply.answer);
        setAiFallback(reply.fallback);
      })
      .catch(() => {
        if (!alive) return;
        setAiAnswer(t.aiError);
        setAiFallback(true);
      })
      .finally(() => {
        if (alive) setAiBusy(false);
      });
    return () => {
      alive = false;
    };
  }, [product?.id, product?.title, lang, t.aiError]);

  const askProduct = async (retryQuestion?: string) => {
    if (!product || aiBusy) return;
    const question = (retryQuestion || aiQuery).trim() || lastQuestion;
    setAiQuery('');
    setLastQuestion(question);
    setAiBusy(true);
    setAiAnswer('');
    setAiFallback(false);
    try {
      const reply = await askMinion({
        question,
        page: '/product',
        language: lang,
        role: 'buyer',
        product: toGuideProduct(product, lang),
      });
      setAiAnswer(reply.answer);
      setAiFallback(reply.fallback);
    } catch {
      setAiAnswer(t.aiError);
      setAiFallback(true);
    } finally {
      setAiBusy(false);
    }
  };

  const title = product.titleKey ? t[product.titleKey] : listingTitle(product, lang);
  const hasDescription =
    !product.titleKey &&
    !!(product.description_en || product.description_local || product.description || product.caption);
  let description = '';
  if (product.titleKey) {
    description = t.pdFallbackDesc;
  } else if (hasDescription) {
    if (product.description_en || product.description_local) {
      description = listingDescription(product, lang) || '';
    } else {
      description = product.description || product.caption || '';
    }
  }
  const artisan = product.artisan_name || product.artisan || t.pdArtisanFallback;
  const category = product.category || (Array.isArray(product.tags) ? product.tags[0] : '');
  const imageUrl = product.image_url || '';

  const handleBuy = async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      navigation?.navigate('BuyerAuth', { product });
      return;
    }
    navigation?.navigate('Checkout', { product });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.roundButton}
            onPress={() => navigation?.goBack()}
            activeOpacity={0.7}
            accessibilityLabel={t.backToStore}
          >
            <MaterialIcons name="arrow-back" size={24} color={COLORS.onSurface} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t.pdTitle}</Text>
          <TouchableOpacity
            style={styles.roundButton}
            onPress={() => navigation?.navigate('ShoppingCart')}
            activeOpacity={0.7}
            accessibilityLabel={t.viewCart}
          >
            <MaterialIcons name="shopping-cart" size={24} color={COLORS.onSurface} />
          </TouchableOpacity>
        </View>

        {/* Load error */}
        {loadError && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{t.pdLoadErr}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => void loadProduct()}
              activeOpacity={0.85}
            >
              <Text style={styles.retryButtonText}>{t.mkRetry}</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Product image */}
        <View style={styles.imageCard}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.image} />
          ) : (
            <View style={styles.image} />
          )}
        </View>

        {/* Product info */}
        <View style={styles.infoBlock}>
          {category ? (
            <View style={styles.categoryChip}>
              <Text style={styles.categoryChipText}>{category}</Text>
            </View>
          ) : null}
          <Text style={styles.title}>{title}</Text>
          {loading ? (
            <ActivityIndicator color={COLORS.primary} style={styles.loadingRow} />
          ) : (
            <Text style={styles.price}>₹{product.price}</Text>
          )}
          {description ? <Text style={styles.description}>{description}</Text> : null}
        </View>

        {/* Minion AI */}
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
          {!aiBusy && aiFallback ? (
            <TouchableOpacity
              style={styles.aiRetry}
              onPress={() => void askProduct(lastQuestion)}
              activeOpacity={0.85}
              accessibilityLabel={t.aiRetry}
            >
              <MaterialIcons name="refresh" size={18} color={COLORS.primary} />
              <Text style={styles.aiRetryText}>{t.aiRetry}</Text>
            </TouchableOpacity>
          ) : null}
          <View style={styles.aiRow}>
            <TextInput
              style={styles.aiInput}
              value={aiQuery}
              onChangeText={setAiQuery}
              onSubmitEditing={() => void askProduct()}
              returnKeyType="send"
              placeholder={t.aiAskPd}
              placeholderTextColor={COLORS.onSurfaceVariant}
              accessibilityLabel={t.aiAskPd}
              editable={!aiBusy}
            />
            <TouchableOpacity
              style={[styles.aiButton, aiBusy && styles.aiButtonDisabled]}
              onPress={() => void askProduct()}
              disabled={aiBusy}
              activeOpacity={0.85}
              accessibilityLabel={t.aiAsk}
            >
              <Text style={styles.aiButtonText}>{t.aiAsk}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Artisan & delivery */}
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <MaterialIcons name="person" size={20} color={COLORS.primary} />
            <Text style={styles.cardText}>{`${t.pdMadeBy} ${artisan}`}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.cardRow}>
            <MaterialIcons name="local-shipping" size={20} color={COLORS.primary} />
            <Text style={styles.cardText}>{t.pdShips}</Text>
          </View>
        </View>

        {/* Buy action */}
        <TouchableOpacity
          style={styles.buyButton}
          onPress={handleBuy}
          activeOpacity={0.85}
          accessibilityLabel={`${t.pdBuyNow} ${title}`}
        >
          <MaterialIcons name="shopping-cart" size={24} color={COLORS.onPrimary} />
          <Text style={styles.buyButtonText}>{`${t.pdBuyNow} — ₹${product.price}`}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 24,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  roundButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 24,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.errorContainer,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'InstrumentSans_400Regular',
    color: COLORS.onErrorContainer,
  },
  retryButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
  },
  retryButtonText: {
    fontSize: 13,
    fontFamily: 'InstrumentSans_400Regular',
    fontWeight: '700',
    color: COLORS.onPrimary,
  },
  imageCard: {
    borderRadius: 16,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 8,
    backgroundColor: COLORS.surfaceContainerLow,
  },
  infoBlock: {
    gap: 6,
  },
  categoryChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
    backgroundColor: COLORS.secondaryContainer,
  },
  categoryChipText: {
    fontSize: 12,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 16,
    letterSpacing: 0.2,
    fontWeight: '700',
    color: COLORS.onSecondaryContainer,
  },
  title: {
    fontSize: 24,
    fontFamily: 'BricolageGrotesque_700Bold',
    lineHeight: 30,
    letterSpacing: -0.2,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  loadingRow: {
    alignSelf: 'flex-start',
  },
  price: {
    fontSize: 24,
    fontFamily: 'FiraCode_500Medium',
    lineHeight: 30,
    fontWeight: '700',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  description: {
    fontSize: 16,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 24,
    color: COLORS.onSurfaceVariant,
  },
  aiCard: {
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 16,
    gap: 10,
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  aiTitle: {
    fontSize: 16,
    fontFamily: 'InstrumentSans_400Regular',
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  aiThinking: {
    fontSize: 14,
    fontFamily: 'InstrumentSans_400Regular',
    color: COLORS.onSurfaceVariant,
  },
  aiAnswer: {
    fontSize: 15,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 22,
    color: COLORS.onSurfaceVariant,
  },
  aiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  aiRetry: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  aiRetryText: {
    fontSize: 14,
    fontFamily: 'InstrumentSans_400Regular',
    fontWeight: '700',
    color: COLORS.primary,
  },
  aiInput: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    fontSize: 15,
    fontFamily: 'InstrumentSans_400Regular',
    color: COLORS.onSurface,
  },
  aiButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiButtonDisabled: {
    opacity: 0.5,
  },
  aiButtonText: {
    fontSize: 15,
    fontFamily: 'InstrumentSans_400Regular',
    fontWeight: '700',
    color: COLORS.onPrimary,
  },
  card: {
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 16,
    gap: 12,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardText: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 24,
    color: COLORS.onSurface,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.outlineVariant,
  },
  buyButton: {
    width: '100%',
    minHeight: 56,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 'auto',
  },
  buyButtonText: {
    fontSize: 18,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 22,
    fontWeight: '700',
    color: COLORS.onPrimary,
  },
});
