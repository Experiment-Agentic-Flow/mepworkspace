
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ASSEMBLIES_FEATURE_KEY, AssembliesState } from './assemblies.reducer';

const getAssembliesState = createFeatureSelector<AssembliesState>(ASSEMBLIES_FEATURE_KEY);

const getAllFolders = createSelector(getAssembliesState, (state) => state.folders);
const getAssemblyItems = createSelector(getAssembliesState, (state) => state.assemblyItems);
const getSelectedFolder = createSelector(getAssembliesState, (state)=> state.selectedFolder);

export const assembliesQuery = {
  getAllFolders,
  getAssemblyItems,
  getSelectedFolder
};
