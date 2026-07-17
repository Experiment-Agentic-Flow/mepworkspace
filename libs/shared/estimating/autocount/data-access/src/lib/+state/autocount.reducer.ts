import {
  AIDetectionStatus,
  AISymbol,
  PatternSymbolCategory,
  AutocountContext,
  AutocountContextType,
  Match,
  MatchExtended,
  MatchSelection,
  PendingMissedSymbolsData,
  SearchResult,
} from '@hcworkspace/shared/estimating/autocount/model';
import { Action, createReducer, on } from '@ngrx/store';
import { cloneDeep } from 'lodash';
import {
  closeContext,
  resetContext,
  commitPendingMissedSymbols,
  createPatternSearch,
  definePrimarySearch,
  defineRepeatSearch,
  defineSecondarySearch,
  deleteAISymbolsSuccess,
  deletePatternSearch,
  deletePatternSearchFailure,
  deletePatternSearchMatches,
  deletePatternSubSearch,
  deletePatternSubSearchFailure,
  drawPrimarySearch,
  drawAndSaveSearchResults,
  drawSecondarySearch,
  editSearch,
  loadAISymbolCategoriesSuccess,
  loadAISymbolsSuccess,
  loadDoneAIDetectionsForEstimateSuccess,
  loadSearches,
  loadSearchesSuccess,
  patchAISymbolsSuccess,
  patchSearchSuccess,
  patchSubSearchSuccess,
  pendingMissedSymbolsChanged,
  rerunSearch,
  review,
  reviewInGrid,
  reviewOnDrawing,
  runAIForSelectedDrawingsSuccess,
  setSelectedSearchId,
  setTranslationLoaded,
  toggleAddingMissedSymbols,
  toggleListingResults,
  updateCountsSuccess,
  updateSelectedMatches,
  saveStyleAndLayerId,
} from './autocount.actions';

export const AUTOCOUNT_FEATURE_KEY = 'autocount';

export interface AutocountState {
  activeContext: AutocountContext;
  lastReviewContextType: AutocountContextType.ReviewingInGrid | AutocountContextType.ReviewingOnDrawing;

  activeDrawingUrl: string;
  activeDrawingSearches: SearchResult[];
  deletedSearchIds: Array<string>;
  deletedSubSearchIds: Array<string>;

  selectedSearchId: string;
  /** Selection information for every match of the selected search (as defined by `selectedSearchId`) */
  selectedMatches: MatchSelection[];

  pendingMissedSymbolsData: PendingMissedSymbolsData;

  isTranslationLoaded: boolean;
  isCountedUpdated: boolean;
  pendingAIDetections: AIDetectionStatus[];
  doneAIDetections: AIDetectionStatus[];
  AISymbols: AISymbol[];
  AISymbolCategories: PatternSymbolCategory[];
  reviewDrafts: Record<string, ReviewStyleAndLayerDraft>;
}

export interface ReviewStyleAndLayerDraft {
  styleId: string | null;
  layerId: string | null;
}

export interface AutocountPartialState {
  readonly [AUTOCOUNT_FEATURE_KEY]: AutocountState;
}

export const initialState: AutocountState = {
  activeContext: { type: AutocountContextType.None },
  lastReviewContextType: AutocountContextType.ReviewingOnDrawing,

  activeDrawingUrl: null,
  activeDrawingSearches: [],
  deletedSearchIds: [],
  deletedSubSearchIds: [],

  selectedSearchId: null,
  selectedMatches: [],

  pendingMissedSymbolsData: undefined,

  isTranslationLoaded: false,
  isCountedUpdated: false,

  pendingAIDetections: [],
  doneAIDetections: [],
  AISymbols: [],
  AISymbolCategories: [],
  reviewDrafts: {},
};

