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

export const configureQuery = {
  getLoaded,
  getLoadedFlat,
  getError,
  getAllConfigure,
  getAllConfigureFlat,
  getSelectedConfigure,
  getConfigureCount
};
