import React from 'react';
import {StyleSheet, Text} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/HomeScreen';
import UserDetailScreen from '../screens/UserDetailScreen';
import RepoDetailScreen from '../screens/RepoDetailScreen';
import SearchScreen from '../screens/SearchScreen';
import BookmarksScreen from '../screens/BookmarksScreen';
import SettingsScreen from '../screens/SettingsScreen';
import {useAppDispatch, useAppSelector} from '../store/hooks';
import type {RootStackParamList, RootTabParamList} from '../types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<RootTabParamList>();

const HEADER_STYLE = {
  headerStyle: {backgroundColor: '#24292E'},
  headerTintColor: '#FFFFFF',
  headerTitleStyle: {fontWeight: '700' as const},
};

// ─────────────────────────────────────────────
//  Home Stack: List → UserDetail → RepoDetail
// ─────────────────────────────────────────────
function HomeStack() {
  const theme = useAppSelector(s => s.settings.theme);
  const isDark = theme === 'dark';

  const dynamicHeader = {
    headerStyle: {backgroundColor: isDark ? '#1C2128' : '#24292E'},
    headerTintColor: '#FFFFFF',
    headerTitleStyle: {fontWeight: '700' as const},
  };

  return (
    <Stack.Navigator screenOptions={dynamicHeader}>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{title: 'GitHub Users'}}
      />
      <Stack.Screen
        name="UserDetail"
        component={UserDetailScreen}
        options={({route}) => ({title: route.params.login})}
      />
      <Stack.Screen
        name="RepoDetail"
        component={RepoDetailScreen}
        options={({route}) => ({title: route.params.repoName})}
      />
    </Stack.Navigator>
  );
}

// ─────────────────────────────────────────────
//  Root Tab Navigator (4 tabs)
// ─────────────────────────────────────────────
export default function AppNavigator() {
  const theme = useAppSelector(s => s.settings.theme);
  const isDark = theme === 'dark';

  const dynamicHeader = {
    headerStyle: {backgroundColor: isDark ? '#1C2128' : '#24292E'},
    headerTintColor: '#FFFFFF',
    headerTitleStyle: {fontWeight: '700' as const},
  };

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: [
            styles.tabBar,
            {backgroundColor: isDark ? '#1C2128' : '#FFFFFF'},
          ],
          tabBarActiveTintColor: isDark ? '#539BF5' : '#0366D6',
          tabBarInactiveTintColor: '#8A949E',
          tabBarLabelStyle: styles.tabLabel,
        }}>
        <Tab.Screen
          name="HomeStack"
          component={HomeStack}
          options={{
            title: 'Browse',
            tabBarIcon: ({color}) => (
              <Text style={{fontSize: 20, color}}>👥</Text>
            ),
          }}
        />
        <Tab.Screen
          name="Search"
          component={SearchScreen}
          options={{
            title: 'Search',
            headerShown: true,
            ...dynamicHeader,
            tabBarIcon: ({color}) => (
              <Text style={{fontSize: 20, color}}>🔍</Text>
            ),
          }}
        />
        <Tab.Screen
          name="Bookmarks"
          component={BookmarksScreen}
          options={{
            title: 'Bookmarks',
            headerShown: true,
            ...dynamicHeader,
            tabBarIcon: ({color}) => (
              <Text style={{fontSize: 20, color}}>🔖</Text>
            ),
          }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            title: 'Settings',
            headerShown: true,
            ...dynamicHeader,
            tabBarIcon: ({color}) => (
              <Text style={{fontSize: 20, color}}>⚙️</Text>
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#FFFFFF',
    borderTopColor: '#E1E4E8',
    borderTopWidth: StyleSheet.hairlineWidth,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -1},
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
});
