import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LibraryTakeoffState, LIBRARY_TAKEOFF_FEATURE_KEY } from './library-takeoff.reducer';

export const getLibraryTakeoffState = createFeatureSelector<LibraryTakeoffState>(LIBRARY_TAKEOFF_FEATURE_KEY);

export const getContentCatalog = createSelector(
  getLibraryTakeoffState,
  (state: LibraryTakeoffState) => state.contentCatalog
);

export const getAvailableSizes = createSelector(getLibraryTakeoffState, (state: LibraryTakeoffState) =>
  state.availableSizes.map((x) => x.size)
);

export const getSelectedSizePriceLabor = createSelector(getLibraryTakeoffState, (state: LibraryTakeoffState) => {
  return state.availableSizes.find((availableSize) => availableSize.size === state.itemSize);
});
