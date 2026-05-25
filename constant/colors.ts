// constants/colors.ts
export const Colors = {
  red: '#CC2B2A',
  redLight: '#E56B69',
  redOpacity: '#FDF4F4',

  white: '#FDFDFD',
  black: '#212121',
  gray: '#A1A1A1',
  grayLight: '#E0E0E0',

  yellow: '#FFF4D3',
  green: '#69964A',
  greenDark: '#4CAF50',
  greenLight: '#F1F8E9',
  orange: '#F68211',

  blue: '#2296F3',
  blueLight: '#E3F2FD',

  transparent: 'transparent',
} as const;

export type ColorName = keyof typeof Colors;
