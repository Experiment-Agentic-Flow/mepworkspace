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
  
  // Work package-specific data
  workPackageColor?: string; // Display color for work package colorization
  fabDataWorkPackage?: FabDataWorkPackage;

  // Organization/custom assembly reference
  orgId?: string;
  drawingId?: string;

  // Work package association
  workPackageId?: string;
  startDate?: Date; // Fabrication start date (work packages)
  deliveryDate?: Date; // End / need-by date (work packages)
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
  startDate: Date;
  endDate: Date;
  color?: string;
  description?: string;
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
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Default assembly colors for visual differentiation.
 *
 * ORDERING: Optimized for sequential auto-assignment —
 * consecutive colors are maximally distinct (CIELAB ΔE ≥ 27).
 * All pairs in palette differ by ΔE ≥ 20.
 *
 * VISIBILITY: All colors work on both light and dark
 * 3D viewer backgrounds (HSL L: 32-69%, S ≥ 65%).
 */
export const ASSEMBLY_COLORS: string[] = [
  '#aa1818', //  1. Dark Red
  '#12e212', //  2. Green
  '#4612e2', //  3. Indigo
  '#d6d61f', //  4. Yellow
  '#c71fd6', //  5. Purple
  '#0fb30f', //  6. Dark Green
  '#1824aa', //  7. Dark Blue
  '#d64d1f', //  8. Vermilion
  '#1fa8d6', //  9. Sky Blue
  '#99d61f', // 10. Chartreuse
  '#6c44e4', // 11. Light Indigo
  '#d67a1f', // 12. Orange
  '#1f6bd6', // 13. Blue
  '#99eb70', // 14. Light Lime
  '#aa1885', // 15. Dark Magenta
  '#18aa55', // 16. Dark Emerald
  '#b870eb', // 17. Light Violet
  '#aaaa18', // 18. Dark Yellow
  '#d61f6b', // 19. Rose
  '#70eba3', // 20. Light Emerald
  '#eb70cc', // 21. Light Magenta
  '#79aa18', // 22. Dark Chartreuse
  '#70a3eb', // 23. Light Blue
  '#ebeb70', // 24. Light Yellow
  '#eb70a3', // 25. Light Rose
  '#18aa91', // 26. Dark Teal
  '#eb8f70', // 27. Light Vermilion
  '#70ebd6', // 28. Light Teal
  '#aa8518', // 29. Dark Amber
  '#ebcc70', // 30. Light Amber
];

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
 * Get next available work package color (reuses ASSEMBLY_COLORS palette)
 */
export function getNextWorkPackageColor(usedColors: string[]): string {
  const available = ASSEMBLY_COLORS.filter((c) => !usedColors.includes(c));
  if (available.length > 0) {
    return available[0];
  }
  // If all colors used, return random one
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
  return (
    item?.fabItemType === 'category' ||
    item?.fabItemType === 'domain' ||
    item?.fabItemType === 'model'
  );
}

