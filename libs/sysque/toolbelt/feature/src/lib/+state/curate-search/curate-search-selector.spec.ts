import { CurateSearchState } from './curate-search-reducer';
import * as fromSelectors from './curate-search-selector';

describe('CurateSearch Selectors', () => {
  const initialState: CurateSearchState = {
    curateSearchOptions: [],
    curateSearchResult: [],
    showAddFittingResultPanel: false,
    lastCurateSearchQuery: 'test',
    curateSearchResultLength: '0',
  };

  it('should select the curateSearchOptions', () => {
    const result = fromSelectors.selectCreateSearchOptions.projector(initialState);
    expect(result).toEqual([]);
  });

  it('should select the curateSearchResult', () => {
    const result = fromSelectors.selectCurateSearchResult.projector(initialState);
    expect(result).toEqual([]);
  });

  it('should select the selectCreateSearchOptions', () => {
    const result = fromSelectors.selectCreateSearchOptions.projector(initialState);
    expect(result).toEqual([]);
  });

  it('should select the selectLastCurateSearchQuery', () => {
    const result = fromSelectors.selectLastCurateSearchQuery.projector(initialState);
    expect(result).toEqual('test');
  });

  it('should select the selectLastCurateSearchQuery', () => {
    const result = fromSelectors.selectCreateSearchOptions.projector(initialState);
    expect(result).toEqual([]);
  });
})