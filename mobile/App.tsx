import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from './screens/LoginScreen';
import ProfileSetupScreen from './screens/ProfileSetupScreen';
import HomeScreen from './screens/HomeScreen';
import SnapScreen from './screens/SnapScreen';
import SpeakScreen from './screens/SpeakScreen';
import PriceScreen from './screens/PriceScreen';
import ReviewScreen from './screens/ReviewScreen';
import MarketplaceScreen from './screens/MarketplaceScreen';
import MyProductsScreen from './screens/MyProductsScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Snap" component={SnapScreen} />
        <Stack.Screen name="Speak" component={SpeakScreen} />
        <Stack.Screen name="Price" component={PriceScreen} />
        <Stack.Screen name="Review" component={ReviewScreen} />
        <Stack.Screen name="Marketplace" component={MarketplaceScreen} />
        <Stack.Screen name="MyProducts" component={MyProductsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
