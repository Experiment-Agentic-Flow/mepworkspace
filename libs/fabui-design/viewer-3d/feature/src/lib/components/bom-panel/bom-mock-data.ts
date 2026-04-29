/**
 * Mock BOM Data Generator
 * Generates realistic BOM data for testing with 1000+ items
 */

import { BOMItem, BOMCategory, BOMItemStatus, WorkPackage, BOMAssembly, Spool } from './bom.models';

// ============================================================================
// Part Templates - Realistic fabrication parts
// ============================================================================

const PIPE_TEMPLATES = [
  {
    partNumber: 'P-2-SCH40',
    name: '2" Schedule 40 Pipe',
    size: '2"',
    diameter: 2,
    category: 'Pipe' as BOMCategory,
    material: 'Carbon Steel A53',
    weightPerFt: 3.65,
  },
  {
    partNumber: 'P-3-SCH40',
    name: '3" Schedule 40 Pipe',
    size: '3"',
    diameter: 3,
    category: 'Pipe' as BOMCategory,
    material: 'Carbon Steel A53',
    weightPerFt: 7.58,
  },
  {
    partNumber: 'P-4-SCH40',
    name: '4" Schedule 40 Pipe',
    size: '4"',
    diameter: 4,
    category: 'Pipe' as BOMCategory,
    material: 'Carbon Steel A53',
    weightPerFt: 10.79,
  },
  {
    partNumber: 'P-6-SCH40',
    name: '6" Schedule 40 Pipe',
    size: '6"',
    diameter: 6,
    category: 'Pipe' as BOMCategory,
    material: 'Carbon Steel A53',
    weightPerFt: 18.97,
  },
  {
    partNumber: 'P-8-SCH40',
    name: '8" Schedule 40 Pipe',
    size: '8"',
    diameter: 8,
    category: 'Pipe' as BOMCategory,
    material: 'Carbon Steel A53',
    weightPerFt: 28.55,
  },
  {
    partNumber: 'P-10-SCH40',
    name: '10" Schedule 40 Pipe',
    size: '10"',
    diameter: 10,
    category: 'Pipe' as BOMCategory,
    material: 'Carbon Steel A53',
    weightPerFt: 40.48,
  },
  {
    partNumber: 'P-12-SCH40',
    name: '12" Schedule 40 Pipe',
    size: '12"',
    diameter: 12,
    category: 'Pipe' as BOMCategory,
    material: 'Carbon Steel A53',
    weightPerFt: 49.56,
  },
  {
    partNumber: 'P-4-SS316',
    name: '4" Stainless Pipe',
    size: '4"',
    diameter: 4,
    category: 'Pipe' as BOMCategory,
    material: 'SS 316L',
    weightPerFt: 10.79,
  },
  {
    partNumber: 'P-6-SS316',
    name: '6" Stainless Pipe',
    size: '6"',
    diameter: 6,
    category: 'Pipe' as BOMCategory,
    material: 'SS 316L',
    weightPerFt: 18.97,
  },
];

const FITTING_TEMPLATES = [
  {
    partNumber: 'EL90-2',
    name: '2" 90° Elbow',
    size: '2"',
    diameter: 2,
    category: 'Fitting' as BOMCategory,
    material: 'Carbon Steel A234',
    angle: 90,
    weight: 1.5,
  },
  {
    partNumber: 'EL90-3',
    name: '3" 90° Elbow',
    size: '3"',
    diameter: 3,
    category: 'Fitting' as BOMCategory,
    material: 'Carbon Steel A234',
    angle: 90,
    weight: 3.2,
  },
  {
    partNumber: 'EL90-4',
    name: '4" 90° Elbow',
    size: '4"',
    diameter: 4,
    category: 'Fitting' as BOMCategory,
    material: 'Carbon Steel A234',
    angle: 90,
    weight: 5.8,
  },
  {
    partNumber: 'EL90-6',
    name: '6" 90° Elbow',
    size: '6"',
    diameter: 6,
    category: 'Fitting' as BOMCategory,
    material: 'Carbon Steel A234',
    angle: 90,
    weight: 12.5,
  },
  {
    partNumber: 'EL45-4',
    name: '4" 45° Elbow',
    size: '4"',
    diameter: 4,
    category: 'Fitting' as BOMCategory,
    material: 'Carbon Steel A234',
    angle: 45,
    weight: 4.2,
  },
  {
    partNumber: 'EL45-6',
    name: '6" 45° Elbow',
    size: '6"',
    diameter: 6,
    category: 'Fitting' as BOMCategory,
    material: 'Carbon Steel A234',
    angle: 45,
    weight: 9.1,
  },
  {
    partNumber: 'TEE-4',
    name: '4" Tee',
    size: '4"',
    diameter: 4,
    category: 'Fitting' as BOMCategory,
    material: 'Carbon Steel A234',
    weight: 8.5,
  },
  {
    partNumber: 'TEE-6',
    name: '6" Tee',
    size: '6"',
    diameter: 6,
    category: 'Fitting' as BOMCategory,
    material: 'Carbon Steel A234',
    weight: 18.2,
  },
  {
    partNumber: 'RED-6X4',
    name: '6" x 4" Reducer',
    size: '6"x4"',
    diameter: 6,
    category: 'Fitting' as BOMCategory,
    material: 'Carbon Steel A234',
    weight: 6.8,
  },
  {
    partNumber: 'RED-4X3',
    name: '4" x 3" Reducer',
    size: '4"x3"',
    diameter: 4,
    category: 'Fitting' as BOMCategory,
    material: 'Carbon Steel A234',
    weight: 3.2,
  },
];

