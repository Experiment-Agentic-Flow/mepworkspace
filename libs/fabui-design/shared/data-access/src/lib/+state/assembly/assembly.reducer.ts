/**
 * Assembly NgRx Reducer
 *
 * State management for assembly creation and management.
 * Handles all assembly-related state transformations.
 */

import { createReducer, on } from '@ngrx/store';
import {
  IFabItem,
  AssemblyPreview,
  AssemblySuggestion,
} from '../../models/assembly.model';
import * as AssemblyActions from './assembly.actions';

// ============================================
// STATE INTERFACE
// ============================================

export const ASSEMBLY_FEATURE_KEY = 'assemblyState';

export interface AssemblyState {
  // Data
  modelItems: IFabItem[]; // Root-level model items
  assemblyMap: Record<string, IFabItem>; // Quick lookup by ID
  workPackageMap: Record<string, IFabItem>; // Work packages lookup by ID

  // Selection
  selectedElementIds: string[];
  activeAssemblyId: string | null;

  // Preview
  currentPreview: AssemblyPreview | null;

  // Suggestions
  suggestions: AssemblySuggestion[];

  // UI State
  viewMode: AssemblyActions.AssemblyViewMode;
  panelType: AssemblyActions.AssemblyPanelType;
  pendingAssemblyName: string;

  // Visualization
  highlightedAssemblyId: string | null;
  highlightColor: string | null;
  isolatedAssemblyId: string | null;

  // Loading states
  loading: boolean;
  workPackageLoading: boolean;
  previewLoading: boolean;
  suggestionsLoading: boolean;

  // Errors
  error: string | null;
  workPackageError: string | null;
}

// ============================================
// INITIAL STATE
// ============================================

