// src/theme/index.ts

import { StyleSheet } from 'react-native';

export const Colors = {
  // Brand primaries
  purple: {
    900: '#1A0F3C',
    800: '#2D1B69',
    700: '#3D2585',
    600: '#4A2E9E',
    500: '#5E3DB8',
    400: '#7B5EA7',
    300: '#9B7ED4',
    200: '#C3A8E8',
    100: '#E4D7F7',
    50:  '#F5EEFF',
  },
  orange: {
    900: '#7A2700',
    800: '#A33500',
    700: '#CC4400',
    600: '#E85A1A',
    500: '#FF6B35',
    400: '#FF8C5A',
    300: '#FFA87A',
    200: '#FFC9A8',
    100: '#FFE4D4',
    50:  '#FFF3EE',
  },
  yellow: {
    900: '#7A5C00',
    800: '#A37A00',
    700: '#CC9A00',
    600: '#E5B800',
    500: '#FFD166',
    400: '#FFDA85',
    300: '#FFE3A3',
    200: '#FFEDC1',
    100: '#FFF6E0',
    50:  '#FFFBF0',
  },
  // Neutral
  gray: {
    900: '#111111',
    800: '#222222',
    700: '#444444',
    600: '#666666',
    500: '#888888',
    400: '#AAAAAA',
    300: '#CCCCCC',
    200: '#E0E0E0',
    100: '#F0F0F0',
    50:  '#F8F8F8',
  },
  // Semantic
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
  white: '#FFFFFF',
  black: '#000000',
} as const;

export const LightTheme = {
  colors: {
    background: Colors.purple[50],
    surface: Colors.white,
    surfaceSecondary: '#F8F4FF',
    header: Colors.purple[800],
    headerText: Colors.white,
    text: Colors.purple[900],
    textSecondary: Colors.purple[600],
    textMuted: '#9B8BB4',
    primary: Colors.purple[600],
    primaryLight: Colors.purple[100],
    accent: Colors.orange[500],
    accentLight: Colors.orange[100],
    highlight: Colors.yellow[500],
    highlightLight: Colors.yellow[50],
    border: 'rgba(75,46,158,0.12)',
    borderStrong: 'rgba(75,46,158,0.3)',
    card: Colors.white,
    cardAlt: '#F8F4FF',
    toggle: Colors.purple[600],
    toggleOff: '#D0C8E8',
    navBar: Colors.white,
    navBarBorder: 'rgba(75,46,158,0.08)',
    tabActive: Colors.purple[800],
    tabInactive: '#9B8BB4',
    statusBar: 'light-content' as const,
  },
};

export const DarkTheme = {
  colors: {
    background: Colors.purple[900],
    surface: Colors.purple[800],
    surfaceSecondary: '#231550',
    header: '#120B2E',
    headerText: Colors.white,
    text: Colors.gray[50],
    textSecondary: Colors.purple[200],
    textMuted: Colors.purple[400],
    primary: Colors.purple[400],
    primaryLight: Colors.purple[800],
    accent: Colors.orange[400],
    accentLight: Colors.orange[900],
    highlight: Colors.yellow[400],
    highlightLight: Colors.yellow[900],
    border: 'rgba(155,126,212,0.15)',
    borderStrong: 'rgba(155,126,212,0.35)',
    card: Colors.purple[800],
    cardAlt: '#231550',
    toggle: Colors.purple[400],
    toggleOff: Colors.purple[700],
    navBar: '#120B2E',
    navBarBorder: 'rgba(155,126,212,0.1)',
    tabActive: Colors.purple[200],
    tabInactive: Colors.purple[500],
    statusBar: 'light-content' as const,
  },
};

export type Theme = typeof LightTheme;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const FontSize = {
  xs: 10,
  sm: 11,
  base: 12,
  md: 13,
  lg: 14,
  xl: 16,
  xxl: 18,
  title: 20,
  hero: 24,
  display: 32,
  jumbo: 52,
} as const;

export const FontWeight = {
  light: '300',
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  full: 999,
} as const;

export const Shadows = {
  sm: {
    shadowColor: Colors.purple[900],
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: Colors.purple[900],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  accent: {
    shadowColor: Colors.orange[500],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 6,
  },
} as const;

// Common shared styles
export const GlobalStyles = StyleSheet.create({
  flex1: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
  screenPadding: { paddingHorizontal: Spacing.lg },
  sectionLabel: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: Spacing.sm,
  },
});
