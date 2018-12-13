import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ConfigureMaterialState } from './configurematerial.reducer';

// Lookup the 'Configure' feature state managed by NgRx
const getConfigureMaterialState = createFeatureSelector<ConfigureMaterialState>('configurematerial');

const getLoaded = createSelector(
  getConfigureMaterialState,
  (state: ConfigureMaterialState) => state.loaded
);

const getLoadedFlat = createSelector(
  getConfigureMaterialState,
  (state: ConfigureMaterialState) => state.loadedFlat
);

const getError = createSelector(
  getConfigureMaterialState,
  (state: ConfigureMaterialState) => state.error
);

const getAllConfigureMaterial = createSelector(
  getConfigureMaterialState,
  getLoaded,
  (state: ConfigureMaterialState, isLoaded) => {
    return isLoaded ? state.configuremateriallist : [];
  }
);

const getAllConfigureMaterialFlat = createSelector(
  getConfigureMaterialState,
  getLoadedFlat,
  (state: ConfigureMaterialState, isLoadedFlat) => {
    return isLoadedFlat ? state.configurematerialflatlist : [];
  }
);

const getLoadedSystemMaterialParts = createSelector(
  getConfigureMaterialState,
  (state: ConfigureMaterialState) => state.loadedSystemMaterialParts
);

const getAllSystemMaterialParts = createSelector(
  getConfigureMaterialState,
  getLoadedSystemMaterialParts,
  (state: ConfigureMaterialState, isLoadedSystemMaterialParts) => {
    return isLoadedSystemMaterialParts ? state.systemMaterialPartsList: []
  }
);

const getSelectedId = createSelector(
  getConfigureMaterialState,
  (state: ConfigureMaterialState) => state.selectedId
);

const getSelectedConfigureMaterial = createSelector(
  getAllConfigureMaterial,
  getSelectedId,
  (configure, id) => {
    const result = configure.find(it => it['id'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

const getConfigureMaterialCount = createSelector(
  getConfigureMaterialState,
  (state: ConfigureMaterialState) => state.configuremateriallist.length
);

const getSelectedSystemMaterial = createSelector(
  getConfigureMaterialState,
  (state: ConfigureMaterialState) => state.selectedMaterialJointId
);

const getSelectedTakeoffItem = createSelector(
  getConfigureMaterialState,
  (state: ConfigureMaterialState) => state.selectedTakeoffItemId
);

const getAllItemSizes = createSelector(
  getConfigureMaterialState,
  (state: ConfigureMaterialState) => state.selectedItemSizes
);

export const configureMaterialQuery = {
  getLoaded,
  getLoadedFlat,
  getError,
  getAllConfigureMaterial,
  getAllConfigureMaterialFlat,
  getSelectedConfigureMaterial,
  getConfigureMaterialCount,
  getSelectedSystemMaterial,
  getAllSystemMaterialParts,
  getLoadedSystemMaterialParts,
  getSelectedTakeoffItem,
  getAllItemSizes
};