const reducer = createReducer(
  initialState,
  on(saveStyleAndLayerId, (state, { searchId, styleId, layerId }) => ({
    ...state,
    reviewDrafts: {
      ...state.reviewDrafts,
      [searchId]: {
        styleId,
        layerId,
      },
    },
  })),
  on(toggleListingResults, (state) => {
    state = {
      ...state,
      activeContext:
        state.activeContext.type === AutocountContextType.ListingResults ||
        state.activeContext.type === AutocountContextType.ReviewingOnDrawing
          ? { type: AutocountContextType.None }
          : { type: AutocountContextType.ListingResults },
    };
    return state;
  }),
  on(resetContext, (state) => {
    return {
      ...state,
      activeContext: { type: AutocountContextType.None },
      reviewDrafts: {},
    };
  }),
  on(closeContext, (state) => {
    switch (state.activeContext.type) {
      case AutocountContextType.ReviewingInGrid:
      case AutocountContextType.ReviewingOnDrawing:
      case AutocountContextType.AddingMissedSymbols:
      case AutocountContextType.DrawingPrimarySearch:
      case AutocountContextType.DefiningPrimarySearch:
      case AutocountContextType.DefiningRepeatSearch: {
        state = { ...state, activeContext: { type: AutocountContextType.ListingResults } };
        break;
      }
      case AutocountContextType.DrawingSecondarySearch:
      case AutocountContextType.DefiningSecondarySearch:
      case AutocountContextType.EditingSearch: {
        state = { ...state, activeContext: { type: AutocountContextType.ReviewingInGrid } };
        break;
      }
      default: {
        state = { ...state, activeContext: { type: AutocountContextType.None } };
        break;
      }
    }
    return state;
  }),
  on(drawPrimarySearch, (state) => {
    state = { ...state, activeContext: { type: AutocountContextType.DrawingPrimarySearch } };
    return state;
  }),
  on(definePrimarySearch, (state, action) => {
    state = { ...state, activeContext: { type: AutocountContextType.DefiningPrimarySearch, area: action.area } };
    return state;
  }),
  on(drawSecondarySearch, (state, action) => {
    state = {
      ...state,
      activeContext: {
        type: AutocountContextType.DrawingSecondarySearch,
        secondarySearchArea: action.secondarySearchArea,
      },
    };
    return state;
  }),
  on(defineSecondarySearch, (state, action) => {
    state = { ...state, activeContext: { type: AutocountContextType.DefiningSecondarySearch, area: action.area } };
    return state;
  }),
  on(createPatternSearch, (state) => {
    switch (state.activeContext.type) {
      case AutocountContextType.DefiningPrimarySearch:
      case AutocountContextType.DefiningSecondarySearch: {
        state = { ...state, activeContext: { type: AutocountContextType.ListingResults } };
        break;
      }
    }
    return state;
  }),
  on(defineRepeatSearch, (state) => {
    state = { ...state, activeContext: { type: AutocountContextType.DefiningRepeatSearch } };
    return state;
  }),
  on(editSearch, (state) => {
    state = { ...state, activeContext: { type: AutocountContextType.EditingSearch } };
    return state;
  }),
  on(rerunSearch, (state) => {
    if (state.activeContext.type === AutocountContextType.EditingSearch) {
      state = { ...state, activeContext: { type: AutocountContextType.ListingResults } };
    }
    return state;
  }),
  on(loadSearches, (state, action) => {
    if (action.drawingUrl !== state.activeDrawingUrl) {
      state = {
        ...state,
        activeDrawingUrl: action.drawingUrl,
        activeDrawingSearches: [],
        selectedSearchId: null,
        selectedMatches: [],
        reviewDrafts: {},
      };

      if (state.activeContext.type === AutocountContextType.NotifyingAutomatedFound) {
        // if drawing changed, hide notification
        state.activeContext = { type: AutocountContextType.None };
      } else if (
        state.activeContext.type !== AutocountContextType.None &&
        state.activeContext.type !== AutocountContextType.ListingResults
      ) {
        // if drawing changed, close review, search, etc.
        // if results panel was open/closed, keep it open/closed
        state.activeContext = { type: AutocountContextType.ListingResults };
      }
    }
    return state;
  }),
  on(loadSearchesSuccess, (state, action) => {
    if (action.drawingUrl === state.activeDrawingUrl) {
      const toDeleteIds = action.searchResults
        .map((s) => s.searchId)
        .filter((id) => state.deletedSearchIds.includes(id));

      const searchResults = action.searchResults.filter((s) => !state.deletedSearchIds.includes(s.searchId));
      searchResults.forEach((search) => {
        updateTotals(search);
      });

      const { search, subSearch } = findSearch(searchResults, state.selectedSearchId);
      const selectedMatches = getNewSelectedMatchesAndSearchResult(state.selectedMatches, subSearch || search);

      let activeContext = state.activeContext;
      if (
        activeContext.type === AutocountContextType.None &&
        state.activeDrawingSearches.length === 0 &&
        searchResults.some((search) => search.isAutomated)
      ) {
        activeContext = { type: AutocountContextType.NotifyingAutomatedFound };
      }

      state = {
        ...state,
        activeContext,
        activeDrawingSearches: searchResults,
        deletedSearchIds: [...toDeleteIds],
        isCountedUpdated: false,
        selectedSearchId: subSearch?.searchId || search?.searchId || null,
        selectedMatches,
      };
    }
    return state;
  }),
  on(deletePatternSearch, (state, action) => {
    const deletedSearchIdsSet = new Set(state.deletedSearchIds);
    deletedSearchIdsSet.add(action.searchId);

    let activeDrawingSearches: SearchResult[] = cloneDeep(state.activeDrawingSearches);
    activeDrawingSearches = activeDrawingSearches.filter((s) => s.searchId !== action.searchId);
    const selectedSearch = activeDrawingSearches.find((search) => search.searchId === state.selectedSearchId);
    const selectedMatches = getNewSelectedMatchesAndSearchResult(state.selectedMatches, selectedSearch);

    state = {
      ...state,
      activeDrawingSearches,
      deletedSearchIds: [...deletedSearchIdsSet],
      selectedSearchId: selectedSearch?.searchId || null,
      selectedMatches,
    };

    return state;
  }),
  on(deletePatternSearchFailure, (state, action) => {
    const deletedSearchIdsSet = new Set(state.deletedSearchIds);
    deletedSearchIdsSet.delete(action.searchId);

    state = { ...state, deletedSearchIds: [...deletedSearchIdsSet] };

    return state;
  }),
  on(drawAndSaveSearchResults, (state, action) => {
    // optimistically mark the drawn matches as counted so that they are removed from UI

    const activeDrawingSearches = [...state.activeDrawingSearches];
    const { searchIndex, subSearch, subSearchIndex } = findSearch(activeDrawingSearches, state.selectedSearchId);
    const selectedSearch: SearchResult = cloneDeep(activeDrawingSearches[searchIndex]);
    const matches = subSearch ? selectedSearch.subSearches[subSearchIndex].matches : selectedSearch.matches;

    matches.forEach((match) => {
      const isBeingDrawn = action.resultsToDraw.matches.some((m) => m.className === match.className);
      if (isBeingDrawn) {
        match.counted = true;
      }
    });

    activeDrawingSearches[searchIndex] = selectedSearch;

    return {
      ...state,
      activeDrawingSearches,
    };
  }),
  on(deletePatternSubSearch, (state, action) => {
    const deletedSubSearchIdsSet = new Set(state.deletedSubSearchIds);
    deletedSubSearchIdsSet.add(action.subSearchId);

    const activeDrawingSearches: SearchResult[] = cloneDeep(state.activeDrawingSearches);
    const parentSearch = activeDrawingSearches.find((search) => search.searchId === action.searchId);
    if (parentSearch) {
      removeSubSearchesFromSearch(parentSearch, new Set([action.subSearchId]));
    }

    const selectedSearch = activeDrawingSearches.find((search) => search.searchId === state.selectedSearchId);
    const selectedMatches = getNewSelectedMatchesAndSearchResult(state.selectedMatches, selectedSearch);

    state = {
      ...state,
      activeDrawingSearches,
      deletedSubSearchIds: [...deletedSubSearchIdsSet],
      selectedSearchId: selectedSearch?.searchId || null,
      selectedMatches,
    };

    return state;
  }),
  on(deletePatternSubSearchFailure, (state, action) => {
    const deletedSubSearchIdsSet = new Set(state.deletedSubSearchIds);
    deletedSubSearchIdsSet.delete(action.subSearchId);

    state = { ...state, deletedSubSearchIds: [...deletedSubSearchIdsSet] };

    return state;
  }),
  on(setSelectedSearchId, (state, action) => {
    const selectedSearchId = action.searchId;
    const { search, subSearch } = findSearch(state.activeDrawingSearches, action.searchId);
    const selectedMatches = getNewSelectedMatches(state.selectedMatches, subSearch || search);

    return {
      ...state,
      selectedSearchId,
      selectedMatches,
    };
  }),
  on(setTranslationLoaded, (state, action) => {
    state = { ...state, isTranslationLoaded: action.isTranslationLoaded };
    return state;
  }),
  on(updateSelectedMatches, (state, action) => {
    const selectedMatches: MatchSelection[] = cloneDeep(state.selectedMatches);

    action.selectedMatches.forEach((selectedMatch) => {
      const index = selectedMatches.findIndex(
        (item) => item.className === selectedMatch.className && item.searchId === selectedMatch.searchId
      );
      if (index > -1) {
        selectedMatches[index] = selectedMatch;
      } else {
        selectedMatches.push(selectedMatch);
      }
    });
    state = {
      ...state,
      selectedMatches: selectedMatches,
    };

    return state;
  }),
  on(reviewOnDrawing, (state) => {
    state = {
      ...state,
      activeContext: { type: AutocountContextType.ReviewingOnDrawing },
      lastReviewContextType: AutocountContextType.ReviewingOnDrawing,
    };
    return state;
  }),
  on(reviewInGrid, (state) => {
    state = {
      ...state,
      activeContext: { type: AutocountContextType.ReviewingInGrid },
      lastReviewContextType: AutocountContextType.ReviewingInGrid,
    };
    return state;
  }),
  on(review, (state) => {
    state = {
      ...state,
      activeContext: { type: state.lastReviewContextType },
    };
    return state;
  }),
  on(toggleAddingMissedSymbols, (state) => {
    state = {
      ...state,
      activeContext:
        state.activeContext.type === AutocountContextType.AddingMissedSymbols
          ? { type: AutocountContextType.ReviewingOnDrawing }
          : {
              type: AutocountContextType.AddingMissedSymbols,
              radius: getRadiusFromHighestConfidenceActiveMatch(state.activeDrawingSearches, state.selectedSearchId),
            },
    };
    return state;
  }),
  on(pendingMissedSymbolsChanged, (state, action) => {
    const { search, subSearch } = findSearch(state.activeDrawingSearches, state.selectedSearchId);
    if (!search) {
      // this should never happen, pendingMissedSymbolsChanged should only be dispatched when there is a selected search
      state = { ...state, pendingMissedSymbolsData: undefined };
    } else {
      const { width, height } = (subSearch || search).matches[0];
      state = {
        ...state,
        pendingMissedSymbolsData: {
          searchId: search.searchId,
          subSearchId: subSearch?.searchId,
          searchName: (subSearch || search).name,
          missedSymbols: action.missedSymbols,
          symbolWidth: width,
          symbolHeight: height,
        },
      };
    }
    return state;
  }),
  on(commitPendingMissedSymbols, (state, action) => {
    const activeDrawingSearches = [...state.activeDrawingSearches];

    const { search, searchIndex, subSearch, subSearchIndex } = findSearch(
      activeDrawingSearches,
      action.pendingMissedSymbols.subSearchId || action.pendingMissedSymbols.searchId
    );
    if (search) {
      const searchClone = cloneDeep(search);

      if (subSearch) {
        const subSearchClone = cloneDeep(subSearch);
        subSearchClone.matches.push(...action.addMatchesRequest.matchesToAdd);
        searchClone.subSearches[subSearchIndex] = subSearchClone;
      } else {
        searchClone.matches.push(...action.addMatchesRequest.matchesToAdd);
      }
      activeDrawingSearches[searchIndex] = searchClone;
    }

    const selectedMatches = state.selectedMatches.concat(
      action.addMatchesRequest.matchesToAdd.map((m) => ({
        className: m.className,
        searchId: action.pendingMissedSymbols.subSearchId || action.pendingMissedSymbols.searchId,
        selected: true,
      }))
    );

    state = {
      ...state,
      pendingMissedSymbolsData: undefined,
      activeDrawingSearches,
      selectedMatches,
    };
    return state;
  }),
  on(deletePatternSearchMatches, (state, action) => {
    const activeDrawingSearches: SearchResult[] = cloneDeep(state.activeDrawingSearches);

    const activeSearch = activeDrawingSearches.find((s) => s.searchId === action.searchId);
    if (activeSearch) {
      activeSearch.matches = activeSearch.matches.filter((m) => !action.matchClassNames.includes(m.className));
    }

    const selectedSearch = activeDrawingSearches.find((search) => search.searchId === state.selectedSearchId);
    const selectedMatches = getNewSelectedMatchesAndSearchResult(state.selectedMatches, selectedSearch);

    state = {
      ...state,
      activeDrawingSearches,
      selectedSearchId: selectedSearch?.searchId || null,
      selectedMatches,
    };

    return state;
  }),
  on(updateCountsSuccess, (state, action) => {
    let updatedSearchResults = cloneDeep(state.activeDrawingSearches);

    action.searchResults?.forEach((updatedSearch) => {
      const index = updatedSearchResults.findIndex((searchResult) => searchResult.searchId === updatedSearch.searchId);
      if (index > -1) {
        removeSubSearchesFromSearch(updatedSearch, new Set(state.deletedSubSearchIds));
        updateTotals(updatedSearch);
        updatedSearchResults[index] = updatedSearch;
      }
    });

    state = {
      ...state,
      activeDrawingSearches: updatedSearchResults,
      isCountedUpdated: true,
    };
    return state;
  }),
  on(patchSearchSuccess, (state, action) => {
    const { updatedSearch } = action;
    const searchIndex = state.activeDrawingSearches.findIndex((search) => search.searchId === updatedSearch.searchId);
    if (searchIndex < 0) {
      // maybe we're on a different drawing or the search was deleted before we got the patch response
      return state;
    }

    const activeDrawingSearches = [...state.activeDrawingSearches];
    activeDrawingSearches[searchIndex] = updatedSearch;
    updateTotals(activeDrawingSearches[searchIndex]);

    return {
      ...state,
      activeDrawingSearches,
    };
  }),
  on(patchSubSearchSuccess, (state, action) => {
    const { updatedSubSearch } = action;
    const primarySearchIndex = state.activeDrawingSearches.findIndex((search) =>
      search.subSearches.find((s) => s.searchId === updatedSubSearch.searchId)
    );
    if (primarySearchIndex < 0) {
      // maybe we're on a different drawing or the search was deleted before we got the patch response
      return state;
    }

    const activeDrawingSearches = [...state.activeDrawingSearches];
    activeDrawingSearches[primarySearchIndex] = cloneDeep(activeDrawingSearches[primarySearchIndex]);

    const subSearchIndex = activeDrawingSearches[primarySearchIndex].subSearches.findIndex(
      (s) => s.searchId === updatedSubSearch.searchId
    );
    activeDrawingSearches[primarySearchIndex].subSearches[subSearchIndex] = updatedSubSearch;
    updateTotals(activeDrawingSearches[primarySearchIndex].subSearches[subSearchIndex]);

    return {
      ...state,
      activeDrawingSearches,
    };
  }),
  on(runAIForSelectedDrawingsSuccess, (state, action) => {
    const pendingAIDetections: AIDetectionStatus[] = cloneDeep(state.pendingAIDetections);

    action.drawings.forEach((status) => {
      const existingStatus = pendingAIDetections.find(
        (pendingAIDetection) => pendingAIDetection.drawingUrl === status.drawingUrl
      );
      if (!existingStatus) {
        pendingAIDetections.push(status);
        return;
      }

      const index = pendingAIDetections.findIndex((x) => x.drawingUrl === existingStatus.drawingUrl);
      pendingAIDetections[index] = {
        drawingUrl: status.drawingUrl,
        symbolCategories: [...new Set([...existingStatus.symbolCategories, ...status.symbolCategories])],
        otherCategories: [...new Set([...existingStatus.otherCategories, ...status.otherCategories])],
      };
    });

    state = {
      ...state,
      pendingAIDetections,
    };
    return state;
  }),
  on(loadDoneAIDetectionsForEstimateSuccess, (state, action) => {
    const pendingAIDetections = cloneDeep(state.pendingAIDetections);
    const doneAIDetections = action.drawings;

    doneAIDetections.forEach((doneDetection) => {
      const existingPending = pendingAIDetections.find(
        (pendingAIDetection) => pendingAIDetection.drawingUrl === doneDetection.drawingUrl
      );

      if (existingPending) {
        const index = pendingAIDetections.findIndex((x) => x.drawingUrl === existingPending.drawingUrl);

        const remainingSymbolCategories = existingPending.symbolCategories.filter(
          (cat) => !doneDetection.symbolCategories.includes(cat)
        );
        const remainingOtherCategories = existingPending.otherCategories.filter(
          (cat) => !doneDetection.otherCategories.includes(cat)
        );

        if (remainingSymbolCategories.length === 0 && remainingOtherCategories.length === 0) {
          // all done, remove from pending
          pendingAIDetections.splice(index, 1);
        } else {
          // only some done, update pending
          pendingAIDetections[index] = {
            drawingUrl: doneDetection.drawingUrl,
            symbolCategories: remainingSymbolCategories,
            otherCategories: remainingOtherCategories,
          };
        }
      }
    });

    state = {
      ...state,
      pendingAIDetections,
      doneAIDetections,
    };
    return state;
  }),
  on(loadAISymbolsSuccess, (state, action) => {
    state = {
      ...state,
      AISymbols: action.aiSymbols,
    };
    return state;
  }),
  on(deleteAISymbolsSuccess, (state, action) => {
    const symbolIdsToDelete = new Set(action.symbolIds);
    state = {
      ...state,
      AISymbols: state.AISymbols.filter((symbol) => !symbolIdsToDelete.has(symbol.id)),
    };
    return state;
  }),
  on(patchAISymbolsSuccess, (state, action) => {
    const updatedSymbolsMap = new Map(action.updatedAISymbols.map((symbol) => [symbol.id, symbol]));
    state = {
      ...state,
      AISymbols: state.AISymbols.map((symbol) => updatedSymbolsMap.get(symbol.id) || symbol),
    };
    return state;
  }),
  on(loadAISymbolCategoriesSuccess, (state, action) => {
    state = {
      ...state,
      AISymbolCategories: action.aiSymbolCategories,
    };
    return state;
  })
);

