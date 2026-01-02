import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AssemblyTakeoffState, ASSEMBLY_TAKEOFF_FEATURE_KEY } from './assembly-takeoff.reducer';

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

export const getAssemblyCount = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.assemblyCount
);

export const getAssemblyLength = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.assemblyLength
);

export const getIsAllAbsoluteAssembly = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => state.isAllAbsoluteAssembly
);

export const getIsAssemblyChanged = createSelector(
  getAssemblyTakeoffState,
  (state: AssemblyTakeoffState) => {
    return !!state.assemblyChanges && (
      Object.keys(state.assemblyChanges.headerUpdates).length > 0 ||
      Object.keys(state.assemblyChanges.newComponents).length > 0 ||
      Object.keys(state.assemblyChanges.componentUpdates).length > 0 ||
      state.assemblyChanges.deletedComponentIds.length > 0);
  }
);

