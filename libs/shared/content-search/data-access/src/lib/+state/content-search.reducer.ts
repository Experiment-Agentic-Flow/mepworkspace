import * as ContentSearchActions from './content-search.actions';
import { SearchFilterCategory } from '../models/search-filter-category';
import { Guid } from 'guid-typescript';
import { ContentProvider } from '../models/content-provider';

export const CONTENTSEARCH_FEATURE_KEY = 'contentSearch';

export interface ContentSearchState {
  contentProviders: Pick<ContentProvider, 'id' | 'name'>[];
  selectedProviderId: string;
  isSearching: boolean;
  searchTerm: string;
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
  contentProviders: [],
  selectedProviderId: '',
  isSearching: false,
  searchTerm: '',
  searchResults: [],
  selectedSearchResultsKeys: [],
  totalResultsCount: 0,
  pageNumber: 1,
  isLoadingFilters: false,
  filterCategories: [],
  selectedFilterKeys: []
};

export function contentSearchReducer(
  state: ContentSearchState = initialState,
  action: ContentSearchActions.ContentSearchActionsUnion
): ContentSearchState {
  switch (action.type) {
    case ContentSearchActions.addContentProvider.type: {
      state = {
        ...state,
        contentProviders: [...state.contentProviders, action.payload]
      };
      break;
    }
    case ContentSearchActions.selectContentProvider.type: {
      state = {
        ...state,
        selectedProviderId: action.payload
      };
      break;
    }
    case ContentSearchActions.updateSearchTerm.type: {
      state = {
        ...state,
        searchTerm: action.payload,
        isSearching: true,
        selectedSearchResultsKeys: [],
        selectedFilterKeys: [],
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
        isSearching: false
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
        isLoadingFilters: false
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
        isSearching: false
      };
      break;
    }
    case ContentSearchActions.searchResultsSelected.type: {
      state = {
        ...state,
        selectedSearchResultsKeys: [...action.payload]
      };
      break;
    }
    case ContentSearchActions.loadFilterCategories.type: {
      state = {
        ...state,
        filterCategories: [...state.filterCategories],
        isLoadingFilters: true,
      };
      break;
    }
    case ContentSearchActions.loadFilterCategoriesSuccess.type: {
      state = {
        ...state,
        filterCategories: action.payload.map(filter => ({
          ...filter,
          id: Guid.create().toString(),
          hasChildren: true
        })),
        isLoadingFilters: false,
      };
      break;
    }
    case ContentSearchActions.loadFilterCategoriesFailed.type: {
      state = {
        ...state,
        isLoadingFilters: false
      };
      break;
    }
    case ContentSearchActions.updatedSelectedFilters.type: {
      state = {
        ...state,
        selectedFilterKeys: [...action.payload],
      };
      break;
    }
    case ContentSearchActions.loadFilterSubCategoriesSuccess.type: {
      state = {
        ...state,
        isLoadingFilters: false,
      };
      updateFilterWithsubcategories(action.payload.parentFilterId, state.filterCategories, action.payload.filters);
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
        searchTerm: '',
        searchResults: [],
        totalResultsCount: 0,
        pageNumber: 1,
        isSearching: true
      };
    }
  }
  return state;
}

/**
 * Find and replace a filter in the tree with a copy that includes the loaded subcategories.
 * */
function updateFilterWithsubcategories(
  parentFilterId: string,
  allFilters: SearchFilterCategory[],
  children: SearchFilterCategory[]
) {
  const stack: Array<SearchFilterCategory> = [...allFilters];
  let currentFilterLevel = allFilters;
  while (stack.length > 0) {
    const filter = stack.pop();
    if (filter.id === parentFilterId) {
      const filterIndex = currentFilterLevel.indexOf(filter);
      const newFilter = { ...filter, children: children.map(filter => ({ ...filter, id: Guid.create().toString() })) };
      currentFilterLevel[filterIndex] = newFilter;
      return;
    }

    if (filter.children) {
      currentFilterLevel = filter.children;
      stack.push(...filter.children);
    }
  }
}
