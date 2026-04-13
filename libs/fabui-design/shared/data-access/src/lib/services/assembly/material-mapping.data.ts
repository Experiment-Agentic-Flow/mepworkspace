/**
 * Corsa standard material abbreviations (duct / pipe / hangers).
 * Source: product material list spreadsheet.
 */

export interface CorsaMaterialEntry {
  /** Display / parent material name */
  parentMaterial: string;
  /** Short label shown on cards and selection rows */
  corsaAbbreviation: string;
  /** Domain this row applies to */
  domain: 'Duct' | 'Pipe';
  /** Lowercase keywords for fuzzy matching raw Revit strings */
  matchKeywords: string[];
}

/** Duct materials — Corsa abbreviations */
export const CORSA_DUCT_MATERIALS: readonly CorsaMaterialEntry[] = [
  {
    parentMaterial: 'Galvanized Steel',
    corsaAbbreviation: 'Galvanized',
    domain: 'Duct',
    matchKeywords: ['galvanized', 'galv', 'g90', 'g-90', 'steel duct'],
  },
  {
    parentMaterial: 'Stainless Steel',
    corsaAbbreviation: 'Stainless',
    domain: 'Duct',
    matchKeywords: ['stainless', '304', '316', 'ss duct'],
  },
  {
    parentMaterial: 'Aluminum',
    corsaAbbreviation: 'Aluminum',
    domain: 'Duct',
    matchKeywords: ['aluminum', 'aluminium', 'alum'],
  },
  {
    parentMaterial: 'Black Iron',
    corsaAbbreviation: 'Black',
    domain: 'Duct',
    matchKeywords: ['black iron', 'black steel', 'grease duct'],
  },
  {
    parentMaterial: 'PVS / PCD',
    corsaAbbreviation: 'PVS',
    domain: 'Duct',
    matchKeywords: ['pvs', 'pcd', 'polyvinyl', 'coated duct'],
  },
];

/** Pipe materials — Corsa abbreviations */
export const CORSA_PIPE_MATERIALS: readonly CorsaMaterialEntry[] = [
  {
    parentMaterial: 'Copper (ACR)',
    corsaAbbreviation: 'Copper (ACR)',
    domain: 'Pipe',
    matchKeywords: ['acr', 'oxy-cleaned', 'refrigeration copper'],
  },
  {
    parentMaterial: 'Copper',
    corsaAbbreviation: 'Copper',
    domain: 'Pipe',
    matchKeywords: ['copper', ' type k', ' type l', ' type m', 'cu pipe'],
  },
  {
    parentMaterial: 'Carbon Steel',
    corsaAbbreviation: 'Carbon',
    domain: 'Pipe',
    matchKeywords: ['carbon steel', 'carbon', 'sch 40', 'sch 80', 'schedule', 'black pipe', 'steel pipe'],
  },
  {
    parentMaterial: 'Stainless Steel (Pipe)',
    corsaAbbreviation: 'Stainless',
    domain: 'Pipe',
    matchKeywords: ['stainless pipe', 'ss pipe', 'sanitary stainless'],
  },
  {
    parentMaterial: 'PVC / CPVC',
    corsaAbbreviation: 'PVC',
    domain: 'Pipe',
    matchKeywords: ['pvc', 'cpvc', 'dwv', 'sdr'],
  },
  {
    parentMaterial: 'Cast Iron',
    corsaAbbreviation: 'Cast',
    domain: 'Pipe',
    matchKeywords: ['cast iron', 'no-hub', 'service weight', 'sv ', 'xh '],
  },
  {
    parentMaterial: 'Ductile Iron',
    corsaAbbreviation: 'Ductile',
    domain: 'Pipe',
    matchKeywords: ['ductile iron', 'class 50', 'class 51'],
  },
  {
    parentMaterial: 'PEX / HDPE',
    corsaAbbreviation: 'PEX',
    domain: 'Pipe',
    matchKeywords: ['pex', 'hdpe', 'polyethylene'],
  },
];

export const CORSA_ALL_MATERIAL_ENTRIES: readonly CorsaMaterialEntry[] = [
  ...CORSA_DUCT_MATERIALS,
  ...CORSA_PIPE_MATERIALS,
];

/** Single row for Hangers: product rule — always show Corsa tag “Hanger”. */
export const CORSA_HANGER_ENTRY: CorsaMaterialEntry = {
  parentMaterial: 'Hanger',
  corsaAbbreviation: 'Hanger',
  domain: 'Duct',
  matchKeywords: ['hanger'],
};

/**
 * Accordion sections for the material-chip mockup (DUCT / PIPE / HANGERS), aligned with the Corsa spreadsheet.
 */
export interface CorsaMaterialGroupSection {
  id: 'duct' | 'pipe' | 'hangers';
  header: string;
  entries: readonly CorsaMaterialEntry[];
}

export const CORSA_MATERIAL_GROUP_SECTIONS: readonly CorsaMaterialGroupSection[] = [
  { id: 'duct', header: 'Duct', entries: CORSA_DUCT_MATERIALS },
  { id: 'pipe', header: 'Pipe', entries: CORSA_PIPE_MATERIALS },
  { id: 'hangers', header: 'Hangers', entries: [CORSA_HANGER_ENTRY] },
];
