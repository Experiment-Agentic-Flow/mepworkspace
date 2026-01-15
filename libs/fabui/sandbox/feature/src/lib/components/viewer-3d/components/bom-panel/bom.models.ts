/**
 * Enhanced BOM Data Models
 * Based on PM requirements for Project Corsa BOM feature
 */

// ============================================================================
// Core BOM Item Interface
// ============================================================================

export interface BOMItem {
  // Unique Identifiers
  id: string;
  globalId: string;              // Unique across all models (Change Integrity requirement)
  
  // Basic Information
  partNumber: string;
  name: string;
  description?: string;
  category: BOMCategory;
  familyName: string;
  
  // Quantities & Dimensions
  quantity: number;
  length?: number;               // In project units
  diameter?: number;             // In project units
  size?: string;                 // Display size (e.g., "6\"", "W12x26")
  weight?: number;               // Unit weight in lb
  angle?: number;                // For elbows/fittings (degrees)
  
  // Position & Connections (Revit extraction)
  position?: XYZPosition;
  connectionInfo?: ConnectionData[];
  
  // Flexible Properties (airflow for MEP, grade for steel, etc.)
  properties: Record<string, PropertyValue>;
  
  // Procurement & Material Reporting
  upcCode?: string;              // UPC (Universal Product Code) for Trimble Tracer integration
  alpriserCode?: string;         // Alpriser code for Trimble Materials integration
  materialSpecification?: string; // Full material spec (e.g., "schedule 40 carbon steel", "type L copper")
  tapDimensioning?: number;      // Tap distance from pipe end to hole center (in)
  
  // Logistics & Site Organization
  phase?: string;                // Project phase
  area?: string;                 // Work area/location
  floor?: string;                // Building floor level
  zone?: string;                 // Zone within floor
  suite?: string;                // Suite/room identifier
  
  // Organization & Hierarchy
  parentId?: string;             // For assembly hierarchy
  childIds?: string[];           // Child item IDs
  assemblyId?: string;
  assemblyName?: string;
  workPackageId?: string;
  workPackageName?: string;
  spoolId?: string;
  spoolName?: string;
  level?: number;                // Hierarchy level (0 = root)
  
  // Source Tracking (Change Integrity)
  sourceModels: ModelReference[];
  revitElementIds?: string[];    // Original Revit element IDs
  
  // Linked Resources
  fabricationDrawingUrl?: string;
  standardDrawingUrl?: string;
  
  // Computed Fields
  totalWeight?: number;          // weight * quantity
  totalCost?: number;            // cost * quantity
  cost?: number;                 // Unit cost
  
  // Status & Metadata
  status: BOMItemStatus;
  lastModified?: Date;
  modifiedBy?: string;
  importSource?: 'revit' | 'csv' | 'excel' | 'manual';
  validationErrors?: ValidationError[];
}

// ============================================================================
// Supporting Types
// ============================================================================

export type BOMCategory = 
  | 'Pipe'
  | 'Fitting'
  | 'Valve'
  | 'Flange'
  | 'Support'
  | 'Equipment'
  | 'Structural Column'
  | 'Structural Framing'
  | 'Structural Connection'
  | 'Plate'
  | 'Fastener'
  | 'Weld'
  | 'Insulation'
  | 'Ductwork'
  | 'Electrical'
  | 'Other';

export type BOMItemStatus = 
  | 'pending'
  | 'validated'
  | 'approved'
  | 'fabricated'
  | 'shipped'
  | 'installed';

export interface XYZPosition {
  x: number;
  y: number;
  z: number;
  unit: 'ft' | 'm' | 'mm' | 'in';
}

export interface ConnectionData {
  connectedToId: string;
  connectionType: 'welded' | 'bolted' | 'threaded' | 'flanged' | 'grooved' | 'other';
  connectionPoint: XYZPosition;
  tapDistance?: number;          // For tap connections: distance from pipe end to hole center
}

export type ConnectionType = 'welded' | 'bolted' | 'threaded' | 'flanged' | 'grooved' | 'other';

export interface ModelReference {
  modelId: string;
  modelName: string;
  elementIds: string[];
  importDate: Date;
}

export type PropertyValue = string | number | boolean | null;

