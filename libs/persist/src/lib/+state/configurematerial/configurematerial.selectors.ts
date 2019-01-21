import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ConfigureMaterialState } from './configurematerial.reducer';

// Lookup the 'Configure' feature state managed by NgRx
const getConfigureMaterialState = createFeatureSelector<ConfigureMaterialState>('configurematerial');

const getLoadedForEstimate = createSelector(
  getConfigureMaterialState,
  (state: ConfigureMaterialState) => state.loadedConfigureMaterialEstimate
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
  getLoadedForEstimate,
  (state: ConfigureMaterialState, isLoaded) => {
    return isLoaded ? state.configuremateriallistByEstimtate : [];
  }
);
const getLoadedConfigureMaterialsByContext = createSelector(
  getConfigureMaterialState,
  (state: ConfigureMaterialState) => state.loadedConfigureMaterialsContext
);

const getAllConfigureMaterialContext = createSelector(
  getConfigureMaterialState,
  getLoadedConfigureMaterialsByContext,
  (state: ConfigureMaterialState, isLoadedConfigureMaterialsByContext) => {
    return isLoadedConfigureMaterialsByContext ? state.configuremateriallistByContext : [];
  }
);

const getLoadedConfigureItemsByContext = createSelector(
  getConfigureMaterialState,
  (state: ConfigureMaterialState) => state.loadedConfigureItemsContext
);


const getAllConfigureItemByContext = createSelector(
  getConfigureMaterialState,
  getLoadedConfigureItemsByContext,
  (state: ConfigureMaterialState, isLoadedConfigureItemsByContext) => {
    return isLoadedConfigureItemsByContext ? state.configureitemlistByContext: [];
  }
);

const getAllConfigureMaterialFlat = createSelector(
  getConfigureMaterialState,
  getLoadedFlat,
  (state: ConfigureMaterialState, isLoadedFlat) => {
    return isLoadedFlat ? state.configurematerialflatlist : [];
  }
);

const getLoadedConfigureMaterialParts = createSelector(
  getConfigureMaterialState,
  (state: ConfigureMaterialState) => state.loadedConfigureMaterialParts
);

const getAllConfigureMaterialParts = createSelector(
  getConfigureMaterialState,
  getLoadedConfigureMaterialParts,
  (state: ConfigureMaterialState, isLoadedConfigureMaterialParts) => {
    return isLoadedConfigureMaterialParts ? state.configureMaterialPartsList: [];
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
  (state: ConfigureMaterialState) => state.configuremateriallistByEstimtate.length
);

const getSelectedTakeoffConfigureMaterial = createSelector(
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

const getSelectedItemSize = createSelector(
  getConfigureMaterialState,
  (state: ConfigureMaterialState) => state.selectedItemSize
)

const getTakeoffItemPricing = createSelector(
  getConfigureMaterialState,
  (state: ConfigureMaterialState) => state.takeoffItemPricing
)

export const configureMaterialQuery = {
  getLoadedForEstimate,
  getLoadedConfigureMaterialsByContext,
  getAllConfigureMaterialContext,
  getLoadedConfigureItemsByContext,
  getAllConfigureItemByContext,
  getLoadedFlat,
  getError,
  getAllConfigureMaterial, 
  getAllConfigureMaterialFlat,
  getSelectedConfigureMaterial,
  getConfigureMaterialCount,
  getSelectedTakeoffConfigureMaterial,
  getAllConfigureMaterialParts,
  getLoadedConfigureMaterialParts,
  getSelectedTakeoffItem,
  getAllItemSizes,
  getSelectedItemSize,
  getTakeoffItemPricing
};
