import { MatchExtended, ResultsToDraw, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AUTOCOUNT_FEATURE_KEY, AutocountPartialState, AutocountState } from './autocount.reducer';

const getAutocountState = createFeatureSelector<AutocountPartialState, AutocountState>(AUTOCOUNT_FEATURE_KEY);

export const getActiveDrawingSearches = createSelector(getAutocountState, (state) => state.activeDrawingSearches);

export const getActiveDrawingUrl = createSelector(getAutocountState, (state) => state.activeDrawingUrl);

export const getSelectedSearchId = createSelector(getAutocountState, (state) => state.selectedSearchId);

export const isTranslationLoaded = createSelector(getAutocountState, (state) => state.isTranslationLoaded);

export const getSelectedSearch = createSelector(
  getActiveDrawingSearches,
  getSelectedSearchId,
  (activeDrawingSearches, selectedSearchId) => {
    const selectedSearch = activeDrawingSearches?.find((search) => search.searchId === selectedSearchId);
    if (!selectedSearch) {
      const selectedSubSearch = activeDrawingSearches?.find((search) => {
        return search.subSearches.find((subSearch) => subSearch.searchId === selectedSearchId);
      });
      return selectedSubSearch;
    }

    return selectedSearch;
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

export const getInReviewOnDrawing = createSelector(getAutocountState, (state) => state.inReviewOnDrawing);

export const getResultsToReviewOnDrawing = createSelector(
  getInReviewOnDrawing,
  getExtendedMatches,
  getSelectedSearchId,
  (inReviewOnDrawing, extendedMatches, selectedSearchId): ResultsToDraw => {
    if (!inReviewOnDrawing) {
      return undefined;
    }

    const reviewResults: ResultsToDraw = {
      searchId: selectedSearchId,
      matches: extendedMatches,
    };
    return reviewResults;
  }
);
