import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ASSEMBLIES_FEATURE_KEY, AssembliesState } from './assemblies.reducer';

const getAssembliesState = createFeatureSelector<AssembliesState>(ASSEMBLIES_FEATURE_KEY);

const getAllFolders = createSelector(getAssembliesState, (state) => state.folders);
const getRootFolders = createSelector(getAllFolders, (state) => {
  return state.filter((item) => !Boolean(item.parentId));
});
const getRootFoldersLoaded = createSelector(getAssembliesState, (state) => state.isRootFoldersLoaded);
const getSelectedRootFolderId = createSelector(getAssembliesState, (state) => state.selectedRootFolderId);

const getAssemblyItems = createSelector(getAssembliesState, (state) => state.assemblyItems);

const getSelectedFolder = createSelector(getAssembliesState, (state) => {
  const selectedFolderId = state.selectedFolders[state.selectedRootFolderId];
  return state.folders.find((item) => item.id === selectedFolderId);
});
const getSelectedAssembly = createSelector(getAssembliesState, (state) => state.selectedAssembly);
const getError = createSelector(getAssembliesState, (state) => state.error);
const getSaveFolderStatus = createSelector(getAssembliesState, (state) => state.saveFolderStatus);
const getTopazItems = createSelector(getAssembliesState, (state) => state.topazItems);
const getIsSpinnerVisible = createSelector(getAssembliesState, (state) => state.isSpinnerVisible);
const getIsCreatorInitialized = createSelector(getAssembliesState, (state) => state.isCreatorInitialized);
const getExpandedFoldersKeys = createSelector(getAssembliesState, (state) => state.expandedFoldersKeys);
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
const getSelectedRootFolderName = createSelector(getAssembliesState, getRootFolders, (state, rootFolders) => {
  return rootFolders.find((item) => item.id === state.selectedRootFolderId).folderName;
});

export const assembliesQuery = {
  getAllFolders,
  getRootFolders,
  getSelectedRootFolderId,
  getAssemblyItems,
  getSelectedFolder,
  getSelectedAssembly,
  getError,
  getSaveFolderStatus,
  getTopazItems,
  getIsSpinnerVisible,
  getIsCreatorInitialized,
  getRootFoldersLoaded,
  getExpandedFoldersKeys,
  getAllAssemblies,
  getAssembliesLoadedStatus,
  getSplitterConfigurations,
  getSplitterConfigurationForAssemblies,
  getSplitterConfigurationForAssemblyBuilder,
  getIsEditingAssemblyItem,
  getIsSavingAssembly,
  getSelectedRootFolderName,
};
