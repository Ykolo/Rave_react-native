import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { NavigationContainer } from '@react-navigation/native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

import { persistor, store } from './src/store/store';
import { colors } from './src/theme';
import HomeScreen from './src/screens/HomeScreen';
import RecordScreen from './src/screens/RecordScreen';
import RaveScreen from './src/screens/RaveScreen';

const Tab = createMaterialTopTabNavigator();

const icons = {
  Home: 'home',
  Record: 'mic',
  RAVE: 'pulse',
};

const navTheme = {
  dark: true,
  colors: {
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    notification: colors.primary,
  },
};

export default function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <SafeAreaProvider>
          <StatusBar style="light" />
          <SafeAreaView
            style={{ flex: 1, backgroundColor: colors.background }}
            edges={['top', 'bottom']}
          >
          <NavigationContainer theme={navTheme}>
            <Tab.Navigator
              tabBarPosition="bottom"
              screenOptions={({ route }) => ({
                swipeEnabled: true,
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textMuted,
                tabBarStyle: {
                  backgroundColor: colors.surface,
                  borderTopColor: colors.border,
                  borderTopWidth: 1,
                },
                tabBarIndicatorStyle: { backgroundColor: colors.primary },
                tabBarShowIcon: true,
                tabBarLabelStyle: {
                  fontSize: 11,
                  fontWeight: '700',
                  textTransform: 'none',
                },
                tabBarIcon: ({ color }) => (
                  <Ionicons name={icons[route.name]} size={22} color={color} />
                ),
              })}
            >
              <Tab.Screen name="Home" component={HomeScreen} />
              <Tab.Screen name="Record" component={RecordScreen} />
              <Tab.Screen name="RAVE" component={RaveScreen} />
            </Tab.Navigator>
          </NavigationContainer>
          </SafeAreaView>
        </SafeAreaProvider>
      </PersistGate>
    </Provider>
  );
}
