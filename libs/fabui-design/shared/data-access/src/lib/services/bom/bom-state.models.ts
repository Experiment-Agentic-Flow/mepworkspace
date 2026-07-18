/**
 * BOM State Service Models
 * Types for multi-window BOM state synchronization
 */

/**
 * BOM Category types (matching bom.models.ts)
 */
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

/**
 * BOM Item Status types (matching bom.models.ts)
 */
export type BOMItemStatus =
  | 'pending'
  | 'validated'
  | 'approved'
  | 'fabricated'
  | 'shipped'
  | 'installed'
  | 'Draft'
  | 'Ready for Fab'
  | 'Released to Shop'
  | 'In Progress'
  | 'Completed';

/**
 * Grid filter and sort state (minimal - filters + sorting only)
 */
export interface BOMGridFilterState {
  searchTerm: string;
  groupBy: 'none' | 'category' | 'workPackage' | 'spool' | 'assembly';
  filterCategory: BOMCategory | 'all';
  filterWorkPackage: string;
  filterSpool: string;
  filterStatus: BOMItemStatus | 'all';
  sortColumn: string | null;
  sortDirection: 'asc' | 'desc';
}

/**
 * Complete BOM state snapshot for synchronization
 */
export interface BOMStateSnapshot {
  gridState: BOMGridFilterState;
  selectedItemIds: string[];
  viewerSelectedElementIds: string[];
  timestamp: number;
}

/**
 * BroadcastChannel message types
 */
export type BOMSyncMessageType =
  | 'STATE_UPDATE' // Grid state changed (filters/sort)
  | 'SELECTION_UPDATE' // BOM selection changed
  | 'VIEWER_SELECTION' // 3D viewer selection changed
  | 'SELECT_IN_VIEWER' // Detached BOM requests main window to select/highlight elements in 3D
  | 'REQUEST_STATE' // Request current state from other windows
  | 'FULL_STATE_SYNC'; // Complete state sync (on window open)

/**
 * BroadcastChannel message structure
 */
export interface BOMSyncMessage {
  type: BOMSyncMessageType;
  payload: any;
  sourceWindowId: string;
  timestamp: number;
}
