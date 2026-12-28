import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { TRANSLATIONS } from '../utils/translations';
import { getAppLanguage } from '../utils/languageStore';
import { BACKEND_URL } from '../utils/config';

const COLORS = {
  primary: '#141558',
  onPrimary: '#FFFFFF',
  primaryContainer: '#2B2D6E',
  secondaryContainer: '#FFDBD1',
  onSecondaryContainer: '#5E1600',
  successContainer: '#D7F5DD',
  onSuccessContainer: '#0B461C',
  surface: '#FFF8F3',
  surfaceContainerLow: '#FBF2EA',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerHighest: '#EFE7DF',
  onSurface: '#1F1B17',
  onSurfaceVariant: '#464650',
  outlineVariant: '#C7C5D2',
};

export default function PriceScreen({ navigation, route }: any) {
  const lang = route?.params?.language || getAppLanguage() || 'en';
  const t = route?.params?.t || (TRANSLATIONS as any)[lang] || TRANSLATIONS.en;
  const isPreview = route?.params?.preview === true;
  const { photoUri, audioUri } = route?.params || {};
  const language = lang;

  const [materialCost, setMaterialCost] = useState(isPreview ? 200 : 500);
  const [hours, setHours] = useState(isPreview ? 4 : 6);
  const [suggestion, setSuggestion] = useState<any>(null);
  const [showManual, setShowManual] = useState(false);
  const [customPrice, setCustomPrice] = useState('');

  const absoluteFloor = suggestion?.floor ?? materialCost + hours * 50;
  const fallbackPrice = absoluteFloor > 0 ? Math.round(absoluteFloor * 3.25) : 0;
  const suggestedPrice = suggestion ? Math.round((suggestion.min + suggestion.max) / 2) : fallbackPrice;

  const minP = suggestion?.min ?? Math.round((absoluteFloor * 1.2) / 50) * 50;
  const maxP = suggestion?.max ?? Math.round((absoluteFloor * 1.8) / 50) * 50;
  const rangeText = `₹${minP.toLocaleString('en-IN')} – ₹${maxP.toLocaleString('en-IN')}`;

  const acceptedPrice = customPrice ? parseInt(customPrice, 10) || suggestedPrice : suggestedPrice;

  const getSuggestion = async () => {
    if (isPreview || (materialCost === 0 && hours === 0)) {
      setSuggestion(null);
      return;
    }
    try {
      const response = await fetch(`${BACKEND_URL}/api/pricing/suggest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          material_cost: materialCost,
          hours_worked: hours,
          craft_type: route?.params?.craftType || 'other',
        }),
      });
      if (response.ok) {
        setSuggestion(await response.json());
      } else {
        setSuggestion(null);
      }
    } catch (error) {
      setSuggestion(null);
    }
  };

  useEffect(() => {
    const timer = setTimeout(getSuggestion, 400);
    return () => clearTimeout(timer);
  }, [materialCost, hours]);

  const goBack = () => {
    if (navigation?.canGoBack?.()) navigation.goBack();
    else navigation?.navigate('Home');
  };

  const accept = () => {
    navigation.navigate('Review', {
      photoUri,
      language,
      materialCost,
      hours,
      suggestedPrice: acceptedPrice,
      audioUri,
      t,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backButton} onPress={goBack} activeOpacity={0.7}>
            <MaterialIcons name="arrow-back" size={24} color={COLORS.onSurface} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.stepLabel}>Step 3 of 5</Text>
            <Text style={styles.headerTitle}>Set Fair Price</Text>
          </View>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.progressRow}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} style={[styles.progressSeg, i < 3 ? styles.progressSegActive : styles.progressSegInactive]} />
          ))}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Cost input */}
        <View style={styles.fieldBlock}>
          <Text style={styles.fieldLabel}>Material Cost (₹)</Text>
          <View style={styles.inputRow}>
            <View style={styles.inputWrap}>
              <Text style={styles.currencyPrefix}>₹</Text>
              <TextInput
                style={styles.numberInput}
                value={String(materialCost)}
                onChangeText={(v) => setMaterialCost(parseInt(v, 10) || 0)}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={COLORS.onSurfaceVariant}
              />
            </View>
            <TouchableOpacity style={styles.micButton} activeOpacity={0.85}>
              <MaterialIcons name="mic" size={24} color={COLORS.onSecondaryContainer} />
            </TouchableOpacity>
          </View>
          <Text style={styles.hint}>Say: "My material cost is 500 rupees"</Text>
        </View>

        {/* Hours input */}
        <View style={styles.fieldBlock}>
          <Text style={styles.fieldLabel}>Time Spent (hours)</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.numberInput, styles.hoursInput]}
              value={String(hours)}
              onChangeText={(v) => setHours(parseInt(v, 10) || 0)}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={COLORS.onSurfaceVariant}
            />
            <TouchableOpacity style={styles.micButton} activeOpacity={0.85}>
              <MaterialIcons name="mic" size={24} color={COLORS.onSecondaryContainer} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Get Price Suggestion button */}
        <TouchableOpacity style={styles.suggestButton} onPress={getSuggestion} activeOpacity={0.85}>
          <MaterialIcons name="calculate" size={24} color={COLORS.onSecondaryContainer} />
          <Text style={styles.suggestButtonText}>Get Price Suggestion</Text>
        </TouchableOpacity>

        {/* AI suggestion card */}
        <View style={styles.suggestionCard}>
          <View style={styles.suggestionHeader}>
            <Text style={styles.suggestionLabel}>Suggested Fair Price</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>eSARAS Match</Text>
            </View>
          </View>
          <Text style={styles.priceRange}>{rangeText}</Text>
          <Text style={styles.suggestionBody}>
            Based on your cost and similar brass products sold by artisans.
          </Text>
        </View>

        {/* Manual override box */}
        {showManual && (
          <View style={styles.manualBox}>
            <Text style={styles.fieldLabel}>Enter Your Own Price (₹)</Text>
            <TextInput
              style={styles.manualInput}
              value={customPrice}
              onChangeText={setCustomPrice}
              keyboardType="numeric"
              placeholder="e.g., 1500"
              placeholderTextColor={COLORS.onSurfaceVariant}
            />
          </View>
        )}
      </ScrollView>

      {/* Bottom actions */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.acceptButton} onPress={accept} activeOpacity={0.85}>
          <MaterialIcons name="check-circle" size={24} color={COLORS.onPrimary} />
          <Text style={styles.acceptButtonText}>Accept {customPrice ? `₹${customPrice}` : rangeText}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.ownPriceButton}
          onPress={() => setShowManual((v) => !v)}
          activeOpacity={0.85}
        >
          <MaterialIcons name="edit" size={24} color={COLORS.primary} />
          <Text style={styles.ownPriceButtonText}>Enter My Own Price</Text>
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
  progressSeg: { flex: 1, height: 6, borderRadius: 3 },
  progressSegActive: { backgroundColor: COLORS.primary },
  progressSegInactive: { backgroundColor: COLORS.surfaceContainerHighest },
  scrollContent: { gap: 16, paddingBottom: 16 },
  fieldBlock: { gap: 4 },
  fieldLabel: { fontSize: 14, fontWeight: '700', color: COLORS.onSurface },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  inputWrap: { flex: 1, position: 'relative', justifyContent: 'center' },
  currencyPrefix: { position: 'absolute', left: 16, fontSize: 24, fontWeight: '700', color: COLORS.onSurfaceVariant, zIndex: 1 },
  numberInput: { flex: 1, minHeight: 56, paddingLeft: 48, paddingRight: 16, borderRadius: 12, backgroundColor: COLORS.surfaceContainerLowest, borderWidth: 2, borderColor: COLORS.outlineVariant, fontSize: 24, fontWeight: '700', color: COLORS.onSurface },
  hoursInput: { paddingLeft: 16 },
  micButton: { width: 56, height: 56, borderRadius: 12, backgroundColor: COLORS.secondaryContainer, borderWidth: 1, borderColor: COLORS.outlineVariant, alignItems: 'center', justifyContent: 'center' },
  hint: { fontSize: 16, color: COLORS.onSurfaceVariant },
  suggestButton: { width: '100%', minHeight: 56, paddingHorizontal: 24, borderRadius: 12, backgroundColor: COLORS.secondaryContainer, borderWidth: 2, borderColor: COLORS.outlineVariant, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  suggestButtonText: { fontSize: 18, fontWeight: '700', color: COLORS.onSecondaryContainer },
  suggestionCard: { backgroundColor: COLORS.surfaceContainerLowest, borderWidth: 2, borderColor: COLORS.primary, borderRadius: 16, padding: 16, gap: 8 },
  suggestionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  suggestionLabel: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 9999, backgroundColor: COLORS.successContainer },
  badgeText: { fontSize: 12, fontWeight: '700', color: COLORS.onSuccessContainer },
  priceRange: { fontSize: 28, lineHeight: 34, fontWeight: '800', color: COLORS.onSurface },
  suggestionBody: { fontSize: 16, color: COLORS.onSurfaceVariant },
  manualBox: { backgroundColor: COLORS.surfaceContainerLow, borderWidth: 1, borderColor: COLORS.outlineVariant, borderRadius: 12, padding: 16, gap: 4 },
  manualInput: { minHeight: 56, paddingHorizontal: 16, borderRadius: 12, backgroundColor: COLORS.surfaceContainerLowest, borderWidth: 2, borderColor: COLORS.primary, fontSize: 24, fontWeight: '700', color: COLORS.onSurface },
  footer: { gap: 8, paddingBottom: 16 },
  acceptButton: { width: '100%', minHeight: 56, paddingHorizontal: 24, paddingVertical: 16, borderRadius: 12, backgroundColor: COLORS.primary, borderWidth: 2, borderColor: COLORS.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  acceptButtonText: { fontSize: 18, fontWeight: '700', color: COLORS.onPrimary },
  ownPriceButton: { width: '100%', minHeight: 56, paddingHorizontal: 24, paddingVertical: 16, borderRadius: 12, backgroundColor: COLORS.surfaceContainerLowest, borderWidth: 2, borderColor: COLORS.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  ownPriceButtonText: { fontSize: 18, fontWeight: '700', color: COLORS.primary },
});