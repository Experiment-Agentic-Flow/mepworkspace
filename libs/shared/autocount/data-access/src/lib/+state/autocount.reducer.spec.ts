import { SearchResult, SelectedMatch } from '@hcworkspace/shared/autocount/model';
import {
  changeMatchSelection,
  changeMatchSelectionByConfidence,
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
} from './autocount.actions';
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
        activeDrawingSearches: [{ name: 'old search', matches: [] }],
        deletedSearchIds: [],
      } as AutocountState;
      const updatedSearches = [{ name: 'new search', matches: [] }] as SearchResult[];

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

    it('should filter activeDrawingSearches if deletedSearchIds has items', () => {
      const state = {
        activeDrawingUrl: 'test-url',
        activeDrawingSearches: [{ name: 'old search', matches: [] }],
        deletedSearchIds: ['search-Id1'],
      } as AutocountState;

      const updatedSearches = [
        { searchId: 'search-Id1', name: 'new search 1', matches: [] },
        { searchId: 'search-Id2', name: 'new search 2', matches: [] },
      ] as SearchResult[];

      const result = autocountReducer(
        state,
        loadSearchesSuccess({
          drawingUrl: 'test-url',
          searchResults: updatedSearches,
        })
      );

      expect(result.activeDrawingUrl).toBe('test-url');
      expect(result.activeDrawingSearches).toEqual([
        { searchId: 'search-Id2', name: 'new search 2', matches: [], totalCounted: 0 } as SearchResult,
      ]);
    });

    it('should NOT update activeDrawingSearches if url is NOT active', () => {
      const activeDrawingSearches = [{ name: 'old search' }] as SearchResult[];
      const state = {
        activeDrawingUrl: 'test-url',
        activeDrawingSearches,
        deletedSearchIds: [],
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

    it('should set isCountedUpdated on false', () => {
      const state = {
        activeDrawingUrl: 'test-url',
        activeDrawingSearches: [],
        deletedSearchIds: [],
        isCountedUpdated: true,
      } as AutocountState;
      const updatedSearches = [] as SearchResult[];

      const result = autocountReducer(
        state,
        loadSearchesSuccess({
          drawingUrl: 'test-url',
          searchResults: updatedSearches,
        })
      );

      expect(result.isCountedUpdated).toEqual(false);
    });

    it('should update total counted', () => {
      const activeDrawingSearches = [
        {
          searchId: 'search-Id1',
          name: 'new search 1',
          matches: [
            { className: 'match1', counted: true },
            { className: 'match2' },
            { className: 'match3', counted: true },
          ],
        },
        {
          searchId: 'search-Id2',
          name: 'new search 2',
          matches: [{ className: 'match1' }, { className: 'match2' }, { className: 'match3' }],
          subSearches: [
            {
              searchId: 'search-Id21',
              name: 'new search 21',
              matches: [
                { className: 'match11', counted: true },
                { className: 'match21' },
                { className: 'match31', counted: true },
              ],
            },
          ],
        },
      ] as SearchResult[];

      const state = {
        activeDrawingUrl: 'test-url',
        activeDrawingSearches: [],
        deletedSearchIds: [],
        isCountedUpdated: true,
      } as AutocountState;

      const result = autocountReducer(
        state,
        loadSearchesSuccess({
          drawingUrl: 'test-url',
          searchResults: activeDrawingSearches,
        })
      );

      expect(result.activeDrawingSearches[0].totalCounted).toEqual(2);
      expect(result.activeDrawingSearches[1].totalCounted).toEqual(0);
      expect(result.activeDrawingSearches[1].subSearches[0].totalCounted).toEqual(2);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = autocountReducer(initialState, action);
      expect(result).toBe(initialState);
    });
  });

  describe('on deletePatternSearch', () => {
    it('should filter activeDrawingSearches and insert searchId into deletedSearchIds collection', () => {
      const state = {
        activeDrawingUrl: 'test-url',
        activeDrawingSearches: [
          { searchId: 'search-Id1', name: 'new search 1' },
          { searchId: 'search-Id2', name: 'new search 2' },
        ],
        deletedSearchIds: [],
      } as AutocountState;

      const result = autocountReducer(state, deletePatternSearch('search-Id1'));

      expect(result.activeDrawingSearches).toEqual([{ searchId: 'search-Id2', name: 'new search 2' } as SearchResult]);
      expect(result.deletedSearchIds.includes('search-Id1')).toEqual(true);
    });

    it('should reset selectedSearchId if is deleted', () => {
      const state = {
        activeDrawingUrl: 'test-url',
        activeDrawingSearches: [
          { searchId: 'search-Id1', name: 'new search 1' },
          { searchId: 'search-Id2', name: 'new search 2' },
        ],
        deletedSearchIds: [],
        selectedSearchId: 'search-Id1',
      } as AutocountState;

      const result = autocountReducer(state, deletePatternSearch('search-Id1'));

      expect(result.selectedSearchId).toEqual(null);
    });

    it('should keep selectedSearchId if is not deleted', () => {
      const state = {
        activeDrawingUrl: 'test-url',
        activeDrawingSearches: [
          { searchId: 'search-Id1', name: 'new search 1' },
          { searchId: 'search-Id2', name: 'new search 2' },
        ],
        deletedSearchIds: [],
        selectedSearchId: 'search-Id2',
      } as AutocountState;

      const result = autocountReducer(state, deletePatternSearch('search-Id1'));

      expect(result.selectedSearchId).toEqual(state.selectedSearchId);
    });
  });

  describe('on deletePatternSearchFailure', () => {
    it('should remove search Id from the "deletedSearchIds" collection', () => {
      const state = {
        activeDrawingUrl: 'test-url',
        activeDrawingSearches: [],
        deletedSearchIds: ['search-Id1', 'search-Id2'],
      } as AutocountState;

      const result = autocountReducer(state, deletePatternSearchFailure({ searchId: 'search-Id1', error: {} }));

      expect(result.deletedSearchIds.includes('search-Id1')).toBeFalsy();
      expect(result.deletedSearchIds.includes('search-Id2')).toBeTruthy();
    });
  });

  describe('on deletePatternSubSearch', () => {
    it('should remove subSearch from primary and insert subSearchId into deletedSubSearchIdsSet collection', () => {
      const state = {
        activeDrawingUrl: 'test-url',
        activeDrawingSearches: [
          {
            searchId: 'search-Id1',
            name: 'new search 1',
            subSearches: [
              { searchId: 'sub-search-Id1', name: 'sub search 1' },
              { searchId: 'sub-search-Id2', name: 'sub search 2' },
            ],
          },
        ],
        deletedSearchIds: [],
        deletedSubSearchIds: [],
      } as AutocountState;

      const result = autocountReducer(state, deletePatternSubSearch('search-Id1', 'sub-search-Id1'));

      expect(result.activeDrawingSearches).toEqual([
        {
          searchId: 'search-Id1',
          name: 'new search 1',
          subSearches: [{ searchId: 'sub-search-Id2', name: 'sub search 2' }],
        } as SearchResult,
      ]);
      expect(result.deletedSubSearchIds.includes('sub-search-Id1')).toBeTruthy();
      expect(result.deletedSubSearchIds.includes('sub-search-Id2')).toBeFalsy();
    });

    it('should NOT remove subSearch from primary if primary search does not exist for parameter = "searchId"', () => {
      const state = {
        activeDrawingUrl: 'test-url',
        activeDrawingSearches: [
          {
            searchId: 'search-Id1',
            name: 'new search 1',
            subSearches: [
              { searchId: 'sub-search-Id1', name: 'sub search 1' },
              { searchId: 'sub-search-Id2', name: 'sub search 2' },
            ],
          },
        ],
        deletedSearchIds: [],
        deletedSubSearchIds: [],
      } as AutocountState;

      const result = autocountReducer(state, deletePatternSubSearch('search-Id-OTHER', 'sub-search-Id1'));

      expect(result.activeDrawingSearches).toEqual([
        {
          searchId: 'search-Id1',
          name: 'new search 1',
          subSearches: [
            { searchId: 'sub-search-Id1', name: 'sub search 1' },
            { searchId: 'sub-search-Id2', name: 'sub search 2' },
          ],
        } as SearchResult,
      ]);
      expect(result.deletedSubSearchIds.includes('sub-search-Id1')).toBeTruthy();
      expect(result.deletedSubSearchIds.includes('sub-search-Id2')).toBeFalsy();
    });
  });

  describe('on deletePatternSubSearchFailure', () => {
    it('should remove subSearchId from the "deletedSubSearchIds" collection', () => {
      const state = {
        activeDrawingUrl: 'test-url',
        activeDrawingSearches: [],
        deletedSearchIds: ['search-Id1', 'search-Id2'],
        deletedSubSearchIds: ['sub-search-Id1', 'sub-search-Id2'],
      } as AutocountState;

      const result = autocountReducer(
        state,
        deletePatternSubSearchFailure({ searchId: 'search-Id1', subSearchId: 'sub-search-Id1', error: {} })
      );

      expect(result.deletedSubSearchIds.includes('sub-search-Id1')).toBeFalsy();
      expect(result.deletedSubSearchIds.includes('sub-search-Id2')).toBeTruthy();
    });
  });

  describe('on setSelectedSearchId', () => {
    it('should set selected search id', () => {
      const state = {
        selectedSearchId: 'search-Id1',
      } as AutocountState;

      const result = autocountReducer(state, setSelectedSearchId('search-Id2'));

      expect(result.selectedSearchId).toEqual('search-Id2');
    });
  });

  describe('on setTranslationLoaded', () => {
    it('should setTranslationLoaded', () => {
      const state = {
        isTranslationLoaded: false,
      } as AutocountState;

      const result = autocountReducer(state, setTranslationLoaded(true));

      expect(result.isTranslationLoaded).toEqual(true);
    });
  });

  describe('on deletePatternSearchMatches', () => {
    it('should filter activeDrawingSearches matches and remove deleted matches', () => {
      const state = {
        activeDrawingSearches: [
          {
            searchId: 'search-Id1',
            name: 'new search 1',
            matches: [{ className: 'match1' }, { className: 'match2' }, { className: 'match3' }],
          },
          {
            searchId: 'search-Id2',
            name: 'new search 2',
            matches: [{ className: 'match1' }, { className: 'match2' }, { className: 'match3' }],
          },
        ],
      } as AutocountState;

      const result = autocountReducer(state, deletePatternSearchMatches('search-Id1', ['match2']));

      expect(result.activeDrawingSearches[0]).toEqual({
        searchId: 'search-Id1',
        name: 'new search 1',
        matches: [{ className: 'match1' }, { className: 'match3' }],
      } as SearchResult);
    });

    it('should not filter activeDrawingSearches matches if the search is not the active search', () => {
      const state = {
        activeDrawingSearches: [
          {
            searchId: 'search-Id1',
            name: 'new search 1',
            matches: [{ className: 'match1' }, { className: 'match2' }, { className: 'match3' }],
          },
          {
            searchId: 'search-Id2',
            name: 'new search 2',
            matches: [{ className: 'match1' }, { className: 'match2' }, { className: 'match3' }],
          },
        ],
      } as AutocountState;

      const result = autocountReducer(state, deletePatternSearchMatches('search-Id3', ['match2']));

      expect(result).toEqual(state);
    });
  });

  describe('on changeMatchSelection', () => {
    let state;
    beforeEach(() => {
      state = {
        selectedMatches: [
          {
            searchId: 'search-Id1',
            className: 'match1',
            selected: false,
          },
        ],
      } as AutocountState;
    });

    it('should change selection', () => {
      const result = autocountReducer(
        state,
        changeMatchSelection({ className: 'match1', isSelected: true, searchId: 'search-Id1' })
      );

      expect(result.selectedMatches).not.toEqual(state.selectedMatches);
      expect(result.selectedMatches[0]).toEqual({
        searchId: 'search-Id1',
        className: 'match1',
        selected: true,
      } as SelectedMatch);
    });

    it('should create selected match if not found', () => {
      const result = autocountReducer(
        state,
        changeMatchSelection({ searchId: 'search-Id3', className: 'match2', isSelected: true })
      );

      expect(result.selectedMatches.length).toEqual(1);
      expect(result.selectedMatches[0]).toEqual({
        searchId: 'search-Id3',
        subSearchId: undefined,
        className: 'match2',
        selected: true,
      });
    });
  });

  describe('on changeMatchSelectionByConfidence', () => {
    let state;
    beforeEach(() => {
      state = {
        selectedMatches: [
          {
            searchId: 'search-Id1',
            className: 'match1',
            selected: false,
            subSearchId: undefined,
          },
        ],
        activeDrawingSearches: [
          {
            searchId: 'search-Id1',
            name: 'new search 1',
            matches: [
              { className: 'match1', confidence: 1 },
              { className: 'match2', confidence: 0.91 },
              { className: 'match3', confidence: 0.8 },
            ],
            subSearches: [
              {
                searchId: 'sub-search-Id1',
                name: 'new sub-search 1',
                matches: [
                  { className: 'match1', confidence: 1 },
                  { className: 'match2', confidence: 0.91 },
                  { className: 'match3', confidence: 0.8 },
                ],
              },
            ],
          },
          {
            searchId: 'search-Id2',
            name: 'new search 2',
            matches: [
              { className: 'match1', confidence: 1 },
              { className: 'match2', confidence: 0.91 },
              { className: 'match3', confidence: 0.8 },
            ],
          },
        ],
      } as AutocountState;
    });

    it('should change or create selected matches and set selection flag in accordance with confidence', () => {
      const result = autocountReducer(
        state,
        changeMatchSelectionByConfidence({ confidence: 90, searchId: 'search-Id1' })
      );

      expect(result.selectedMatches.length).toEqual(3);
      expect(result.selectedMatches[0]).toEqual({
        searchId: 'search-Id1',
        subSearchId: undefined,
        className: 'match1',
        selected: true,
      });
      expect(result.selectedMatches[1]).toEqual({
        searchId: 'search-Id1',
        subSearchId: undefined,
        className: 'match2',
        selected: true,
      });
      expect(result.selectedMatches[2]).toEqual({
        searchId: 'search-Id1',
        subSearchId: undefined,
        className: 'match3',
        selected: false,
      });
    });

    it('should change or create selected matches and set selection flag in accordance with confidence in subserach', () => {
      const result = autocountReducer(
        state,
        changeMatchSelectionByConfidence({ confidence: 90, searchId: 'search-Id1', subSearchId: 'sub-search-Id1' })
      );

      expect(result.selectedMatches.length).toEqual(3);
      expect(result.selectedMatches[0]).toEqual({
        searchId: 'search-Id1',
        subSearchId: 'sub-search-Id1',
        className: 'match1',
        selected: true,
      });
      expect(result.selectedMatches[1]).toEqual({
        searchId: 'search-Id1',
        subSearchId: 'sub-search-Id1',
        className: 'match2',
        selected: true,
      });
      expect(result.selectedMatches[2]).toEqual({
        searchId: 'search-Id1',
        subSearchId: 'sub-search-Id1',
        className: 'match3',
        selected: false,
      });
    });

    it('should not change selected matches if not find active search', () => {
      state = {
        selectedMatches: [
          {
            searchId: 'search-Id1',
            className: 'match1',
            selected: false,
            subSearchId: undefined,
          },
        ],
        activeDrawingSearches: [],
      } as AutocountState;

      const result = autocountReducer(
        state,
        changeMatchSelectionByConfidence({ confidence: 90, searchId: 'search-Id1' })
      );

      expect(result.selectedMatches).toEqual(state.selectedMatches);
    });
  });

  describe('updateCountsSuccess', () => {
    let state;
    let updateCountedResult;
    beforeEach(() => {
      state = {
        activeDrawingSearches: [
          {
            searchId: 'search-Id1',
            name: 'new search 1',
            matches: [{ className: 'match1' }, { className: 'match2' }, { className: 'match3' }],
          },
          {
            searchId: 'search-Id2',
            name: 'new search 2',
            matches: [{ className: 'match1' }, { className: 'match2' }, { className: 'match3' }],
          },
        ],
        isCountedUpdated: false,
      } as AutocountState;
    });

    it('should update search results for counted', () => {
      updateCountedResult = [
        {
          searchId: 'search-Id2',
          name: 'new search 2',
          matches: [
            { className: 'match1', counted: true },
            { className: 'match2', counted: false },
            { className: 'match3', counted: false },
          ],
        },
      ] as SearchResult[];

      const result = autocountReducer(state, updateCountsSuccess({ searchResults: updateCountedResult }));

      expect(result.activeDrawingSearches[1]).toEqual(updateCountedResult[0] as SearchResult);
    });

    it('should not change activeDrawingSearches if search result with counted cannot be found', () => {
      updateCountedResult = [
        {
          searchId: 'search-Id3',
          name: 'new search 2',
          matches: [
            { className: 'match1', counted: true },
            { className: 'match2', counted: false },
            { className: 'match3', counted: false },
          ],
        },
      ] as SearchResult[];

      const result = autocountReducer(state, updateCountsSuccess({ searchResults: updateCountedResult }));

      expect(result.activeDrawingSearches.includes(updateCountedResult[0])).toEqual(false);
    });

    it('should set isCountedUpdated on true', () => {
      updateCountedResult = [] as SearchResult[];

      const result = autocountReducer(state, updateCountsSuccess({ searchResults: updateCountedResult }));

      expect(result.isCountedUpdated).toEqual(true);
    });

    it('should update total counted', () => {
      const updateCountedResult = [
        {
          searchId: 'search-Id1',
          name: 'new search 1',
          matches: [
            { className: 'match1', counted: true },
            { className: 'match2' },
            { className: 'match3', counted: true },
          ],
        },
        {
          searchId: 'search-Id2',
          name: 'new search 2',
          matches: [{ className: 'match1' }, { className: 'match2' }, { className: 'match3' }],
          subSearches: [
            {
              searchId: 'search-Id21',
              name: 'new search 21',
              matches: [
                { className: 'match11', counted: true },
                { className: 'match21' },
                { className: 'match31', counted: true },
              ],
            },
          ],
        },
      ] as SearchResult[];

      const result = autocountReducer(
        state,
        updateCountsSuccess({
          searchResults: updateCountedResult,
        })
      );

      expect(result.activeDrawingSearches[0].totalCounted).toEqual(2);
      expect(result.activeDrawingSearches[1].totalCounted).toEqual(0);
      expect(result.activeDrawingSearches[1].subSearches[0].totalCounted).toEqual(2);
    });
  });
});
