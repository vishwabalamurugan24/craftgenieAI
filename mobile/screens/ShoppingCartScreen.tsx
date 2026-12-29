import React, { useState } from 'react';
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
import { CartItem, getCartItems } from '../utils/cartStore';
import { supabase } from '../utils/supabase';
import { useStrings } from '../utils/i18n';

const COLORS = {
  primary: '#005454',
  onPrimary: '#FFFFFF',
  surface: '#F7FAF9',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#F1F4F3',
  onSurface: '#181C1C',
  onSurfaceVariant: '#3E4948',
  outlineVariant: '#BEC9C8',
};

// Formats 1970 as 1,970 and 125000 as 1,25,000.
function formatRupees(amount: number) {
  const digits = String(Math.round(amount));
  if (digits.length <= 3) return digits;
  const last3 = digits.slice(-3);
  const rest = digits.slice(0, -3);
  return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3;
}

export default function ShoppingCartScreen({ navigation, route }: any) {
  const t = useStrings();
  const [items, setItems] = useState<CartItem[]>(() => getCartItems());

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const changeQty = (id: string, delta: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCheckout = async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      navigation?.navigate('BuyerAuth', {
        product: items[0],
        total: subtotal,
      });
      return;
    }
    navigation?.navigate('Checkout', {
      product: items[0],
      total: subtotal,
    });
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
            accessibilityLabel={t.backToStore}
          >
            <MaterialIcons name="arrow-back" size={24} color={COLORS.onSurface} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{`${t.cartTitle} (${itemCount})`}</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.main}>
          {items.length === 0 ? (
            <View style={styles.emptyBox}>
              <MaterialIcons name="shopping-cart" size={48} color={COLORS.onSurfaceVariant} />
              <Text style={styles.emptyTitle}>{t.cartEmptyTitle}</Text>
              <Text style={styles.emptyText}>{t.cartEmptyText}</Text>
            </View>
          ) : (
            <>
              {/* Cart items */}
              <View style={styles.itemList} accessibilityLabel={t.cartItems}>
                {items.map((item) => (
                  <View key={item.id} style={styles.itemCard}>
                    <View style={styles.itemImageWrap}>
                      {item.image_url ? (
                        <Image source={{ uri: item.image_url }} style={styles.itemImage} />
                      ) : (
                        <View style={styles.itemImage} />
                      )}
                    </View>
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemTitle} numberOfLines={2}>
                        {item.title}
                      </Text>
                      {item.artisan ? (
                        <Text style={styles.itemArtisan}>{`${t.cartBy} ${item.artisan}`}</Text>
                      ) : null}
                      <Text style={styles.itemPrice}>₹ {formatRupees(item.price)}</Text>
                      <View style={styles.itemControls}>
                        <View style={styles.stepper}>
                          <TouchableOpacity
                            style={styles.stepButton}
                            onPress={() => changeQty(item.id, -1)}
                            activeOpacity={0.7}
                            accessibilityLabel={`${t.cartDec} ${item.title}`}
                          >
                            <MaterialIcons name="remove" size={18} color={COLORS.onSurface} />
                          </TouchableOpacity>
                          <Text style={styles.qtyText}>{item.quantity}</Text>
                          <TouchableOpacity
                            style={styles.stepButton}
                            onPress={() => changeQty(item.id, 1)}
                            activeOpacity={0.7}
                            accessibilityLabel={`${t.cartInc} ${item.title}`}
                          >
                            <MaterialIcons name="add" size={18} color={COLORS.onSurface} />
                          </TouchableOpacity>
                        </View>
                        <TouchableOpacity
                          style={styles.removeButton}
                          onPress={() => removeItem(item.id)}
                          activeOpacity={0.7}
                          accessibilityLabel={`${t.cartRemove} ${item.title}`}
                        >
                          <MaterialIcons name="delete-outline" size={22} color={COLORS.onSurfaceVariant} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))}
              </View>

              {/* Order summary */}
              <View style={styles.summaryCard}>
                <Text style={styles.summaryTitle}>{t.cartOrderSummary}</Text>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>{t.cartSubtotal}</Text>
                  <Text style={styles.summaryValue}>₹{formatRupees(subtotal)}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>{t.cartDelivery}</Text>
                  <Text style={styles.summaryValue}>{t.cartFree}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.summaryRow}>
                  <Text style={styles.totalLabel}>{t.cartTotal}</Text>
                  <Text style={styles.totalValue}>₹{formatRupees(subtotal)}</Text>
                </View>
              </View>
            </>
          )}
        </View>

        {/* Footer CTA */}
        <View style={styles.footer}>
          {items.length > 0 ? (
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleCheckout}
              activeOpacity={0.85}
              accessibilityLabel={t.cartProceed}
            >
              <MaterialIcons name="lock" size={24} color={COLORS.onPrimary} />
              <Text style={styles.primaryButtonText}>
                {`${t.cartProceed} — ₹${formatRupees(subtotal)}`}
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => navigation?.navigate('Marketplace')}
              activeOpacity={0.85}
            >
              <Text style={styles.secondaryButtonText}>{t.cartContinue}</Text>
            </TouchableOpacity>
          )}
        </View>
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
    paddingBottom: 16,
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
  headerSpacer: {
    width: 48,
    height: 48,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'BricolageGrotesque_700Bold',
    lineHeight: 26,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  main: {
    flex: 1,
    gap: 16,
  },
  itemList: {
    gap: 8,
  },
  itemCard: {
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  itemImageWrap: {
    width: 88,
    height: 88,
  },
  itemImage: {
    width: 88,
    height: 88,
    borderRadius: 8,
    backgroundColor: COLORS.surfaceContainerLow,
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    fontSize: 18,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 24,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  itemArtisan: {
    fontSize: 14,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 18,
    color: COLORS.onSurfaceVariant,
  },
  itemPrice: {
    fontSize: 16,
    fontFamily: 'FiraCode_500Medium',
    lineHeight: 22,
    fontWeight: '600',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  itemControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    minWidth: 18,
    textAlign: 'center',
    fontSize: 16,
    fontFamily: 'FiraCode_500Medium',
    lineHeight: 22,
    fontWeight: '600',
    color: COLORS.onSurface,
    fontVariant: ['tabular-nums'],
  },
  removeButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCard: {
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 16,
    gap: 8,
  },
  summaryTitle: {
    fontSize: 18,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 24,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontSize: 16,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 24,
    color: COLORS.onSurfaceVariant,
  },
  summaryValue: {
    fontSize: 16,
    fontFamily: 'FiraCode_500Medium',
    lineHeight: 22,
    fontWeight: '600',
    color: COLORS.onSurface,
    fontVariant: ['tabular-nums'],
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.outlineVariant,
  },
  totalLabel: {
    fontSize: 18,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 24,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  totalValue: {
    fontSize: 24,
    fontFamily: 'FiraCode_500Medium',
    lineHeight: 30,
    fontWeight: '700',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  emptyBox: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 48,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: 'BricolageGrotesque_700Bold',
    lineHeight: 26,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 24,
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
  },
  footer: {
    paddingBottom: 8,
  },
  primaryButton: {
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
  },
  primaryButtonText: {
    fontSize: 18,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 22,
    fontWeight: '700',
    color: COLORS.onPrimary,
  },
  secondaryButton: {
    width: '100%',
    minHeight: 56,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 18,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 22,
    fontWeight: '700',
    color: COLORS.primary,
  },
});
