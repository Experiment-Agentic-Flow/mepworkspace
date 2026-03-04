/**
 * Viewer State Machine Models
 *
 * Defines the 7-state state machine for the 3D viewer.
 * The viewer dynamically adjusts rendering, selection logic, and UI
 * overlays based on the current state.
 */

// ============================================
// COLOR-BY MODE (canonical definition)
// ============================================

/**
 * Available color-by modes for the 3D viewer.
 * This is the canonical definition; the appearance-tab re-exports this type.
 */
export type ColorByMode = 'default' | 'assemblies' | 'workPackages' | 'status';

// ============================================
// VIEWER STATE ENUM
// ============================================

export enum ViewerState {
  Default = 'default',
  WorkPackageMode = 'workPackageMode',
  WorkPackageFocus = 'workPackageFocus',
  WorkPackageCreation = 'workPackageCreation',
  AssemblyMode = 'assemblyMode',
  AssemblyFocus = 'assemblyFocus',
  AssemblyCreation = 'assemblyCreation',
}

// ============================================
// SELECTION MODE
// ============================================

export type SelectionMode = 'part' | 'assembly' | 'workPackage';

// ============================================
// BOM GROUPING MODE
// ============================================

export type BomGroupingMode = 'flat' | 'byAssembly' | 'byWorkPackage' | 'singleAssembly';

// ============================================
// BREADCRUMB
// ============================================

export interface BreadcrumbItem {
  label: string;
  state: ViewerState;
  contextId?: string;
}

// ============================================
// STATE CONTEXT
// ============================================

export interface ViewerStateContext {
  state: ViewerState;
  focusedWorkPackageId: string | null;
  focusedAssemblyId: string | null;
  /** Display name of the currently focused item (assembly or work package). */
  focusedItemName: string | null;
  previousUserFilter: string[] | null;
  /** Tracks whether we entered AssemblyFocus from WP Focus (true) or Assembly Mode (false) */
  assemblyFocusFromWp: boolean;
}

// ============================================
// STATE CONFIG (per-state visual/behavior rules)
// ============================================

export interface ViewerStateConfig {
  colorByMode: ColorByMode;
  selectionMode: SelectionMode;
  silentFilter: boolean;
  transparencyRule: boolean;
  showTags: 'off' | 'wp' | 'assembly' | 'all' | 'toggleable';
  autoZoom: boolean;
}

/**
 * Static configuration for each viewer state.
 * Drives computed signals in the state machine service.
 */
export const VIEWER_STATE_CONFIGS: Record<ViewerState, ViewerStateConfig> = {
  [ViewerState.Default]: {
    colorByMode: 'default',
    selectionMode: 'part',
    silentFilter: false,
    transparencyRule: false,
    showTags: 'off',
    autoZoom: false,
  },
  [ViewerState.WorkPackageMode]: {
    colorByMode: 'workPackages',
    selectionMode: 'workPackage',
    silentFilter: false,
    transparencyRule: false,
    showTags: 'wp',
    autoZoom: false,
  },
  [ViewerState.WorkPackageFocus]: {
    colorByMode: 'assemblies',
    selectionMode: 'assembly',
    silentFilter: true,
    transparencyRule: false,
    showTags: 'toggleable',
    autoZoom: true,
  },
  [ViewerState.WorkPackageCreation]: {
    colorByMode: 'assemblies',
    selectionMode: 'assembly',
    silentFilter: false,
    transparencyRule: true,
    showTags: 'off',
    autoZoom: false,
  },
  [ViewerState.AssemblyMode]: {
    colorByMode: 'assemblies',
    selectionMode: 'assembly',
    silentFilter: false,
    transparencyRule: false,
    showTags: 'assembly',
    autoZoom: false,
  },
  [ViewerState.AssemblyFocus]: {
    colorByMode: 'default',
    selectionMode: 'part',
    silentFilter: true,
    transparencyRule: false,
    showTags: 'all',
    autoZoom: true,
  },
  [ViewerState.AssemblyCreation]: {
    colorByMode: 'default',
    selectionMode: 'part',
    silentFilter: false,
    transparencyRule: true,
    showTags: 'off',
    autoZoom: false,
  },
};

// ============================================
// MODE SETTINGS OVERRIDE (per-state user overrides)
// ============================================

/**
 * User-configurable overrides for a specific viewer state.
 * When present, these take precedence over the static ViewerStateConfig values.
 */
export interface ModeSettingsOverride {
  /** false = force 'default' (no colorization), true = use the state's colorByMode */
  colorize: boolean;
  /** false = 'off', true = use the state's showTags value */
  showTags: boolean;
  /** Overrides the state's selectionMode */
  selectionMode: SelectionMode;
}

// ============================================
// VALID TRANSITIONS
// ============================================

/**
 * Map of valid state transitions. Key is the source state,
 * value is the set of states reachable from it.
 */
export const VALID_TRANSITIONS: Record<ViewerState, ViewerState[]> = {
  [ViewerState.Default]: [
    ViewerState.WorkPackageMode,
    ViewerState.AssemblyMode,
  ],
  [ViewerState.WorkPackageMode]: [
    ViewerState.Default,
    ViewerState.WorkPackageFocus,
    ViewerState.WorkPackageCreation,
    ViewerState.AssemblyMode,
  ],
  [ViewerState.WorkPackageFocus]: [
    ViewerState.WorkPackageMode,
    ViewerState.AssemblyFocus,
    ViewerState.AssemblyCreation,
    ViewerState.WorkPackageCreation,
  ],
  [ViewerState.WorkPackageCreation]: [
    ViewerState.WorkPackageMode,
    ViewerState.WorkPackageFocus,
  ],
  [ViewerState.AssemblyMode]: [
    ViewerState.Default,
    ViewerState.AssemblyFocus,
    ViewerState.AssemblyCreation,
    ViewerState.WorkPackageMode,
  ],
  [ViewerState.AssemblyFocus]: [
    ViewerState.WorkPackageFocus,
    ViewerState.AssemblyMode,
  ],
  [ViewerState.AssemblyCreation]: [
    ViewerState.AssemblyMode,
    ViewerState.WorkPackageFocus,
  ],
};