function getTotalCounted(matches: Match[]) {
  return matches.reduce((total, match) => (match.counted === true ? ++total : total), 0);
}

function updateTotals(search: SearchResult) {
  search.totalCounted = getTotalCounted(search.matches);

  if (Array.isArray(search.subSearches)) {
    search.subSearches.forEach((subSearch) => (subSearch.totalCounted = getTotalCounted(subSearch.matches)));
  }
}

/**
 * Returns only selected matches that are still found among the matches of the given selected search.
 */
function getNewSelectedMatches(oldMatches: MatchSelection[], newSelectedSearch: SearchResult) {
  return getNewSelectedMatchesAndSearchResult(oldMatches, newSelectedSearch, false);
}

/**
 * Returns only selected matches that are still found among the matches of the given selected search.
 * @param updateMatchSelected If true, the match selected values are updated in place for given selected search.
 */
function getNewSelectedMatchesAndSearchResult(
  oldMatches: MatchSelection[],
  newSelectedSearch: SearchResult,
  updateMatchSelected = true
) {
  if (!newSelectedSearch) {
    return [];
  }

  const newMatches = oldMatches.filter((selectedMatch) => {
    if (selectedMatch.searchId !== newSelectedSearch.searchId) {
      return false;
    }

    const match = newSelectedSearch.matches.find((match) => match.className === selectedMatch.className);
    if (!match) {
      return false;
    }

    if (updateMatchSelected) {
      (match as MatchExtended).selected = selectedMatch.selected;
    }
    return true;
  });
  return newMatches;
}

