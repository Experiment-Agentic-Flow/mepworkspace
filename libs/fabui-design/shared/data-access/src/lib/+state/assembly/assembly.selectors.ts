/**
 * Assembly NgRx Selectors
 *
 * Selectors for accessing assembly state.
 */

import { createFeatureSelector, createSelector } from '@ngrx/store';
import { FabItemHelper } from '../../models/assembly-helpers.model';
import { DomainType, IFabItem, AssemblyStatusType } from '../../models/assembly.model';
import { AssemblyState, ASSEMBLY_FEATURE_KEY } from './assembly.reducer';

// ============================================
// FEATURE SELECTOR
// ============================================

export const selectAssemblyState = createFeatureSelector<AssemblyState>(ASSEMBLY_FEATURE_KEY);

// ============================================
// BASIC SELECTORS
// ============================================

export const selectModelItems = createSelector(
  selectAssemblyState,
  (state) => state.modelItems
);

export const selectAssemblyMap = createSelector(
  selectAssemblyState,
  (state) => state.assemblyMap
);

export const selectSelectedElementIds = createSelector(
  selectAssemblyState,
  (state) => state.selectedElementIds
);

export const selectActiveAssemblyId = createSelector(
  selectAssemblyState,
  (state) => state.activeAssemblyId
);

export const selectCurrentPreview = createSelector(
  selectAssemblyState,
  (state) => state.currentPreview
);

export const selectSuggestions = createSelector(
  selectAssemblyState,
  (state) => state.suggestions
);

export const selectViewMode = createSelector(
  selectAssemblyState,
  (state) => state.viewMode
);

export const selectPanelType = createSelector(
  selectAssemblyState,
  (state) => state.panelType
);

export const selectPendingAssemblyName = createSelector(
  selectAssemblyState,
  (state) => state.pendingAssemblyName
);

export const selectHighlightedAssemblyId = createSelector(
  selectAssemblyState,
  (state) => state.highlightedAssemblyId
);

export const selectHighlightColor = createSelector(
  selectAssemblyState,
  (state) => state.highlightColor
);

export const selectIsolatedAssemblyId = createSelector(
  selectAssemblyState,
  (state) => state.isolatedAssemblyId
);

// ============================================
// LOADING & ERROR SELECTORS
// ============================================

export const selectLoading = createSelector(
  selectAssemblyState,
  (state) => state.loading
);

export const selectPreviewLoading = createSelector(
  selectAssemblyState,
  (state) => state.previewLoading
);

export const selectSuggestionsLoading = createSelector(
  selectAssemblyState,
  (state) => state.suggestionsLoading
);

export const selectWorkPackageLoading = createSelector(
  selectAssemblyState,
  (state) => state.workPackageLoading
);

export const selectWorkPackageError = createSelector(
  selectAssemblyState,
  (state) => state.workPackageError
);

export const selectWorkPackageMap = createSelector(
  selectAssemblyState,
  (state) => state.workPackageMap
);

export const selectAllWorkPackages = createSelector(
  selectWorkPackageMap,
  (workPackageMap) => Object.values(workPackageMap).filter((item) => item.fabItemType === 'wp')
);

export const selectError = createSelector(
  selectAssemblyState,
  (state) => state.error
);

// ============================================
// DERIVED SELECTORS
// ============================================

/**
 * Get active assembly by ID
 */
export const selectActiveAssembly = createSelector(
  selectAssemblyMap,
  selectActiveAssemblyId,
  (assemblyMap, activeId) => (activeId ? assemblyMap[activeId] || null : null)
);

/**
 * Get all assemblies as flat array
 * Merges assemblies from modelItems hierarchy AND assemblyMap (for newly created assemblies)
 */
export const selectAllAssemblies = createSelector(
  selectModelItems,
  selectAssemblyMap,
  (modelItems, assemblyMap) => {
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

    return Array.from(assemblyById.values());
  }
);

/**
 * Get total assembly count
 */
export const selectAssemblyCount = createSelector(
  selectAllAssemblies,
  (assemblies) => assemblies.length
);

/**
 * Get assemblies by domain
 */
export const selectAssembliesByDomain = (domain: DomainType) =>
  createSelector(selectAllAssemblies, (assemblies) =>
    assemblies.filter((s) => s.domain === domain)
  );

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
  createSelector(selectAllAssemblies, (assemblies) =>
    assemblies.filter((s) => s.workPackageId === workPackageId)
  );

/**
 * Get unassigned assemblies (no work package)
 */
export const selectUnassignedAssemblies = createSelector(selectAllAssemblies, (assemblies) =>
  assemblies.filter((s) => !s.workPackageId)
);

/**
 * Check if any elements are selected
 */
export const selectHasSelectedElements = createSelector(
  selectSelectedElementIds,
  (ids) => ids.length > 0
);

/**
 * Get selected element count
 */
export const selectSelectedElementCount = createSelector(
  selectSelectedElementIds,
  (ids) => ids.length
);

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
  selectWorkPackageError,
  selectWorkPackageMap,
  selectAllWorkPackages,
  selectAssembliesByWorkPackage,
  selectUnassignedAssemblies,
  selectHasSelectedElements,
  selectSelectedElementCount,
  selectAssemblyStatusCounts,
  selectUsedAssemblyColors,
  selectCanCreateAssembly,
};

