import { SearchResult } from '@hcworkspace/shared/autocount/model';
import { loadSearches, loadSearchesSuccess } from './autocount.actions';
import { autocountReducer, AutocountState, initialState } from './autocount.reducer';

describe('Autocount Reducer', () => {
  describe('on loadSearches', () => {
    it('should reset activeDrawingSearches if url is different', () => {
      const state = {
        activeDrawingUrl: 'old-url',
        activeDrawingSearches: [{ name: 'old search' }],
      } as AutocountState;

      const result = autocountReducer(state, loadSearches('new-url'));

      expect(result.activeDrawingUrl).toBe('new-url');
      expect(result.activeDrawingSearches).toEqual([]);
    });

    it('should NOT reset activeDrawingSearches if url is the same', () => {
      const activeDrawingSearches = [{ name: 'old search' }] as SearchResult[];
      const state = {
        activeDrawingUrl: 'old-url',
        activeDrawingSearches,
      } as AutocountState;

      const result = autocountReducer(state, loadSearches('old-url'));

      expect(result.activeDrawingUrl).toBe('old-url');
      expect(result.activeDrawingSearches).toEqual(activeDrawingSearches);
    });
  });

  describe('on loadSearchesSuccess', () => {
    it('should update activeDrawingSearches if url is active', () => {
      const state = {
        activeDrawingUrl: 'test-url',
        activeDrawingSearches: [{ name: 'old search' }],
      } as AutocountState;
      const updatedSearches = [{ name: 'new search' }] as SearchResult[];

      const result = autocountReducer(
        state,
        loadSearchesSuccess({
          drawingUrl: 'test-url',
          searchResults: updatedSearches,
        })
      );

      expect(result.activeDrawingUrl).toBe('test-url');
      expect(result.activeDrawingSearches).toEqual(updatedSearches);
    });

    it('should NOT update activeDrawingSearches if url is NOT active', () => {
      const activeDrawingSearches = [{ name: 'old search' }] as SearchResult[];
      const state = {
        activeDrawingUrl: 'test-url',
        activeDrawingSearches,
      } as AutocountState;
      const updatedSearches = [{ name: 'new search' }] as SearchResult[];

      const result = autocountReducer(
        state,
        loadSearchesSuccess({
          drawingUrl: 'not-test-url',
          searchResults: updatedSearches,
        })
      );

      expect(result.activeDrawingUrl).toBe('test-url');
      expect(result.activeDrawingSearches).toEqual(activeDrawingSearches);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = autocountReducer(initialState, action);
      expect(result).toBe(initialState);
    });
  });
});
