import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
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
  successContainer: '#D3F3DF',
  onSuccessContainer: '#0B3B21',
};

type PaymentMethod = 'upi' | 'cod';

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  icon: 'qr-code-2' | 'payments';
  titleKey: string;
  subKey: string;
}[] = [
  {
    id: 'upi',
    icon: 'qr-code-2',
    titleKey: 'coUpiTitle',
    subKey: 'coUpiSub',
  },
  {
    id: 'cod',
    icon: 'payments',
    titleKey: 'coCodTitle',
    subKey: 'coCodSub',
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

export default function CheckoutScreen({ navigation, route }: any) {
  const t = useStrings();
  const product = route?.params?.product;
  const productPrice = Number(product?.price);
  const cartTotal = Number(route?.params?.total);
  const payableTotal = cartTotal > 0 ? cartTotal : productPrice > 0 ? productPrice : 1970;

  const [payment, setPayment] = useState<PaymentMethod>('upi');
  const [orderPlaced, setOrderPlaced] = useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation?.goBack()}
            activeOpacity={0.7}
            accessibilityLabel={t.backToCart}
          >
            <MaterialIcons name="arrow-back" size={20} color={COLORS.onSurface} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t.coHeader}</Text>
        </View>

        {!orderPlaced ? (
          <View style={styles.formMain}>
            <View style={styles.formContent}>
              {/* Delivery Address */}
              <View style={styles.card}>
                <View style={styles.cardTopRow}>
                  <Text style={styles.cardLabel}>{t.coDeliveryAddress}</Text>
                  <TouchableOpacity activeOpacity={0.7}>
                    <Text style={styles.cardLabel}>{t.coChange}</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.cardTitle}>Ananya Sharma</Text>
                <Text style={styles.cardBody}>
                  42, MG Road, Indiranagar, Bengaluru 560038 • +91 98450 11223
                </Text>
              </View>

              {/* Payment Options */}
              <View style={styles.paymentSection}>
                <Text style={styles.sectionTitle}>{t.coChoosePayment}</Text>
                {PAYMENT_OPTIONS.map((option) => {
                  const selected = payment === option.id;
                  return (
                    <TouchableOpacity
                      key={option.id}
                      style={[styles.payOption, selected ? styles.payOptionSelected : styles.payOptionIdle]}
                      onPress={() => setPayment(option.id)}
                      activeOpacity={0.85}
                    >
                      <View style={styles.payOptionLeft}>
                        <MaterialIcons
                          name={option.icon}
                          size={20}
                          color={selected ? COLORS.primary : COLORS.onSurfaceVariant}
                        />
                        <View style={styles.payTextWrap}>
                          <Text style={styles.payTitle}>{t[option.titleKey]}</Text>
                          <Text style={styles.paySubtitle}>{t[option.subKey]}</Text>
                        </View>
                      </View>
                      {selected && (
                        <MaterialIcons name="check-circle" size={24} color={COLORS.primary} />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Total Summary */}
              <View style={styles.totalCard}>
                <Text style={styles.sectionTitle}>{t.coPayableTotal}</Text>
                <Text style={styles.totalAmount}>₹{formatRupees(payableTotal)}</Text>
              </View>
            </View>

            {/* Place Order CTA */}
            <View style={styles.formFooter}>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => setOrderPlaced(true)}
                activeOpacity={0.85}
              >
                <MaterialIcons name="lock" size={20} color={COLORS.onPrimary} />
                <Text style={styles.primaryButtonText}>
                  {`${t.coPlaceOrder} — ₹${formatRupees(payableTotal)}`}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.successMain}>
            <View style={styles.successContent}>
              <View style={styles.successCircle}>
                <MaterialIcons name="check-circle" size={28} color={COLORS.onSuccessContainer} />
              </View>
              <Text style={styles.successTitle}>{t.coOrderPlaced}</Text>
              <Text style={styles.successText}>{t.coOrderPlacedBody}</Text>
            </View>

            <View style={styles.successFooter}>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() =>
                  navigation?.navigate('OrdersTracking', {
                    product,
                    total: payableTotal,
                  })
                }
                activeOpacity={0.85}
              >
                <MaterialIcons name="local-shipping" size={20} color={COLORS.onPrimary} />
                <Text style={styles.primaryButtonText}>{t.coTrack}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => navigation?.navigate('Marketplace')}
                activeOpacity={0.85}
              >
                <Text style={styles.secondaryButtonText}>{t.cartContinue}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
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
    fontFamily: 'BricolageGrotesque_700Bold',
    lineHeight: 26,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  formMain: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 16,
  },
  formContent: {
    gap: 16,
  },
  card: {
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 16,
    gap: 4,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardLabel: {
    fontSize: 14,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 18,
    letterSpacing: 0.1,
    fontWeight: '700',
    color: COLORS.primary,
  },
  cardTitle: {
    fontSize: 18,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 24,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  cardBody: {
    fontSize: 16,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 24,
    color: COLORS.onSurfaceVariant,
  },
  paymentSection: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'BricolageGrotesque_700Bold',
    lineHeight: 26,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  payOption: {
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLowest,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  payOptionSelected: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  payOptionIdle: {
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  payOptionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  payTextWrap: {
    flex: 1,
  },
  payTitle: {
    fontSize: 18,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 24,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  paySubtitle: {
    fontSize: 16,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 24,
    color: COLORS.onSurfaceVariant,
  },
  totalCard: {
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalAmount: {
    fontSize: 24,
    fontFamily: 'FiraCode_500Medium',
    lineHeight: 30,
    fontWeight: '700',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  formFooter: {
    paddingBottom: 16,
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
    shadowColor: '#000000',
    shadowOpacity: 0.1,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  primaryButtonText: {
    fontSize: 18,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 22,
    fontWeight: '700',
    color: COLORS.onPrimary,
  },
  successMain: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 24,
    paddingVertical: 16,
  },
  successContent: {
    alignItems: 'center',
    gap: 16,
    paddingTop: 24,
  },
  successCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.successContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontSize: 28,
    fontFamily: 'BricolageGrotesque_700Bold',
    lineHeight: 34,
    letterSpacing: -0.25,
    fontWeight: '800',
    color: COLORS.onSurface,
    textAlign: 'center',
  },
  successText: {
    fontSize: 18,
    fontFamily: 'InstrumentSans_400Regular',
    lineHeight: 26,
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
  },
  successFooter: {
    gap: 8,
    paddingBottom: 16,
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
