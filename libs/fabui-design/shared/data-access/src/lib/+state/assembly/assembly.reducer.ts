/**
 * Assembly NgRx Reducer
 *
 * State management for assembly creation and management.
 * Handles all assembly-related state transformations.
 */

import { createReducer, on } from '@ngrx/store';
import { buildElementIdAliasMap, remapElementIdArray } from '@hcworkspace/fabui-design/shared/util';
import { IFabItem, AssemblyPreview, AssemblySuggestion } from '../../models/assembly.model';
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
  /** True once mergeRegistryFabricationSeed has run for the current model load. */
  fabricationDataInitialized: boolean;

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
  fabricationDataInitialized: false,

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
 * Find an assembly by ID from modelItems hierarchy or assemblyMap.
 * Returns the full assembly object, preferring assemblyMap.
 */
function findAssembly(
  state: { modelItems: IFabItem[]; assemblyMap: Record<string, IFabItem> },
  assemblyId: string
): IFabItem | undefined {
  // Check assemblyMap first (has latest updates)
  if (state.assemblyMap[assemblyId]) {
    return state.assemblyMap[assemblyId];
  }
  // Fall back to searching modelItems hierarchy
  function traverse(items: IFabItem[]): IFabItem | undefined {
    for (const item of items) {
      if (item.id === assemblyId && item.fabItemType === 'assembly') {
        return item;
      }
      if (item.children) {
        const found = traverse(item.children);
        if (found) return found;
      }
    }
    return undefined;
  }
  return traverse(state.modelItems);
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
function removeAssemblyFromHierarchy(items: IFabItem[], assemblyId: string): IFabItem[] {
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

/**
 * Re-key every element id in an item tree via `aliasMap` (old id -> new id).
 * Touches `itemIds` arrays only; item ids/names are left alone. Returns the
 * ORIGINAL array (reference-equal) when nothing matched, so unrelated state
 * writes are avoided.
 */
function remapItemTreeIds(items: IFabItem[], aliasMap: Map<string, string>): IFabItem[] {
  let changed = false;
  const next = items.map((item) => {
    let updated = item;

    const itemIds = item.itemIds;
    if (itemIds) {
      const nextItemIds = remapElementIdArray(itemIds, aliasMap);
      if (nextItemIds !== itemIds) {
        updated = { ...updated, itemIds: nextItemIds };
      }
    }

    if (item.children && item.children.length > 0) {
      const children = remapItemTreeIds(item.children, aliasMap);
      if (children !== item.children) {
        updated = updated === item ? { ...item, children } : { ...updated, children };
      }
    }

    if (updated !== item) changed = true;
    return updated;
  });
  return changed ? next : items;
}

/** remapItemTreeIds over a Record of items (assemblyMap / workPackageMap). */
function remapItemRecordIds(
  record: Record<string, IFabItem>,
  aliasMap: Map<string, string>
): Record<string, IFabItem> {
  let changed = false;
  const next: Record<string, IFabItem> = {};
  for (const [key, item] of Object.entries(record)) {
    const [updated] = remapItemTreeIds([item], aliasMap);
    next[key] = updated;
    if (updated !== item) changed = true;
  }
  return changed ? next : record;
}

/** Pull loose `lc` rows from a container whose elements intersect `idSet`. */
function extractLooseComponentsMatching(
  looseContainer: IFabItem,
  idSet: Set<string>
): { kept: IFabItem[]; moved: IFabItem[] } {
  const kept: IFabItem[] = [];
  const moved: IFabItem[] = [];
  for (const lc of looseContainer.children || []) {
    if (lc.fabItemType !== 'lc') {
      kept.push(lc);
      continue;
    }
    const hit = lc.itemIds?.some((id) => idSet.has(id));
    if (hit) moved.push(lc);
    else kept.push(lc);
  }
  return { kept, moved };
}

function mergeLooseChildrenIntoWorkPackage(wp: IFabItem, reparented: IFabItem[]): IFabItem {
  if (reparented.length === 0) return wp;
  const children = [...(wp.children || [])];
  const looseIdx = children.findIndex((c) => c.fabItemType === 'loose');
  if (looseIdx >= 0) {
    const loose = children[looseIdx];
    children[looseIdx] = {
      ...loose,
      children: [...(loose.children || []), ...reparented],
    };
  } else {
    children.push({
      fabItemType: 'loose',
      id: `loose-${wp.id}`,
      name: 'Loose Parts',
      children: reparented,
      workPackageId: wp.id,
    });
  }
  return { ...wp, children };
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
    fabricationDataInitialized: false,
  })),

  on(AssemblyActions.loadAssemblyDataSuccess, (state, { modelId, items }) => {
    // Keep items from other models, replace items for this model
    const otherModelItems = state.modelItems.filter((item) => item.modelInfo?.modelId !== modelId);
    const mergedItems = [...otherModelItems, ...items];

    // Merge assemblyMap: keep entries from other models + user-created, add new model's entries
    const otherAssemblies: Record<string, IFabItem> = {};
    for (const [id, assembly] of Object.entries(state.assemblyMap)) {
      if (assembly.modelInfo?.modelId !== modelId) {
        otherAssemblies[id] = assembly;
      }
    }

    return {
      ...state,
      modelItems: mergedItems,
      assemblyMap: { ...otherAssemblies, ...buildAssemblyMap(items) },
      loading: false,
      error: null,
    };
  }),

  on(AssemblyActions.loadAssemblyDataFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ----------------------------------------
  // CLEAR / UNLOAD MODEL DATA
  // ----------------------------------------
  on(AssemblyActions.clearModelData, () => ({
    ...initialAssemblyState,
  })),

  on(AssemblyActions.unloadModelData, (state, { modelId }) => {
    const modelItems = state.modelItems.filter((item) => item.modelInfo?.modelId !== modelId);

    const assemblyMap: Record<string, IFabItem> = {};
    for (const [id, assembly] of Object.entries(state.assemblyMap)) {
      if (assembly.modelInfo?.modelId !== modelId) {
        assemblyMap[id] = assembly;
      }
    }

    const workPackageMap: Record<string, IFabItem> = {};
    for (const [id, wp] of Object.entries(state.workPackageMap)) {
      if (wp.modelInfo?.modelId !== modelId) {
        workPackageMap[id] = wp;
      }
    }

    return {
      ...state,
      modelItems,
      assemblyMap,
      workPackageMap,
    };
  }),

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
    selectedElementIds: state.selectedElementIds.filter((id) => !elementIds.includes(id)),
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

  on(AssemblyActions.updateAssemblySuccess, (state, { assembly, previousId }) => {
    // Merge updated fields onto the existing assembly to preserve properties
    // (like assemblyColor, domain, fabDataAssembly) that weren't part of the update.
    const lookupId = previousId ?? assembly.id;
    const existing = state.assemblyMap[lookupId];
    const merged = existing ? { ...existing, ...assembly } : assembly;

    let assemblyMap: Record<string, IFabItem> = { ...state.assemblyMap };
    if (previousId && previousId !== assembly.id) {
      const { [previousId]: _removed, ...rest } = assemblyMap;
      assemblyMap = { ...rest, [assembly.id]: merged };
    } else {
      assemblyMap = { ...assemblyMap, [assembly.id]: merged };
    }

    const hierarchyKey = previousId && previousId !== assembly.id ? previousId : assembly.id;
    const modelItems = updateAssemblyInHierarchy(state.modelItems, hierarchyKey, () => merged);

    return {
      ...state,
      modelItems,
      assemblyMap,
      activeAssemblyId: state.activeAssemblyId === previousId ? assembly.id : state.activeAssemblyId,
      highlightedAssemblyId:
        state.highlightedAssemblyId === previousId ? assembly.id : state.highlightedAssemblyId,
      isolatedAssemblyId: state.isolatedAssemblyId === previousId ? assembly.id : state.isolatedAssemblyId,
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
      activeAssemblyId: state.activeAssemblyId === assemblyId ? null : state.activeAssemblyId,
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
  // LOAD WORK PACKAGE DATA
  // ----------------------------------------
  on(AssemblyActions.loadWorkPackageData, (state) => ({
    ...state,
    workPackageLoading: true,
    workPackageError: null,
  })),

  on(AssemblyActions.loadWorkPackageDataSuccess, (state, { modelId, items }) => {
    // Keep WPs from other models + user-created WPs (no modelInfo)
    const otherWps: Record<string, IFabItem> = {};
    for (const [id, wp] of Object.entries(state.workPackageMap)) {
      if (wp.modelInfo?.modelId !== modelId) {
        otherWps[id] = wp;
      }
    }

    // Add new WPs from this model
    const newWps: Record<string, IFabItem> = {};
    for (const item of items) {
      if (item.fabItemType === 'wp') {
        newWps[item.id] = item;
      }
    }

    return {
      ...state,
      workPackageMap: { ...otherWps, ...newWps },
      workPackageLoading: false,
      workPackageError: null,
    };
  }),

  on(AssemblyActions.loadWorkPackageDataFailure, (state, { error }) => ({
    ...state,
    workPackageLoading: false,
    workPackageError: error,
  })),

  on(AssemblyActions.mergeRegistryFabricationSeed, (state, { panelModelId, workPackages, assemblies }) => {
    const assemblyMap = { ...state.assemblyMap };
    for (const a of assemblies) {
      const mi = a.modelInfo ?? {
        modelId: panelModelId,
        versionId: '',
        name: panelModelId,
        isLoaded: true,
      };
      const existing = assemblyMap[a.id];
      if (existing) {
        // Seed is authoritative: overlay all seed fields onto the spool-detected entry
        assemblyMap[a.id] = { ...existing, ...a, modelInfo: { ...mi, modelId: panelModelId } };
      } else {
        assemblyMap[a.id] = { ...a, modelInfo: { ...mi, modelId: panelModelId } };
      }
    }

    const workPackageMap = { ...state.workPackageMap };
    for (const wp of workPackages) {
      if (wp.fabItemType !== 'wp') continue;
      const mi = wp.modelInfo ?? {
        modelId: panelModelId,
        versionId: '',
        name: panelModelId,
        isLoaded: true,
      };
      const existing = workPackageMap[wp.id];
      if (existing) {
        workPackageMap[wp.id] = { ...existing, ...wp, modelInfo: { ...mi, modelId: panelModelId } };
      } else {
        workPackageMap[wp.id] = { ...wp, modelInfo: { ...mi, modelId: panelModelId } };
      }
    }

    return {
      ...state,
      assemblyMap,
      workPackageMap,
      fabricationDataInitialized: true,
    };
  }),

  // ----------------------------------------
  // WORK PACKAGE ASSOCIATION
  // ----------------------------------------
  on(AssemblyActions.assignAssemblyToWorkPackageSuccess, (state, { assemblyId, workPackageId }) => {
    const existing = findAssembly(state, assemblyId);
    const updated = existing
      ? { ...existing, workPackageId, workPackageGroupId: undefined }
      : ({
          id: assemblyId,
          name: assemblyId,
          fabItemType: 'assembly' as const,
          workPackageId,
          workPackageGroupId: undefined,
        } as IFabItem);
    return {
      ...state,
      modelItems: updateAssemblyInHierarchy(state.modelItems, assemblyId, (assembly) => ({
        ...assembly,
        workPackageId,
        workPackageGroupId: undefined,
      })),
      assemblyMap: {
        ...state.assemblyMap,
        [assemblyId]: updated,
      },
    };
  }),

  on(AssemblyActions.removeAssemblyFromWorkPackageSuccess, (state, { assemblyId }) => {
    const existing = findAssembly(state, assemblyId);
    const updated = existing
      ? { ...existing, workPackageId: undefined, workPackageGroupId: undefined }
      : undefined;
    const newMap = { ...state.assemblyMap };
    if (updated) {
      newMap[assemblyId] = updated;
    }
    return {
      ...state,
      modelItems: updateAssemblyInHierarchy(state.modelItems, assemblyId, (assembly) => ({
        ...assembly,
        workPackageId: undefined,
        workPackageGroupId: undefined,
      })),
      assemblyMap: newMap,
    };
  }),

  // ----------------------------------------
  // WORK PACKAGE CRUD
  // ----------------------------------------
  on(AssemblyActions.createWorkPackage, (state) => ({
    ...state,
    workPackageLoading: true,
    workPackageError: null,
  })),

  on(AssemblyActions.createWorkPackageSuccess, (state, { workPackage }) => ({
    ...state,
    workPackageMap: { ...state.workPackageMap, [workPackage.id]: workPackage },
    workPackageLoading: false,
    workPackageError: null,
  })),

  on(AssemblyActions.createWorkPackageFailure, (state, { error }) => ({
    ...state,
    workPackageLoading: false,
    workPackageError: error,
  })),

  on(AssemblyActions.importExternalWorkPackage, (state, { workPackage }) => ({
    ...state,
    workPackageMap: { ...state.workPackageMap, [workPackage.id]: workPackage },
  })),

  on(AssemblyActions.updateWorkPackage, (state) => ({
    ...state,
    workPackageLoading: true,
    workPackageError: null,
  })),

  on(AssemblyActions.updateWorkPackageSuccess, (state, { workPackage }) => {
    const existing = state.workPackageMap[workPackage.id];
    const merged = existing ? { ...existing, ...workPackage } : workPackage;
    return {
      ...state,
      workPackageMap: { ...state.workPackageMap, [workPackage.id]: merged },
      workPackageLoading: false,
      workPackageError: null,
    };
  }),

  on(AssemblyActions.updateWorkPackageFailure, (state, { error }) => ({
    ...state,
    workPackageLoading: false,
    workPackageError: error,
  })),

  on(AssemblyActions.deleteWorkPackage, (state) => ({
    ...state,
    workPackageLoading: true,
    workPackageError: null,
  })),

  on(AssemblyActions.deleteWorkPackageSuccess, (state, { workPackageId }) => {
    const { [workPackageId]: removed, ...remainingWpMap } = state.workPackageMap;

    // Unassign all assemblies from the deleted work package
    const updatedAssemblyMap: Record<string, IFabItem> = {};
    let modelItems = state.modelItems;
    for (const [id, assembly] of Object.entries(state.assemblyMap)) {
      if (assembly.workPackageId === workPackageId) {
        updatedAssemblyMap[id] = {
          ...assembly,
          workPackageId: undefined,
          workPackageGroupId: undefined,
        };
        modelItems = updateAssemblyInHierarchy(modelItems, id, (a) => ({
          ...a,
          workPackageId: undefined,
          workPackageGroupId: undefined,
        }));
      } else {
        updatedAssemblyMap[id] = assembly;
      }
    }

    return {
      ...state,
      modelItems,
      workPackageMap: remainingWpMap,
      assemblyMap: updatedAssemblyMap,
      workPackageLoading: false,
      workPackageError: null,
    };
  }),

  on(AssemblyActions.deleteWorkPackageFailure, (state, { error }) => ({
    ...state,
    workPackageLoading: false,
    workPackageError: error,
  })),

  // ----------------------------------------
  // WORK PACKAGE GROUPS
  // ----------------------------------------
  on(AssemblyActions.createWorkPackageGroupSuccess, (state, { workPackageId, group, assemblyIds, elementIds }) => {
    const wp = state.workPackageMap[workPackageId];
    if (!wp) return state;

    const idSet = new Set(elementIds);
    let assemblyMap = { ...state.assemblyMap };
    let modelItems = state.modelItems;
    for (const aid of assemblyIds) {
      const existing = findAssembly({ modelItems, assemblyMap }, aid);
      const base = existing ?? assemblyMap[aid];
      if (base) {
        assemblyMap = { ...assemblyMap, [aid]: { ...base, workPackageGroupId: group.id } };
      }
      modelItems = updateAssemblyInHierarchy(modelItems, aid, (a) => ({ ...a, workPackageGroupId: group.id }));
    }

    let updatedChildren = [...(wp.children || [])];
    const looseIdx = updatedChildren.findIndex((c) => c.fabItemType === 'loose');
    let movedLcs: IFabItem[] = [];
    if (looseIdx >= 0) {
      const loose = updatedChildren[looseIdx];
      const { kept, moved } = extractLooseComponentsMatching(loose, idSet);
      movedLcs = moved.map((lc) => ({ ...lc, workPackageGroupId: group.id }));
      if (kept.length === 0) {
        updatedChildren = updatedChildren.filter((_, i) => i !== looseIdx);
      } else {
        updatedChildren = updatedChildren.map((c, i) => (i === looseIdx ? { ...loose, children: kept } : c));
      }
    }

    let groupNode: IFabItem = { ...group, workPackageId };
    if (movedLcs.length > 0) {
      groupNode = {
        ...groupNode,
        children: [
          {
            fabItemType: 'loose',
            id: `loose-${group.id}`,
            name: 'Loose Parts',
            children: movedLcs,
            workPackageId,
            workPackageGroupId: group.id,
          },
        ],
      };
    }

    updatedChildren.push(groupNode);
    const newWp: IFabItem = { ...wp, children: updatedChildren };

    return {
      ...state,
      assemblyMap,
      modelItems,
      workPackageMap: {
        ...state.workPackageMap,
        [workPackageId]: newWp,
      },
    };
  }),

  on(AssemblyActions.updateWorkPackageGroupSuccess, (state, request) => {
    const { workPackageId, groupId, name } = request;
    const wp = state.workPackageMap[workPackageId];
    if (!wp?.children) return state;
    const children = wp.children.map((c) =>
      c.id === groupId && c.fabItemType === 'group' ? { ...c, name } : c
    );
    return {
      ...state,
      workPackageMap: {
        ...state.workPackageMap,
        [workPackageId]: { ...wp, children },
      },
    };
  }),

  on(AssemblyActions.deleteWorkPackageGroupSuccess, (state, { workPackageId, groupId }) => {
    const wp = state.workPackageMap[workPackageId];
    if (!wp?.children) return state;

    const assemblyIdsToClear = Object.entries(state.assemblyMap)
      .filter(([, a]) => a.workPackageGroupId === groupId && a.workPackageId === workPackageId)
      .map(([id]) => id);

    let assemblyMap = { ...state.assemblyMap };
    let modelItems = state.modelItems;
    for (const aid of assemblyIdsToClear) {
      const asm = assemblyMap[aid];
      assemblyMap = {
        ...assemblyMap,
        [aid]: { ...asm, workPackageGroupId: undefined },
      };
      modelItems = updateAssemblyInHierarchy(modelItems, aid, (a) => ({ ...a, workPackageGroupId: undefined }));
    }

    const groupNode = wp.children.find((c) => c.id === groupId && c.fabItemType === 'group');
    const groupLoose = groupNode?.children?.find((c) => c.fabItemType === 'loose');
    const reparented = (groupLoose?.children || []).map((lc) => ({
      ...lc,
      workPackageGroupId: undefined,
    }));

    let nextChildren = wp.children.filter((c) => !(c.id === groupId && c.fabItemType === 'group'));
    let nextWp: IFabItem = { ...wp, children: nextChildren };
    nextWp = mergeLooseChildrenIntoWorkPackage(nextWp, reparented);

    return {
      ...state,
      assemblyMap,
      modelItems,
      workPackageMap: {
        ...state.workPackageMap,
        [workPackageId]: nextWp,
      },
    };
  }),

  // ----------------------------------------
  // LOOSE PARTS
  // ----------------------------------------
  on(AssemblyActions.addLoosePartsToWorkPackageSuccess, (state, { workPackageId, elementIds }) => {
    const wp = state.workPackageMap[workPackageId];
    if (!wp) return state;

    // Find or create the 'loose' container child
    const existingChildren = wp.children || [];
    let looseContainer = existingChildren.find((c) => c.fabItemType === 'loose');

    const newLooseItems: IFabItem[] = elementIds.map((eid) => ({
      fabItemType: 'lc' as const,
      id: `lc-${workPackageId}-${eid}`,
      name: eid,
      itemIds: [eid],
      workPackageId,
    }));

    if (looseContainer) {
      looseContainer = {
        ...looseContainer,
        children: [...(looseContainer.children || []), ...newLooseItems],
      };
      const updatedChildren = existingChildren.map((c) => (c.fabItemType === 'loose' ? looseContainer! : c));
      return {
        ...state,
        workPackageMap: {
          ...state.workPackageMap,
          [workPackageId]: { ...wp, children: updatedChildren },
        },
      };
    } else {
      const newLooseContainer: IFabItem = {
        fabItemType: 'loose',
        id: `loose-${workPackageId}`,
        name: 'Loose Parts',
        children: newLooseItems,
        workPackageId,
      };
      return {
        ...state,
        workPackageMap: {
          ...state.workPackageMap,
          [workPackageId]: { ...wp, children: [...existingChildren, newLooseContainer] },
        },
      };
    }
  }),

  on(AssemblyActions.removeLoosePartsFromWorkPackageSuccess, (state, { workPackageId, elementIds }) => {
    const wp = state.workPackageMap[workPackageId];
    if (!wp) return state;

    const existingChildren = wp.children || [];
    const updatedChildren = existingChildren.map((child) => {
      if (child.fabItemType === 'loose') {
        return {
          ...child,
          children: (child.children || []).filter((lc) => !elementIds.some((eid) => lc.itemIds?.includes(eid))),
        };
      }
      return child;
    });

    return {
      ...state,
      workPackageMap: {
        ...state.workPackageMap,
        [workPackageId]: { ...wp, children: updatedChildren },
      },
    };
  }),

  // ----------------------------------------
  // ELEMENT ID MIGRATION (viewer identity, §8.3)
  // ----------------------------------------
  // Lazy re-key of legacy numeric composite ids to GUID composites, driven by
  // the federated viewer's {entityId, guid} selection reports. All holders of
  // element ids move together so membership joins stay consistent.
  on(AssemblyActions.remapElementIds, (state, { aliases }) => {
    if (aliases.length === 0) return state;
    const aliasMap = buildElementIdAliasMap(aliases);

    const modelItems = remapItemTreeIds(state.modelItems, aliasMap);
    const assemblyMap = remapItemRecordIds(state.assemblyMap, aliasMap);
    const workPackageMap = remapItemRecordIds(state.workPackageMap, aliasMap);
    const selectedElementIds = remapElementIdArray(state.selectedElementIds, aliasMap);
    const selectionChanged = selectedElementIds !== state.selectedElementIds;

    if (
      modelItems === state.modelItems &&
      assemblyMap === state.assemblyMap &&
      workPackageMap === state.workPackageMap &&
      !selectionChanged
    ) {
      return state;
    }
    return { ...state, modelItems, assemblyMap, workPackageMap, selectedElementIds };
  })
);
