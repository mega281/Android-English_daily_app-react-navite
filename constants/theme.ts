export const colors = {
  primary: '#2F7D78',
  secondary: '#5E8C83',
  primaryLight: '#E8F1EF',

  background: '#F7F8F6',
  surface: '#FFFFFF',

  text: '#202624',
  textSecondary: '#66706D',
  textDisabled: '#A5ADAA',

  border: '#E1E6E3',

  error: '#C75C5C',
  success: '#4F8A68',

  white: '#FFFFFF',
  black: '#000000',

  overlay: 'rgba(255, 255, 255, 0.3)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  small: 8,
  button: 12,
  input: 12,
  card: 16,
  large: 20,
  round: 999,
} as const;

export const typography = {
  display: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '700' as const,
  },

  heading: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '700' as const,
  },

  subheading: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '600' as const,
  },

  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400' as const,
  },

  bodyMedium: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500' as const,
  },

  caption: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400' as const,
  },

  small: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400' as const,
  },
} as const;

export const theme = {
  colors,
  spacing,
  radius,
  typography,
} as const;