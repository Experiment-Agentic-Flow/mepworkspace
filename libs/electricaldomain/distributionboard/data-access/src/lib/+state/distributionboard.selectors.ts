import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  DISTRIBUTIONBOARD_FEATURE_KEY,
  DistributionboardState,
  distributionboardAdapter,
} from './distributionboard.reducer';

// Lookup the 'Distributionboard' feature state managed by NgRx
export const selectDistributionboardState =
  createFeatureSelector<DistributionboardState>(DISTRIBUTIONBOARD_FEATURE_KEY);

const { selectAll, selectEntities } = distributionboardAdapter.getSelectors();

export const selectDistributionboardLoaded = createSelector(
  selectDistributionboardState,
  (state: DistributionboardState) => state.loaded
);

export const selectDistributionboardError = createSelector(
  selectDistributionboardState,
  (state: DistributionboardState) => state.error
);

export const selectAllDistributionboard = createSelector(
  selectDistributionboardState,
  (state: DistributionboardState) => selectAll(state)
);

export const selectDistributionboardEntities = createSelector(
  selectDistributionboardState,
  (state: DistributionboardState) => selectEntities(state)
);

export const selectSelectedId = createSelector(
  selectDistributionboardState,
  (state: DistributionboardState) => state.selectedId
);

export const selectEntity = createSelector(selectDistributionboardEntities, selectSelectedId, (entities, selectedId) =>
  selectedId ? entities[selectedId] : undefined
);
