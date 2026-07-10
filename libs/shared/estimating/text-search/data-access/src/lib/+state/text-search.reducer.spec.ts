import { AllDrawingsTextSearchActions, TextSearchActions } from './text-search.actions';
import { textSearchReducer, TEXT_SEARCH_FEATURE_KEY, TextSearchFeatureState } from './text-search.reducer';

describe('textSearchReducer', () => {
  const initialState: TextSearchFeatureState = {
    textSearch: {
      status: 'idle',
      isTextExtractionInProgress: false,
      drawingId: null,
      query: null,
      matches: [],
      error: null,
    },
    allDrawingsTextSearch: {
      countStatus: 'idle',
      query: null,
      estimateId: null,
      counts: [],
      error: null,
    },
  };

  it('should return the initial state', () => {
    const state = textSearchReducer(undefined, { type: '@@INIT' });
    expect(state).toEqual(initialState);
  });

  it('should export TEXT_SEARCH_FEATURE_KEY as "textSearch"', () => {
    expect(TEXT_SEARCH_FEATURE_KEY).toBe('textSearch');
  });

  describe('TextSearchActions', () => {
    it('should handle searchDrawing', () => {
      const action = TextSearchActions.searchDrawing({ drawingId: 'd1', fileKey: 'k1', query: 'pipe' });
      const state = textSearchReducer(initialState, action);
      expect(state.textSearch.status).toBe('loading');
      expect(state.textSearch.drawingId).toBe('d1');
      expect(state.textSearch.query).toBe('pipe');
    });

    it('should handle searchDrawingSuccess', () => {
      const matches = [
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
      ];
      const loading: TextSearchFeatureState = {
        ...initialState,
        textSearch: { ...initialState.textSearch, status: 'loading', drawingId: 'd1', query: 'pipe' },
      };
      const action = TextSearchActions.searchDrawingSuccess({ drawingId: 'd1', matches });
      const state = textSearchReducer(loading, action);
      expect(state.textSearch.status).toBe('success');
      expect(state.textSearch.matches).toEqual(matches);
    });

    it('should handle searchDrawingFailure', () => {
      const error = new Error('fail');
      const action = TextSearchActions.searchDrawingFailure({ error });
      const state = textSearchReducer(initialState, action);
      expect(state.textSearch.status).toBe('failure');
      expect(state.textSearch.error).toBe(error);
    });

    it('should handle clearTextSearch', () => {
      const loaded: TextSearchFeatureState = {
        ...initialState,
        textSearch: {
          status: 'success',
          isTextExtractionInProgress: false,
          drawingId: 'd1',
          query: 'pipe',
          matches: [],
          error: null,
        },
      };
      const state = textSearchReducer(loaded, TextSearchActions.clearTextSearch());
      expect(state.textSearch.status).toBe('idle');
      expect(state.textSearch.drawingId).toBeNull();
    });

    it('should set extraction progress true on triggerTextExtraction', () => {
      const action = TextSearchActions.triggerTextExtraction({ drawingId: 'd1', fileKey: 'k1', query: 'pipe' });
      const state = textSearchReducer(initialState, action);
      expect(state.textSearch.isTextExtractionInProgress).toBe(true);
    });

    it('should set extraction progress false on triggerTextExtractionSuccess', () => {
      const loading: TextSearchFeatureState = {
        ...initialState,
        textSearch: { ...initialState.textSearch, isTextExtractionInProgress: true },
      };
      const action = TextSearchActions.triggerTextExtractionSuccess({ drawingId: 'd1', fileKey: 'k1', query: 'pipe' });
      const state = textSearchReducer(loading, action);
      expect(state.textSearch.isTextExtractionInProgress).toBe(false);
    });

    it('should set extraction progress false on triggerTextExtractionFailure', () => {
      const loading: TextSearchFeatureState = {
        ...initialState,
        textSearch: { ...initialState.textSearch, isTextExtractionInProgress: true },
      };
      const action = TextSearchActions.triggerTextExtractionFailure({ error: new Error('fail') });
      const state = textSearchReducer(loading, action);
      expect(state.textSearch.isTextExtractionInProgress).toBe(false);
    });
  });

  describe('AllDrawingsTextSearchActions', () => {
    it('should handle countAllDrawings', () => {
      const action = AllDrawingsTextSearchActions.countAllDrawings({ estimateId: 'e1', query: 'duct' });
      const state = textSearchReducer(initialState, action);
      expect(state.allDrawingsTextSearch.countStatus).toBe('loading');
    });

    it('should handle countAllDrawingsSuccess', () => {
      const counts = [{ fileKey: 'k1', count: 5 }];
      const action = AllDrawingsTextSearchActions.countAllDrawingsSuccess({ counts });
      const state = textSearchReducer(initialState, action);
      expect(state.allDrawingsTextSearch.countStatus).toBe('success');
      expect(state.allDrawingsTextSearch.counts).toEqual(counts);
    });

    it('should handle countAllDrawingsFailure', () => {
      const error = new Error('fail');
      const action = AllDrawingsTextSearchActions.countAllDrawingsFailure({ error });
      const state = textSearchReducer(initialState, action);
      expect(state.allDrawingsTextSearch.countStatus).toBe('failure');
    });

    it('should handle clearAllDrawingsTextSearch', () => {
      const loaded: TextSearchFeatureState = {
        ...initialState,
        allDrawingsTextSearch: {
          countStatus: 'success',
          query: 'duct',
          estimateId: 'e1',
          counts: [{ fileKey: 'k1', count: 3 }],
          error: null,
        },
      };
      const state = textSearchReducer(loaded, AllDrawingsTextSearchActions.clearAllDrawingsTextSearch());
      expect(state.allDrawingsTextSearch.countStatus).toBe('idle');
      expect(state.allDrawingsTextSearch.counts).toEqual([]);
    });
  });
});
