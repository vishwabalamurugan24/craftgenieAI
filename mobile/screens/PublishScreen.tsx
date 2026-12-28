import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

const COLORS = {
  primary: '#141558',
  onPrimary: '#FFFFFF',
  primaryContainer: '#2B2D6E',
  success: '#146C2E',
  onSuccess: '#FFFFFF',
  successContainer: '#D7F5DD',
  onSuccessContainer: '#0B461C',
  secondaryContainer: '#FFDBD1',
  onSecondaryContainer: '#5E1600',
  surface: '#FFF8F3',
  surfaceContainerLow: '#FBF2EA',
  surfaceContainerLowest: '#FFFFFF',
  onSurface: '#1F1B17',
  onSurfaceVariant: '#464650',
  outlineVariant: '#C7C5D2',
};

const CLEANED_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrCl3cdb3gdjdcU0ozokIUpXg2DLpBUMJsp5jz-foRFaN6mAgMjWlzJ7Dh-BJ2ihX-fA3_6HokI1eP0zTlBVs-_3TQxgXtnAVljFXGkNkyi5su1OZplH6bSVjfR01NsOGsqYjkv-KFE_UWBVUwWlsHw3TtBD1RUnZcSFwE4u_qkQB7bIc_Tnab6fF44jbjR8_145t1_-u8Ds3C_SDGL9aQWy0CMkZW4qQoNso6Z9YtDi_32MqN22CS1nOG6Q';

