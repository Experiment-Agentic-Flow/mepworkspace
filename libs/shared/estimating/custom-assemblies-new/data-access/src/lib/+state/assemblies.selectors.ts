import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ASSEMBLIES_FEATURE_KEY, AssembliesState } from './assemblies.reducer';

const getAssembliesState = createFeatureSelector<AssembliesState>(ASSEMBLIES_FEATURE_KEY);

const getAllLists = createSelector(getAssembliesState, (state) => state.lists);
const getSelectedCategories = createSelector(getAssembliesState, (state) => state.selectedCategories);
const getSelectedIndustry = createSelector(getAssembliesState, (state) => state.selectedIndustry);

const getRootListsLoaded = createSelector(getAssembliesState, (state) => state.isRootListsLoaded);

const getAssemblyItems = createSelector(getAssembliesState, (state) => state.assemblyItems);

const getSelectedList = createSelector(getAssembliesState, (state) => state.selectedList);

const getSelectedAssembly = createSelector(getAssembliesState, (state) => state.selectedAssembly);
const getError = createSelector(getAssembliesState, (state) => state.error);
const getSaveListStatus = createSelector(getAssembliesState, (state) => state.saveListStatus);
const getTopazItems = createSelector(getAssembliesState, (state) => state.topazItems);
const getIsSpinnerVisible = createSelector(getAssembliesState, (state) => state.isSpinnerVisible);
const getIsCreatorInitialized = createSelector(getAssembliesState, (state) => state.isCreatorInitialized);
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
  getSelectedIndustry,
  getSelectedList,
  getAssemblyItems,
  getSelectedAssembly,
  getError,
  getSaveListStatus,
  getTopazItems,
  getIsSpinnerVisible,
  getIsCreatorInitialized,
  getRootListsLoaded,
  getExpandedListsKeys,
  getAllAssemblies,
  getAssembliesLoadedStatus,
  getSplitterConfigurations,
  getSplitterConfigurationForAssemblies,
  getSplitterConfigurationForAssemblyBuilder,
  getIsEditingAssemblyItem,
  getIsSavingAssembly,
};
