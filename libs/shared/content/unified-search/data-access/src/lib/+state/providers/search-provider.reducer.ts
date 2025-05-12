import { Action, createReducer, on } from '@ngrx/store';
import { ContentSearchProvider } from '../../models/content-search-provider';
import * as SearchProviderActions from './search-provider.actions';
import * as SearchActions from '../search/search.actions';
export interface SearchProviderState {
  searchProviders: Pick<ContentSearchProvider, 'id' | 'name' | 'key'>[];
  selectedProviderId: string;
}

export const initialSearchProviderState: SearchProviderState = {
  searchProviders: [],
  selectedProviderId: '',
};

const reducer = createReducer<SearchProviderState>(
  initialSearchProviderState,
  on(SearchProviderActions.searchProviderAdded, (state, action) => {
    const isExisting = state.searchProviders.find((provider) => provider.name === action.provider.name);
    return {
      ...state,
      searchProviders: !isExisting
        ? [...state.searchProviders, { id: action.provider.id, name: action.provider.name, key: action.provider.key }]
        : [...state.searchProviders],
    };
  }),
  on(SearchProviderActions.searchProviderSelected, (state, action) => {
    return {
      ...state,
      selectedProviderId: action.providerId,
    };
  }),
  on(SearchProviderActions.removeSearchProviders, SearchActions.clearState, (state, action) => {
    return {
      ...state,
      selectedProviderId: '',
      searchProviders: [],
    };
  })
);

export function searchProviderReducer(state: SearchProviderState | undefined, action: Action) {
  return reducer(state, action);
}