export default function PublishScreen({ navigation, route }: any) {
  const [published, setPublished] = useState(false);
  const [copied, setCopied] = useState(false);

  const photoUri = route?.params?.photoUri || CLEANED_IMAGE;
  const title = route?.params?.title || 'Brass Dhokra Oil Lamp';
  const price = route?.params?.suggestedPrice
    ? `₹${route.params.suggestedPrice}`
    : route?.params?.priceRange || '₹1,200 – ₹1,800';
  const description =
    route?.params?.description ||
    'Handcrafted 8-inch brass Dhokra oil lamp for pooja and home decor. Durable traditional casting.';

  const copyText = async () => {
    const text = `${title}\n${price}\n${description}`;
    await Clipboard.setStringAsync(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const publish = () => setPublished(true);

  const goBack = () => {
    if (navigation?.canGoBack?.()) navigation.goBack();
    else navigation?.navigate('Home');
  };

  if (published) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.successBlock}>
          <View style={styles.successIcon}>
            <MaterialIcons name="verified" size={40} color={COLORS.onSuccessContainer} />
          </View>
          <Text style={styles.successTitle}>Your product is live!</Text>
          <Text style={styles.successBody}>
            {title} ({price}) is saved and ready to share with buyers.
          </Text>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.whatsappButton}
            onPress={() => Alert.alert('Share', 'Share on WhatsApp not wired yet.')}
            activeOpacity={0.85}
          >
            <MaterialIcons name="share" size={24} color={COLORS.onSuccess} />
            <Text style={styles.whatsappText}>Share on WhatsApp</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.viewListingsButton}
            onPress={() => navigation?.navigate('MyProducts')}
            activeOpacity={0.85}
          >
            <MaterialIcons name="inventory-2" size={24} color={COLORS.primary} />
            <Text style={styles.viewListingsText}>View My Listings</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backButton} onPress={goBack} activeOpacity={0.7}>
            <MaterialIcons name="arrow-back" size={24} color={COLORS.onSurface} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.stepLabel}>Step 5 of 5</Text>
            <Text style={styles.headerTitle}>Publish Listing</Text>
          </View>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.progressRow}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} style={styles.progressSegActive} />
          ))}
        </View>
      </View>

      <View style={styles.main}>
        {/* Summary card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <Image source={{ uri: photoUri }} style={styles.summaryImage} />
            <View style={styles.summaryText}>
              <Text style={styles.summaryTitle}>{title}</Text>
              <Text style={styles.summaryPrice}>{price}</Text>
            </View>
          </View>
          <Text style={styles.summaryDesc}>{description}</Text>
        </View>

        {/* Publish guidance */}
        <View style={styles.guidanceCard}>
          <View style={styles.guidanceHeader}>
            <Text style={styles.guidanceTitle}>Paste to eSARAS / Indiahandmade</Text>
            <TouchableOpacity style={styles.copyButton} onPress={copyText} activeOpacity={0.85}>
              <MaterialIcons name="content-copy" size={18} color={COLORS.onSecondaryContainer} />
              <Text style={styles.copyButtonText}>{copied ? 'Copied!' : 'Copy Text'}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.stepsList}>
            <Text style={styles.stepItem}>1. Tap "Copy Text" above.</Text>
            <Text style={styles.stepItem}>2. Open eSARAS Seller Portal & paste description.</Text>
            <Text style={styles.stepItem}>3. Upload your cleaned photo from Gallery.</Text>
          </View>
        </View>
      </View>

      {/* Publish CTA */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.publishButton} onPress={publish} activeOpacity={0.85}>
          <MaterialIcons name="rocket-launch" size={24} color={COLORS.onPrimary} />
          <Text style={styles.publishButtonText}>Publish</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface, paddingHorizontal: 16, justifyContent: 'space-between' },
  header: { paddingTop: 8, gap: 8 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.surfaceContainerLowest, borderWidth: 1, borderColor: COLORS.outlineVariant, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { alignItems: 'center', gap: 2 },
  stepLabel: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.onSurface },
  headerSpacer: { width: 48 },
  progressRow: { flexDirection: 'row', gap: 4 },
  progressSegActive: { flex: 1, height: 6, borderRadius: 3, backgroundColor: COLORS.primary },
  main: { flex: 1, gap: 16, paddingBottom: 8 },
  summaryCard: { backgroundColor: COLORS.surfaceContainerLowest, borderWidth: 2, borderColor: COLORS.outlineVariant, borderRadius: 16, padding: 16, gap: 12 },
  summaryTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  summaryImage: { width: 96, height: 96, borderRadius: 8, backgroundColor: COLORS.surfaceContainerLowest, borderWidth: 1, borderColor: COLORS.outlineVariant },
  summaryText: { flex: 1, gap: 4 },
  summaryTitle: { fontSize: 20, fontWeight: '700', color: COLORS.onSurface },
  summaryPrice: { fontSize: 16, fontWeight: '600', color: COLORS.primary },
  summaryDesc: { fontSize: 16, color: COLORS.onSurfaceVariant },
  guidanceCard: { backgroundColor: COLORS.surfaceContainerLow, borderWidth: 1, borderColor: COLORS.outlineVariant, borderRadius: 12, padding: 16, gap: 8 },
  guidanceHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  guidanceTitle: { fontSize: 18, fontWeight: '700', color: COLORS.onSurface },
  copyButton: { minHeight: 44, paddingHorizontal: 16, borderRadius: 8, backgroundColor: COLORS.secondaryContainer, borderWidth: 1, borderColor: COLORS.outlineVariant, flexDirection: 'row', alignItems: 'center', gap: 4 },
  copyButtonText: { fontSize: 14, fontWeight: '700', color: COLORS.onSecondaryContainer },
  stepsList: { gap: 2 },
  stepItem: { fontSize: 16, color: COLORS.onSurfaceVariant },
  footer: { paddingBottom: 16 },
  publishButton: { width: '100%', minHeight: 56, paddingHorizontal: 24, paddingVertical: 16, borderRadius: 12, backgroundColor: COLORS.primary, borderWidth: 2, borderColor: COLORS.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  publishButtonText: { fontSize: 18, fontWeight: '700', color: COLORS.onPrimary },
  successBlock: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingTop: 32 },
  successIcon: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.successContainer, alignItems: 'center', justifyContent: 'center' },
  successTitle: { fontSize: 28, lineHeight: 34, fontWeight: '800', color: COLORS.onSurface, textAlign: 'center' },
  successBody: { fontSize: 18, color: COLORS.onSurfaceVariant, textAlign: 'center' },
  whatsappButton: { width: '100%', minHeight: 56, paddingHorizontal: 24, paddingVertical: 16, borderRadius: 12, backgroundColor: COLORS.success, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  whatsappText: { fontSize: 18, fontWeight: '700', color: COLORS.onSuccess },
  viewListingsButton: { width: '100%', minHeight: 56, paddingHorizontal: 24, paddingVertical: 16, borderRadius: 12, backgroundColor: COLORS.surfaceContainerLowest, borderWidth: 2, borderColor: COLORS.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  viewListingsText: { fontSize: 18, fontWeight: '700', color: COLORS.primary },
});