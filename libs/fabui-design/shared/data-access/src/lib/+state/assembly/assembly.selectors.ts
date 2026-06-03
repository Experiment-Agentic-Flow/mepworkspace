/**
 * Assembly NgRx Selectors
 *
 * Selectors for accessing assembly state.
 */

import { createFeatureSelector, createSelector } from '@ngrx/store';
import { FabItemHelper } from '../../models/assembly-helpers.model';
import { DomainType, IFabItem, AssemblyStatusType } from '../../models/assembly.model';
import { AssemblyState, ASSEMBLY_FEATURE_KEY } from './assembly.reducer';

const MOCK_MATERIALS = ['Carbon', 'Stainless', 'Copper', 'Malleable', 'Aluminum', 'PVC', 'Alloy'];

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function assignMockMaterials(assembly: IFabItem): IFabItem {
  if (assembly.materials && assembly.materials.length > 0) return assembly;
  if (assembly.fabItemType !== 'assembly') return assembly;
  const h = hashCode(assembly.id);
  const count = 1 + (h % 2);
  const start = h % MOCK_MATERIALS.length;
  const materials: string[] = [];
  for (let i = 0; i < count; i++) {
    materials.push(MOCK_MATERIALS[(start + i) % MOCK_MATERIALS.length]);
  }
  return { ...assembly, materials };
}

// ============================================
// FEATURE SELECTOR
// ============================================

export const selectAssemblyState = createFeatureSelector<AssemblyState>(ASSEMBLY_FEATURE_KEY);

// ============================================
// BASIC SELECTORS
// ============================================

export const selectModelItems = createSelector(selectAssemblyState, (state) => state.modelItems);

export const selectAssemblyMap = createSelector(selectAssemblyState, (state) => state.assemblyMap);

export const selectSelectedElementIds = createSelector(selectAssemblyState, (state) => state.selectedElementIds);

export const selectActiveAssemblyId = createSelector(selectAssemblyState, (state) => state.activeAssemblyId);

export const selectCurrentPreview = createSelector(selectAssemblyState, (state) => state.currentPreview);

export const selectSuggestions = createSelector(selectAssemblyState, (state) => state.suggestions);

export const selectViewMode = createSelector(selectAssemblyState, (state) => state.viewMode);

export const selectPanelType = createSelector(selectAssemblyState, (state) => state.panelType);

export const selectPendingAssemblyName = createSelector(selectAssemblyState, (state) => state.pendingAssemblyName);

export const selectHighlightedAssemblyId = createSelector(selectAssemblyState, (state) => state.highlightedAssemblyId);

export const selectHighlightColor = createSelector(selectAssemblyState, (state) => state.highlightColor);

export const selectIsolatedAssemblyId = createSelector(selectAssemblyState, (state) => state.isolatedAssemblyId);

// ============================================
// LOADING & ERROR SELECTORS
// ============================================

export const selectLoading = createSelector(selectAssemblyState, (state) => state.loading);

export const selectPreviewLoading = createSelector(selectAssemblyState, (state) => state.previewLoading);

export const selectSuggestionsLoading = createSelector(selectAssemblyState, (state) => state.suggestionsLoading);

export const selectWorkPackageLoading = createSelector(selectAssemblyState, (state) => state.workPackageLoading);

export const selectFabricationDataInitialized = createSelector(
  selectAssemblyState,
  (state) => state.fabricationDataInitialized
);

export const selectWorkPackageError = createSelector(selectAssemblyState, (state) => state.workPackageError);

export const selectWorkPackageMap = createSelector(selectAssemblyState, (state) => state.workPackageMap);

export const selectAllWorkPackages = createSelector(selectWorkPackageMap, (workPackageMap) =>
  Object.values(workPackageMap).filter((item) => item.fabItemType === 'wp')
);

export const selectError = createSelector(selectAssemblyState, (state) => state.error);

// ============================================
// DERIVED SELECTORS
// ============================================

/**
 * Get active assembly by ID
 */
export const selectActiveAssembly = createSelector(
  selectAssemblyMap,
  selectActiveAssemblyId,
  (assemblyMap, activeId) => {
    const assembly = activeId ? assemblyMap[activeId] || null : null;
    return assembly ? assignMockMaterials(assembly) : null;
  }
);

/**
 * Get all assemblies as flat array
 * Merges assemblies from modelItems hierarchy AND assemblyMap (for newly created assemblies)
 */
