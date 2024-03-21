import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ASSEMBLIES_FEATURE_KEY, AssembliesState } from './assemblies.reducer';

const getAssembliesState = createFeatureSelector<AssembliesState>(ASSEMBLIES_FEATURE_KEY);

const getAllLists = createSelector(getAssembliesState, (state) => state.lists);
const getSelectedCategories = createSelector(getAssembliesState, (state) => state.selectedCategories);

const getAssemblyItems = createSelector(getAssembliesState, (state) => state.assemblyItems);
const getTrackingAssemblyItems = createSelector(getAssembliesState, (state) => state.trackingAssemblyItems);

const getSelectedList = createSelector(getAssembliesState, (state) => state.selectedList);

const getSelectedAssembly = createSelector(getAssembliesState, (state) => state.selectedAssembly);
const getError = createSelector(getAssembliesState, (state) => state.error);
const getSaveListStatus = createSelector(getAssembliesState, (state) => state.saveListStatus);
const getIsSpinnerVisible = createSelector(getAssembliesState, (state) => state.isSpinnerVisible);
const getExpandedListsKeys = createSelector(getAssembliesState, (state) => state.expandedListsKeys);
const getAllAssemblies = createSelector(getAssembliesState, (state) => state.assemblies);
const getAssembliesLoadedStatus = createSelector(getAssembliesState, (state) => state.assembliesLoaded);
const getIsEditingAssemblyItem = createSelector(getAssembliesState, (state) => state.isEditingAssemblyItem);
const getIsSavingAssembly = createSelector(getAssembliesState, (state) => state.isSavingAssembly);

const getSplitterConfigurations = createSelector(getAssembliesState, (state) => state.splitterConfigurations);
const getSplitterConfigurationForAssemblies = createSelector(getSplitterConfigurations, (state) =>
  state.find((item) => item.name === 'Assemblies')
);
const getSplitterConfigurationForAssemblyBuilder = createSelector(getSplitterConfigurations, (state) =>
  state.find((item) => item.name === 'AssemblyBuilder')
);

export const assembliesQuery = {
  getAllLists,
  getSelectedCategories,
  getSelectedList,
  getAssemblyItems,
  getSelectedAssembly,
  getTrackingAssemblyItems,
  getError,
  getSaveListStatus,
  getIsSpinnerVisible,
  getExpandedListsKeys,
  getAllAssemblies,
  getAssembliesLoadedStatus,
  getSplitterConfigurations,
  getSplitterConfigurationForAssemblies,
  getSplitterConfigurationForAssemblyBuilder,
  getIsEditingAssemblyItem,
  getIsSavingAssembly,
};