function removeSubSearchesFromSearch(search: SearchResult, subSearchIdsToRemove: Set<string>) {
  if (!Array.isArray(search.subSearches) || subSearchIdsToRemove.size < 1) {
    return;
  }

  search.subSearches = search.subSearches.filter((subSearch) => !subSearchIdsToRemove.has(subSearch.searchId));
}

export function autocountReducer(state: AutocountState | undefined, action: Action) {
  return reducer(state, action);
}

export function findSearch(primarySearches: SearchResult[], id: string) {
  const searchIndex = primarySearches.findIndex((search) => search.searchId === id);
  if (searchIndex >= 0) {
    return { search: primarySearches[searchIndex], searchIndex };
  }

  for (let i = 0; i < primarySearches.length; i++) {
    const search = primarySearches[i];
    const subSearchIndex = search.subSearches.findIndex((subSearch) => subSearch.searchId === id);
    if (subSearchIndex >= 0) {
      return {
        search: search,
        searchIndex: i,
        subSearch: search.subSearches[subSearchIndex],
        subSearchIndex,
      };
    }
  }

  return {};
}

function getRadiusFromHighestConfidenceActiveMatch(activeDrawingSearches: SearchResult[], selectedSearchId: string) {
  const selectedSearch = activeDrawingSearches.find((search) => search.searchId === selectedSearchId);
  if (!selectedSearch) {
    return;
  }

  const highestConfidenceMatch = selectedSearch.matches.reduce((prev, current) =>
    prev.confidence > current.confidence ? prev : current
  );

  const radius = Math.max(highestConfidenceMatch.width, highestConfidenceMatch.height);
  return radius;
}
