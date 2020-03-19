import { createFeatureSelector, createSelector } from '@ngrx/store';
import { MODAL_FEATURE_KEY, ModalState } from './modal.reducer';

// Lookup the 'Modal' feature state managed by NgRx
const getModalState = createFeatureSelector<ModalState>(MODAL_FEATURE_KEY);

const getLoaded = createSelector(
  getModalState,
  (state: ModalState) => state.loaded
);
const getError = createSelector(
  getModalState,
  (state: ModalState) => state.error
);

const getAllModal = createSelector(
  getModalState,
  getLoaded,
  (state: ModalState, isLoaded) => {
    return isLoaded ? state.list : [];
  }
);
const getSelectedId = createSelector(
  getModalState,
  (state: ModalState) => state.selectedId
);
const getSelectedModal = createSelector(
  getAllModal,
  getSelectedId,
  (modal, id) => {
    const result = modal.find(it => it['id'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

export const modalQuery = {
  getLoaded,
  getError,
  getAllModal,
  getSelectedModal
};
