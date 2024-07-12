import { createFeatureSelector, createSelector } from "@ngrx/store";
import { TRIMBLE_CONTENT_EXPLORER_FEATURE_KEY, TrimbleContentExplorerState } from "./trimble-content-explorer.reducer";

// Lookup the 'Estimates' feature state managed by NgRx
const getTrimbleContentExpolorerState = createFeatureSelector<TrimbleContentExplorerState>(
  TRIMBLE_CONTENT_EXPLORER_FEATURE_KEY
);

const getCustomData = createSelector(
  getTrimbleContentExpolorerState,
  (state: TrimbleContentExplorerState) => state.customData
);

export const trimbleContentExpolorerQuery = {
  getCustomData,
};
