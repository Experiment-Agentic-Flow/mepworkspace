import * as ContentSearchActions from './content-search.actions';
import { ContentSearchProvider } from '../models/content-search-provider';
import { SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';

export const CONTENTSEARCH_FEATURE_KEY = 'contentSearch';

export interface ContentSearchState {
  searchProviders: Pick<ContentSearchProvider, 'id' | 'name' | 'key'>[];
  selectedProviderId: string;
  isSearching: boolean;
  searchTerm: string;
  pageSize: number;
  searchResults: { id: string }[];
  selectedSearchResultsKeys: string[];
  totalResultsCount: number;
  pageNumber: number;
  isLoadingFilters: boolean;
  filterCategories: SearchFilterCategory[];
  selectedFilterKeys: string[];
}

export interface ContentSearchPartialState {
  readonly [CONTENTSEARCH_FEATURE_KEY]: ContentSearchState;
}

export const initialState: ContentSearchState = {
  searchProviders: [],
  selectedProviderId: '',
  isSearching: false,
  searchTerm: '',
  pageSize: 49,
  searchResults: [],
  selectedSearchResultsKeys: [],
  totalResultsCount: 0,
  pageNumber: 1,
  isLoadingFilters: false,
  filterCategories: [],
  selectedFilterKeys: [],
};

export function contentSearchReducer(
  state: ContentSearchState = initialState,
  action: ContentSearchActions.ContentSearchActionsUnion
): ContentSearchState {
  switch (action.type) {
    case ContentSearchActions.addSearchProvider.type: {
      const isExisting = state.searchProviders.find((x) => x.name === action.payload.name);
      state = {
        ...state,
        searchProviders: !isExisting ? [...state.searchProviders, action.payload] : [...state.searchProviders],
      };
      break;
    }
    case ContentSearchActions.selectSearchProvider.type: {
      state = {
        ...state,
        filterCategories: [],
        searchResults: [],
        selectedProviderId: action.payload,
        isLoadingFilters: false,
      };
      break;
    }
    case ContentSearchActions.updateSearchTerm.type: {
      state = {
        ...state,
        searchTerm: action.payload,
        isSearching: true,
        selectedSearchResultsKeys: [],
      };
      break;
    }
    case ContentSearchActions.updatePageSize.type: {
      state = {
        ...state,
        pageSize: action.payload,
      };
      break;
    }
    case ContentSearchActions.loadSearchResultsSuccess.type: {
      state = {
        ...state,
        searchResults: [...action.payload],
        isSearching: false,
      };
      break;
    }
    case ContentSearchActions.loadSearchResultsFailed.type: {
      state = {
        ...state,
        isSearching: false,
      };
      break;
    }
    case ContentSearchActions.cancelSearch.type: {
      state = {
        ...state,
        searchTerm: '',
        searchResults: [],
        selectedSearchResultsKeys: [],
        isSearching: false,
        totalResultsCount: 0,
        selectedFilterKeys: [],
        isLoadingFilters: false,
      };
      break;
    }
    case ContentSearchActions.clearState.type: {
      state = {
        ...state,
        searchTerm: '',
        searchResults: [],
        selectedSearchResultsKeys: [],
        isSearching: false,
        totalResultsCount: 0,
        selectedFilterKeys: [],
        isLoadingFilters: false,
      };
      break;
    }
    case ContentSearchActions.loadPagedSearchResults.type: {
      state = {
        ...state,
        isSearching: true,
      };
      break;
    }
    case ContentSearchActions.loadPagedSearchResultsSuccess.type: {
      state = {
        ...state,
        searchResults: [...action.payload.data],
        totalResultsCount: action.payload.totalCount,
        pageNumber: action.payload.pageNumber,
        isSearching: false,
      };
      break;
    }
    case ContentSearchActions.loadPagedSearchResultsFailed.type: {
      state = {
        ...state,
        searchResults: [],
        isSearching: false,
      };
      break;
    }
    case ContentSearchActions.searchResultsSelected.type: {
      state = {
        ...state,
        selectedSearchResultsKeys: [...action.payload],
      };
      break;
    }
    case ContentSearchActions.loadFilterCategories.type: {
      state = {
        ...state,
        isLoadingFilters: true,
      };
      break;
    }
    case ContentSearchActions.loadFilterCategoriesSuccess.type: {
      state = {
        ...state,
        filterCategories: [...action.payload.map((filter) => ({ ...filter }))],
        isLoadingFilters: false,
      };
      break;
    }
    case ContentSearchActions.loadFilterCategoriesFailed.type: {
      state = {
        ...state,
        isLoadingFilters: false,
      };
      break;
    }
    case ContentSearchActions.updatedSelectedFilters.type: {
      state = {
        ...state,
        selectedFilterKeys: [...action.payload],
        searchResults: [],
        totalResultsCount: 0,
      };
      break;
    }
    case ContentSearchActions.loadFilterSubCategoriesSuccess.type: {
      state = {
        ...state,
        isLoadingFilters: false,
      };
      updateFilterWithsubcategories(state.filterCategories, action.payload.filters, action.payload.parentFilterId);
      break;
    }
    case ContentSearchActions.loadFilterSubCategoriesFailed.type: {
      state = {
        ...state,
        filterCategories: [...state.filterCategories],
        isLoadingFilters: false,
      };
      break;
    }
    case ContentSearchActions.updateFilterLoading.type: {
      state = {
        ...state,
        filterCategories: [...state.filterCategories],
        isLoadingFilters: action.payload,
      };
      break;
    }
    case ContentSearchActions.loadFilterSearch.type: {
      state = {
        ...state,
        searchResults: [],
        totalResultsCount: 0,
        pageNumber: 1,
        isSearching: true,
      };
      break;
    }

    case ContentSearchActions.removeSearchProviders.type: {
      state = {
        ...state,
        selectedProviderId: '',
        searchProviders: [],
      };
      break;
    }

    case ContentSearchActions.clearSearchResultsKeys.type: {
      state = {
        ...state,
        selectedSearchResultsKeys: [],
      };
      break;
    }
  }
  return state;
}

/**
 * Find and replace a filter in the tree with a copy that includes the loaded subcategories.
 * */
function updateFilterWithsubcategories(
  allFilters: SearchFilterCategory[],
  children: SearchFilterCategory[],
  parentFilterId: string
) {
  const categoryFilters = [...allFilters];
  const parentFilterIndex = categoryFilters.findIndex((filter) => filter.id === parentFilterId);

  if (parentFilterIndex > -1) {
    categoryFilters[parentFilterIndex].children = children;
  } else {
    const childFilters = [];
    categoryFilters.forEach((filter) => {
      if (!!filter.children) {
        childFilters.push(...filter.children);
      }
    });
    updateFilterWithsubcategories(childFilters, children, parentFilterId);
  }
}
