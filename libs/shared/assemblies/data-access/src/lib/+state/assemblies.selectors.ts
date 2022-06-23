
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ASSEMBLIES_FEATURE_KEY, AssembliesState } from './assemblies.reducer';

const getAssembliesState = createFeatureSelector<AssembliesState>(ASSEMBLIES_FEATURE_KEY);

const getAllFolders = createSelector(getAssembliesState, (state) => state.folders);

export const assembliesQuery = {
  getAllFolders
};
