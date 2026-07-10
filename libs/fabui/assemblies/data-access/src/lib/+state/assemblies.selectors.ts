import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ASSEMBLIES_FEATURE_KEY, AssembliesState } from './assemblies.reducer';

const getAssembliesState = createFeatureSelector<AssembliesState>(ASSEMBLIES_FEATURE_KEY);

const getAssemblies = createSelector(getAssembliesState, (state) => state.assemblies);
const getLoading = createSelector(getAssembliesState, (state) => state.loading);
const getError = createSelector(getAssembliesState, (state) => state.error);
const getSelectedPartIds = createSelector(getAssembliesState, (state) => state.selectedPartIds);
const getIsCreationMode = createSelector(getAssembliesState, (state) => state.isCreationMode);
const getIsEditMode = createSelector(getAssembliesState, (state) => state.isEditMode);
const getEditingAssemblyId = createSelector(getAssembliesState, (state) => state.editingAssemblyId);
const getCreateSuccess = createSelector(getAssembliesState, (state) => state.createSuccess);
const getUpdateSuccess = createSelector(getAssembliesState, (state) => state.updateSuccess);
const getDeleteSuccess = createSelector(getAssembliesState, (state) => state.deleteSuccess);
const getCreationDefaults = createSelector(getAssembliesState, (state) => state.creationDefaults);
const getCreationDefaultsLoading = createSelector(getAssembliesState, (state) => state.creationDefaultsLoading);
const getPagination = createSelector(getAssembliesState, (state) => state.pagination);
const getSearchTerm = createSelector(getAssembliesState, (state) => state.searchTerm);
const getActiveAssemblyId = createSelector(getAssembliesState, (state) => state.activeAssemblyId);
const getShowBoundingBox = createSelector(getAssembliesState, (state) => state.showBoundingBox);
const getColorizeEnabled = createSelector(getAssembliesState, (state) => state.colorizeEnabled);
const getTagsEnabled = createSelector(getAssembliesState, (state) => state.tagsEnabled);
const getSelectionMode = createSelector(getAssembliesState, (state) => state.selectionMode);

const getSelectedPartCount = createSelector(getAssembliesState, (state) => state.selectedPartIds.length);
const getHasSelectedParts = createSelector(getAssembliesState, (state) => state.selectedPartIds.length > 0);

const selectAssemblyById = (id: string) =>
  createSelector(getAssemblies, (assemblies) => assemblies.find((a) => a.id === id));

const selectEditingAssembly = createSelector(
  getAssemblies,
  getEditingAssemblyId,
  (assemblies, editingId) => (editingId ? assemblies.find((a) => a.id === editingId) : undefined)
);

const getActiveAssembly = createSelector(
  getAssemblies,
  getActiveAssemblyId,
  (assemblies, activeId) => (activeId ? assemblies.find((a) => a.id === activeId) : undefined)
);

export const assembliesQuery = {
  getAssemblies,
  getLoading,
  getError,
  getSelectedPartIds,
  getSelectedPartCount,
  getHasSelectedParts,
  getIsCreationMode,
  getIsEditMode,
  getEditingAssemblyId,
  getCreateSuccess,
  getUpdateSuccess,
  getDeleteSuccess,
  getCreationDefaults,
  getCreationDefaultsLoading,
  getPagination,
  getSearchTerm,
  getActiveAssemblyId,
  getActiveAssembly,
  getShowBoundingBox,
  getColorizeEnabled,
  getTagsEnabled,
  getSelectionMode,
  selectAssemblyById,
  selectEditingAssembly,
};
