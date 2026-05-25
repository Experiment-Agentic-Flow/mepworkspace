/**
 * Assembly Data Models
 *
 * Core data structures for MEP fabrication assembly management.
 * Adapted from Connect2Fab IFabItem structure with improvements
 * for Corsa integration.
 */

import { Bound3d, XYZ } from '../util/geometry';

// ============================================
// ENUMS
// ============================================

/**
 * Domain types for MEP fabrication
 */
export enum DomainType {
  None = 'None',
  Pipe = 'Pipe',
  Duct = 'Duct',
  Electrical = 'Electrical',
}

/**
 * Types of fabrication items
 */
export type FabItemType =
  | 'model' // Root 3D model node
  | 'domain' // Domain grouping (Pipe/Duct/Electrical)
  | 'category' // User-defined category/folder
  | 'assembly' // Assembly assembly
  | 'uwp' // Unassigned Work Package (transient)
  | 'wp' // Work Package
  | 'group' // Named grouping of assemblies + loose parts under a work package
  | 'loose' // Loose Components container
  | 'lc'; // Loose Component item

/**
 * Assembly status workflow states
 */
export enum AssemblyStatusType {
  None = 'None',
  ReadyForFabrication = 'Ready For Fabrication',
  InFabrication = 'In Fabrication',
  Fabricated = 'Fabricated',
  Shipped = 'Shipped',
  Installed = 'Installed',
  Mixed = 'Mixed', // When child assemblys have different statuses
}

/**
 * Part types in MEP systems
 */
export type PartType =
  | 'straight'
  | 'transition'
  | 'elbow'
  | 'tee'
  | 'wye'
  | 'cross'
  | 'takeoff'
  | 'union'
  | 'cap'
  | 'flange'
  | 'valve'
  | 'ptrap'
  | 'saddle'
  | 'cabletray'
  | 'channelcabletrayelbow'
  | 'channelcabletraytee'
  | 'laddercabletrayelbow'
  | 'laddercabletraytee'
  | 'hanger'
  | 'other';

/**
 * Profile types for connections
 */
export type ProfileType = 'round' | 'rectangular' | 'oval' | 'other';

// ============================================
// INTERFACES
// ============================================

/**
 * Assembly fabrication data (status tracking)
 */
export interface FabDataAssembly {
  ready: boolean;
  assemblyStatus?: AssemblyStatusType;
}

/**
 * Work package-specific data
 */
export interface FabDataWorkPackage {
  status?: string; // Work package status (Active, Completed, etc.)
}

/**
 * Model information for viewer integration
 */
export interface ModelInfo {
  modelId: string;
  versionId: string;
  name: string;
  isLoaded: boolean;
  placementPos?: XYZ;
}

/**
 * Connection point on a part
 */
export interface PartConnection {
  index: number;
  point: XYZ;
  direction: XYZ;
  profileType: ProfileType;
  connectedId?: string;
  width: number;
  height: number;
}

/**
 * Part information for run building
 */
export interface PartInfo {
  id: string;
  externalId: string;
  domain: DomainType;
  partType: PartType;
  connections: PartConnection[];
  boundingBox?: Bound3d;
  properties?: Record<string, unknown>;
}

/**
 * Main fabrication item structure
 *
 * This is the core hierarchical data structure that represents
 * models, domains, categories, assemblys, and work packages.
 */
export interface IFabItem {
  // Core identity
  fabItemType: FabItemType;
  id: string;
  name: string;

  // Hierarchy
  children?: IFabItem[];
  parent?: IFabItem;

  // Model reference (for 'model' type)
  modelInfo?: ModelInfo;

  // Domain reference (for 'domain' type and below)
  domain?: DomainType;

  // Assembly-specific data
  itemIds?: string[]; // External IDs of 3D elements in assembly
  assemblyColor?: string; // Display color
  isColorized?: true | false | 'some';
  isTagged?: true | false | 'some';
  tagHangers?: boolean;
  fabDataAssembly?: FabDataAssembly;
  materials?: string[];
  tags?: string[];

  // Work package-specific data
  workPackageColor?: string; // Display color for work package colorization
  fabDataWorkPackage?: FabDataWorkPackage;

