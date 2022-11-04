import { contentSearchReducers, ContentSearchState } from '../content-search.reducer';
import { initialFilterState } from '../filters/search-filter.reducer';
import { initialSearchProviderState } from '../providers/search-provider.reducer';
import { initialResultsFilterState } from '../results-filter/results-filter.reducer';
import { searchTermUpdated } from '../search/search.actions';
import { initialSearchState } from '../search/search.reducer';
import { createActionWithScope } from './scope.actions';
import { scopeReducer } from './scope.reducer';

describe('Scope Reducer', () => {
  const getInitialState = (partial? : ContentSearchState) => {
    return {
      filters: initialFilterState,
      providers: initialSearchProviderState,
      search: initialSearchState,
      resultsFilter: initialResultsFilterState
    };
  };

  it('should delegate to the scope feature reducer to initialise state when the scope state is undefined', () => {
    const newState = scopeReducer('scope', contentSearchReducers)(undefined, <any>{});

    expect(newState).toEqual(getInitialState());
  });

  it('should delegate to the scope feature reducer to handle the action when the action has no scope', () => {
    const scopedState = getInitialState()
    scopedState.search.isSearching = true;
    const newState = scopeReducer('scope', contentSearchReducers)(scopedState, <any>{});

    expect(newState).toBe(scopedState);
  });

  it('should delegate to the scope feature reducer to handle actions within the same scope', () => {
    const scopedState = getInitialState();
    scopedState.search.pageSize = 100;
    const scopedAction = createActionWithScope('scope-a', searchTermUpdated({ searchTerm: 'search-term' }));

    const newState = scopeReducer('scope-a', contentSearchReducers)(scopedState, scopedAction);

    expect(newState.search.searchTerm).toEqual('search-term');
    expect(newState.search.pageSize).toEqual(100);
  });

  it('should NOT delegate to the scope feature reducer to handle actions for different scope', () => {
    const scopeAState = scopeReducer('scope-a', contentSearchReducers)(undefined, <any>{});
    scopeAState.search.searchTerm = 'search-term-a'
    scopeReducer('scope-b', contentSearchReducers)(undefined, <any>{});

    const scopeBAction = createActionWithScope('scope-b', searchTermUpdated({ searchTerm: 'search-term-b' }));
    const newState = scopeReducer('scope-a', contentSearchReducers)(scopeAState, scopeBAction);

    expect(newState).toEqual(scopeAState);
  });

});
