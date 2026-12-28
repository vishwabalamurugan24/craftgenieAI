import React from 'react';
import {
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { supabase } from '../utils/supabase';

const COLORS = {
  primary: '#141558',
  onPrimary: '#FFFFFF',
  secondaryContainer: '#FFDBD1',
  onSecondaryContainer: '#5E1600',
  surface: '#FFF8F3',
  surfaceContainerLow: '#FBF2EA',
  surfaceContainerLowest: '#FFFFFF',
  onSurface: '#1F1B17',
  onSurfaceVariant: '#464650',
  outlineVariant: '#C7C5D2',
};

const FALLBACK_PRODUCT = {
  id: 'sample-1',
  title: 'Banarasi Silk Stole',
  price: 1400,
  image_url: '',
  description:
    'Handwoven silk stole with traditional zari work. Soft, light, and made by a skilled artisan.',
  artisan: 'Lakshmi Devi',
  category: 'Handloom',
};

export default function ProductDetailScreen({ navigation, route }: any) {
  const product = route?.params?.product || FALLBACK_PRODUCT;
  const imageUrl = product.image_url || FALLBACK_PRODUCT.image_url;
  const description =
    product.description ||
    product.caption ||
    FALLBACK_PRODUCT.description;
  const artisan = product.artisan_name || product.artisan || FALLBACK_PRODUCT.artisan;
  const category = product.category || FALLBACK_PRODUCT.category;

  const handleBuy = async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      navigation?.navigate('BuyerAuth', { product, t: route?.params?.t });
      return;
    }
    navigation?.navigate('Checkout', { product, t: route?.params?.t });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.roundButton}
            onPress={() => navigation?.goBack()}
            activeOpacity={0.7}
            accessibilityLabel="Back to store"
          >
            <MaterialIcons name="arrow-back" size={24} color={COLORS.onSurface} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Product Details</Text>
          <TouchableOpacity
            style={styles.roundButton}
            onPress={() => navigation?.navigate('ShoppingCart', { t: route?.params?.t })}
            activeOpacity={0.7}
            accessibilityLabel="View Cart"
          >
            <MaterialIcons name="shopping-cart" size={24} color={COLORS.onSurface} />
          </TouchableOpacity>
        </View>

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
          <View style={styles.categoryChip}>
            <Text style={styles.categoryChipText}>{category}</Text>
          </View>
          <Text style={styles.title}>{product.title}</Text>
          <Text style={styles.price}>₹{product.price}</Text>
          <Text style={styles.description}>{description}</Text>
        </View>

        {/* Artisan & delivery */}
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <MaterialIcons name="person" size={20} color={COLORS.primary} />
            <Text style={styles.cardText}>Made by {artisan}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.cardRow}>
            <MaterialIcons name="local-shipping" size={20} color={COLORS.primary} />
            <Text style={styles.cardText}>Ships in 2–4 days • Free delivery</Text>
          </View>
        </View>

        {/* Buy action */}
        <TouchableOpacity
          style={styles.buyButton}
          onPress={handleBuy}
          activeOpacity={0.85}
          accessibilityLabel={`Buy ${product.title}`}
        >
          <MaterialIcons name="shopping-cart" size={24} color={COLORS.onPrimary} />
          <Text style={styles.buyButtonText}>Buy Now — ₹{product.price}</Text>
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
    fontFamily: 'Lato_400Regular',
    lineHeight: 24,
    fontWeight: '700',
    color: COLORS.onSurface,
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
    fontFamily: 'Lato_400Regular',
    lineHeight: 16,
    letterSpacing: 0.2,
    fontWeight: '700',
    color: COLORS.onSecondaryContainer,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Cormorant_700Bold',
    lineHeight: 30,
    letterSpacing: -0.2,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  price: {
    fontSize: 24,
    fontFamily: 'Cormorant_700Bold',
    lineHeight: 30,
    fontWeight: '700',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  description: {
    fontSize: 16,
    fontFamily: 'Lato_400Regular',
    lineHeight: 24,
    color: COLORS.onSurfaceVariant,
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
    fontFamily: 'Lato_400Regular',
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
    fontFamily: 'Lato_400Regular',
    lineHeight: 22,
    fontWeight: '700',
    color: COLORS.onPrimary,
  },
});
