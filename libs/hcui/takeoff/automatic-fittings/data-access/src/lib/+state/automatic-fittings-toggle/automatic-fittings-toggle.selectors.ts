import { createSelector } from "@ngrx/store";
import { AutomaticFittingsState } from "../automatic-fittings.reducer";
import { getAutomaticFittingsState } from "../automatic-fittings.selectors";

export const getIsFittingGenerationEnabled = createSelector(
    getAutomaticFittingsState,
    (state: AutomaticFittingsState) => state.isFittingGenerationEnabled
  );