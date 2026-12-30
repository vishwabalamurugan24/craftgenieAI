import React, { useCallback, useEffect, useState } from 'react';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { Text, TextInput, View } from 'react-native';

// Default body font for all text inputs and labels.
(Text as any).defaultProps = (Text as any).defaultProps || {};
(Text as any).defaultProps.style = { fontFamily: 'InstrumentSans_400Regular' };
(TextInput as any).defaultProps = (TextInput as any).defaultProps || {};
(TextInput as any).defaultProps.style = { fontFamily: 'InstrumentSans_400Regular' };
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from '@expo-google-fonts/bricolage-grotesque';
import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque';
import { useFonts as useInstrumentFonts } from '@expo-google-fonts/instrument-sans';
import { InstrumentSans_400Regular } from '@expo-google-fonts/instrument-sans';
import { useFonts as useFiraFonts } from '@expo-google-fonts/fira-code';
import { FiraCode_500Medium } from '@expo-google-fonts/fira-code';

import WelcomeScreen from './screens/WelcomeScreen';
import LanguageScreen from './screens/LanguageScreen';
import AuthScreen from './screens/AuthScreen';
import ProfileSetupScreen from './screens/ProfileSetupScreen';
import HomeScreen from './screens/HomeScreen';
import SnapScreen from './screens/SnapScreen';
import SpeakScreen from './screens/SpeakScreen';
import PriceScreen from './screens/PriceScreen';
import ReviewScreen from './screens/ReviewScreen';
import PublishScreen from './screens/PublishScreen';
import MarketplaceScreen from './screens/MarketplaceScreen';
import ProductDetailScreen from './screens/ProductDetailScreen';
import BuyerAuthScreen from './screens/BuyerAuthScreen';
import CheckoutScreen from './screens/CheckoutScreen';
import ShoppingCartScreen from './screens/ShoppingCartScreen';
import OrdersTrackingScreen from './screens/OrdersTrackingScreen';
import ProfileScreen from './screens/ProfileScreen';
import MyProductsScreen from './screens/MyProductsScreen';
import ScreenPreviewScreen from './screens/ScreenPreviewScreen';
import MinionGuide from './components/MinionGuide';
import { loadRole } from './utils/roleStore';
import { loadLanguage } from './utils/languageStore';
import { loadProfileName } from './utils/profileStore';

const Stack = createNativeStackNavigator();
const navigationRef = createNavigationContainerRef<any>();
const screenPreviewEnabled = process.env.EXPO_PUBLIC_SCREEN_PREVIEW === 'true';

export default function App() {
  const [bricolageLoaded] = useFonts({
    BricolageGrotesque_700Bold,
  });
  const [instrumentLoaded] = useInstrumentFonts({
    InstrumentSans_400Regular,
  });
  const [firaLoaded] = useFiraFonts({
    FiraCode_500Medium,
  });
  const [routeName, setRouteName] = useState('Language');

  useEffect(() => {
    void loadRole();
    void loadLanguage();
    void loadProfileName();
  }, []);

  const syncRoute = useCallback(() => {
    if (navigationRef.isReady()) {
      setRouteName(navigationRef.getCurrentRoute()?.name || 'Language');
    }
  }, []);

  const goToRoute = useCallback((name: string) => {
    if (navigationRef.isReady()) {
      (navigationRef as any).navigate(name);
    }
  }, []);

  if (!bricolageLoaded || !instrumentLoaded || !firaLoaded) {
    return null;
  }

  return (
    <NavigationContainer ref={navigationRef} onReady={syncRoute} onStateChange={syncRoute}>
      <View style={{ flex: 1 }}>
      <Stack.Navigator
                  initialRouteName="Language"
        screenOptions={({ route }) => ({
          headerShown: screenPreviewEnabled
            && (route.name === 'ScreenPreview' || (route.params as any)?.preview === true),
        })}
      >
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Language" component={LanguageScreen} />
          <Stack.Screen name="Auth" component={AuthScreen} />
          <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Snap" component={SnapScreen} />
          <Stack.Screen name="Speak" component={SpeakScreen} />
          <Stack.Screen name="Price" component={PriceScreen} />
          <Stack.Screen name="Review" component={ReviewScreen} />
          <Stack.Screen name="Publish" component={PublishScreen} />
          <Stack.Screen name="Marketplace" component={MarketplaceScreen} />
          <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
          <Stack.Screen name="BuyerAuth" component={BuyerAuthScreen} />
          <Stack.Screen name="ShoppingCart" component={ShoppingCartScreen} />
          <Stack.Screen name="Checkout" component={CheckoutScreen} />
          <Stack.Screen name="OrdersTracking" component={OrdersTrackingScreen} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="MyProducts" component={MyProductsScreen} />
          {screenPreviewEnabled && (
            <Stack.Screen
              name="ScreenPreview"
              component={ScreenPreviewScreen}
              options={{ title: 'Preview screens' }}
            />
          )}
        </Stack.Navigator>
        <MinionGuide routeName={routeName} onNavigate={goToRoute} />
      </View>
      </NavigationContainer>
  );
}