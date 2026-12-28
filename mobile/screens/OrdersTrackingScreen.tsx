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
  outline: '#777681',
  outlineVariant: '#C7C5D2',
};

const FALLBACK_PRODUCT = {
  id: 'sample-1',
  title: 'Banarasi Silk Stole',
  price: 1400,
  image_url: '',
  artisan: 'Lakshmi Devi',
};

type StepState = 'done' | 'active' | 'idle';

const STEPS: {
  key: string;
  title: string;
  subtitle: string;
  icon: 'check-circle' | 'inventory-2' | 'local-shipping' | 'home';
  state: StepState;
}[] = [
  {
    key: 'placed',
    title: 'Order Placed',
    subtitle: 'Confirmed today',
    icon: 'check-circle',
    state: 'done',
  },
  {
    key: 'packing',
    title: 'Packing by Artisan',
    subtitle: 'Lakshmi Devi is packing your craft',
    icon: 'inventory-2',
    state: 'active',
  },
  {
    key: 'shipped',
    title: 'Shipped',
    subtitle: 'Handed to delivery partner',
    icon: 'local-shipping',
    state: 'idle',
  },
  {
    key: 'delivered',
    title: 'Delivered',
    subtitle: 'Expected in 2–4 days',
    icon: 'home',
    state: 'idle',
  },
];

// Formats 1970 as 1,970 and 125000 as 1,25,000.
function formatRupees(amount: number) {
  const digits = String(Math.round(amount));
  if (digits.length <= 3) return digits;
  const last3 = digits.slice(-3);
  const rest = digits.slice(0, -3);
  return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3;
}