const VALVE_TEMPLATES = [
  {
    partNumber: 'GV-2',
    name: '2" Gate Valve',
    size: '2"',
    diameter: 2,
    category: 'Valve' as BOMCategory,
    material: 'Cast Steel',
    weight: 15,
  },
  {
    partNumber: 'GV-4',
    name: '4" Gate Valve',
    size: '4"',
    diameter: 4,
    category: 'Valve' as BOMCategory,
    material: 'Cast Steel',
    weight: 45,
  },
  {
    partNumber: 'GV-6',
    name: '6" Gate Valve',
    size: '6"',
    diameter: 6,
    category: 'Valve' as BOMCategory,
    material: 'Cast Steel',
    weight: 85,
  },
  {
    partNumber: 'BV-2',
    name: '2" Ball Valve',
    size: '2"',
    diameter: 2,
    category: 'Valve' as BOMCategory,
    material: 'SS 316',
    weight: 8,
  },
  {
    partNumber: 'BV-4',
    name: '4" Ball Valve',
    size: '4"',
    diameter: 4,
    category: 'Valve' as BOMCategory,
    material: 'SS 316',
    weight: 22,
  },
  {
    partNumber: 'CV-4',
    name: '4" Check Valve',
    size: '4"',
    diameter: 4,
    category: 'Valve' as BOMCategory,
    material: 'Cast Steel',
    weight: 35,
  },
  {
    partNumber: 'CV-6',
    name: '6" Check Valve',
    size: '6"',
    diameter: 6,
    category: 'Valve' as BOMCategory,
    material: 'Cast Steel',
    weight: 65,
  },
];

const FLANGE_TEMPLATES = [
  {
    partNumber: 'WN-150-2',
    name: '2" WN Flange 150#',
    size: '2"',
    diameter: 2,
    category: 'Flange' as BOMCategory,
    material: 'Carbon Steel A105',
    weight: 4.5,
  },
  {
    partNumber: 'WN-150-4',
    name: '4" WN Flange 150#',
    size: '4"',
    diameter: 4,
    category: 'Flange' as BOMCategory,
    material: 'Carbon Steel A105',
    weight: 9.5,
  },
  {
    partNumber: 'WN-150-6',
    name: '6" WN Flange 150#',
    size: '6"',
    diameter: 6,
    category: 'Flange' as BOMCategory,
    material: 'Carbon Steel A105',
    weight: 15.5,
  },
  {
    partNumber: 'WN-300-4',
    name: '4" WN Flange 300#',
    size: '4"',
    diameter: 4,
    category: 'Flange' as BOMCategory,
    material: 'Carbon Steel A105',
    weight: 18,
  },
  {
    partNumber: 'WN-300-6',
    name: '6" WN Flange 300#',
    size: '6"',
    diameter: 6,
    category: 'Flange' as BOMCategory,
    material: 'Carbon Steel A105',
    weight: 32,
  },
  {
    partNumber: 'SO-150-4',
    name: '4" SO Flange 150#',
    size: '4"',
    diameter: 4,
    category: 'Flange' as BOMCategory,
    material: 'Carbon Steel A105',
    weight: 7.5,
  },
];

