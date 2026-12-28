import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
  Modal,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { TRANSLATIONS } from '../utils/translations';
import { getAppLanguage } from '../utils/languageStore';

const LISTINGS = [
  {
    title: 'Banarasi Silk Stole',
    price: '₹1,400 – ₹1,850',
    badge: 'Live on eSARAS',
    badgeVariant: 'success' as const,
    badgeIcon: 'verified',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBiVTYk_1nXjrrwKBwDm4fs9sMml0yZWZ-9QXn2vBgoxa2NY6v9RBB6rirco1qX5j6qfChnnr69DhgOdBjunWgaJ2BHGPnlSCx6dTDtjmPGmlvD1CdWOPF2v1K-WvRaiCbbiSZk0O570RiAbWFIBs922HvWlv3c35t1tlAtOOqq-GbTGIkzVr8PiZQ8OMcd4XMjO0NipLTI5HGlt2zgBhKEMX60yl7iEkbsqvXAZ3efXN4w7WWG3YQ1MxiOUDo',
  },
  {
    title: 'Kondapalli Toy Elephant',
    price: '₹650 – ₹900',
    badge: 'Published',
    badgeVariant: 'published' as const,
    badgeIcon: 'check-circle',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrAwJkopkSV-I8aBl-cxSsoLyJdiTaf2SK0C_SN5xpyQ4lfEkv_Md4f9J2yX_aXEyDdK7G7akTSp6I5sl7J5eRRoCwiHrt0BC17-B8KP0ryjP61f2I22aGz09_dThCsVs0DbsdrGFfUcdtXSeg3fwaiTRrC8d58X5KC-CKOUEgw9EfWoAQZ9Kx66hc0gtCVN0Wwv3yz-KpCVvyRasIDnNXBSCqFp3vzmwjEtbzbLCVGrS6X9vCMhEUZgIA',
  },
  {
    title: 'Terracotta Diya Set',
    price: '₹450 – ₹650',
    badge: 'Draft',
    badgeVariant: 'draft' as const,
    badgeIcon: 'edit-note',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrB1UJs-XNUMGNCN59S-_SjtwBsIMlY-LqdUiTxZpV4q9vZ9sHCt7NIsQeWX2HBZnKLY2O7ttN-IW6dhi8QmxB6SVJbLDhXGiPpM28Jdfo_y6dz6PFQzgnCFzHkT9OiYZJwBIDk0l68O6riIVH-AEbil329shEGjkB07WJf5-4WR8Hf12cOJd-uyqvw2T7u1KoNplUePGsfm5Y25gBULL6yH2Kezw2jv1SiNUd-IMywfi52pFSVMZVWyYEB9rx8o',
  },
];

const COLORS = {
  primary: '#141558',
  onPrimary: '#FFFFFF',
  primaryContainer: '#2B2D6E',
  onPrimaryContainer: '#FFFFFF',
  secondary: '#A53C1A',
  secondaryContainer: '#FFDBD1',
  onSecondaryContainer: '#5E1600',
  successContainer: '#D7F5DD',
  onSuccessContainer: '#0B461C',
  surface: '#FFF8F3',
  surfaceContainer: '#F5ECE5',
  surfaceContainerLow: '#FBF2EA',
  surfaceContainerLowest: '#FFFFFF',
  surfaceVariant: '#E4E1EE',
  onSurface: '#1F1B17',
  onSurfaceVariant: '#464650',
  outlineVariant: '#C7C5D2',
};