export default function OrdersTrackingScreen({ navigation, route }: any) {
  const product = route?.params?.product || FALLBACK_PRODUCT;
  const imageUrl = product.image_url || '';
  const artisan = product.artisan_name || product.artisan || FALLBACK_PRODUCT.artisan;
  const routeTotal = Number(route?.params?.total);
  const productPrice = Number(product?.price);
  const total = routeTotal > 0 ? routeTotal : productPrice > 0 ? productPrice : FALLBACK_PRODUCT.price;

  const steps = STEPS.map((step) =>
    step.key === 'packing' && step.subtitle.includes('Lakshmi Devi')
      ? { ...step, subtitle: `${artisan} is packing your craft` }
      : step
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation?.navigate('Marketplace')}
            activeOpacity={0.7}
            accessibilityLabel="Back to store"
          >
            <MaterialIcons name="arrow-back" size={20} color={COLORS.onSurface} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Orders &amp; Delivery</Text>
        </View>

        <View style={styles.main}>
          {/* Active Order with Visual Stepper */}
          <View style={styles.activeCard}>
            <View style={styles.topRow}>
              <Text style={styles.orderNumber}>Order #CG-4829</Text>
              <View style={styles.statusPill}>
                <Text style={styles.statusPillText}>Packing by Artisan</Text>
              </View>
            </View>

            {/* Item row */}
            <View style={styles.itemRow}>
              {imageUrl ? (
                <Image source={{ uri: imageUrl }} style={styles.itemImage} />
              ) : (
                <View style={[styles.itemImage, styles.itemImageFallback]}>
                  <MaterialIcons name="checkroom" size={28} color={COLORS.outline} />
                </View>
              )}
              <View style={styles.itemInfo}>
                <Text style={styles.itemTitle}>{product.title}</Text>
                <Text style={styles.itemMeta}>Made by {artisan}</Text>
                <Text style={styles.itemPrice}>₹{formatRupees(productPrice > 0 ? productPrice : total)}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            {/* Visual Stepper */}
            <View style={styles.stepper}>
              {steps.map((step, index) => {
                const isDone = step.state === 'done';
                const isActive = step.state === 'active';
                const isLast = index === steps.length - 1;
                const dotColor = isDone || isActive ? COLORS.primary : COLORS.outlineVariant;
                const lineColor = isDone ? COLORS.primary : COLORS.outlineVariant;
                return (
                  <View key={step.key} style={styles.stepRow}>
                    <View style={styles.stepRail}>
                      <View
                        style={[
                          styles.stepDot,
                          isDone || isActive ? styles.stepDotFilled : styles.stepDotIdle,
                        ]}
                      >
                        <MaterialIcons
                          name={step.icon}
                          size={16}
                          color={isDone || isActive ? COLORS.onPrimary : COLORS.outline}
                        />
                      </View>
                      {!isLast && <View style={[styles.stepLine, { backgroundColor: lineColor }]} />}
                    </View>
                    <View style={styles.stepTextWrap}>
                      <Text
                        style={[
                          styles.stepTitle,
                          isDone || isActive ? styles.stepTitleStrong : styles.stepTitleIdle,
                        ]}
                      >
                        {step.title}
                      </Text>
                      <Text style={styles.stepSubtitle}>{step.subtitle}</Text>
                    </View>
                    {isActive && (
                      <View style={styles.stepActivePill}>
                        <Text style={styles.stepActivePillText}>Now</Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>

            <View style={styles.divider} />

            {/* Total */}
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Paid</Text>
              <Text style={styles.totalAmount}>₹{formatRupees(total)}</Text>
            </View>
          </View>

          {/* Delivery details */}
          <View style={styles.detailCard}>
            <View style={styles.detailRow}>
              <MaterialIcons name="local-shipping" size={20} color={COLORS.primary} />
              <Text style={styles.detailText}>Free delivery • Expected in 2–4 days</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.detailRow}>
              <MaterialIcons name="location-on" size={20} color={COLORS.primary} />
              <Text style={styles.detailText}>
                Ananya Sharma • 42, MG Road, Indiranagar, Bengaluru 560038
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation?.navigate('Marketplace')}
            activeOpacity={0.85}
          >
            <Text style={styles.secondaryButtonText}>Continue Shopping</Text>
          </TouchableOpacity>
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
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineVariant,
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  backButton: {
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
    fontSize: 20,
    fontFamily: 'Cormorant_700Bold',
    lineHeight: 26,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  main: {
    gap: 16,
    paddingTop: 8,
    paddingBottom: 96,
  },
  activeCard: {
    borderRadius: 16,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: COLORS.primary,
    padding: 16,
    gap: 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  orderNumber: {
    fontSize: 16,
    fontFamily: 'Lato_400Regular',
    lineHeight: 22,
    fontWeight: '600',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 9999,
    backgroundColor: COLORS.secondaryContainer,
  },
  statusPillText: {
    fontSize: 12,
    fontFamily: 'Lato_400Regular',
    lineHeight: 16,
    letterSpacing: 0.2,
    fontWeight: '700',
    color: COLORS.onSecondaryContainer,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  itemImage: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLow,
  },
  itemImageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    fontSize: 18,
    fontFamily: 'Lato_400Regular',
    lineHeight: 24,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  itemMeta: {
    fontSize: 14,
    fontFamily: 'Lato_400Regular',
    lineHeight: 18,
    letterSpacing: 0.1,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  itemPrice: {
    fontSize: 16,
    fontFamily: 'Lato_400Regular',
    lineHeight: 24,
    color: COLORS.primary,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.outlineVariant,
  },
  stepper: {
    gap: 0,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  stepRail: {
    alignItems: 'center',
    width: 28,
  },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotFilled: {
    backgroundColor: COLORS.primary,
  },
  stepDotIdle: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  stepLine: {
    width: 2,
    height: 24,
  },
  stepTextWrap: {
    flex: 1,
    paddingBottom: 12,
  },
  stepTitle: {
    fontSize: 16,
    fontFamily: 'Lato_400Regular',
    lineHeight: 24,
  },
  stepTitleStrong: {
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  stepTitleIdle: {
    fontWeight: '400',
    color: COLORS.onSurfaceVariant,
  },
  stepSubtitle: {
    fontSize: 12,
    fontFamily: 'Lato_400Regular',
    lineHeight: 16,
    letterSpacing: 0.2,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  stepActivePill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 9999,
    backgroundColor: COLORS.secondaryContainer,
  },
  stepActivePillText: {
    fontSize: 12,
    fontFamily: 'Lato_400Regular',
    lineHeight: 16,
    letterSpacing: 0.2,
    fontWeight: '700',
    color: COLORS.onSecondaryContainer,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontSize: 18,
    fontFamily: 'Lato_400Regular',
    lineHeight: 24,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  totalAmount: {
    fontSize: 24,
    fontFamily: 'Cormorant_700Bold',
    lineHeight: 30,
    fontWeight: '700',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  detailCard: {
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 16,
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  detailText: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Lato_400Regular',
    lineHeight: 24,
    color: COLORS.onSurface,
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
    fontFamily: 'Lato_400Regular',
    lineHeight: 22,
    fontWeight: '700',
    color: COLORS.primary,
  },
});
