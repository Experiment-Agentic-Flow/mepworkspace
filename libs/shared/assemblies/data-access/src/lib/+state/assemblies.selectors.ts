
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ASSEMBLIES_FEATURE_KEY, AssembliesState } from './assemblies.reducer';

const getAssembliesState = createFeatureSelector<AssembliesState>(ASSEMBLIES_FEATURE_KEY);

const getAssetManagerLoaded = createSelector(getAssembliesState, (state: AssembliesState) => state.isAssetManagerLoaded);

const getAllFolders = createSelector(getAssembliesState, (state) => state.folders);
const getAssemblyItems = createSelector(getAssembliesState, (state) => state.assemblyItems);

export const assembliesQuery = {
  getAssetManagerLoaded,
  getAllFolders,
  getAssemblyItems
};
