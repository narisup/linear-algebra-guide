import { ThemeMode, useTheme } from './themeContext';

export interface CanvasPalette {
  mode: ThemeMode;
  isDark: boolean;
  // Core 2D Canvas & Scene Tokens
  bg: string;
  grid: string;
  axes: string;
  tickText: string;
  axisLabelText: string;
  primary: string;
  secondary: string;
  tertiary: string;
  ok: string;
  err: string;
  text: string;
  textMuted: string;
  badgeBg: string;
  badgeBorder: string;
  surface: string;
  elevated: string;
  border: string;
  borderStrong: string;
  handleFill: string;
  // Translucent fills for polygons, sectors, and grids
  primaryFill: string;
  secondaryFill: string;
  tertiaryFill: string;
  okFill: string;
  errFill: string;
  warpedGrid: string;
  warpedGridFlip: string;
  dashedRef: string;
  // Three.js numeric hex equivalents
  three: {
    bg: number;
    gridCenter: number;
    gridLines: number;
    axisX: number;
    axisY: number;
    axisZ: number;
    primary: number;
    secondary: number;
    tertiary: number;
    ok: number;
    err: number;
    metalDark: number;
    metalLight: number;
  };
}

export const CANVAS_PALETTES: Record<ThemeMode, CanvasPalette> = {
  dark: {
    mode: 'dark',
    isDark: true,
    bg: '#151314',
    grid: '#262224',
    axes: '#5E5659',
    tickText: '#8E8589',
    axisLabelText: '#CFC8CB',
    primary: '#D96B82',
    secondary: '#C8A258',
    tertiary: '#6BA3BE',
    ok: '#5CB88A',
    err: '#E06C7D',
    text: '#F2EFEF',
    textMuted: '#A39A9E',
    badgeBg: '#1E1B1C',
    badgeBorder: '#353033',
    surface: '#191718',
    elevated: '#211E20',
    border: '#2A2628',
    borderStrong: '#3B3538',
    handleFill: '#151314',
    primaryFill: 'rgba(217, 107, 130, 0.20)',
    secondaryFill: 'rgba(200, 162, 88, 0.20)',
    tertiaryFill: 'rgba(107, 163, 190, 0.18)',
    okFill: 'rgba(92, 184, 138, 0.20)',
    errFill: 'rgba(224, 108, 125, 0.20)',
    warpedGrid: 'rgba(107, 163, 190, 0.18)',
    warpedGridFlip: 'rgba(217, 107, 130, 0.18)',
    dashedRef: 'rgba(163, 154, 158, 0.42)',
    three: {
      bg: 0x151314,
      gridCenter: 0x453e41,
      gridLines: 0x262224,
      axisX: 0x6e6568,
      axisY: 0x6e6568,
      axisZ: 0x9c9296,
      primary: 0xd96b82,
      secondary: 0xc8a258,
      tertiary: 0x6ba3be,
      ok: 0x5cb88a,
      err: 0xe06c7d,
      metalDark: 0x3b3538,
      metalLight: 0x8e8589,
    },
  },
  light: {
    mode: 'light',
    isDark: false,
    bg: '#FFFFFF',
    grid: '#EDE8DF',
    axes: '#8C827D',
    tickText: '#756C68',
    axisLabelText: '#3A3537',
    primary: '#8C1D35',
    secondary: '#B07D2B',
    tertiary: '#2B6282',
    ok: '#266D4B',
    err: '#A8263A',
    text: '#1A1819',
    textMuted: '#5C5457',
    badgeBg: '#F5F2EB',
    badgeBorder: '#D9D2C7',
    surface: '#FFFFFF',
    elevated: '#F6F3EC',
    border: '#E2DCD2',
    borderStrong: '#CCC4B8',
    handleFill: '#FFFFFF',
    primaryFill: 'rgba(140, 29, 53, 0.14)',
    secondaryFill: 'rgba(176, 125, 43, 0.16)',
    tertiaryFill: 'rgba(43, 98, 130, 0.14)',
    okFill: 'rgba(38, 109, 75, 0.15)',
    errFill: 'rgba(168, 38, 58, 0.15)',
    warpedGrid: 'rgba(43, 98, 130, 0.16)',
    warpedGridFlip: 'rgba(140, 29, 53, 0.16)',
    dashedRef: 'rgba(117, 108, 104, 0.48)',
    three: {
      bg: 0xffffff,
      gridCenter: 0xc7bfb2,
      gridLines: 0xede8df,
      axisX: 0x8c827d,
      axisY: 0x8c827d,
      axisZ: 0x5c5457,
      primary: 0x8c1d35,
      secondary: 0xb07d2b,
      tertiary: 0x2b6282,
      ok: 0x266d4b,
      err: 0xa8263a,
      metalDark: 0x756c68,
      metalLight: 0xb5ada4,
    },
  },
};

export function useCanvasPalette(): CanvasPalette {
  const { theme } = useTheme();
  return CANVAS_PALETTES[theme];
}

export { CanvasLabelPlacer, makeTightViewport } from '../visualizers/canvasUtils';
export type { LabelObstacle, PlacedLabel, TightViewportOptions } from '../visualizers/canvasUtils';