const STRUCTURAL_TEMPLATES = [
  {
    partNumber: 'W12X26',
    name: 'W12x26 Beam',
    size: 'W12x26',
    category: 'Structural Framing' as BOMCategory,
    material: 'A992 Steel',
    weightPerFt: 26,
  },
  {
    partNumber: 'W14X30',
    name: 'W14x30 Beam',
    size: 'W14x30',
    category: 'Structural Framing' as BOMCategory,
    material: 'A992 Steel',
    weightPerFt: 30,
  },
  {
    partNumber: 'W16X40',
    name: 'W16x40 Beam',
    size: 'W16x40',
    category: 'Structural Framing' as BOMCategory,
    material: 'A992 Steel',
    weightPerFt: 40,
  },
  {
    partNumber: 'W18X50',
    name: 'W18x50 Beam',
    size: 'W18x50',
    category: 'Structural Framing' as BOMCategory,
    material: 'A992 Steel',
    weightPerFt: 50,
  },
  {
    partNumber: 'HSS4X4',
    name: 'HSS 4x4x1/4 Column',
    size: '4"x4"',
    category: 'Structural Column' as BOMCategory,
    material: 'A500 Gr B',
    weightPerFt: 12.21,
  },
  {
    partNumber: 'HSS6X6',
    name: 'HSS 6x6x3/8 Column',
    size: '6"x6"',
    category: 'Structural Column' as BOMCategory,
    material: 'A500 Gr B',
    weightPerFt: 27.48,
  },
  {
    partNumber: 'HSS8X8',
    name: 'HSS 8x8x1/2 Column',
    size: '8"x8"',
    category: 'Structural Column' as BOMCategory,
    material: 'A500 Gr B',
    weightPerFt: 48.85,
  },
  {
    partNumber: 'C10X15',
    name: 'C10x15.3 Channel',
    size: 'C10x15.3',
    category: 'Structural Framing' as BOMCategory,
    material: 'A36 Steel',
    weightPerFt: 15.3,
  },
  {
    partNumber: 'L4X4',
    name: 'L4x4x1/4 Angle',
    size: '4"x4"',
    category: 'Structural Framing' as BOMCategory,
    material: 'A36 Steel',
    weightPerFt: 6.6,
  },
];

const PLATE_TEMPLATES = [
  {
    partNumber: 'BP-12X12',
    name: '12x12x1/2 Base Plate',
    size: '12"x12"',
    category: 'Plate' as BOMCategory,
    material: 'A36 Steel',
    weight: 24.5,
  },
  {
    partNumber: 'BP-16X16',
    name: '16x16x3/4 Base Plate',
    size: '16"x16"',
    category: 'Plate' as BOMCategory,
    material: 'A36 Steel',
    weight: 52.3,
  },
  {
    partNumber: 'GP-8X8',
    name: '8x8x3/8 Gusset Plate',
    size: '8"x8"',
    category: 'Structural Connection' as BOMCategory,
    material: 'A36 Steel',
    weight: 7.7,
  },
  {
    partNumber: 'SP-6X12',
    name: '6x12x1/2 Stiffener Plate',
    size: '6"x12"',
    category: 'Structural Connection' as BOMCategory,
    material: 'A36 Steel',
    weight: 12.2,
  },
];

const FASTENER_TEMPLATES = [
  {
    partNumber: 'AB-3/4X3',
    name: '3/4" x 3" Anchor Bolt',
    size: '3/4"',
    category: 'Fastener' as BOMCategory,
    material: 'A325',
    weight: 0.42,
  },
  {
    partNumber: 'AB-1X4',
    name: '1" x 4" Anchor Bolt',
    size: '1"',
    category: 'Fastener' as BOMCategory,
    material: 'A325',
    weight: 0.89,
  },
  {
    partNumber: 'HB-3/4X2',
    name: '3/4" x 2" Hex Bolt',
    size: '3/4"',
    category: 'Fastener' as BOMCategory,
    material: 'A325',
    weight: 0.28,
  },
  {
    partNumber: 'HB-7/8X3',
    name: '7/8" x 3" Hex Bolt',
    size: '7/8"',
    category: 'Fastener' as BOMCategory,
    material: 'A325',
    weight: 0.52,
  },
  {
    partNumber: 'NUT-3/4',
    name: '3/4" Heavy Hex Nut',
    size: '3/4"',
    category: 'Fastener' as BOMCategory,
    material: 'A563',
    weight: 0.12,
  },
  {
    partNumber: 'NUT-7/8',
    name: '7/8" Heavy Hex Nut',
    size: '7/8"',
    category: 'Fastener' as BOMCategory,
    material: 'A563',
    weight: 0.18,
  },
  {
    partNumber: 'WASH-3/4',
    name: '3/4" Hardened Washer',
    size: '3/4"',
    category: 'Fastener' as BOMCategory,
    material: 'F436',
    weight: 0.06,
  },
];

