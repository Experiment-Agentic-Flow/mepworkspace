import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SOCKETS_FEATURE_KEY, SocketsState } from './sockets.reducer';

// Lookup the 'Sockets' feature state managed by NgRx
const getSocketsState = createFeatureSelector<SocketsState>(SOCKETS_FEATURE_KEY);

const getLoaded = createSelector(getSocketsState, (state: SocketsState) => state.loaded);
const getConnectedStatus = createSelector(getSocketsState, (state: SocketsState) => state.connected);
const getError = createSelector(getSocketsState, (state: SocketsState) => state.error);

const getAllSockets = createSelector(getSocketsState, getLoaded, (state: SocketsState, isLoaded) => {
  return isLoaded ? state.list : [];
});
const getSelectedId = createSelector(getSocketsState, (state: SocketsState) => state.selectedId);
const getSelectedSockets = createSelector(getAllSockets, getSelectedId, (sockets, id) => {
  const result = sockets.find(it => it['id'] === id);
  return result ? Object.assign({}, result) : undefined;
});

export const socketsQuery = {
  getLoaded,
  getError,
  getAllSockets,
  getSelectedSockets,
  getConnectedStatus
};