export default function HomeScreen({ navigation, route }: any) {
  const isPreview = route?.params?.preview === true;
  const [helpOpen, setHelpOpen] = useState(false);

  const language = getAppLanguage() || 'en';
  const t = (TRANSLATIONS as any)[language] || TRANSLATIONS.en;

  const goSnap = () => navigation?.navigate('Snap', { language, t, preview: isPreview });

  const goListings = () => navigation?.navigate('MyProducts', { t, preview: isPreview });

  return (
    <SafeAreaView style={styles.container}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <View style={styles.brand}>
          <Image
            source={require('../assets/logo.png')}
            style={styles.brandIcon}
            resizeMode="contain"
            accessibilityLabel="CraftGenie logo"
          />
          <Text style={styles.brandText}>CraftGenie</Text>
        </View>
        <View style={styles.topActions}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => navigation?.navigate('Marketplace', { t, preview: isPreview })}
            activeOpacity={0.7}
            accessibilityLabel="Open Craft Store"
          >
            <MaterialIcons name="storefront" size={24} color={COLORS.onSurface} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => navigation?.navigate('Language')}
            activeOpacity={0.7}
          >
            <MaterialIcons name="translate" size={24} color={COLORS.onSurface} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => navigation?.navigate('Profile', { preview: isPreview })}
            activeOpacity={0.7}
            accessibilityLabel="Open Profile"
          >
            <MaterialIcons name="person" size={24} color={COLORS.onPrimaryContainer} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main content */}
      <View style={styles.main}>
        {/* Greeting */}
        <View style={styles.greetingBlock}>
          <Text style={styles.greeting}>Namaste, Lakshmi Devi</Text>
          <Text style={styles.greetingSub}>Varanasi • 3 products listed</Text>
        </View>

        {/* New Product action */}
        <TouchableOpacity style={styles.newProductCard} onPress={goSnap} activeOpacity={0.9}>
          <View style={styles.newProductIcon}>
            <MaterialIcons name="photo-camera" size={32} color={COLORS.onPrimaryContainer} />
          </View>
          <Text style={styles.newProductTitle}>New Product</Text>
          <Text style={styles.newProductSub}>Take a photo & speak to sell in 5 steps</Text>
        </TouchableOpacity>

        {/* Listings */}
        <View style={styles.listingsSection}>
          <View style={styles.listingsHeader}>
            <Text style={styles.listingsTitle}>Your Listings</Text>
            <TouchableOpacity onPress={goListings} activeOpacity={0.7}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.listingsList}>
            {LISTINGS.map((item) => (
              <TouchableOpacity
                key={item.title}
                style={styles.listingCard}
                onPress={goListings}
                activeOpacity={0.85}
              >
                <Image source={{ uri: item.image }} style={styles.listingImage} />
                <View style={styles.listingTextBlock}>
                  <Text style={styles.listingTitle}>{item.title}</Text>
                  <Text style={styles.listingPrice}>{item.price}</Text>
                  <View
                    style={[
                      styles.badge,
                      item.badgeVariant === 'success' && styles.badgeSuccess,
                      item.badgeVariant === 'published' && styles.badgePublished,
                      item.badgeVariant === 'draft' && styles.badgeDraft,
                    ]}
                  >
                    <MaterialIcons
                      name={item.badgeIcon as any}
                      size={14}
                      color={
                        item.badgeVariant === 'success'
                          ? COLORS.onSuccessContainer
                          : item.badgeVariant === 'published'
                          ? COLORS.onSurfaceVariant
                          : COLORS.onSecondaryContainer
                      }
                    />
                    <Text
                      style={[
                        styles.badgeText,
                        item.badgeVariant === 'success' && styles.badgeTextSuccess,
                        item.badgeVariant === 'published' && styles.badgeTextPublished,
                        item.badgeVariant === 'draft' && styles.badgeTextDraft,
                      ]}
                    >
                      {item.badge}
                    </Text>
                  </View>
                </View>
                <MaterialIcons name="chevron-right" size={24} color={COLORS.onSurfaceVariant} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Bottom nav */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItemActive} activeOpacity={0.7}>
          <MaterialIcons name="home" size={24} color={COLORS.primary} />
          <Text style={styles.navLabelActive}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={goListings} activeOpacity={0.7}>
          <MaterialIcons name="inventory-2" size={24} color={COLORS.onSurfaceVariant} />
          <Text style={styles.navLabel}>My Listings</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => setHelpOpen(true)} activeOpacity={0.7}>
          <MaterialIcons name="help" size={24} color={COLORS.secondary} />
          <Text style={styles.navLabelHelp}>Help (Voice)</Text>
        </TouchableOpacity>
      </View>

      {/* Help modal */}
      <Modal
        visible={helpOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setHelpOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalIcon}>
                <MaterialIcons name="volume-up" size={20} color={COLORS.onSecondaryContainer} />
              </View>
              <Text style={styles.modalTitle}>Voice Guide (Hindi)</Text>
              <TouchableOpacity
                style={styles.modalClose}
                onPress={() => setHelpOpen(false)}
                activeOpacity={0.7}
              >
                <MaterialIcons name="close" size={24} color={COLORS.onSurface} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalSteps}>
              {[
                'Tap "New Product" to take a photo.',
                'Speak about your craft in your language.',
                'Confirm price and publish with one tap.',
              ].map((step, idx) => (
                <View key={idx} style={styles.modalStep}>
                  <View style={styles.stepBadge}>
                    <Text style={styles.stepBadgeText}>{idx + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </View>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setHelpOpen(false)}
              activeOpacity={0.85}
            >
              <Text style={styles.modalButtonText}>Got It</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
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
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandIcon: {
    width: 40,
    height: 40,
  },
  brandText: {
    fontSize: 20,
    fontFamily: 'Cormorant_700Bold',
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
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
    paddingBottom: 80,
    gap: 24,
  },
  greetingBlock: {
    gap: 4,
  },
  greeting: {
    fontSize: 24,
    fontFamily: 'Cormorant_700Bold',
    lineHeight: 30,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  greetingSub: {
    fontSize: 16,
    fontFamily: 'Lato_400Regular',
    color: COLORS.onSurfaceVariant,
  },
  newProductCard: {
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  newProductIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newProductTitle: {
    fontSize: 24,
    fontFamily: 'Cormorant_700Bold',
    lineHeight: 30,
    fontWeight: '700',
    color: COLORS.onPrimary,
  },
  newProductSub: {
    fontSize: 16,
    fontFamily: 'Lato_400Regular',
    color: COLORS.onPrimaryContainer,
    textAlign: 'center',
  },
  listingsSection: {
    gap: 8,
  },
  listingsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listingsTitle: {
    fontSize: 20,
    fontFamily: 'Cormorant_700Bold',
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  viewAll: {
    fontSize: 14,
    fontFamily: 'Lato_400Regular',
    fontWeight: '700',
    color: COLORS.primary,
  },
  listingsList: {
    gap: 8,
  },
  listingCard: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  listingImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: COLORS.surfaceContainerLow,
  },
  listingTextBlock: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  listingTitle: {
    fontSize: 18,
    fontFamily: 'Lato_400Regular',
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  listingPrice: {
    fontSize: 16,
    fontFamily: 'Lato_400Regular',
    fontWeight: '600',
    color: COLORS.primary,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  badgeSuccess: {
    backgroundColor: COLORS.successContainer,
  },
  badgePublished: {
    backgroundColor: COLORS.surfaceVariant,
  },
  badgeDraft: {
    backgroundColor: COLORS.secondaryContainer,
  },
  badgeText: {
    fontSize: 12,
    fontFamily: 'Lato_400Regular',
    fontWeight: '700',
  },
  badgeTextSuccess: {
    color: COLORS.onSuccessContainer,
  },
  badgeTextPublished: {
    color: COLORS.onSurfaceVariant,
  },
  badgeTextDraft: {
    color: COLORS.onSecondaryContainer,
  },
  bottomNav: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderTopWidth: 2,
    borderTopColor: COLORS.outlineVariant,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  navItem: {
    minHeight: 56,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderRadius: 12,
  },
  navItemActive: {
    minHeight: 56,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceVariant,
  },
  navLabel: {
    fontSize: 12,
    fontFamily: 'Lato_400Regular',
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  navLabelActive: {
    fontSize: 12,
    fontFamily: 'Lato_400Regular',
    fontWeight: '700',
    color: COLORS.primary,
  },
  navLabelHelp: {
    fontSize: 12,
    fontFamily: 'Lato_400Regular',
    fontWeight: '700',
    color: COLORS.secondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
    padding: 16,
  },
  modalCard: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderRadius: 16,
    padding: 24,
    gap: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    flex: 1,
    fontSize: 20,
    fontFamily: 'Cormorant_700Bold',
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  modalClose: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSteps: {
    gap: 8,
  },
  modalStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeText: {
    fontSize: 12,
    fontFamily: 'Lato_400Regular',
    fontWeight: '700',
    color: COLORS.onPrimary,
  },
  stepText: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Lato_400Regular',
    color: COLORS.onSurface,
  },
  modalButton: {
    width: '100%',
    minHeight: 56,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonText: {
    fontSize: 18,
    fontFamily: 'Lato_400Regular',
    fontWeight: '700',
    color: COLORS.onPrimary,
  },
});