export const initialAssemblyState: AssemblyState = {
  modelItems: [],
  assemblyMap: {},
  workPackageMap: {},

  selectedElementIds: [],
  activeAssemblyId: null,

  currentPreview: null,

  suggestions: [],

  viewMode: 'tree',
  panelType: 'none',
  pendingAssemblyName: '',

  highlightedAssemblyId: null,
  highlightColor: null,
  isolatedAssemblyId: null,

  loading: false,
  workPackageLoading: false,
  previewLoading: false,
  suggestionsLoading: false,

  error: null,
  workPackageError: null,
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Build a map of assembly IDs to assembly items for quick lookup
 */
function buildAssemblyMap(items: IFabItem[]): Record<string, IFabItem> {
  const map: Record<string, IFabItem> = {};

  function traverse(item: IFabItem): void {
    if (item.fabItemType === 'assembly') {
      map[item.id] = item;
    }
    if (item.children) {
      item.children.forEach(traverse);
    }
  }

  items.forEach(traverse);
  return map;
}

/**
 * Update a assembly in the hierarchy
 */
function updateAssemblyInHierarchy(
  items: IFabItem[],
  assemblyId: string,
  updater: (assembly: IFabItem) => IFabItem
): IFabItem[] {
  return items.map((item) => {
    if (item.id === assemblyId && item.fabItemType === 'assembly') {
      return updater(item);
    }
    if (item.children) {
      return {
        ...item,
        children: updateAssemblyInHierarchy(item.children, assemblyId, updater),
      };
    }
    return item;
  });
}

/**
 * Remove a assembly from the hierarchy
 */
function removeAssemblyFromHierarchy(
  items: IFabItem[],
  assemblyId: string
): IFabItem[] {
  return items
    .filter((item) => !(item.id === assemblyId && item.fabItemType === 'assembly'))
    .map((item) => {
      if (item.children) {
        return {
          ...item,
          children: removeAssemblyFromHierarchy(item.children, assemblyId),
        };
      }
      return item;
    });
}

// ============================================
// REDUCER
// ============================================

export const assemblyReducer = createReducer(
  initialAssemblyState,

  // ----------------------------------------
  // LOAD ASSEMBLY DATA
  // ----------------------------------------
  on(AssemblyActions.loadAssemblyData, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(AssemblyActions.loadAssemblyDataSuccess, (state, { items }) => ({
    ...state,
    modelItems: items,
    assemblyMap: buildAssemblyMap(items),
    loading: false,
    error: null,
  })),

  on(AssemblyActions.loadAssemblyDataFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ----------------------------------------
  // SELECTION
  // ----------------------------------------
  on(AssemblyActions.setSelectedElements, (state, { elementIds }) => ({
    ...state,
    selectedElementIds: elementIds,
  })),

  on(AssemblyActions.addToSelection, (state, { elementIds }) => ({
    ...state,
    selectedElementIds: [...new Set([...state.selectedElementIds, ...elementIds])],
  })),

  on(AssemblyActions.removeFromSelection, (state, { elementIds }) => ({
    ...state,
    selectedElementIds: state.selectedElementIds.filter(id => !elementIds.includes(id)),
  })),

  on(AssemblyActions.clearSelectedElements, (state) => ({
    ...state,
    selectedElementIds: [],
  })),

  on(AssemblyActions.setActiveAssembly, (state, { assemblyId }) => ({
    ...state,
    activeAssemblyId: assemblyId,
  })),

  // ----------------------------------------
  // PREVIEW
  // ----------------------------------------
  on(AssemblyActions.generateAssemblyPreview, (state) => ({
    ...state,
    previewLoading: true,
    error: null,
  })),

  on(AssemblyActions.generateAssemblyPreviewSuccess, (state, { preview }) => ({
    ...state,
    currentPreview: preview,
    previewLoading: false,
  })),

  on(AssemblyActions.generateAssemblyPreviewFailure, (state, { error }) => ({
    ...state,
    previewLoading: false,
    error,
  })),

  on(AssemblyActions.clearAssemblyPreview, (state) => ({
    ...state,
    currentPreview: null,
  })),

  // ----------------------------------------
  // CREATE ASSEMBLY
  // ----------------------------------------
  on(AssemblyActions.createAssembly, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(AssemblyActions.createAssemblySuccess, (state, { result }) => {
    if (!result.assembly) {
      return { ...state, loading: false };
    }

    // Add the new assembly to the hierarchy
    // (In a real implementation, this would need to find the correct parent)
    const newAssemblyMap = { ...state.assemblyMap, [result.assembly.id]: result.assembly };

    return {
      ...state,
      assemblyMap: newAssemblyMap,
      activeAssemblyId: result.assemblyId || null,
      selectedElementIds: [],
      currentPreview: null,
      pendingAssemblyName: '',
      loading: false,
      error: null,
    };
  }),

  on(AssemblyActions.createAssemblyFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ----------------------------------------
  // UPDATE ASSEMBLY
  // ----------------------------------------
  on(AssemblyActions.updateAssembly, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(AssemblyActions.updateAssemblySuccess, (state, { assembly }) => {
    // Merge updated fields onto the existing assembly to preserve properties
    // (like assemblyColor, domain, fabDataAssembly) that weren't part of the update.
    const existing = state.assemblyMap[assembly.id];
    const merged = existing ? { ...existing, ...assembly } : assembly;
    return {
      ...state,
      modelItems: updateAssemblyInHierarchy(state.modelItems, assembly.id, () => merged),
      assemblyMap: { ...state.assemblyMap, [assembly.id]: merged },
      loading: false,
      error: null,
    };
  }),

  on(AssemblyActions.updateAssemblyFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ----------------------------------------
  // UPDATE ASSEMBLY STATUS
  // ----------------------------------------
  on(AssemblyActions.updateAssemblyStatusSuccess, (state, { assemblyId, status }) => ({
    ...state,
    modelItems: updateAssemblyInHierarchy(state.modelItems, assemblyId, (assembly) => ({
      ...assembly,
      fabDataAssembly: { ...assembly.fabDataAssembly, assemblyStatus: status, ready: true },
    })),
    assemblyMap: {
      ...state.assemblyMap,
      [assemblyId]: {
        ...state.assemblyMap[assemblyId],
        fabDataAssembly: {
          ...state.assemblyMap[assemblyId]?.fabDataAssembly,
          assemblyStatus: status,
          ready: true,
        },
      },
    },
  })),

  // ----------------------------------------
  // DELETE ASSEMBLY
  // ----------------------------------------
  on(AssemblyActions.deleteAssembly, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(AssemblyActions.deleteAssemblySuccess, (state, { assemblyId }) => {
    const { [assemblyId]: removed, ...remainingAssemblyMap } = state.assemblyMap;
    return {
      ...state,
      modelItems: removeAssemblyFromHierarchy(state.modelItems, assemblyId),
      assemblyMap: remainingAssemblyMap,
      activeAssemblyId:
        state.activeAssemblyId === assemblyId ? null : state.activeAssemblyId,
      loading: false,
      error: null,
    };
  }),

  on(AssemblyActions.deleteAssemblyFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ----------------------------------------
  // SUGGESTIONS
  // ----------------------------------------
  on(AssemblyActions.getSuggestedAssemblies, (state) => ({
    ...state,
    suggestionsLoading: true,
    error: null,
  })),

  on(AssemblyActions.getSuggestedAssembliesSuccess, (state, { suggestions }) => ({
    ...state,
    suggestions,
    suggestionsLoading: false,
  })),

  on(AssemblyActions.getSuggestedAssembliesFailure, (state, { error }) => ({
    ...state,
    suggestionsLoading: false,
    error,
  })),

  on(AssemblyActions.clearSuggestedAssemblies, (state) => ({
    ...state,
    suggestions: [],
  })),

  // ----------------------------------------
  // VISUALIZATION
  // ----------------------------------------
  on(AssemblyActions.highlightAssembly, (state, { assemblyId, color }) => ({
    ...state,
    highlightedAssemblyId: assemblyId,
    highlightColor: color || null,
  })),

  on(AssemblyActions.clearHighlight, (state) => ({
    ...state,
    highlightedAssemblyId: null,
    highlightColor: null,
  })),

  on(AssemblyActions.isolateAssembly, (state, { assemblyId }) => ({
    ...state,
    isolatedAssemblyId: assemblyId,
  })),

  on(AssemblyActions.showAllAssemblies, (state) => ({
    ...state,
    isolatedAssemblyId: null,
  })),

  // ----------------------------------------
  // VIEW MODE & PANEL
  // ----------------------------------------
  on(AssemblyActions.setAssemblyViewMode, (state, { mode }) => ({
    ...state,
    viewMode: mode,
  })),

  on(AssemblyActions.setAssemblyPanelType, (state, { panelType }) => ({
    ...state,
    panelType,
  })),

  // ----------------------------------------
  // NAMING
  // ----------------------------------------
  on(AssemblyActions.setAssemblyName, (state, { name }) => ({
    ...state,
    pendingAssemblyName: name,
  })),

  on(AssemblyActions.generateAssemblyNameSuccess, (state, { name }) => ({
    ...state,
    pendingAssemblyName: name,
  })),

  // ----------------------------------------
  // WORK PACKAGE
  // ----------------------------------------
  on(
    AssemblyActions.assignAssemblyToWorkPackageSuccess,
    (state, { assemblyId, workPackageId }) => ({
      ...state,
      modelItems: updateAssemblyInHierarchy(state.modelItems, assemblyId, (assembly) => ({
        ...assembly,
        workPackageId,
      })),
      assemblyMap: {
        ...state.assemblyMap,
        [assemblyId]: { ...state.assemblyMap[assemblyId], workPackageId },
      },
    })
  )
);

