import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AssemblyTakeoffState, ASSEMBLY_TAKEOFF_FEATURE_KEY } from './assembly-takeoff.reducer';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { SpecializedItemContentType, StageHeader } from '@hcworkspace/hcui/takeoff/assemblies/model';

export const getAssemblyTakeoffState = createFeatureSelector<AssemblyTakeoffState>(ASSEMBLY_TAKEOFF_FEATURE_KEY);

export const getAssemblyCatalog = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.contentCatalog
);

export const getAssemblyType = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.assemblyType
);

export const getAssemblyItems = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.assemblyItems
);

export const getPreviewAssemblyItems = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.previewItems
);

export const getPreviewTotalPrice = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.previewTotalPrice
);

export const getPreviewTotalLabor = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.previewTotalLabor
);

export const getSelectedStageHeaderKey = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.selectedStageHeaderKey
);

export const getSelectedStageHeader = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState): StageHeader | undefined => {
    if (!state.selectedStageHeaderKey) return undefined;
    for (const headers of Object.values(state.stageHeaders)) {
      const found = headers.find((h: StageHeader) => h.headerKey === state.selectedStageHeaderKey);
      if (found) return found;
    }
    return undefined;
  }
);

export const getAssemblyCount = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.assemblyCount
);

export const getAssemblyLength = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.assemblyLength
);

export const getAssemblyNumberOfRuns = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.numberOfRuns
);

export const getAssemblyLengthMultiplier = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.lengthMultiplier
);

export const getAssemblyLengthAddition = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.lengthAddition
);

export const getIsAllAbsoluteAssembly = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.isAllAbsoluteAssembly
);

export const getHasUnsavedChanges = createSelector(getAssemblyTakeoffState, (state: AssemblyTakeoffState) => {
  return (
    !!state.assemblyChanges &&
    (Object.keys(state.assemblyChanges.headerUpdates).length > 0 ||
      Object.keys(state.assemblyChanges.newComponents).length > 0 ||
      Object.keys(state.assemblyChanges.componentUpdates).length > 0 ||
      state.assemblyChanges.deletedComponentIds.length > 0)
  );
});

export const getSpecializedAssemblyDescription = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.specializedAssemblyDescription
);

export const getSpecializedItems = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.specializedItems
);

export const getSelectedStageItem = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.selectedStageItem
);

export const getSelectedSpecializedListItem = createSelector(getSelectedStageItem, (selectedStageItem) =>
  selectedStageItem?.contentType === SpecializedItemContentType.List ? selectedStageItem : undefined
);

export const getSpecializedAccessoriesItems = createSelector(getSpecializedItems, (items) =>
  items.filter((item) => item.category === AssemblyCategory.SpecializedAccessories && !item.listId)
);

export const getSpecializedWiringItems = createSelector(
  getSpecializedItems,
  getSelectedSpecializedListItem,
  (items, selectedListItem) =>
    items.filter(
      (item) => item.category === AssemblyCategory.SpecializedWiring && item.listId === selectedListItem?.id
    )
);

export const getAssemblyKey = createSelector(getAssemblyTakeoffState, (state: AssemblyTakeoffState) => state.key);

export const getIsAssemblyDefinitionChanged = createSelector(getAssemblyTakeoffState, (state: AssemblyTakeoffState) => {
  const result =
    !!state.assemblyChanges &&
    (!!state.assemblyChanges.headerUpdates?.description ||
      Object.keys(state.assemblyChanges.newComponents).length > 0 ||
      Object.keys(state.assemblyChanges.componentUpdates).length > 0 ||
      state.assemblyChanges.deletedComponentIds.length > 0);
  return result;
});

export const getAssemblyCategory = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.assemblyCategory
);

export const getBaseAssemblyLength = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) =>
    state.stageHeaders[AssemblyCategory.SpecializedBase]?.[0]?.length
);