export interface ValidationError {
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

// ============================================================================
// Hierarchy & Organization
// ============================================================================

export interface BOMAssembly {
  id: string;
  name: string;
  description?: string;
  itemIds: string[];
  parentAssemblyId?: string;
  childAssemblyIds?: string[];
  totalWeight: number;
  totalCost: number;
  itemCount: number;
  status: BOMItemStatus;
}

export interface WorkPackage {
  id: string;
  name: string;
  description?: string;
  itemIds: string[];
  assemblyIds?: string[];
  dueDate?: Date;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'draft' | 'active' | 'completed';
  totalWeight: number;
  totalCost: number;
  itemCount: number;
}

// Note: Displayed as "Assembly" in the UI
// Kept as "Spool" in code for data structure compatibility
export interface Spool {
  id: string;
  name: string;
  spoolNumber: string; // Displayed as "Assembly Number" in UI
  itemIds: string[];
  workPackageId?: string;
  status: 'pending' | 'in-progress' | 'completed';
  totalWeight: number;
  itemCount: number;
}

// ============================================================================
// Grid Configuration
// ============================================================================

export interface BOMColumnConfig {
  dataField: string;
  caption: string;
  dataType?: 'string' | 'number' | 'date' | 'boolean';
  width?: number | string;
  minWidth?: number;
  visible?: boolean;
  allowGrouping?: boolean;
  allowFiltering?: boolean;
  allowSorting?: boolean;
  format?: string;
  cellTemplate?: string;
  headerTemplate?: string;
  calculateCellValue?: (rowData: BOMItem) => any;
  customizeText?: (cellInfo: any) => string;
}

export interface BOMFilterState {
  searchTerm: string;
  categories: BOMCategory[];
  workPackages: string[];
  spools: string[];
  assemblies: string[];
  statuses: BOMItemStatus[];
}

export interface BOMSavedView {
  id: string;
  name: string;
  description?: string;
  filterState: BOMFilterState;
  groupConfig: BOMGroupConfig;
  columnState: BOMColumnState;
  createdAt: Date;
  createdBy?: string;
  isDefault?: boolean;
}

export interface BOMColumnState {
  visibleColumns: string[];
  columnOrder: string[];
  columnWidths: Record<string, number>;
  sortColumns: Array<{ field: string; order: 'asc' | 'desc' }>;
}

export interface BOMGroupConfig {
  groupBy: 'category' | 'workPackage' | 'spool' | 'assembly' | 'none';
  expanded: boolean;
}

// ============================================================================
// Import/Export
// ============================================================================

export interface BOMImportConfig {
  source: 'csv' | 'excel' | 'revit';
  mappings: ColumnMapping[];
  options: ImportOptions;
}

export interface ColumnMapping {
  sourceColumn: string;
  targetField: keyof BOMItem;
  transform?: (value: any) => any;
}

export interface ImportOptions {
  skipHeader: boolean;
  validateUnits: boolean;
  resolveConflicts: 'skip' | 'overwrite' | 'merge';
  previewOnly: boolean;
}

export interface ImportValidationResult {
  isValid: boolean;
  totalRows: number;
  validRows: number;
  errors: ImportRowError[];
  warnings: ImportRowError[];
}

export interface ImportRowError {
  row: number;
  column?: string;
  value?: any;
  message: string;
  severity: 'error' | 'warning';
}

export interface BOMExportConfig {
  format: 'csv' | 'excel' | 'pdf';
  columns: string[];
  includeHeaders: boolean;
  fileName: string;
  filters?: BOMFilterState;
}

// ============================================================================
// 3D Integration
// ============================================================================

export interface Viewer3DIntegration {
  autoSelectEnabled: boolean;
  highlightColor: string;
  isolateMode: boolean;
  syncDirection: 'bom-to-viewer' | 'viewer-to-bom' | 'bidirectional';
}

export interface SelectionSyncEvent {
  source: 'bom' | 'viewer';
  selectedItemIds: string[];
  elementIds: string[];
}

// ============================================================================
// Summary Statistics
// ============================================================================

export interface MaterialTotalBySize {
  size: string;                  // e.g., "2\"", "4\"", "6\""
  category: BOMCategory;         // e.g., "Pipe", "Fitting"
  materialSpec: string;          // e.g., "schedule 40 carbon steel", "type L copper"
  totalLength: number;           // Total length in feet (for pipe/duct)
  totalQuantity: number;         // Total piece count
  totalWeight: number;           // Total weight in lb
  fullLengths: number;           // Number of full-length pieces (based on standard pipe lengths)
  standardLength?: number;       // Standard pipe length used for calculation (e.g., 20', 21')
}

export interface BOMSummary {
  totalItems: number;
  totalQuantity: number;
  totalWeight: number;
  totalCost: number;
  categoryCounts: Record<BOMCategory, number>;
  statusCounts: Record<BOMItemStatus, number>;
  workPackageCounts: Record<string, number>;
  materialTotalsBySize?: MaterialTotalBySize[]; // Grouped totals for procurement
}

