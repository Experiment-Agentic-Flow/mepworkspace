import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ASSEMBLIES_FEATURE_KEY, AssembliesState, AssembliesPartialState } from './assemblies-state.interface';

// Lookup the 'Assemblies' feature state managed by NgRx
export const getAssembliesState = createFeatureSelector<AssembliesPartialState, AssembliesState>(ASSEMBLIES_FEATURE_KEY);

export const getAssembliesLoaded = createSelector(
  getAssembliesState,
  (state: AssembliesState) => state.loaded
);

export const getAssembliesError = createSelector(
  getAssembliesState,
  (state: AssembliesState) => state.error
);

export const getLoadAssembliesError = createSelector(
  getAssembliesState,
  (state: AssembliesState) => state.loadAssembliesError
);

export const getAllAssemblies = createSelector(
  getAssembliesState,
  (state: AssembliesState) => state.assemblies
);

export const getAssembliesByLibraryId = createSelector(
  getAssembliesState,
  (state: AssembliesState) => state.assembliesByLibraryId
);

export const getSelectedId = createSelector(
  getAssembliesState,
  (state: AssembliesState) => state.selectedId
);

export const createdAssembly = createSelector(
  getAssembliesState,
  (state: AssembliesState) => state.createdAssembly
);

export const createAssemblyError = createSelector(
  getAssembliesState,
  (state: AssembliesState) => state.createAssemblyError
);

export const updatedAssembly = createSelector(
  getAssembliesState,
  (state: AssembliesState) => state.updatedAssembly
)

export const updateAssemblyError = createSelector(
  getAssembliesState,
  (state: AssembliesState) => state.updatedAssemblyError
);

export const getDeletedAssemblyId = createSelector(
  getAssembliesState,
  (state: AssembliesState) => state.deletedAssemblyId
)

export const deleteAssemblyError = createSelector(
  getAssembliesState,
  (state: AssembliesState) => state.deletedAssemblyError
);

export const uploadedImage = createSelector(
  getAssembliesState,
  (state: AssembliesState) => state.uploadImage
)

export const deletedImage = createSelector(
  getAssembliesState,
  (state: AssembliesState) => state.deleteImage
)

export const downloadedImage = createSelector(
  getAssembliesState,
  (state: AssembliesState) => state.downloadImage
)

export const uploadedImageError = createSelector(
  getAssembliesState,
  (state: AssembliesState) => state.uploadImageError
);

export const deletedImageError = createSelector(
  getAssembliesState,
  (state: AssembliesState) => state.deleteImageError
);

export const downloadedImageError = createSelector(
  getAssembliesState,
  (state: AssembliesState) => state.downloadImageError
);
