import { useColorScheme } from 'react-native';

const light = { bg: '#F6F4EF', card: '#FFFFFF', ink: '#111111', mute: '#6B6B6B', line: '#E4E0D8', panel: '#EFEBE3', accent: '#D3C9B1', good: '#1E7D4F', goodBg: '#E3F2E9', warn: '#9A6A00', warnBg: '#FFF2D6', bad: '#B3261E' };
const dark: typeof light = { bg: '#0E0E0E', card: '#1A1A1A', ink: '#F4F2EE', mute: '#A3A3A3', line: '#2C2C2C', panel: '#222222', accent: '#8C836E', good: '#5CC98E', goodBg: '#173324', warn: '#E8B84A', warnBg: '#3A2E12', bad: '#F2867E' };
export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
