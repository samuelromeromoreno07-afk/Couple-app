/// <reference types="jest" />
/* eslint-disable @typescript-eslint/no-require-imports -- jest.mock exige require() dentro de la fábrica */
/* Mocks de módulos nativos para probar las pantallas con el motor de React Native. */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('expo-crypto', () => ({ randomUUID: () => require('node:crypto').randomUUID() }));
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium' },
  NotificationFeedbackType: { Success: 'success' },
}));
jest.mock('expo-notifications', () => ({ requestPermissionsAsync: jest.fn(async () => ({ status: 'granted' })) }));
jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  getForegroundPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  getCurrentPositionAsync: jest.fn(async () => ({ coords: { latitude: 40.4168, longitude: -3.7038 } })),
  Accuracy: { Low: 2 },
}));
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'es' }] }));