const SUPPORT_TEMPLATES = [
  {
    partNumber: 'PS-4',
    name: '4" Pipe Support',
    size: '4"',
    category: 'Support' as BOMCategory,
    material: 'Carbon Steel',
    weight: 8.5,
  },
  {
    partNumber: 'PS-6',
    name: '6" Pipe Support',
    size: '6"',
    category: 'Support' as BOMCategory,
    material: 'Carbon Steel',
    weight: 12.3,
  },
  {
    partNumber: 'PS-8',
    name: '8" Pipe Support',
    size: '8"',
    category: 'Support' as BOMCategory,
    material: 'Carbon Steel',
    weight: 16.8,
  },
  {
    partNumber: 'HG-4',
    name: '4" Pipe Hanger',
    size: '4"',
    category: 'Support' as BOMCategory,
    material: 'Carbon Steel',
    weight: 4.2,
  },
  {
    partNumber: 'HG-6',
    name: '6" Pipe Hanger',
    size: '6"',
    category: 'Support' as BOMCategory,
    material: 'Carbon Steel',
    weight: 6.5,
  },
  {
    partNumber: 'CLAMP-4',
    name: '4" U-Bolt Clamp',
    size: '4"',
    category: 'Support' as BOMCategory,
    material: 'Carbon Steel',
    weight: 1.8,
  },
  {
    partNumber: 'CLAMP-6',
    name: '6" U-Bolt Clamp',
    size: '6"',
    category: 'Support' as BOMCategory,
    material: 'Carbon Steel',
    weight: 2.6,
  },
];

// ============================================================================
// Work Packages & Assemblies
// ============================================================================

const WORK_PACKAGES = [
  { id: 'wp-001', name: 'WP-001 Main Header', description: 'Main process header piping' },
  { id: 'wp-002', name: 'WP-002 Branch Lines', description: 'Branch line connections' },
  { id: 'wp-003', name: 'WP-003 Equipment Tie-ins', description: 'Equipment connection piping' },
  { id: 'wp-004', name: 'WP-004 Structural Steel', description: 'Primary structural steel' },
  { id: 'wp-005', name: 'WP-005 Pipe Supports', description: 'Pipe support steel' },
  { id: 'wp-006', name: 'WP-006 Valve Stations', description: 'Valve station assemblies' },
];

const SPOOLS = [
  { id: 'sp-001', name: 'SP-001', workPackageId: 'wp-001' },
  { id: 'sp-002', name: 'SP-002', workPackageId: 'wp-001' },
  { id: 'sp-003', name: 'SP-003', workPackageId: 'wp-001' },
  { id: 'sp-004', name: 'SP-004', workPackageId: 'wp-002' },
  { id: 'sp-005', name: 'SP-005', workPackageId: 'wp-002' },
  { id: 'sp-006', name: 'SP-006', workPackageId: 'wp-003' },
  { id: 'sp-007', name: 'SP-007', workPackageId: 'wp-003' },
  { id: 'sp-008', name: 'SP-008', workPackageId: 'wp-006' },
];

const ASSEMBLIES = [
  { id: 'asm-001', name: 'ASM-001 Header Assembly', workPackageId: 'wp-001' },
  { id: 'asm-002', name: 'ASM-002 Manifold Assembly', workPackageId: 'wp-002' },
  { id: 'asm-003', name: 'ASM-003 Pump Skid', workPackageId: 'wp-003' },
  { id: 'asm-004', name: 'ASM-004 Steel Frame A', workPackageId: 'wp-004' },
  { id: 'asm-005', name: 'ASM-005 Steel Frame B', workPackageId: 'wp-004' },
  { id: 'asm-006', name: 'ASM-006 Valve Station 1', workPackageId: 'wp-006' },
];

// ============================================================================
// Generator Functions
// ============================================================================

function generateRandomPosition(): { x: number; y: number; z: number } {
  return {
    x: Math.round((Math.random() * 200 - 100) * 100) / 100,
    y: Math.round((Math.random() * 200 - 100) * 100) / 100,
    z: Math.round(Math.random() * 50 * 100) / 100,
  };
}