  // Organization/custom assembly reference
  orgId?: string;
  drawingId?: string;

  // Work package association
  workPackageId?: string;
  /** When set, this assembly or loose-component row belongs to a WP group (see fabItemType "group"). */
  workPackageGroupId?: string;
  /** Workshop slug for default assignment (seeded WPs). */
  workshopSlug?: string;
  startDate?: Date; // Fabrication start date (work packages)
  deliveryDate?: Date; // End / need-by date (work packages)
  vdcDueDate?: Date; // VDC coordination due date
  fabricationStartDate?: Date; // Scheduled fabrication start date
  createdBy?: string;
  createdDate?: Date;
  sxExportDate?: Date; // SupplierXchange export date

  // Optional description (used for work packages and other items)
  description?: string;

  // Computed/cached values
  totalWeight?: number; // kg
  dimensions?: Bound3d;
  partCount?: number;
}

/**
 * Assembly creation request
 */
export interface AssemblyCreateRequest {
  name: string;
  elementIds: string[];
  modelId: string;
  domain: DomainType;
  parentPath?: string[];
  workPackageId?: string;
  color?: string;
}

/**
 * Assembly update request
 */
export interface AssemblyUpdateRequest {
  assemblyId: string;
  name?: string;
  elementIds?: string[];
  status?: AssemblyStatusType;
  workPackageId?: string;
  color?: string;
}

/**
 * Assembly creation result
 */
export interface AssemblyCreateResult {
  success: boolean;
  assemblyId?: string;
  assembly?: IFabItem;
  error?: string;
}

/**
 * Assembly preview (before creation)
 */
export interface AssemblyPreview {
  elementIds: string[];
  elementCount: number;
  estimatedWeight: number;
  dimensions: Bound3d;
  suggestedName: string;
  parts: PartInfo[];
}

/**
 * Assembly suggestion from auto-detection
 */
export interface AssemblySuggestion {
  elementIds: string[];
  confidence: number; // 0-100
  reason: string;
  preview: AssemblyPreview;
}

// ============================================
// WORK PACKAGE REQUEST/RESULT INTERFACES
// ============================================

/**
 * Work package creation request
 */
export interface WorkPackageCreateRequest {
  name: string;
  startDate?: Date;
  endDate?: Date;
  color?: string;
  description?: string;
  status?: string;
  tags?: string[];
  materials?: string[];
  workshopSlug?: string;
  workAreaSlug?: string;
  vdcDueDate?: Date | string;
  fabricationStartDate?: Date | string;
}

/**
 * Work package update request
 */
export interface WorkPackageUpdateRequest {
  workPackageId: string;
  name?: string;
  startDate?: Date;
  endDate?: Date;
  color?: string;
  description?: string;
  status?: string;
  tags?: string[];
  materials?: string[];
  vdcDueDate?: Date | string;
  fabricationStartDate?: Date | string;
}

/**
 * Create a named group under a work package (viewer / fabrication state).
 * Assemblies must already belong to the work package; loose element IDs must exist on the WP's ungrouped loose list.
 */
export interface WorkPackageGroupCreateRequest {
  workPackageId: string;
  name: string;
  assemblyIds: string[];
  elementIds: string[];
}

