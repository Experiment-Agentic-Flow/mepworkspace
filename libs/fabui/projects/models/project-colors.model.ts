export interface ProjectColor {
  id: string;
  hex: string;
  name: string;
}

const PROJECT_COLORS: ProjectColor[] = [
  { id: 'crimson', hex: '#E6194B', name: 'Crimson' },
  { id: 'green', hex: '#2E7D32', name: 'Green' },
  { id: 'yellow', hex: '#FFE119', name: 'Yellow' },
  { id: 'blue', hex: '#4363D8', name: 'Blue' },
  { id: 'orange', hex: '#FF9A40', name: 'Orange' },
  { id: 'purple', hex: '#911EB4', name: 'Purple' },
  { id: 'cyan', hex: '#42D4F4', name: 'Cyan' },
  { id: 'magenta', hex: '#C020B0', name: 'Magenta' },
  { id: 'lime', hex: '#BFEF45', name: 'Lime' },
  { id: 'pink', hex: '#FABED4', name: 'Pink' },
  { id: 'teal', hex: '#2E7570', name: 'Teal' },
  { id: 'lavender', hex: '#DCBEFF', name: 'Lavender' },
  { id: 'brown', hex: '#9A6324', name: 'Brown' },
  { id: 'beige', hex: '#FFFAC8', name: 'Beige' },
  { id: 'maroon', hex: '#800000', name: 'Maroon' },
  { id: 'mint', hex: '#AAFFC3', name: 'Mint' },
  { id: 'olive', hex: '#767600', name: 'Olive' },
  { id: 'apricot', hex: '#FFD8B1', name: 'Apricot' },
  { id: 'navy', hex: '#000075', name: 'Navy' },
  { id: 'grey', hex: '#707070', name: 'Grey' },
];

const PROJECT_COLORS_BY_ID: Record<string, ProjectColor> = {
  crimson: PROJECT_COLORS[0],
  green: PROJECT_COLORS[1],
  yellow: PROJECT_COLORS[2],
  blue: PROJECT_COLORS[3],
  orange: PROJECT_COLORS[4],
  purple: PROJECT_COLORS[5],
  cyan: PROJECT_COLORS[6],
  magenta: PROJECT_COLORS[7],
  lime: PROJECT_COLORS[8],
  pink: PROJECT_COLORS[9],
  teal: PROJECT_COLORS[10],
  lavender: PROJECT_COLORS[11],
  brown: PROJECT_COLORS[12],
  beige: PROJECT_COLORS[13],
  maroon: PROJECT_COLORS[14],
  mint: PROJECT_COLORS[15],
  olive: PROJECT_COLORS[16],
  apricot: PROJECT_COLORS[17],
  navy: PROJECT_COLORS[18],
  grey: PROJECT_COLORS[19],
};

const PROJECT_COLORS_BY_HEX: Record<string, ProjectColor> = {
  '#E6194B': PROJECT_COLORS[0],
  '#2E7D32': PROJECT_COLORS[1],
  '#FFE119': PROJECT_COLORS[2],
  '#4363D8': PROJECT_COLORS[3],
  '#FF9A40': PROJECT_COLORS[4],
  '#911EB4': PROJECT_COLORS[5],
  '#42D4F4': PROJECT_COLORS[6],
  '#C020B0': PROJECT_COLORS[7],
  '#BFEF45': PROJECT_COLORS[8],
  '#FABED4': PROJECT_COLORS[9],
  '#2E7570': PROJECT_COLORS[10],
  '#DCBEFF': PROJECT_COLORS[11],
  '#9A6324': PROJECT_COLORS[12],
  '#FFFAC8': PROJECT_COLORS[13],
  '#800000': PROJECT_COLORS[14],
  '#AAFFC3': PROJECT_COLORS[15],
  '#767600': PROJECT_COLORS[16],
  '#FFD8B1': PROJECT_COLORS[17],
  '#000075': PROJECT_COLORS[18],
  '#707070': PROJECT_COLORS[19],
};

export function getProjectColorById(id: string): ProjectColor | undefined {
  return PROJECT_COLORS_BY_ID[id];
}

export function getProjectColorByHex(hex: string): ProjectColor | undefined {
  return PROJECT_COLORS_BY_HEX[hex.toUpperCase()];
}

export function getProjectColors(): ProjectColor[] {
  return PROJECT_COLORS;
}

export function isLightColor(hex: string): boolean {
  const normalized = hex.replace('#', '').trim();
  if (normalized.length !== 6) {
    return false;
  }
  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return false;
  }
  // Relative luminance (sRGB) approximation.
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance >= 0.6;
}
