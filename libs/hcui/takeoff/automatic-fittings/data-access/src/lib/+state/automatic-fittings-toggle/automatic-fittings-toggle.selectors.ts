import { createSelector } from "@ngrx/store";
import { AutomaticFittingsState } from "../automatic-fittings.reducer";
import { automaticFittingsState } from "../automatic-fittings.selectors";

export const getIsFittingGenerationEnabled = createSelector(
    automaticFittingsState,
    (state: AutomaticFittingsState) => state.isFittingGenerationEnabled
  );