export interface WorkPackageGroupUpdateRequest {
  workPackageId: string;
  groupId: string;
  name: string;
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Shared palette for assemblies and work packages (30 colors).
 *
 * ORDERING: Alternates saturated/dark tones with light tones from
 * opposing hue families so that every consecutive pair is maximally
 * distinct — whether read forwards (assemblies) or backwards (WPs).
 *
 * VISIBILITY: All colors work on both light and dark
 * 3D viewer backgrounds.
 *
 * Layout: assemblies pick forward (0, 1, 2 …), work packages pick backward
 * (29, 28, 27 …). Every consecutive pair from either end alternates across
 * the hue wheel and varies in lightness so the first 10+ picks in each
 * direction are immediately distinguishable.
 */
export const ASSEMBLY_COLORS: string[] = [
  // --- Assemblies pick forward from here ---
  '#E63946', //  1  Vivid Red
  '#2196F3', //  2  Bright Blue
  '#2ECC71', //  3  Emerald
  '#F39C12', //  4  Sunflower
  '#9B59B6', //  5  Amethyst
  '#00BCD4', //  6  Cyan
  '#E84393', //  7  Hot Pink
  '#1ABC9C', //  8  Turquoise
  '#E67E22', //  9  Carrot
  '#3F51B5', // 10  Indigo
  '#27AE60', // 11  Nephritis
  '#D63031', // 12  Pomegranate
  '#6C5CE7', // 13  Soft Purple
  '#FDCB6E', // 14  Golden Yellow
  '#E17055', // 15  Burnt Sienna
  // --- Work Packages pick backward from here ---
  '#00B894', // 16  Mint
  '#6AB04C', // 17  Apple Green
  '#EB4D4B', // 18  Watermelon
  '#4834D4', // 19  Royal Blue
  '#F9CA24', // 20  Vibrant Yellow
  '#30336B', // 21  Navy
  '#6D214F', // 22  Deep Rose
  '#1289A7', // 23  Teal Blue
  '#B53471', // 24  Magenta          ← WP-007
  '#0984E3', // 25  Ocean Blue       ← WP-006
  '#A3CB38', // 26  Lime             ← WP-005
  '#6F1E51', // 27  Dark Plum        ← WP-004
  '#00CEC9', // 28  Robin Egg        ← WP-003
  '#D35400', // 29  Pumpkin          ← WP-002
  '#2C3E8C', // 30  Midnight Blue    ← WP-001
];

/** Neutral secondary tone for loose (non-assembly) parts in WP Focus assembly coloring — Modus gray-6 */
export const LOOSE_COMPONENTS_COLOR = '#90939F';

/**
 * Status colors for visual workflow indication
 */
export const STATUS_COLORS: Record<AssemblyStatusType, string> = {
  [AssemblyStatusType.None]: '#CAE1FF',
  [AssemblyStatusType.ReadyForFabrication]: '#FFD700',
  [AssemblyStatusType.InFabrication]: '#FF7F50',
  [AssemblyStatusType.Fabricated]: '#4682B4',
  [AssemblyStatusType.Shipped]: '#EE7AE9',
  [AssemblyStatusType.Installed]: '#008B45',
  [AssemblyStatusType.Mixed]: '#808080',
};

/**
 * Get next available assembly color
 */
export function getNextAssemblyColor(usedColors: string[]): string {
  const available = ASSEMBLY_COLORS.filter((c) => !usedColors.includes(c));
  if (available.length > 0) {
    return available[0];
  }
  // If all colors used, return random one
  return ASSEMBLY_COLORS[Math.floor(Math.random() * ASSEMBLY_COLORS.length)];
}

/**
 * Get next available work package color.
 * Uses the same ASSEMBLY_COLORS palette but picks from the end,
 * so WPs and assemblies diverge from opposite ends and stay distinct.
 */
export function getNextWorkPackageColor(usedColors: string[]): string {
  const reversed = [...ASSEMBLY_COLORS].reverse();
  const available = reversed.filter((c) => !usedColors.includes(c));
  if (available.length > 0) {
    return available[0];
  }
  return ASSEMBLY_COLORS[Math.floor(Math.random() * ASSEMBLY_COLORS.length)];
}

/**
 * Get random assembly color
 */
export function getRandomAssemblyColor(): string {
  return ASSEMBLY_COLORS[Math.floor(Math.random() * ASSEMBLY_COLORS.length)];
}

/**
 * Get status color
 */
export function getStatusColor(status: AssemblyStatusType): string {
  return STATUS_COLORS[status] || STATUS_COLORS[AssemblyStatusType.None];
}

/**
 * Check if item is a assembly
 */
export function isAssembly(item: IFabItem): boolean {
  return item?.fabItemType === 'assembly';
}

/**
 * Check if item is a work package
 */
export function isWorkPackage(item: IFabItem): boolean {
  return item?.fabItemType === 'wp';
}

/**
 * Check if item is a category/folder
 */
export function isCategory(item: IFabItem): boolean {
  return item?.fabItemType === 'category';
}

/**
 * Check if item can contain assemblies
 */
export function canContainAssemblies(item: IFabItem): boolean {
  return item?.fabItemType === 'category' || item?.fabItemType === 'domain' || item?.fabItemType === 'model';
}
