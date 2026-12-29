import React from 'react';
import {
  NavigationProp,
  ParamListBase,
} from '@react-navigation/native';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const screens: {
  label: string;
  route: string;
  params?: object;
}[] = [
  {
    label: 'Profile Setup',
    route: 'ProfileSetup',
    params: { phone: '9876543210', userId: 'preview-user', preview: true },
  },
  { label: 'Home', route: 'Home', params: { preview: true } },
  { label: 'Camera', route: 'Snap', params: { language: 'en', preview: true } },
  { label: 'Voice', route: 'Speak', params: { language: 'en', preview: true } },
  { label: 'Pricing', route: 'Price', params: { language: 'en', preview: true } },
  {
    label: 'Listing Review',
    route: 'Review',
    params: { language: 'en', suggestedPrice: 650, preview: true },
  },
  {
    label: 'Publish Listing',
    route: 'Publish',
    params: {
      photoUri: 'https://placehold.co/96x96',
      title: 'Brass Dhokra Oil Lamp',
      suggestedPrice: 1500,
      priceRange: '₹1,200 – ₹1,800',
      description:
        'Handcrafted 8-inch brass Dhokra oil lamp for pooja and home decor.',
    },
  },
  { label: 'Marketplace', route: 'Marketplace', params: { preview: true } },
  { label: 'Product Detail', route: 'ProductDetail', params: { preview: true } },
  { label: 'Shopping Cart', route: 'ShoppingCart', params: { preview: true } },
  { label: 'Checkout', route: 'Checkout', params: { preview: true } },
  { label: 'Orders & Tracking', route: 'OrdersTracking', params: { preview: true } },
  { label: 'My Profile', route: 'Profile', params: { preview: true } },
  { label: 'My Products', route: 'MyProducts', params: { preview: true } },
];

export default function ScreenPreviewScreen({
  navigation,
}: {
  navigation: NavigationProp<ParamListBase>;
}) {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>CraftGenie screens</Text>
        <Text style={styles.subtitle}>
          Browse with mock data. Sign-in, backend requests, saving, and device
          permissions are disabled in this preview.
        </Text>

        <View style={styles.list}>
          {screens.map(({ label, route, params }) => (
            <TouchableOpacity
              key={route}
              accessibilityRole="button"
              onPress={() => navigation.navigate(route, params)}
              style={styles.card}
            >
              <Text style={styles.cardTitle}>{label}</Text>
              <Text style={styles.cardAction}>Open preview</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7faf9' },
  content: { padding: 24 },
  title: { color: '#005454', fontSize: 28, fontFamily: 'BricolageGrotesque_700Bold', fontWeight: 'bold', textAlign: 'center' },
  subtitle: { color: '#666', fontSize: 15, fontFamily: 'InstrumentSans_400Regular', lineHeight: 22, marginTop: 8, marginBottom: 24, textAlign: 'center' },
  list: { gap: 12 },
  card: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderColor: '#BEC9C8',
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 18,
  },
  cardTitle: { color: '#333', fontSize: 17, fontFamily: 'InstrumentSans_400Regular', fontWeight: '600' },
  cardAction: { color: '#005454', fontSize: 14, fontFamily: 'InstrumentSans_400Regular', fontWeight: '600' },
});
