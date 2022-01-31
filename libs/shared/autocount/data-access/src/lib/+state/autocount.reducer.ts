import { Match, SelectedMatch, SearchResult } from '@hcworkspace/shared/autocount/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as _ from 'lodash';
import {
  deletePatternSearch,
  deletePatternSearchFailure,
  deletePatternSearchMatches,
  deletePatternSubSearch,
  deletePatternSubSearchFailure,
  loadSearches,
  loadSearchesSuccess,
  setSelectedSearchId,
  setTranslationLoaded,
  updateCountsSuccess,
  updateSelectedMatches,
} from './autocount.actions';

export const AUTOCOUNT_FEATURE_KEY = 'autocount';

export interface AutocountState {
  activeDrawingUrl: string;
  activeDrawingSearches: SearchResult[];
  deletedSearchIds: Array<string>;
  deletedSubSearchIds: Array<string>;
  selectedSearchId: string;
  isTranslationLoaded: boolean;
  isCountedUpdated: boolean;
  selectedMatches: SelectedMatch[];
}

export interface AutocountPartialState {
  readonly [AUTOCOUNT_FEATURE_KEY]: AutocountState;
}

export const initialState: AutocountState = {
  activeDrawingUrl: null,
  activeDrawingSearches: null,
  deletedSearchIds: [],
  deletedSubSearchIds: [],
  selectedSearchId: null,
  isTranslationLoaded: false,
  isCountedUpdated: false,
  selectedMatches: [],
};

const reducer = createReducer(
  initialState,
  on(loadSearches, (state, action) => {
    if (action.drawingUrl !== state.activeDrawingUrl) {
      state = {
        ...state,
        activeDrawingUrl: action.drawingUrl,
        activeDrawingSearches: [],
        selectedSearchId: null,
      };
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
      state = {
        ...state,
        activeDrawingSearches: searchResults,
        deletedSearchIds: [...toDeleteIds],
        isCountedUpdated: false,
      };
    }
    return state;
  }),
  on(deletePatternSearch, (state, action) => {
    const deletedSearchIdsSet = new Set(state.deletedSearchIds);
    deletedSearchIdsSet.add(action.searchId);
    let searchId = state.selectedSearchId;
    if (action.searchId === state.selectedSearchId) {
      searchId = null;
    }
    state = {
      ...state,
      activeDrawingSearches: state.activeDrawingSearches.filter((s) => s.searchId !== action.searchId),
      deletedSearchIds: [...deletedSearchIdsSet],
      selectedSearchId: searchId,
    };

    return state;
  }),
  on(deletePatternSearchFailure, (state, action) => {
    const deletedSearchIdsSet = new Set(state.deletedSearchIds);
    deletedSearchIdsSet.delete(action.searchId);

    state = { ...state, deletedSearchIds: [...deletedSearchIdsSet] };

    return state;
  }),
  on(deletePatternSubSearch, (state, action) => {
    const deletedSubSearchIdsSet = new Set(state.deletedSubSearchIds);
    deletedSubSearchIdsSet.add(action.subSearchId);

    const activeSearches = _.cloneDeep(state.activeDrawingSearches);
    const parentSearch = activeSearches.find((search) => search.searchId === action.searchId);

    if (parentSearch) {
      removeSubSearchesFromSearch(parentSearch, new Set([action.subSearchId]));
    }

    state = {
      ...state,
      activeDrawingSearches: activeSearches,
      deletedSubSearchIds: [...deletedSubSearchIdsSet],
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
    //selectedMatches should store only information about active search or subserach
    //otherwise clean it
    const shouldResetSelectedMatches: boolean = state.selectedSearchId !== action.searchId;
    if (shouldResetSelectedMatches) {
      state = { ...state, selectedSearchId: action.searchId, selectedMatches: [] };
    } else {
      state = { ...state, selectedSearchId: action.searchId };
    }
    return state;
  }),
  on(setTranslationLoaded, (state, action) => {
    state = { ...state, isTranslationLoaded: action.isTranslationLoaded };
    return state;
  }),
  on(updateSelectedMatches, (state, action) => {
    const selectedMatches: SelectedMatch[] = _.cloneDeep(state.selectedMatches);

    action.selectedMatches.forEach((selectedMatch) => {
      const index = selectedMatches.findIndex(
        (item) =>
          item.className === selectedMatch.className &&
          item.searchId === selectedMatch.searchId &&
          item.subSearchId === selectedMatch.subSearchId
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
  on(deletePatternSearchMatches, (state, action) => {
    const activeSearches = _.cloneDeep(state.activeDrawingSearches);

    const activeSearch = activeSearches.find((s) => s.searchId === action.searchId);

    if (activeSearch) {
      activeSearch.matches = activeSearch.matches.filter((m) => !action.matches.includes(m.className));
    }

    state = {
      ...state,
      activeDrawingSearches: activeSearches,
    };

    return state;
  }),
  on(updateCountsSuccess, (state, action) => {
    let updatedSearchResults = _.cloneDeep(state.activeDrawingSearches);

    action.searchResults.forEach((updatedSearch) => {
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

function removeSubSearchesFromSearch(search: SearchResult, subSearchIdsToRemove: Set<string>) {
  if (!Array.isArray(search.subSearches) || subSearchIdsToRemove.size < 1) {
    return;
  }

  search.subSearches = search.subSearches.filter((subSearch) => !subSearchIdsToRemove.has(subSearch.searchId));
}

export function autocountReducer(state: AutocountState | undefined, action: Action) {
  return reducer(state, action);
}
