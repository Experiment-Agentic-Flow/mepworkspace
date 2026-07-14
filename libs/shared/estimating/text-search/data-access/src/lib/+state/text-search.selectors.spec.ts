import { textSearchQuery } from './text-search.selectors';
import { TEXT_SEARCH_FEATURE_KEY, TextSearchFeatureState } from './text-search.reducer';

describe('textSearchQuery selectors', () => {
  const state: { [TEXT_SEARCH_FEATURE_KEY]: TextSearchFeatureState } = {
    [TEXT_SEARCH_FEATURE_KEY]: {
      textSearch: {
        status: 'success',
        isTextExtractionInProgress: true,
        drawingId: 'd1',
        query: 'pipe',
        matches: [
          {
            drawingId: 'd1',
            fileKey: 'k1',
            boundingBox: [0, 0, 1, 0, 1, 1, 0, 1] as [
              number,
              number,
              number,
              number,
              number,
              number,
              number,
              number,
            ],
          },
        ],
        error: null,
      },
      allDrawingsTextSearch: {
        countStatus: 'loading',
        query: 'duct',
        estimateId: 'e1',
        counts: [{ fileKey: 'k2', count: 2 }],
        error: null,
      },
    },
  };

  it('getTextSearchState should select textSearch slice', () => {
    expect(textSearchQuery.getTextSearchState(state)).toEqual(state[TEXT_SEARCH_FEATURE_KEY].textSearch);
  });

  it('getTextSearchMatches should select matches', () => {
    expect(textSearchQuery.getTextSearchMatches(state)).toEqual(state[TEXT_SEARCH_FEATURE_KEY].textSearch.matches);
  });

  it('getTextSearchStatus should select status', () => {
    expect(textSearchQuery.getTextSearchStatus(state)).toBe('success');
  });

  it('getIsTextExtractionInProgress should select extraction progress', () => {
    expect(textSearchQuery.getIsTextExtractionInProgress(state)).toBe(true);
  });

  it('getAllDrawingsTextSearchState should select allDrawingsTextSearch slice', () => {
    expect(textSearchQuery.getAllDrawingsTextSearchState(state)).toEqual(
      state[TEXT_SEARCH_FEATURE_KEY].allDrawingsTextSearch
    );
  });

  it('getAllDrawingsTextSearchCountStatus should select countStatus', () => {
    expect(textSearchQuery.getAllDrawingsTextSearchCountStatus(state)).toBe('loading');
  });

  it('getAllDrawingsTextSearchCounts should select counts', () => {
    expect(textSearchQuery.getAllDrawingsTextSearchCounts(state)).toEqual(
      state[TEXT_SEARCH_FEATURE_KEY].allDrawingsTextSearch.counts
    );
  });
});
