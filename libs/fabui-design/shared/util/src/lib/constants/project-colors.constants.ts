/**
 * Project color palette for project cards, wizards, and settings.
 * Used when selecting or displaying project colors.
 */
export const PROJECT_COLOR_PALETTE: string[] = [
  '#E6194B',
  '#3CB44B',
  '#FFE119',
  '#4363D8',
  '#F58231',
  '#911EB4',
  '#42D4F4',
  '#F032E6',
  '#BFEF45',
  '#FABED4',
  '#469990',
  '#DCBEFF',
  '#9A6324',
  '#FFFAC8',
  '#800000',
  '#AAFFC3',
  '#808000',
  '#FFD8B1',
  '#000075',
  '#A9A9A9',
];

const PROJECT_COLOR_NAMES: Record<string, string> = {
  '#e6194b': 'Crimson',
  '#3cb44b': 'Green',
  '#ffe119': 'Yellow',
  '#4363d8': 'Blue',
  '#f58231': 'Orange',
  '#911eb4': 'Purple',
  '#42d4f4': 'Cyan',
  '#f032e6': 'Magenta',
  '#bfef45': 'Lime',
  '#fabed4': 'Pink',
  '#469990': 'Teal',
  '#dcbeff': 'Lavender',
  '#9a6324': 'Brown',
  '#fffac8': 'Beige',
  '#800000': 'Maroon',
  '#aaffc3': 'Mint',
  '#808000': 'Olive',
  '#ffd8b1': 'Apricot',
  '#000075': 'Navy',
  '#a9a9a9': 'Grey',
};

/** Get human-readable color name for accessibility (e.g., screen readers) */
export function getColorName(hex: string): string {
  return PROJECT_COLOR_NAMES[hex.toLowerCase()] || hex;
}
