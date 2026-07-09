/**
 * Project color palette for project cards, wizards, and settings.
 * All colors pass WCAG AA 4.5:1 contrast when paired with the correct text color.
 * Use getTextColor() to determine white or dark text for any background.
 */
export const PROJECT_COLOR_PALETTE: string[] = [
  '#7C3AED', // Violet
  '#0369A1', // Ocean
  '#FFE119', // Yellow
  '#4363D8', // Blue
  '#FF9A40', // Orange
  '#911EB4', // Purple
  '#42D4F4', // Cyan
  '#C020B0', // Magenta
  '#7DD3FC', // Sky
  '#FABED4', // Pink
  '#2E7570', // Teal
  '#DCBEFF', // Lavender
  '#9A6324', // Brown
  '#FFFAC8', // Beige
  '#312E81', // Indigo
  '#C7D2FE', // Periwinkle
  '#767600', // Olive
  '#FFD8B1', // Apricot
  '#000075', // Navy
  '#707070', // Grey
];

const PROJECT_COLOR_NAMES: Record<string, string> = {
  '#7c3aed': 'Violet',
  '#0369a1': 'Ocean',
  '#ffe119': 'Yellow',
  '#4363d8': 'Blue',
  '#ff9a40': 'Orange',
  '#911eb4': 'Purple',
  '#42d4f4': 'Cyan',
  '#c020b0': 'Magenta',
  '#7dd3fc': 'Sky',
  '#fabed4': 'Pink',
  '#2e7570': 'Teal',
  '#dcbeff': 'Lavender',
  '#9a6324': 'Brown',
  '#fffac8': 'Beige',
  '#312e81': 'Indigo',
  '#c7d2fe': 'Periwinkle',
  '#767600': 'Olive',
  '#ffd8b1': 'Apricot',
  '#000075': 'Navy',
  '#707070': 'Grey',
};

/** Get human-readable color name for accessibility (e.g., screen readers) */
export function getColorName(hex: string): string {
  return PROJECT_COLOR_NAMES[hex.toLowerCase()] || hex;
}

function sRGBtoLinear(c: number): number {
  c /= 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function relativeLuminance(r: number, g: number, b: number): number {
  return 0.2126 * sRGBtoLinear(r) + 0.7152 * sRGBtoLinear(g) + 0.0722 * sRGBtoLinear(b);
}

/**
 * Returns the accessible text color for a given background hex color.
 * Returns '#FFFFFF' (white) for dark backgrounds, '#1A1A1A' (near-black) for light ones.
 * Picks whichever yields the higher WCAG contrast ratio.
 */
export function getTextColor(hex: string | undefined | null): string {
  if (!hex || hex.length < 7) {
    return '#1A1A1A';
  }
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const L = relativeLuminance(r, g, b);

  const contrastWhite = (1.0 + 0.05) / (L + 0.05);
  const darkL = relativeLuminance(26, 26, 26);
  const contrastDark = (L + 0.05) / (darkL + 0.05);

  return contrastWhite >= contrastDark ? '#FFFFFF' : '#1A1A1A';
}
