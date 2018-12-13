import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ConfigureState } from './configure.reducer';

// Lookup the 'Configure' feature state managed by NgRx
const getConfigureState = createFeatureSelector<ConfigureState>('configure');

const getLoaded = createSelector(
  getConfigureState,
  (state: ConfigureState) => state.loaded
);

const getLoadedFlat = createSelector(
  getConfigureState,
  (state: ConfigureState) => state.loadedFlat
);

const getError = createSelector(
  getConfigureState,
  (state: ConfigureState) => state.error
);

const getAllConfigure = createSelector(
  getConfigureState,
  getLoaded,
  (state: ConfigureState, isLoaded) => {
    return isLoaded ? state.configurelist : [];
  }
);

const getAllConfigureFlat = createSelector(
  getConfigureState,
  getLoadedFlat,
  (state: ConfigureState, isLoadedFlat) => {
    return isLoadedFlat ? state.configureFlatlist : [];
  }
);

const getLoadedSystemMaterialParts = createSelector(
  getConfigureState,
  (state: ConfigureState) => state.loadedSystemMaterialParts
);

const getAllSystemMaterialParts = createSelector(
  getConfigureState,
  getLoadedSystemMaterialParts,
  (state: ConfigureState, isLoadedSystemMaterialParts) => {
    return isLoadedSystemMaterialParts ? state.systemMaterialPartsList: []
  }
);

const getSelectedId = createSelector(
  getConfigureState,
  (state: ConfigureState) => state.selectedId
);

const getSelectedConfigure = createSelector(
  getAllConfigure,
  getSelectedId,
  (configure, id) => {
    const result = configure.find(it => it['id'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

const getConfigureCount = createSelector(
  getConfigureState,
  (state: ConfigureState) => state.configurelist.length
);

const getSelectedSystemMaterial = createSelector(
  getConfigureState,
  (state: ConfigureState) => state.selectedMaterialJointId
);

const getSelectedTakeoffItem = createSelector(
  getConfigureState,
  (state: ConfigureState) => state.selectedTakeoffItemId
);

const getAllItemSizes = createSelector(
  getConfigureState,
  (state: ConfigureState) => state.selectedItemSizes
);

export const configureQuery = {
  getLoaded,
  getLoadedFlat,
  getError,
  getAllConfigure,
  getAllConfigureFlat,
  getSelectedConfigure,
  getConfigureCount,
  getSelectedSystemMaterial,
  getAllSystemMaterialParts,
  getLoadedSystemMaterialParts,
  getSelectedTakeoffItem,
  getAllItemSizes
};
