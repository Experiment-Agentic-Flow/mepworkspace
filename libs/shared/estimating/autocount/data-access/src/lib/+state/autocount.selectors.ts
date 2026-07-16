import { AutocountContextType, MatchExtended, ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AUTOCOUNT_FEATURE_KEY, AutocountPartialState, AutocountState, findSearch } from './autocount.reducer';

const getAutocountState = createFeatureSelector<AutocountPartialState, AutocountState>(AUTOCOUNT_FEATURE_KEY);

export const getActiveContext = createSelector(getAutocountState, (state) => state.activeContext);

export const getActiveDrawingSearches = createSelector(getAutocountState, (state) => state.activeDrawingSearches);

export const getActiveDrawingUrl = createSelector(getAutocountState, (state) => state.activeDrawingUrl);

export const getSelectedSearchId = createSelector(getAutocountState, (state) => state.selectedSearchId);

export const getStyleAndLayerIdDraft = createSelector(getAutocountState, (state) => {
  const selectedSearchId = state.selectedSearchId;
  if (!selectedSearchId) {
    return { styleId: null, layerId: null };
  }

  return state.reviewDrafts[selectedSearchId] ?? { styleId: null, layerId: null };
});

export const isTranslationLoaded = createSelector(getAutocountState, (state) => state.isTranslationLoaded);

export const getSelectedSearch = createSelector(
  getActiveDrawingSearches,
  getSelectedSearchId,
  (activeDrawingSearches, selectedSearchId) => {
    const { search, subSearch } = findSearch(activeDrawingSearches, selectedSearchId);
    if (subSearch) {
      return subSearch;
    }

    return search;
  }
);

export const isCountedUpdated = createSelector(getAutocountState, (state) => state.isCountedUpdated);

export const getMatchSelections = createSelector(getAutocountState, (state) => state.selectedMatches);

export const getExtendedMatches = createSelector(
  getMatchSelections,
  getSelectedSearch,
  (matchSelections, selectedSearch) => {
    if (!selectedSearch) {
      return [];
    }

    const extendedMatches: MatchExtended[] = selectedSearch.matches.map((match) => {
      const matchSelection = matchSelections.find(
        (s) => s.searchId === selectedSearch.searchId && s.className === match.className
      );
      return {
        ...match,
        selected: Boolean(matchSelection?.selected),
      };
    });
    return extendedMatches;
  }
);

export const getUncountedMatches = createSelector(getExtendedMatches, (extendedMatches) => {
  const uncountedMatches = extendedMatches.filter((match) => !match.counted);
  uncountedMatches.sort((a, b) => (a.confidence < b.confidence ? 1 : a.confidence > b.confidence ? -1 : 0));

  return uncountedMatches;
});

export const getRemainingSelectionCount = createSelector(
  getUncountedMatches,
  (uncountedMatches) => uncountedMatches.length
);

export const getSelectedUncountedMatchesSelectedCount = createSelector(
  getMatchSelections,
  getUncountedMatches,
  (selectedMatches, uncountedMatches) => {
    const selectedUncountedMatches = selectedMatches.filter((selectedMatch) => {
      const match = uncountedMatches.find((uncountedMatch) => uncountedMatch.className === selectedMatch.className);
      if (match?.selected) {
        return true;
      }
    });
    return selectedUncountedMatches.length;
  }
);

export const areAllUncountedMatchesSelected = createSelector(
  getUncountedMatches,
  getSelectedUncountedMatchesSelectedCount,
  (uncountedMatches, selectedUncountedMatchesCount) => {
    return selectedUncountedMatchesCount === uncountedMatches.length && uncountedMatches.length > 0;
  }
);

export const isAnyUncountedMatchSelected = createSelector(
  getSelectedUncountedMatchesSelectedCount,
  (selectedUncountedMatchesCount) => {
    return selectedUncountedMatchesCount > 0;
  }
);

export const getActiveContextRequiresCanvas = createSelector(getActiveContext, (activeContext) => {
  return (
    activeContext.type === AutocountContextType.DrawingPrimarySearch ||
    activeContext.type === AutocountContextType.DrawingSecondarySearch ||
    activeContext.type === AutocountContextType.ReviewingOnDrawing ||
    activeContext.type === AutocountContextType.AddingMissedSymbols
  );
});

export const getResultsToReviewOnDrawing = createSelector(
  getActiveContext,
  getExtendedMatches,
  getSelectedSearchId,
  (activeContext, extendedMatches, selectedSearchId): ResultsToDraw => {
    if (
      activeContext.type !== AutocountContextType.ReviewingOnDrawing &&
      activeContext.type !== AutocountContextType.AddingMissedSymbols
    ) {
      return undefined;
    }

    const reviewResults: ResultsToDraw = {
      searchId: selectedSearchId,
      matches: extendedMatches,
      addingMissedSymbols: activeContext.type === AutocountContextType.AddingMissedSymbols,
    };
    return reviewResults;
  }
);

export const getPendingMissedSymbolsData = createSelector(getAutocountState, (state) => state.pendingMissedSymbolsData);

export const getPendingAIDetections = createSelector(getAutocountState, (state) => state.pendingAIDetections);

export const getDoneAIDetections = createSelector(getAutocountState, (state) => state.doneAIDetections);

export const getAISymbols = createSelector(getAutocountState, (state) => state.AISymbols);

export const getAISymbolCategories = createSelector(getAutocountState, (state) => state.AISymbolCategories);