function generateRandomLength(): number {
  const lengths = [3, 5, 6, 8, 10, 12, 15, 18, 20, 24, 30];
  return lengths[Math.floor(Math.random() * lengths.length)];
}

function getRandomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomQuantity(max: number = 20): number {
  return Math.floor(Math.random() * max) + 1;
}

function generateGlobalId(): string {
  return `GID-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 9)}`;
}

const STATUSES: BOMItemStatus[] = ['pending', 'validated', 'approved', 'fabricated', 'shipped', 'installed'];
function getRandomStatus(): BOMItemStatus {
  const weights = [0.1, 0.25, 0.3, 0.2, 0.1, 0.05];
  const random = Math.random();
  let cumulative = 0;
  for (let i = 0; i < weights.length; i++) {
    cumulative += weights[i];
    if (random < cumulative) return STATUSES[i];
  }
  return 'pending';
}

// ============================================================================
// Main Generator
// ============================================================================

export function generateMockBOMData(itemCount: number = 1000): {
  items: BOMItem[];
  workPackages: WorkPackage[];
  assemblies: BOMAssembly[];
  spools: Spool[];
} {
  const items: BOMItem[] = [];
  let idCounter = 1;

  // Distribution of items by category
  const distribution = {
    pipes: Math.floor(itemCount * 0.25),
    fittings: Math.floor(itemCount * 0.2),
    valves: Math.floor(itemCount * 0.05),
    flanges: Math.floor(itemCount * 0.08),
    structural: Math.floor(itemCount * 0.15),
    plates: Math.floor(itemCount * 0.07),
    fasteners: Math.floor(itemCount * 0.12),
    supports: Math.floor(itemCount * 0.08),
  };

  // Generate Pipes
  for (let i = 0; i < distribution.pipes; i++) {
    const template = getRandomItem(PIPE_TEMPLATES);
    const length = generateRandomLength();
    const quantity = getRandomQuantity(8);
    const workPackage = getRandomItem(WORK_PACKAGES);
    const spool = SPOOLS.find((s) => s.workPackageId === workPackage.id) || getRandomItem(SPOOLS);
    const assembly = ASSEMBLIES.find((a) => a.workPackageId === workPackage.id);

    items.push({
      id: `bom-${String(idCounter++).padStart(5, '0')}`,
      globalId: generateGlobalId(),
      partNumber: template.partNumber,
      name: template.name,
      description: `${template.size} ${template.material} pipe, ${length}' length`,
      category: template.category,
      familyName: 'Process Piping',
      quantity,
      length,
      diameter: template.diameter,
      size: template.size,
      weight: template.weightPerFt,
      totalWeight: Math.round(template.weightPerFt * length * quantity * 100) / 100,
      cost: Math.round(template.weightPerFt * 2.5 * 100) / 100,
      totalCost: Math.round(template.weightPerFt * length * quantity * 2.5 * 100) / 100,
      position: { ...generateRandomPosition(), unit: 'ft' },
      properties: {
        material: template.material,
        schedule: 'SCH 40',
        seamType: 'ERW',
      },
      workPackageId: workPackage.id,
      workPackageName: workPackage.name,
      spoolId: spool.id,
      spoolName: spool.name,
      assemblyId: assembly?.id,
      assemblyName: assembly?.name,
      sourceModels: [
        { modelId: 'model-001', modelName: 'Process Model', elementIds: [`elem-${idCounter}`], importDate: new Date() },
      ],
      revitElementIds: [`revit-${idCounter}`],
      status: getRandomStatus(),
      lastModified: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      importSource: 'revit',
    });
  }

  // Generate Fittings
  for (let i = 0; i < distribution.fittings; i++) {
    const template = getRandomItem(FITTING_TEMPLATES);
    const quantity = getRandomQuantity(12);
    const workPackage = getRandomItem(WORK_PACKAGES);
    const spool = SPOOLS.find((s) => s.workPackageId === workPackage.id) || getRandomItem(SPOOLS);
    const assembly = ASSEMBLIES.find((a) => a.workPackageId === workPackage.id);
    // Fittings have a small length (typically 0.5 - 2 feet based on diameter)
    const fittingLength = Math.round((template.diameter * 0.3 + Math.random() * 0.5) * 100) / 100;

    items.push({
      id: `bom-${String(idCounter++).padStart(5, '0')}`,
      globalId: generateGlobalId(),
      partNumber: template.partNumber,
      name: template.name,
      description: `${template.size} ${template.material} fitting`,
      category: template.category,
      familyName: 'Pipe Fittings',
      quantity,
      length: fittingLength,
      diameter: template.diameter,
      size: template.size,
      weight: template.weight,
      totalWeight: Math.round(template.weight * quantity * 100) / 100,
      angle: template.angle,
      cost: Math.round(template.weight * 8 * 100) / 100,
      totalCost: Math.round(template.weight * quantity * 8 * 100) / 100,
      position: { ...generateRandomPosition(), unit: 'ft' },
      properties: {
        material: template.material,
        endType: 'Butt Weld',
        ...(template.angle && { angle: template.angle }),
      },
      workPackageId: workPackage.id,
      workPackageName: workPackage.name,
      spoolId: spool.id,
      spoolName: spool.name,
      assemblyId: assembly?.id,
      assemblyName: assembly?.name,
      sourceModels: [
        { modelId: 'model-001', modelName: 'Process Model', elementIds: [`elem-${idCounter}`], importDate: new Date() },
      ],
      revitElementIds: [`revit-${idCounter}`],
      status: getRandomStatus(),
      lastModified: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      importSource: 'revit',
    });
  }

  // Generate Valves
  for (let i = 0; i < distribution.valves; i++) {
    const template = getRandomItem(VALVE_TEMPLATES);
    const quantity = getRandomQuantity(4);
    const workPackage = getRandomItem(WORK_PACKAGES.filter((wp) => wp.id === 'wp-006' || Math.random() > 0.5));
    // Valve face-to-face length (typically 0.5 - 3 feet based on size and type)
    const valveLength = Math.round((template.diameter * 0.4 + Math.random() * 1) * 100) / 100;

    items.push({
      id: `bom-${String(idCounter++).padStart(5, '0')}`,
      globalId: generateGlobalId(),
      partNumber: template.partNumber,
      name: template.name,
      description: `${template.size} ${template.material} valve`,
      category: template.category,
      familyName: 'Valves',
      quantity,
      length: valveLength,
      diameter: template.diameter,
      size: template.size,
      weight: template.weight,
      totalWeight: Math.round(template.weight * quantity * 100) / 100,
      cost: Math.round(template.weight * 15 * 100) / 100,
      totalCost: Math.round(template.weight * quantity * 15 * 100) / 100,
      position: { ...generateRandomPosition(), unit: 'ft' },
      properties: {
        material: template.material,
        pressureClass: '150#',
        actuation: 'Manual',
      },
      workPackageId: workPackage.id,
      workPackageName: workPackage.name,
      sourceModels: [
        { modelId: 'model-001', modelName: 'Process Model', elementIds: [`elem-${idCounter}`], importDate: new Date() },
      ],
      revitElementIds: [`revit-${idCounter}`],
      status: getRandomStatus(),
      fabricationDrawingUrl: `/drawings/valves/${template.partNumber}.pdf`,
      lastModified: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      importSource: 'revit',
    });
  }

  // Generate Flanges
  for (let i = 0; i < distribution.flanges; i++) {
    const template = getRandomItem(FLANGE_TEMPLATES);
    const quantity = getRandomQuantity(16);
    const workPackage = getRandomItem(WORK_PACKAGES);
    const spool = SPOOLS.find((s) => s.workPackageId === workPackage.id) || getRandomItem(SPOOLS);

    items.push({
      id: `bom-${String(idCounter++).padStart(5, '0')}`,
      globalId: generateGlobalId(),
      partNumber: template.partNumber,
      name: template.name,
      description: `${template.size} ${template.material} flange`,
      category: template.category,
      familyName: 'Flanges',
      quantity,
      diameter: template.diameter,
      size: template.size,
      weight: template.weight,
      totalWeight: Math.round(template.weight * quantity * 100) / 100,
      cost: Math.round(template.weight * 6 * 100) / 100,
      totalCost: Math.round(template.weight * quantity * 6 * 100) / 100,
      position: { ...generateRandomPosition(), unit: 'ft' },
      properties: {
        material: template.material,
        pressureClass: template.partNumber.includes('300') ? '300#' : '150#',
        facing: 'RF',
      },
      workPackageId: workPackage.id,
      workPackageName: workPackage.name,
      spoolId: spool.id,
      spoolName: spool.name,
      sourceModels: [
        { modelId: 'model-001', modelName: 'Process Model', elementIds: [`elem-${idCounter}`], importDate: new Date() },
      ],
      revitElementIds: [`revit-${idCounter}`],
      status: getRandomStatus(),
      lastModified: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      importSource: 'revit',
    });
  }

  // Generate Structural
  for (let i = 0; i < distribution.structural; i++) {
    const template = getRandomItem(STRUCTURAL_TEMPLATES);
    const length = generateRandomLength();
    const quantity = getRandomQuantity(6);
    const workPackage =
      WORK_PACKAGES.find((wp) => wp.id === 'wp-004' || wp.id === 'wp-005') || getRandomItem(WORK_PACKAGES);
    const assembly = ASSEMBLIES.find((a) => a.workPackageId === workPackage.id);

    items.push({
      id: `bom-${String(idCounter++).padStart(5, '0')}`,
      globalId: generateGlobalId(),
      partNumber: template.partNumber,
      name: template.name,
      description: `${template.size} ${template.material}, ${length}' length`,
      category: template.category,
      familyName: 'Structural Steel',
      quantity,
      length,
      size: template.size,
      weight: template.weightPerFt,
      totalWeight: Math.round(template.weightPerFt * length * quantity * 100) / 100,
      cost: Math.round(template.weightPerFt * 1.8 * 100) / 100,
      totalCost: Math.round(template.weightPerFt * length * quantity * 1.8 * 100) / 100,
      position: { ...generateRandomPosition(), unit: 'ft' },
      properties: {
        material: template.material,
        grade: 'Grade 50',
        coating: 'Primer',
      },
      workPackageId: workPackage.id,
      workPackageName: workPackage.name,
      assemblyId: assembly?.id,
      assemblyName: assembly?.name,
      sourceModels: [
        {
          modelId: 'model-002',
          modelName: 'Structural Model',
          elementIds: [`elem-${idCounter}`],
          importDate: new Date(),
        },
      ],
      revitElementIds: [`revit-${idCounter}`],
      status: getRandomStatus(),
      fabricationDrawingUrl: `/drawings/structural/${template.partNumber}.pdf`,
      lastModified: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      importSource: 'revit',
    });
  }

  // Generate Plates
  for (let i = 0; i < distribution.plates; i++) {
    const template = getRandomItem(PLATE_TEMPLATES);
    const quantity = getRandomQuantity(12);
    const workPackage = WORK_PACKAGES.find((wp) => wp.id === 'wp-004') || getRandomItem(WORK_PACKAGES);
    const assembly = ASSEMBLIES.find((a) => a.workPackageId === workPackage.id);

    items.push({
      id: `bom-${String(idCounter++).padStart(5, '0')}`,
      globalId: generateGlobalId(),
      partNumber: template.partNumber,
      name: template.name,
      description: `${template.size} ${template.material} plate`,
      category: template.category,
      familyName: 'Plates & Connections',
      quantity,
      size: template.size,
      weight: template.weight,
      totalWeight: Math.round(template.weight * quantity * 100) / 100,
      cost: Math.round(template.weight * 2.2 * 100) / 100,
      totalCost: Math.round(template.weight * quantity * 2.2 * 100) / 100,
      position: { ...generateRandomPosition(), unit: 'ft' },
      properties: {
        material: template.material,
        finish: 'Mill',
      },
      workPackageId: workPackage.id,
      workPackageName: workPackage.name,
      assemblyId: assembly?.id,
      assemblyName: assembly?.name,
      sourceModels: [
        {
          modelId: 'model-002',
          modelName: 'Structural Model',
          elementIds: [`elem-${idCounter}`],
          importDate: new Date(),
        },
      ],
      revitElementIds: [`revit-${idCounter}`],
      status: getRandomStatus(),
      lastModified: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      importSource: 'revit',
    });
  }

  // Generate Fasteners
  for (let i = 0; i < distribution.fasteners; i++) {
    const template = getRandomItem(FASTENER_TEMPLATES);
    const quantity = getRandomQuantity(48);
    const workPackage = getRandomItem(WORK_PACKAGES);

    items.push({
      id: `bom-${String(idCounter++).padStart(5, '0')}`,
      globalId: generateGlobalId(),
      partNumber: template.partNumber,
      name: template.name,
      description: `${template.size} ${template.material} fastener`,
      category: template.category,
      familyName: 'Fasteners & Hardware',
      quantity,
      size: template.size,
      weight: template.weight,
      totalWeight: Math.round(template.weight * quantity * 100) / 100,
      cost: Math.round(template.weight * 12 * 100) / 100,
      totalCost: Math.round(template.weight * quantity * 12 * 100) / 100,
      properties: {
        material: template.material,
        grade: template.partNumber.includes('A325') ? 'A325' : template.partNumber.includes('A563') ? 'A563' : 'F436',
      },
      workPackageId: workPackage.id,
      workPackageName: workPackage.name,
      sourceModels: [
        {
          modelId: 'model-002',
          modelName: 'Structural Model',
          elementIds: [`elem-${idCounter}`],
          importDate: new Date(),
        },
      ],
      revitElementIds: [`revit-${idCounter}`],
      status: getRandomStatus(),
      lastModified: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      importSource: 'csv',
    });
  }

  // Generate Supports
  for (let i = 0; i < distribution.supports; i++) {
    const template = getRandomItem(SUPPORT_TEMPLATES);
    const quantity = getRandomQuantity(8);
    const workPackage = WORK_PACKAGES.find((wp) => wp.id === 'wp-005') || getRandomItem(WORK_PACKAGES);
    // Support length (typically 1 - 4 feet)
    const supportLength = Math.round((1 + Math.random() * 3) * 100) / 100;

    items.push({
      id: `bom-${String(idCounter++).padStart(5, '0')}`,
      globalId: generateGlobalId(),
      partNumber: template.partNumber,
      name: template.name,
      description: `${template.size} pipe support`,
      category: template.category,
      familyName: 'Pipe Supports',
      quantity,
      length: supportLength,
      size: template.size,
      weight: template.weight,
      totalWeight: Math.round(template.weight * quantity * 100) / 100,
      cost: Math.round(template.weight * 4 * 100) / 100,
      totalCost: Math.round(template.weight * quantity * 4 * 100) / 100,
      position: { ...generateRandomPosition(), unit: 'ft' },
      properties: {
        material: template.material,
        type: template.name.includes('Hanger') ? 'Hanger' : template.name.includes('Clamp') ? 'Clamp' : 'Stand',
      },
      workPackageId: workPackage.id,
      workPackageName: workPackage.name,
      sourceModels: [
        { modelId: 'model-003', modelName: 'Support Model', elementIds: [`elem-${idCounter}`], importDate: new Date() },
      ],
      revitElementIds: [`revit-${idCounter}`],
      status: getRandomStatus(),
      lastModified: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      importSource: 'revit',
    });
  }

  // Build work packages with item counts
  const workPackageData: WorkPackage[] = WORK_PACKAGES.map((wp) => {
    const wpItems = items.filter((item) => item.workPackageId === wp.id);
    return {
      id: wp.id,
      name: wp.name,
      description: wp.description,
      itemIds: wpItems.map((i) => i.id),
      totalWeight: Math.round(wpItems.reduce((sum, i) => sum + (i.totalWeight || 0), 0) * 100) / 100,
      totalCost: Math.round(wpItems.reduce((sum, i) => sum + (i.totalCost || 0), 0) * 100) / 100,
      itemCount: wpItems.length,
      priority: getRandomItem(['low', 'medium', 'high', 'critical'] as const),
      status: getRandomItem(['draft', 'active', 'completed'] as const),
    };
  });

  // Build assemblies
  const assemblyData: BOMAssembly[] = ASSEMBLIES.map((asm) => {
    const asmItems = items.filter((item) => item.assemblyId === asm.id);
    return {
      id: asm.id,
      name: asm.name,
      itemIds: asmItems.map((i) => i.id),
      totalWeight: Math.round(asmItems.reduce((sum, i) => sum + (i.totalWeight || 0), 0) * 100) / 100,
      totalCost: Math.round(asmItems.reduce((sum, i) => sum + (i.totalCost || 0), 0) * 100) / 100,
      itemCount: asmItems.length,
      status: getRandomStatus(),
    };
  });

  // Build spools
  const spoolData: Spool[] = SPOOLS.map((sp) => {
    const spItems = items.filter((item) => item.spoolId === sp.id);
    return {
      id: sp.id,
      name: sp.name,
      spoolNumber: sp.name,
      itemIds: spItems.map((i) => i.id),
      workPackageId: sp.workPackageId,
      totalWeight: Math.round(spItems.reduce((sum, i) => sum + (i.totalWeight || 0), 0) * 100) / 100,
      itemCount: spItems.length,
      status: getRandomItem(['pending', 'in-progress', 'completed'] as const),
    };
  });

  return {
    items,
    workPackages: workPackageData,
    assemblies: assemblyData,
    spools: spoolData,
  };
}
