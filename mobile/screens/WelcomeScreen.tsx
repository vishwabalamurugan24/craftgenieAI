import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

const COLORS = {
  primary: '#141558',
  onPrimary: '#FFFFFF',
  primaryContainer: '#2B2D6E',
  secondaryContainer: '#FFDBD1',
  onSecondaryContainer: '#5E1600',
  surface: '#FFF8F3',
  surfaceContainerLow: '#FBF2EA',
  surfaceContainerLowest: '#FFFFFF',
  onSurface: '#1F1B17',
  onSurfaceVariant: '#464650',
  outlineVariant: '#C7C5D2',
};

export default function WelcomeScreen({ navigation }: any) {
  const [role, setRole] = useState<'seller' | 'buyer'>('seller');

  const isSeller = role === 'seller';

  return (
    <SafeAreaView style={styles.container}>
      {/* Brand header */}
      <View style={styles.header}>
        <View style={styles.brand}>
          <Image
            source={require('../assets/logo.png')}
            style={styles.brandIcon}
            resizeMode="contain"
            accessibilityLabel="CraftGenie logo"
          />
          <Text style={styles.brandText}>CraftGenie</Text>
        </View>
      </View>

      {/* Role selection */}
      <View style={styles.main}>
        <View style={styles.headlineBlock}>
          <Text style={styles.title}>Welcome to CraftGenie</Text>
          <Text style={styles.subtitle}>Choose how you would like to continue.</Text>
        </View>

        <View style={styles.roleGroup} accessibilityLabel="Choose your role">
          {/* Product Seller */}
          <TouchableOpacity
            style={[styles.roleCard, isSeller ? styles.roleCardSelected : styles.roleCardUnselected]}
            onPress={() => setRole('seller')}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityState={{ selected: isSeller }}
          >
            <View style={styles.roleIconSeller}>
              <MaterialIcons name="storefront" size={24} color={COLORS.onPrimary} />
            </View>
            <View style={styles.roleTextBlock}>
              <Text style={styles.roleTitle}>Product Seller</Text>
              <Text style={styles.roleSubtitle}>List and sell your handmade crafts</Text>
            </View>
            <MaterialIcons
              name={isSeller ? 'check-circle' : 'radio-button-unchecked'}
              size={24}
              color={isSeller ? COLORS.primary : COLORS.outlineVariant}
            />
          </TouchableOpacity>

          {/* Product Buyer */}
          <TouchableOpacity
            style={[styles.roleCard, !isSeller ? styles.roleCardSelected : styles.roleCardUnselected]}
            onPress={() => setRole('buyer')}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityState={{ selected: !isSeller }}
          >
            <View style={styles.roleIconBuyer}>
              <MaterialIcons name="shopping-bag" size={24} color={COLORS.onSecondaryContainer} />
            </View>
            <View style={styles.roleTextBlock}>
              <Text style={styles.roleTitle}>Product Buyer</Text>
              <Text style={styles.roleSubtitle}>Discover and buy authentic crafts</Text>
            </View>
            <MaterialIcons
              name={!isSeller ? 'check-circle' : 'radio-button-unchecked'}
              size={24}
              color={!isSeller ? COLORS.primary : COLORS.outlineVariant}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Bottom CTAs */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation?.navigate('Auth', { mode: 'register' })}
          activeOpacity={0.85}
        >
          <Text style={styles.primaryButtonText}>Sign Up</Text>
          <MaterialIcons name="person-add" size={24} color={COLORS.onPrimary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation?.navigate('Auth', { mode: 'login' })}
          activeOpacity={0.85}
        >
          <Text style={styles.secondaryButtonText}>Login</Text>
          <MaterialIcons name="login" size={24} color={COLORS.primary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.textButton}
          onPress={() => navigation?.navigate('Language')}
          activeOpacity={0.7}
        >
          <MaterialIcons name="translate" size={20} color={COLORS.onSurfaceVariant} />
          <Text style={styles.textButtonText}>Change Language</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandIcon: {
    width: 44,
    height: 44,
  },
  brandText: {
    fontSize: 20,
    fontFamily: 'Cormorant_700Bold',
    fontWeight: '700',
    color: COLORS.primary,
  },
  main: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  headlineBlock: {
    paddingHorizontal: 8,
    gap: 4,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontFamily: 'Cormorant_700Bold',
    lineHeight: 34,
    fontWeight: '800',
    color: COLORS.onSurface,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Lato_400Regular',
    lineHeight: 24,
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
  },
  roleGroup: {
    width: '100%',
    gap: 8,
  },
  roleCard: {
    width: '100%',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  roleCardSelected: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  roleCardUnselected: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  roleIconSeller: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  roleIconBuyer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  roleTextBlock: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  roleTitle: {
    fontSize: 18,
    fontFamily: 'Lato_400Regular',
    lineHeight: 24,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  roleSubtitle: {
    fontSize: 16,
    fontFamily: 'Lato_400Regular',
    lineHeight: 24,
    color: COLORS.onSurfaceVariant,
  },
  footer: {
    gap: 8,
    paddingBottom: 16,
  },
  primaryButton: {
    width: '100%',
    minHeight: 56,
    paddingHorizontal: 24,
    paddingVertical: 16,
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
    fontFamily: 'Lato_400Regular',
    fontWeight: '700',
    color: COLORS.onPrimary,
  },
  secondaryButton: {
    width: '100%',
    minHeight: 56,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryButtonText: {
    fontSize: 18,
    fontFamily: 'Lato_400Regular',
    fontWeight: '700',
    color: COLORS.primary,
  },
  textButton: {
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  textButtonText: {
    fontSize: 14,
    fontFamily: 'Lato_400Regular',
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
});