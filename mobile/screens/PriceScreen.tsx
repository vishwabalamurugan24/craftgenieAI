import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';

import Assistant from '../components/Assistant';
import { TRANSLATIONS } from '../utils/translations';
import { BACKEND_URL } from '../utils/config';

export default function PriceScreen({ navigation, route }: any) {
  const t = route.params?.t || TRANSLATIONS.en;

  // Get all params passed from previous screens
  const { photoUri, language, audioUri } = route.params || {};

  const [materialCost, setMaterialCost] = useState(0);
  const [hours, setHours] = useState(0);
  const [suggestion, setSuggestion] = useState<any>(null);

  const absoluteFloor = suggestion?.floor ?? materialCost + hours * 50;
  // Local fallback, used only when the backend is not reachable.
  // The agreed rule is cost x 2.5 to cost x 4, so use the middle (x 3.25).
  const fallbackPrice = absoluteFloor > 0 ? Math.round(absoluteFloor * 3.25) : 0;
  const suggestedPrice = suggestion ? Math.round((suggestion.min + suggestion.max) / 2) : fallbackPrice;

  // Ask the backend for a fair price range (debounced).
  useEffect(() => {
    if (materialCost === 0 && hours === 0) {
      setSuggestion(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/pricing/suggest`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            material_cost: materialCost,
            hours_worked: hours,
            craft_type: route.params?.craftType || 'other',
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
    }, 400);

    return () => clearTimeout(timer);
  }, [materialCost, hours]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Assistant text={t.assistantPrice} language={language || 'en'} />

        <View style={styles.header}>
          <Text style={styles.headerTitle}>{t.priceTitle}</Text>
          <Text style={styles.headerSubtitle}>{t.speakSubtitle}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t.materialCost}</Text>
          <Text style={styles.cardValue}>₹ {materialCost}</Text>

          <View style={styles.buttonRow}>
            {[10, 50, 100, 500].map((amount) => (
              <TouchableOpacity key={amount} style={styles.addBtn} onPress={() => setMaterialCost(materialCost + amount)}>
                <Text style={styles.addBtnText}>+{amount}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity onPress={() => setMaterialCost(0)}>
            <Text style={styles.resetText}>{t.reset}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t.timeSpent}</Text>
          <Text style={styles.cardValue}>{hours} hrs</Text>

          <View style={styles.buttonRow}>
            {[1, 2, 4, 8].map((amt) => (
              <TouchableOpacity key={amt} style={styles.addBtn} onPress={() => setHours(hours + amt)}>
                <Text style={styles.addBtnText}>+{amt} hr</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity onPress={() => setHours(0)}>
            <Text style={styles.resetText}>{t.reset}</Text>
          </TouchableOpacity>
        </View>

        {absoluteFloor > 0 && (
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>{t.suggestedPrice}</Text>
            <Text style={styles.resultPrice}>₹ {suggestedPrice}</Text>
            {suggestion && (
              <Text style={styles.resultRange}>
                Fair range: ₹{suggestion.min} - ₹{suggestion.max} (cost × 2.5 to × 4)
              </Text>
            )}
            <Text style={styles.resultSub}>*Never sell below ₹{Math.round(absoluteFloor)}</Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.cta, absoluteFloor === 0 && styles.ctaDisabled]}
          onPress={() =>
            navigation.navigate('Review', {
              photoUri,
              language,
              materialCost,
              hours,
              suggestedPrice,
              audioUri,
              t,
            })
          }
          disabled={absoluteFloor === 0}
        >
          <Text style={styles.ctaText}>{t.nextReview}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fdf8f0' },
  scrollContent: { padding: 24, paddingBottom: 100 },
  header: { marginBottom: 20, alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#8B4513' },
  headerSubtitle: { fontSize: 16, color: '#666', textAlign: 'center', marginTop: 8 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: '#e8d5b7' },
  cardTitle: { fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 8 },
  cardValue: { fontSize: 32, fontWeight: 'bold', color: '#8B4513', marginBottom: 16 },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  addBtn: { flex: 1, backgroundColor: '#f5e6d3', paddingVertical: 12, marginHorizontal: 4, borderRadius: 8, alignItems: 'center' },
  addBtnText: { fontSize: 16, fontWeight: 'bold', color: '#8B4513' },
  resetText: { color: '#d32f2f', fontSize: 14, textAlign: 'center', marginTop: 8 },
  resultCard: { backgroundColor: '#e8f5e9', borderRadius: 16, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: '#a5d6a7', marginTop: 8 },
  resultTitle: { fontSize: 18, fontWeight: '600', color: '#2e7d32', marginBottom: 8 },
  resultPrice: { fontSize: 48, fontWeight: 'bold', color: '#1b5e20', marginBottom: 8 },
  resultRange: { fontSize: 14, color: '#388e3c', marginBottom: 4 },
  resultSub: { fontSize: 14, color: '#388e3c', textAlign: 'center' },
  footer: { padding: 24, backgroundColor: '#fdf8f0' },
  cta: { backgroundColor: '#8B4513', paddingVertical: 18, borderRadius: 16, alignItems: 'center' },
  ctaDisabled: { backgroundColor: '#d4b896' },
  ctaText: { color: '#fff', fontSize: 20, fontWeight: '700' },
});