export const selectAllAssemblies = createSelector(selectModelItems, selectAssemblyMap, (modelItems, assemblyMap) => {
  // Get assemblies from model hierarchy
  const assembliesFromModels: IFabItem[] = [];
  modelItems.forEach((model) => {
    assembliesFromModels.push(...FabItemHelper.getAssemblies(model));
  });

  // Get assemblies from assemblyMap (includes newly created ones)
  const assembliesFromMap = Object.values(assemblyMap);

  // Merge and deduplicate by ID (assemblyMap takes priority for duplicates)
  const assemblyById = new Map<string, IFabItem>();

  // Add model assemblies first
  for (const assembly of assembliesFromModels) {
    assemblyById.set(assembly.id, assembly);
  }

  // Then add/override with assemblyMap entries
  for (const assembly of assembliesFromMap) {
    assemblyById.set(assembly.id, assembly);
  }

  return Array.from(assemblyById.values()).map(assignMockMaterials);
});

/**
 * Get total assembly count
 */
export const selectAssemblyCount = createSelector(selectAllAssemblies, (assemblies) => assemblies.length);

/**
 * Get assemblies by domain
 */
export const selectAssembliesByDomain = (domain: DomainType) =>
  createSelector(selectAllAssemblies, (assemblies) => assemblies.filter((s) => s.domain === domain));

/**
 * Get assemblies by status
 */
export const selectAssembliesByStatus = (status: AssemblyStatusType) =>
  createSelector(selectAllAssemblies, (assemblies) =>
    assemblies.filter((s) => s.fabDataAssembly?.assemblyStatus === status)
  );

/**
 * Get assemblies by work package
 */
export const selectAssembliesByWorkPackage = (workPackageId: string) =>
  createSelector(selectAllAssemblies, (assemblies) => assemblies.filter((s) => s.workPackageId === workPackageId));

/**
 * Assemblies directly under a work package (not inside a named group).
 */
export const selectUngroupedAssembliesByWorkPackage = (workPackageId: string) =>
  createSelector(selectAllAssemblies, (assemblies) =>
    assemblies.filter((s) => s.workPackageId === workPackageId && !s.workPackageGroupId)
  );

/**
 * Group nodes (IFabItem fabItemType "group") stored under a work package.
 */
export const selectGroupsByWorkPackageId = (workPackageId: string) =>
  createSelector(selectWorkPackageMap, (wm) => {
    const wp = wm[workPackageId];
    if (!wp?.children) return [];
    return wp.children.filter((c) => c.fabItemType === 'group');
  });

/**
 * Assemblies that belong to a specific work package group.
 */
export const selectAssembliesByWorkPackageGroupId = (groupId: string) =>
  createSelector(selectAllAssemblies, (assemblies) =>
    assemblies.filter((s) => s.workPackageGroupId === groupId)
  );

/**
 * Loose-component rows under a group's loose container.
 */
export const selectLoosePartsByWorkPackageGroupId = (workPackageId: string, groupId: string) =>
  createSelector(selectWorkPackageMap, (wm) => {
    const wp = wm[workPackageId];
    const group = wp?.children?.find((c) => c.id === groupId && c.fabItemType === 'group');
    const loose = group?.children?.find((c) => c.fabItemType === 'loose');
    if (!loose?.children) return [];
    return loose.children.filter((c) => c.fabItemType === 'lc');
  });

function forEachLooseLcUnderWorkPackage(wp: IFabItem, visit: (lc: IFabItem) => void): void {
  if (!wp.children) return;
  const visitContainer = (loose: IFabItem | undefined) => {
    if (!loose?.children) return;
    for (const lc of loose.children) {
      if (lc.fabItemType === 'lc') visit(lc);
    }
  };
  visitContainer(wp.children.find((c) => c.fabItemType === 'loose'));
  for (const ch of wp.children) {
    if (ch.fabItemType === 'group') {
      visitContainer(ch.children?.find((c) => c.fabItemType === 'loose'));
    }
  }
}

/**
 * Get unassigned assemblies (no work package)
 */
export const selectUnassignedAssemblies = createSelector(selectAllAssemblies, (assemblies) =>
  assemblies.filter((s) => !s.workPackageId)
);

/**
 * Check if any elements are selected
 */
export const selectHasSelectedElements = createSelector(selectSelectedElementIds, (ids) => ids.length > 0);

/**
 * Get selected element count
 */
export const selectSelectedElementCount = createSelector(selectSelectedElementIds, (ids) => ids.length);

/**
 * Get assembly status counts
 */
export const selectAssemblyStatusCounts = createSelector(selectAllAssemblies, (assemblies) => {
  const counts: Record<AssemblyStatusType, number> = {
    [AssemblyStatusType.None]: 0,
    [AssemblyStatusType.ReadyForFabrication]: 0,
    [AssemblyStatusType.InFabrication]: 0,
    [AssemblyStatusType.Fabricated]: 0,
    [AssemblyStatusType.Shipped]: 0,
    [AssemblyStatusType.Installed]: 0,
    [AssemblyStatusType.Mixed]: 0,
  };

  assemblies.forEach((assembly) => {
    const status = assembly.fabDataAssembly?.assemblyStatus || AssemblyStatusType.None;
    counts[status]++;
  });

  return counts;
});

