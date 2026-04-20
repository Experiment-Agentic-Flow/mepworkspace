export interface ProjectColor {
	id: string;
	hex: string;
	name: string;
}

const PROJECT_COLORS: ProjectColor[] = [
	{ id: 'green', hex: '#217821', name: 'Green' },
	{ id: 'orchid', hex: '#9B1D8E', name: 'Orchid' },
	{ id: 'saddle_brown', hex: '#8B4513', name: 'Saddle Brown' },
	{ id: 'midnight', hex: '#1A237E', name: 'Midnight' },
	{ id: 'burnt_orange', hex: '#AD4E00', name: 'Burnt Orange' },
	{ id: 'blue', hex: '#1A53B0', name: 'Blue' },
	{ id: 'gold', hex: '#8B6D00', name: 'Gold' },
	{ id: 'steel_blue', hex: '#006699', name: 'Steel Blue' },
	{ id: 'red', hex: '#B52020', name: 'Red' },
	{ id: 'teal', hex: '#007A7A', name: 'Teal' },
	{ id: 'magenta', hex: '#B81D6C', name: 'Magenta' },
	{ id: 'emerald', hex: '#007A54', name: 'Emerald' },
	{ id: 'purple', hex: '#6B21A8', name: 'Purple' },
	{ id: 'grey', hex: '#555555', name: 'Grey' },
];

const PROJECT_COLORS_BY_ID: Record<string, ProjectColor> = {
	green: PROJECT_COLORS[0],
	orchid: PROJECT_COLORS[1],
	saddle_brown: PROJECT_COLORS[2],
	midnight: PROJECT_COLORS[3],
	burnt_orange: PROJECT_COLORS[4],
	blue: PROJECT_COLORS[5],
	gold: PROJECT_COLORS[6],
	steel_blue: PROJECT_COLORS[7],
	red: PROJECT_COLORS[8],
	teal: PROJECT_COLORS[9],
	magenta: PROJECT_COLORS[10],
	emerald: PROJECT_COLORS[11],
	purple: PROJECT_COLORS[12],
	grey: PROJECT_COLORS[13],
};

const PROJECT_COLORS_BY_HEX: Record<string, ProjectColor> = {
	'#217821': PROJECT_COLORS[0],
	'#9B1D8E': PROJECT_COLORS[1],
	'#8B4513': PROJECT_COLORS[2],
	'#1A237E': PROJECT_COLORS[3],
	'#AD4E00': PROJECT_COLORS[4],
	'#1A53B0': PROJECT_COLORS[5],
	'#8B6D00': PROJECT_COLORS[6],
	'#006699': PROJECT_COLORS[7],
	'#B52020': PROJECT_COLORS[8],
	'#007A7A': PROJECT_COLORS[9],
	'#B81D6C': PROJECT_COLORS[10],
	'#007A54': PROJECT_COLORS[11],
	'#6B21A8': PROJECT_COLORS[12],
	'#555555': PROJECT_COLORS[13],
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
