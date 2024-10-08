import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ASSEMBLIES_FEATURE_KEY, AssembliesState } from './assemblies.reducer';

const getAssembliesState = createFeatureSelector<AssembliesState>(ASSEMBLIES_FEATURE_KEY);

const getSelectedCategories = createSelector(getAssembliesState, (state) => state.selectedCategories);

const getAssemblyItems = createSelector(getAssembliesState, (state) => state.assemblyItems);
const getAssemblyItemsLoadedStatus = createSelector(getAssembliesState, (state) => state.assemblyItemsLoaded);
const getTrackingAssemblyItems = createSelector(getAssembliesState, (state) => state.trackingAssemblyItems);

const getSelectedList = createSelector(getAssembliesState, (state) => state.selectedList);

const getSelectedAssembly = createSelector(getAssembliesState, (state) => state.selectedAssembly);
const getError = createSelector(getAssembliesState, (state) => state.error);
const getSaveListStatus = createSelector(getAssembliesState, (state) => state.saveListStatus);
const getIsSpinnerVisible = createSelector(getAssembliesState, (state) => state.isSpinnerVisible);
const getAllAssemblies = createSelector(getAssembliesState, (state) => state.assemblies);
const getAssembliesLoadedStatus = createSelector(getAssembliesState, (state) => state.assembliesLoaded);

const getSplitterConfigurations = createSelector(getAssembliesState, (state) => state.splitterConfigurations);
const getSplitterConfigurationForAssemblies = createSelector(getSplitterConfigurations, (state) =>
  state.find((item) => item.name === 'Assemblies')
);
const getSplitterConfigurationForAssemblyBuilder = createSelector(getSplitterConfigurations, (state) =>
  state.find((item) => item.name === 'AssemblyBuilder')
);

export const assembliesQuery = {
  getSelectedCategories,
  getSelectedList,
  getAssemblyItems,
  getAssemblyItemsLoadedStatus,
  getSelectedAssembly,
  getTrackingAssemblyItems,
  getError,
  getSaveListStatus,
  getIsSpinnerVisible,
  getAllAssemblies,
  getAssembliesLoadedStatus,
  getSplitterConfigurations,
  getSplitterConfigurationForAssemblies,
  getSplitterConfigurationForAssemblyBuilder,
};