/**
 * Get colors already used by assemblies
 */
export const selectUsedAssemblyColors = createSelector(selectAllAssemblies, (assemblies) =>
  assemblies.map((s) => s.assemblyColor).filter((c): c is string => !!c)
);

/**
 * Check if can create assembly (has selection)
 */
export const selectCanCreateAssembly = createSelector(
  selectSelectedElementIds,
  selectLoading,
  (elementIds, loading) => elementIds.length > 0 && !loading
);

// ============================================
// WORK PACKAGE SELECTORS
// ============================================

/**
 * Get a work package by ID
 */
export const selectWorkPackageById = (workPackageId: string) =>
  createSelector(selectWorkPackageMap, (wpMap) => wpMap[workPackageId] || null);

/**
 * Get loose parts for a work package
 * Loose parts are stored as IFabItem children with fabItemType 'lc'
 * under a 'loose' container within the WP
 */
export const selectLoosePartsByWorkPackage = (workPackageId: string) =>
  createSelector(selectWorkPackageMap, (wpMap) => {
    const wp = wpMap[workPackageId];
    if (!wp || !wp.children) return [];

    const looseContainer = wp.children.find((c) => c.fabItemType === 'loose');
    if (!looseContainer || !looseContainer.children) return [];

    return looseContainer.children.filter(
      (c) => c.fabItemType === 'lc' && !c.workPackageGroupId
    );
  });

/**
 * Get all loose part element IDs across all work packages
 * Used to determine which elements are already assigned as loose parts
 */
export const selectAllLoosePartElementIds = createSelector(selectWorkPackageMap, (wpMap) => {
  const ids: string[] = [];
  for (const wp of Object.values(wpMap)) {
    forEachLooseLcUnderWorkPackage(wp, (lc) => {
      if (lc.itemIds) ids.push(...lc.itemIds);
    });
  }
  return ids;
});

/**
 * Map each loose-part element ID to the work package that owns it.
 * Returns Record<elementId, workPackageId> so the UI can show "In WP-XXX" on disabled rows.
 */
export const selectLoosePartToWorkPackageMap = createSelector(selectWorkPackageMap, (wpMap): Record<string, string> => {
  const map: Record<string, string> = {};
  for (const wp of Object.values(wpMap)) {
    forEachLooseLcUnderWorkPackage(wp, (lc) => {
      if (lc.itemIds) {
        for (const eid of lc.itemIds) {
          map[eid] = wp.id;
        }
      }
    });
  }
  return map;
});

/**
 * Get colors already used by work packages
 */
export const selectUsedWorkPackageColors = createSelector(selectAllWorkPackages, (workPackages) =>
  workPackages.map((wp) => wp.workPackageColor).filter((c): c is string => !!c)
);

// ============================================
// QUERY OBJECT (for facade compatibility)
// ============================================

export const assemblyQuery = {
  selectAssemblyState,
  selectModelItems,
  selectAssemblyMap,
  selectSelectedElementIds,
  selectActiveAssemblyId,
  selectActiveAssembly,
  selectCurrentPreview,
  selectSuggestions,
  selectViewMode,
  selectPanelType,
  selectPendingAssemblyName,
  selectHighlightedAssemblyId,
  selectHighlightColor,
  selectIsolatedAssemblyId,
  selectLoading,
  selectPreviewLoading,
  selectSuggestionsLoading,
  selectError,
  selectAllAssemblies,
  selectAssemblyCount,
  selectAssembliesByDomain,
  selectAssembliesByStatus,
  selectWorkPackageLoading,
  selectFabricationDataInitialized,
  selectWorkPackageError,
  selectWorkPackageMap,
  selectAllWorkPackages,
  selectWorkPackageById,
  selectLoosePartsByWorkPackage,
  selectAllLoosePartElementIds,
  selectLoosePartToWorkPackageMap,
  selectUsedWorkPackageColors,
  selectAssembliesByWorkPackage,
  selectUngroupedAssembliesByWorkPackage,
  selectGroupsByWorkPackageId,
  selectAssembliesByWorkPackageGroupId,
  selectLoosePartsByWorkPackageGroupId,
  selectUnassignedAssemblies,
  selectHasSelectedElements,
  selectSelectedElementCount,
  selectAssemblyStatusCounts,
  selectUsedAssemblyColors,
  selectCanCreateAssembly,
};
