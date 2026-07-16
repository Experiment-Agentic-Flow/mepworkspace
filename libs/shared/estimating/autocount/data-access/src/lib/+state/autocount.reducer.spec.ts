import {
  AIDetectionStatus,
  AISymbol,
  AutocountContext,
  AutocountContextType,
  Match,
  MatchExtended,
  MatchSelection,
  PatternSearchArea,
  PatternSymbolCategory,
  PendingMissedSymbolsData,
  RepeatSearchOptions,
  RepeatSearchSource,
  SearchResult,
  SearchTemplate,
  SecondarySearchArea,
} from '@hcworkspace/shared/estimating/autocount/model';
import { cloneDeep } from 'lodash';
import { AddMatchesRequest } from '../services/autocount.service';
import {
  closeContext,
  commitPendingMissedSymbols,
  createPatternSearch,
  definePrimarySearch,
  defineRepeatSearch,
  defineSecondarySearch,
  deleteAISymbolsSuccess,
  deletePatternSearch,
  deletePatternSearchFailure,
  deletePatternSearchMatches,
  deletePatternSubSearch,
  deletePatternSubSearchFailure,
  drawPrimarySearch,
  drawAndSaveSearchResults,
  drawSecondarySearch,
  editSearch,
  loadAISymbolCategoriesSuccess,
  loadAISymbolsSuccess,
  loadDoneAIDetectionsForEstimateSuccess,
  loadSearches,
  loadSearchesSuccess,
  patchAISymbolsSuccess,
  patchSearchSuccess,
  patchSubSearchSuccess,
  pendingMissedSymbolsChanged,
  rerunSearch,
  saveStyleAndLayerId,
  resetContext,
  review,
  reviewInGrid,
  reviewOnDrawing,
  runAIForSelectedDrawingsSuccess,
  setSelectedSearchId,
  setTranslationLoaded,
  toggleAddingMissedSymbols,
  toggleListingResults,
  updateCountsSuccess,
  updateSelectedMatches,
} from './autocount.actions';
import { AutocountState, autocountReducer, initialState } from './autocount.reducer';

describe('Autocount Reducer', () => {
  let state: AutocountState;
  beforeEach(() => {
    state = cloneDeep(initialState);
  });

  describe('on toggleListingResults', () => {
    [
      { previous: AutocountContextType.None, expected: AutocountContextType.ListingResults },
      { previous: AutocountContextType.ListingResults, expected: AutocountContextType.None },
      { previous: AutocountContextType.ReviewingOnDrawing, expected: AutocountContextType.None },
      { previous: AutocountContextType.ReviewingInGrid, expected: AutocountContextType.ListingResults },
      { previous: AutocountContextType.AddingMissedSymbols, expected: AutocountContextType.ListingResults },
    ].forEach(({ previous, expected }) => {
      it(`should set context to ${expected} if context was ${previous}`, () => {
        state.activeContext = { type: previous } as AutocountContext;

        const result = autocountReducer(state, toggleListingResults());

        expect(result.activeContext.type).toEqual(expected);
      });
    });
  });

  describe('on closeContext', () => {
    [
      { previous: AutocountContextType.ReviewingInGrid, expected: AutocountContextType.ListingResults },
      { previous: AutocountContextType.ReviewingOnDrawing, expected: AutocountContextType.ListingResults },
      { previous: AutocountContextType.DrawingPrimarySearch, expected: AutocountContextType.ListingResults },
      { previous: AutocountContextType.DefiningPrimarySearch, expected: AutocountContextType.ListingResults },
      { previous: AutocountContextType.DefiningRepeatSearch, expected: AutocountContextType.ListingResults },

      { previous: AutocountContextType.DrawingSecondarySearch, expected: AutocountContextType.ReviewingInGrid },
      { previous: AutocountContextType.DefiningSecondarySearch, expected: AutocountContextType.ReviewingInGrid },
      { previous: AutocountContextType.EditingSearch, expected: AutocountContextType.ReviewingInGrid },

      { previous: AutocountContextType.ListingResults, expected: AutocountContextType.None },
      { previous: AutocountContextType.NotifyingAutomatedFound, expected: AutocountContextType.None },
      { previous: AutocountContextType.None, expected: AutocountContextType.None },
    ].forEach(({ previous, expected }) => {
      it(`should set context to ${expected} if context was ${previous}`, () => {
        state.activeContext = { type: previous } as AutocountContext;

        const result = autocountReducer(state, closeContext());

        expect(result.activeContext.type).toEqual(expected);
      });
    });
  });

  describe('on drawPrimarySearch', () => {
    [
      { previous: AutocountContextType.None, expected: AutocountContextType.DrawingPrimarySearch },
      { previous: AutocountContextType.ListingResults, expected: AutocountContextType.DrawingPrimarySearch },
      { previous: AutocountContextType.ListingResults, expected: AutocountContextType.DrawingPrimarySearch },
    ].forEach(({ previous, expected }) => {
      it(`should set context to ${expected} if context was ${previous}`, () => {
        state.activeContext = { type: previous } as AutocountContext;

        const result = autocountReducer(state, drawPrimarySearch());

        expect(result.activeContext.type).toEqual(expected);
      });
    });
  });

  describe('on definePrimarySearch', () => {
    it(`should set context to DrawingPrimarySearch`, () => {
      state.activeContext = { type: AutocountContextType.DrawingPrimarySearch };

      const area = { source: 'test' } as PatternSearchArea;
      const result = autocountReducer(state, definePrimarySearch(area));

      expect(result.activeContext).toEqual({ type: AutocountContextType.DefiningPrimarySearch, area });
    });
  });

   describe('on resetContext', () => {
    it(`should set context to None`, () => {
      state.activeContext = { type: AutocountContextType.DrawingPrimarySearch };
      state.reviewDrafts = {
        'search-id': { styleId: 'style-id', layerId: 'layer-id' },
      };
      
      const result = autocountReducer(state, resetContext());

      expect(result.activeContext).toEqual({ type: AutocountContextType.None });
      expect(result.reviewDrafts).toEqual({});
    });
  });

  describe('on drawSecondarySearch', () => {
    it(`should set context to DrawingPrimarySearch`, () => {
      state.activeContext = { type: AutocountContextType.DrawingPrimarySearch };

      const secondarySearchArea = { searchId: 'test-search-id' } as SecondarySearchArea;
      const result = autocountReducer(state, drawSecondarySearch(secondarySearchArea));

      expect(result.activeContext).toEqual({ type: AutocountContextType.DrawingSecondarySearch, secondarySearchArea });
    });
  });

  describe('on defineSecondarySearch', () => {
    it(`should set context to DrawingPrimarySearch`, () => {
      state.activeContext = { type: AutocountContextType.DrawingPrimarySearch };

      const area = { source: 'test' } as PatternSearchArea;
      const result = autocountReducer(state, defineSecondarySearch(area));

      expect(result.activeContext).toEqual({ type: AutocountContextType.DefiningSecondarySearch, area });
    });
  });

  describe('on createPatternSearch', () => {
    [
      { previous: AutocountContextType.None, expected: AutocountContextType.None },
      { previous: AutocountContextType.DefiningPrimarySearch, expected: AutocountContextType.ListingResults },
      { previous: AutocountContextType.DefiningSecondarySearch, expected: AutocountContextType.ListingResults },
    ].forEach(({ previous, expected }) => {
      it(`should set context to ${expected} if context was ${previous}`, () => {
        state.activeContext = { type: previous } as AutocountContext;

        const result = autocountReducer(state, createPatternSearch({ template: {} as SearchTemplate, isV2: false }));

        expect(result.activeContext.type).toEqual(expected);
      });
    });
  });

  describe('on defineRepeatSearch', () => {
    [{ previous: AutocountContextType.ListingResults, expected: AutocountContextType.DefiningRepeatSearch }].forEach(
      ({ previous, expected }) => {
        it(`should set context to ${expected} if context was ${previous}`, () => {
          state.activeContext = { type: previous } as AutocountContext;

          const result = autocountReducer(state, defineRepeatSearch());

          expect(result.activeContext.type).toEqual(expected);
        });
      }
    );
  });

  describe('on editSearch', () => {
    [{ previous: AutocountContextType.ReviewingInGrid, expected: AutocountContextType.EditingSearch }].forEach(
      ({ previous, expected }) => {
        it(`should set context to ${expected} if context was ${previous}`, () => {
          state.activeContext = { type: previous } as AutocountContext;

          const result = autocountReducer(state, editSearch());

          expect(result.activeContext.type).toEqual(expected);
        });
      }
    );
  });

  describe('on rerunSearch', () => {
    [
      { previous: AutocountContextType.None, expected: AutocountContextType.None },
      { previous: AutocountContextType.EditingSearch, expected: AutocountContextType.ListingResults },
    ].forEach(({ previous, expected }) => {
      it(`should set context to ${expected} if context was ${previous}`, () => {
        state.activeContext = { type: previous } as AutocountContext;

        const result = autocountReducer(
          state,
          rerunSearch({} as RepeatSearchSource, 'file-url', {} as RepeatSearchOptions)
        );

        expect(result.activeContext.type).toEqual(expected);
      });
    });
  });

  describe('on loadSearches', () => {
    describe('if url is different', () => {
      it('should reset activeDrawingSearches', () => {
        state.activeDrawingUrl = 'old-url';
        state.activeDrawingSearches = [
          { searchId: 'old-search-id', name: 'old search', matches: [{ className: 'c1' }] },
        ] as SearchResult[];
        state.selectedSearchId = 'old-search-id';
        state.selectedMatches = [{ className: 'c1', searchId: 'old-search-id' }] as MatchSelection[];
        state.reviewDrafts = {
          'old-search-id': { styleId: 'old-style-id', layerId: 'old-layer-id' },
        };

        const result = autocountReducer(state, loadSearches('new-url'));

        expect(result.activeDrawingUrl).toEqual('new-url');
        expect(result.activeDrawingSearches).toEqual([]);
        expect(result.selectedSearchId).toEqual(null);
        expect(result.selectedMatches).toEqual([]);
        expect(result.reviewDrafts).toEqual({});
      });

      [
        { previous: AutocountContextType.None, expected: AutocountContextType.None },
        { previous: AutocountContextType.ListingResults, expected: AutocountContextType.ListingResults },
        { previous: AutocountContextType.DrawingPrimarySearch, expected: AutocountContextType.ListingResults },
        { previous: AutocountContextType.DrawingSecondarySearch, expected: AutocountContextType.ListingResults },
        { previous: AutocountContextType.ReviewingOnDrawing, expected: AutocountContextType.ListingResults },
        { previous: AutocountContextType.NotifyingAutomatedFound, expected: AutocountContextType.None },
      ].forEach(({ previous, expected }) => {
        it(`should set context to ${expected} if context was ${previous}`, () => {
          state.activeDrawingUrl = 'old-url';
          state.activeContext = { type: previous } as AutocountContext;

          const result = autocountReducer(state, loadSearches('new-url'));

          expect(result.activeContext.type).toEqual(expected);
        });
      });
    });

    describe('if url is the same', () => {
      it('should NOT reset activeDrawingSearches', () => {
        state.activeDrawingUrl = 'old-url';
        state.activeDrawingSearches = [
          { searchId: 'old-search-id', name: 'old search', matches: [{ className: 'c1' }] },
        ] as SearchResult[];
        state.selectedSearchId = 'old-search-id';
        state.selectedMatches = [{ className: 'c1', searchId: 'old-search-id' }] as MatchSelection[];
        state.reviewDrafts = {
          'old-search-id': { styleId: 'old-style-id', layerId: 'old-layer-id' },
        };

        const result = autocountReducer(state, loadSearches('old-url'));

        expect(result.activeDrawingUrl).toEqual('old-url');
        expect(result.activeDrawingSearches).toEqual([
          { searchId: 'old-search-id', name: 'old search', matches: [{ className: 'c1' }] },
        ] as SearchResult[]);
        expect(result.selectedSearchId).toEqual('old-search-id');
        expect(result.selectedMatches).toEqual([{ className: 'c1', searchId: 'old-search-id' }] as MatchSelection[]);
        expect(result.reviewDrafts).toEqual({
          'old-search-id': { styleId: 'old-style-id', layerId: 'old-layer-id' },
        });
      });
    });
  });

  describe('on saveStyleAndLayerId', () => {
    it('should store the temporary layer and style draft', () => {
      const result = autocountReducer(
        {
          ...state,
          selectedSearchId: 'search-id',
        },
        saveStyleAndLayerId({ searchId: 'search-id', styleId: 'style-id', layerId: 'layer-id' })
      );

      expect(result.reviewDrafts).toEqual({
        'search-id': { styleId: 'style-id', layerId: 'layer-id' },
      });
    });
  });

  describe('on loadSearchesSuccess', () => {
    it('should update activeDrawingSearches if url is active', () => {
      state.activeDrawingUrl = 'test-url';
      state.activeDrawingSearches = [{ name: 'old search', matches: [] }] as SearchResult[];
      state.selectedMatches = [];
      state.deletedSearchIds = [];
      const updatedSearches = [{ name: 'new search', matches: [], subSearches: [] }] as SearchResult[];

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
      state.activeDrawingUrl = 'test-url';
      state.activeDrawingSearches = [{ name: 'old search', matches: [] }] as SearchResult[];
      state.deletedSearchIds = ['search-Id1'];

      const updatedSearches = [
        { searchId: 'search-Id1', name: 'new search 1', matches: [], subSearches: [] },
        { searchId: 'search-Id2', name: 'new search 2', matches: [], subSearches: [] },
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
        { searchId: 'search-Id2', name: 'new search 2', matches: [], subSearches: [], totalCounted: 0 } as SearchResult,
      ]);
    });

    it('should NOT update activeDrawingSearches if url is NOT active', () => {
      const activeDrawingSearches = [{ name: 'old search' }] as SearchResult[];
      state.activeDrawingUrl = 'test-url';
      state.activeDrawingSearches = activeDrawingSearches;
      state.deletedSearchIds = [];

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
      state.activeDrawingUrl = 'test-url';
      state.activeDrawingSearches = [];
      state.deletedSearchIds = [];
      state.isCountedUpdated = true;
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
          subSearches: [],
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

      state.activeDrawingUrl = 'test-url';
      state.activeDrawingSearches = [];
      state.deletedSearchIds = [];
      state.isCountedUpdated = true;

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

    it('should retain selected values in selected search matches', () => {
      state.activeDrawingUrl = 'test-url';
      state.activeDrawingSearches = [
        {
          searchId: 's1',
          totalCounted: 0,
          matches: [{ className: 'c1' }, { className: 'c2' }, { className: 'c3' }],
          isDone: true,
        },
        {
          searchId: 's2',
          totalCounted: 0,
          matches: [{ className: 'c1' }, { className: 'c2' }, { className: 'c3' }],
          isDone: true,
        },
        { searchId: 's3', totalCounted: 0, matches: [], isDone: false },
      ] as SearchResult[];
      state.deletedSearchIds = [];
      state.selectedSearchId = 's1';
      state.selectedMatches = [
        { searchId: 's1', className: 'c1', selected: true },
        { searchId: 's1', className: 'c2', selected: false },
        { searchId: 's1', className: 'c3', selected: true },
      ];
      state.isCountedUpdated = false;

      const loadedSearchResults = [
        { searchId: 's1', matches: [{ className: 'c1' }, { className: 'c2' }, { className: 'c3' }], isDone: true },
        { searchId: 's2', matches: [{ className: 'c1' }, { className: 'c2' }, { className: 'c3' }], isDone: true },
        { searchId: 's3', matches: [{ className: 'c1' }, { className: 'c2' }, { className: 'c3' }], isDone: true },
      ] as SearchResult[];
      const result = autocountReducer(
        state,
        loadSearchesSuccess({
          drawingUrl: 'test-url',
          searchResults: loadedSearchResults,
        })
      );

      expect(result.activeDrawingUrl).toEqual('test-url');
      expect(result.activeDrawingSearches).toEqual([
        {
          searchId: 's1',
          totalCounted: 0,
          matches: [
            { className: 'c1', selected: true },
            { className: 'c2', selected: false },
            { className: 'c3', selected: true },
          ],
          isDone: true,
        },
        {
          searchId: 's2',
          totalCounted: 0,
          matches: [{ className: 'c1' }, { className: 'c2' }, { className: 'c3' }],
          isDone: true,
        },
        {
          searchId: 's3',
          totalCounted: 0,
          matches: [{ className: 'c1' }, { className: 'c2' }, { className: 'c3' }],
          isDone: true,
        },
      ] as SearchResult[]);
      expect(result.deletedSearchIds).toEqual([]);
      expect(result.selectedSearchId).toEqual('s1');
      expect(result.selectedMatches).toEqual([
        { searchId: 's1', className: 'c1', selected: true },
        { searchId: 's1', className: 'c2', selected: false },
        { searchId: 's1', className: 'c3', selected: true },
      ]);
      expect(result.isCountedUpdated).toEqual(false);
    });

    it('should set context to notifying automated found if context was "None", 1 search is automated while there were previously none', () => {
      state.activeDrawingUrl = 'test-drawing-url';
      state.activeContext = { type: AutocountContextType.None };
      state.activeDrawingSearches = [];

      const result = autocountReducer(
        state,
        loadSearchesSuccess({
          drawingUrl: 'test-drawing-url',
          searchResults: [
            {
              searchId: 'search-Id1',
              matches: [{ className: 'match1', counted: true }],
              isAutomated: true,
              subSearches: [],
            },
          ] as SearchResult[],
        })
      );

      expect(result.activeContext).toEqual({ type: AutocountContextType.NotifyingAutomatedFound });
    });

    it('should support loading searches with null url', () => {
      // loadSearches with null is used to reset the searches when switching to a physical drawing (see HON-25740)

      let result = autocountReducer(state, loadSearches(null));

      expect(result.activeDrawingUrl).toEqual(null);
      expect(result.activeDrawingSearches).toEqual([]);

      result = autocountReducer(state, loadSearchesSuccess({ drawingUrl: null, searchResults: [] }));

      expect(result.activeDrawingUrl).toEqual(null);
      expect(result.activeDrawingSearches).toEqual([]);
    });

    it('should keep selected subSearch if it exists in the loaded searches', () => {
      state.activeDrawingUrl = 'test-url';
      state.activeDrawingSearches = [
        {
          searchId: 'search-Id1',
          name: 'new search 1',
          matches: [],
          subSearches: [{ searchId: 'sub-search-Id1', name: 'sub search 1', matches: [] }],
        },
      ] as SearchResult[];
      state.selectedSearchId = 'sub-search-Id1';
      state.selectedMatches = [];

      const updatedSearches = [
        {
          searchId: 'search-Id1',
          name: 'new search 1',
          matches: [],
          subSearches: [{ searchId: 'sub-search-Id1', name: 'sub search 1', matches: [] }],
        },
      ] as SearchResult[];

      const result = autocountReducer(
        state,
        loadSearchesSuccess({
          drawingUrl: 'test-url',
          searchResults: updatedSearches,
        })
      );

      expect(result.selectedSearchId).toEqual('sub-search-Id1');
    });

    it('should reset selected subSearch if it does not exist in the loaded searches', () => {
      state.activeDrawingUrl = 'test-url';
      state.activeDrawingSearches = [
        {
          searchId: 'search-Id1',
          name: 'new search 1',
          matches: [],
          subSearches: [{ searchId: 'sub-search-Id1', name: 'sub search 1', matches: [] }],
        },
      ] as SearchResult[];
      state.selectedSearchId = 'sub-search-Id1';
      state.selectedMatches = [];

      const updatedSearches = [
        {
          searchId: 'search-Id1',
          name: 'new search 1',
          matches: [],
          subSearches: [],
        },
      ] as SearchResult[];

      const result = autocountReducer(
        state,
        loadSearchesSuccess({
          drawingUrl: 'test-url',
          searchResults: updatedSearches,
        })
      );

      expect(result.selectedSearchId).toEqual(null);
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
        selectedMatches: [],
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
        selectedMatches: [],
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

  describe('on drawAndSaveSearchResults', () => {
    it('should optimistically mark the drawn matches as counted so that they are removed from UI and primary search is selected', () => {
      const state = {
        activeDrawingSearches: [
          {
            searchId: 'search-Id1',
            matches: [
              { className: 'match1', counted: false },
              { className: 'match2', counted: false },
              { className: 'match3', counted: false },
              { className: 'match4', counted: true },
            ],
            subSearches: [{ searchId: 'sub-search-Id1', matches: [{ className: 'match1', counted: false }] }],
          },
        ],
        selectedSearchId: 'search-Id1',
      } as AutocountState;

      const result = autocountReducer(
        state,
        drawAndSaveSearchResults({
          resultsToDraw: {
            searchId: 'search-Id1',
            matches: [
              { className: 'match1', counted: false },
              { className: 'match3', counted: false },
            ] as MatchExtended[],
            addingMissedSymbols: false,
          },
        })
      );

      expect(result.activeDrawingSearches).toEqual([
        {
          searchId: 'search-Id1',
          matches: [
            { className: 'match1', counted: true },
            { className: 'match2', counted: false },
            { className: 'match3', counted: true },
            { className: 'match4', counted: true },
          ],
          subSearches: [{ searchId: 'sub-search-Id1', matches: [{ className: 'match1', counted: false }] }],
        },
      ] as SearchResult[]);
    });

    it('should optimistically mark the drawn matches as counted so that they are removed from UI and secondary search is selected', () => {
      const state = {
        activeDrawingSearches: [
          {
            searchId: 'search-Id1',
            matches: [
              { className: 'match1', counted: false },
              { className: 'match2', counted: false },
            ],
            subSearches: [
              {
                searchId: 'sub-search-Id1',
                matches: [
                  { className: 'match1', counted: false },
                  { className: 'match2', counted: false },
                  { className: 'match3', counted: true },
                  { className: 'match4', counted: false },
                ],
              },
            ],
          },
        ],
        selectedSearchId: 'sub-search-Id1',
      } as AutocountState;

      const result = autocountReducer(
        state,
        drawAndSaveSearchResults({
          resultsToDraw: {
            searchId: 'sub-search-Id1',
            matches: [
              { className: 'match1', counted: false },
              { className: 'match4', counted: false },
            ] as MatchExtended[],
            addingMissedSymbols: false,
          },
        })
      );

      expect(result.activeDrawingSearches).toEqual([
        {
          searchId: 'search-Id1',
          matches: [
            { className: 'match1', counted: false },
            { className: 'match2', counted: false },
          ],
          subSearches: [
            {
              searchId: 'sub-search-Id1',
              matches: [
                { className: 'match1', counted: true },
                { className: 'match2', counted: false },
                { className: 'match3', counted: true },
                { className: 'match4', counted: true },
              ],
            },
          ],
        },
      ] as SearchResult[]);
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
    it('should set selected search id and reset selectedMatch if searchId was changed', () => {
      const selectedMatches: MatchSelection[] = [
        {
          searchId: 'search-Id1',
          className: 'match1',
          selected: false,
        },
      ];
      const state = {
        activeDrawingSearches: [
          { searchId: 'search-Id1', matches: [{ className: 'match1' }] },
          { searchId: 'search-Id2', matches: [{ className: 'match1' }] },
        ] as SearchResult[],
        selectedSearchId: 'search-Id1',
        selectedMatches: selectedMatches,
      } as AutocountState;

      const result = autocountReducer(state, setSelectedSearchId('search-Id2'));

      expect(result.selectedSearchId).toEqual('search-Id2');
      expect(result.selectedMatches).toEqual([]);
    });

    it('should set selected search id with subSearch id when subSearch is found', () => {
      const selectedMatches: MatchSelection[] = [
        {
          searchId: 'search-Id1',
          className: 'match1',
          selected: false,
        },
      ];
      const state = {
        activeDrawingSearches: [
          { searchId: 'search-Id1', matches: [{ className: 'match1' }], subSearches: [{ searchId: 'sub-search-Id1' }] },
          { searchId: 'search-Id2', matches: [{ className: 'match2' }], subSearches: [{ searchId: 'sub-search-Id2' }] },
        ] as SearchResult[],
        selectedSearchId: 'search-Id1',
        selectedMatches: selectedMatches,
      } as AutocountState;

      const result = autocountReducer(state, setSelectedSearchId('sub-search-Id1'));

      expect(result.selectedSearchId).toEqual('sub-search-Id1');
      expect(result.selectedMatches).toEqual([]);
    });

    it('should set selected search id and keep selectedMatch if searchId was not changed', () => {
      const selectedMatches: MatchSelection[] = [
        {
          searchId: 'search-Id1',
          className: 'match1',
          selected: false,
        },
      ];
      const state = {
        activeDrawingSearches: [
          { searchId: 'search-Id1', matches: [{ className: 'match1' }] },
          { searchId: 'search-Id2', matches: [{ className: 'match1' }] },
        ] as SearchResult[],
        selectedSearchId: 'search-Id1',
        selectedMatches: selectedMatches,
      } as AutocountState;

      const result = autocountReducer(state, setSelectedSearchId('search-Id1'));

      expect(result.selectedSearchId).toEqual('search-Id1');
      expect(result.selectedMatches).toEqual(state.selectedMatches);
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
    it('should filter activeDrawingSearches matches and selectedMatches', () => {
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
        selectedSearchId: 'search-Id1',
        selectedMatches: [
          { className: 'match1', searchId: 'search-Id1', selected: true },
          { className: 'match2', searchId: 'search-Id1', selected: true },
          { className: 'match3', searchId: 'search-Id1', selected: false },
        ],
      } as AutocountState;

      const result = autocountReducer(state, deletePatternSearchMatches('search-Id1', ['match2']));

      expect(result).toEqual({
        activeDrawingSearches: [
          {
            searchId: 'search-Id1',
            name: 'new search 1',
            matches: [
              { className: 'match1', selected: true } as MatchExtended,
              { className: 'match3', selected: false } as MatchExtended,
            ],
          },
          {
            searchId: 'search-Id2',
            name: 'new search 2',
            matches: [{ className: 'match1' }, { className: 'match2' }, { className: 'match3' }],
          },
        ],
        selectedSearchId: 'search-Id1',
        selectedMatches: [
          { className: 'match1', searchId: 'search-Id1', selected: true },
          { className: 'match3', searchId: 'search-Id1', selected: false },
        ],
      } as AutocountState);
    });

    it('should not filter activeDrawingSearches matches or selectedMatches if the search is not the active search', () => {
      const state = {
        activeDrawingSearches: [
          {
            searchId: 'search-Id1',
            name: 'new search 1',
            matches: [
              { className: 'match1', selected: true },
              { className: 'match2', selected: true },
              { className: 'match3', selected: false },
            ],
          },
          {
            searchId: 'search-Id2',
            name: 'new search 2',
            matches: [{ className: 'match1' }, { className: 'match2' }, { className: 'match3' }],
          },
        ],
        selectedSearchId: 'search-Id1',
        selectedMatches: [
          { className: 'match1', searchId: 'search-Id1', selected: true },
          { className: 'match2', searchId: 'search-Id1', selected: true },
          { className: 'match3', searchId: 'search-Id1', selected: false },
        ],
      } as AutocountState;

      const result = autocountReducer(state, deletePatternSearchMatches('search-Id3', ['match2']));

      expect(result).toEqual({
        activeDrawingSearches: [
          {
            searchId: 'search-Id1',
            name: 'new search 1',
            matches: [
              { className: 'match1', selected: true },
              { className: 'match2', selected: true },
              { className: 'match3', selected: false },
            ],
          },
          {
            searchId: 'search-Id2',
            name: 'new search 2',
            matches: [{ className: 'match1' }, { className: 'match2' }, { className: 'match3' }],
          },
        ],
        selectedSearchId: 'search-Id1',
        selectedMatches: [
          { className: 'match1', searchId: 'search-Id1', selected: true },
          { className: 'match2', searchId: 'search-Id1', selected: true },
          { className: 'match3', searchId: 'search-Id1', selected: false },
        ],
      } as AutocountState);
    });

    it('should not change selectedMatches if no search was selected', () => {
      const state = {
        activeDrawingSearches: [
          {
            searchId: 'search-Id1',
            name: 'new search 1',
            matches: [{ className: 'match1' }, { className: 'match2' }, { className: 'match3' }],
          },
        ],
        selectedSearchId: null,
        selectedMatches: [],
      } as AutocountState;

      const result = autocountReducer(state, deletePatternSearchMatches('search-Id1', ['match2']));

      expect(result).toEqual({
        activeDrawingSearches: [
          {
            searchId: 'search-Id1',
            name: 'new search 1',
            matches: [{ className: 'match1' }, { className: 'match3' }],
          },
        ],
        selectedSearchId: null,
        selectedMatches: [],
      } as AutocountState);
    });
  });

  describe('on updateSelectedMatches', () => {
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

    it('should update selected for MatchSelection found in state', () => {
      const selectedMatches: MatchSelection[] = [
        {
          searchId: 'search-Id1',
          className: 'match1',
          selected: true,
        },
      ];
      const result = autocountReducer(state, updateSelectedMatches({ selectedMatches }));

      expect(result.selectedMatches).not.toEqual(state.selectedMatches);
      expect(result.selectedMatches[0]).toEqual({
        searchId: 'search-Id1',
        className: 'match1',
        selected: true,
      } as MatchSelection);
    });

    it('should update list of SelectedMatches when not found in state', () => {
      const selectedMatches: MatchSelection[] = [{ searchId: 'search-Id1', className: 'match2', selected: true }];
      const result = autocountReducer(state, updateSelectedMatches({ selectedMatches }));

      expect(result.selectedMatches.length).toEqual(2);
      expect(result.selectedMatches[1]).toEqual({
        searchId: 'search-Id1',
        className: 'match2',
        selected: true,
      });
    });
  });

  describe('on reviewOnDrawing', () => {
    it('should set context to ReviewingOnDrawing', () => {
      const state = {
        activeContext: { type: AutocountContextType.ReviewingInGrid },
        lastReviewContextType: AutocountContextType.ReviewingInGrid,
      } as AutocountState;

      const result = autocountReducer(state, reviewOnDrawing());

      expect(result.activeContext.type).toEqual(AutocountContextType.ReviewingOnDrawing);
      expect(result.lastReviewContextType).toEqual(AutocountContextType.ReviewingOnDrawing);
    });
  });

  describe('on reviewInGrid', () => {
    it('should set context to ReviewingInGrid', () => {
      const state = {
        activeContext: { type: AutocountContextType.ReviewingOnDrawing },
        lastReviewContextType: AutocountContextType.ReviewingOnDrawing,
      } as AutocountState;

      const result = autocountReducer(state, reviewInGrid());

      expect(result.activeContext.type).toEqual(AutocountContextType.ReviewingInGrid);
      expect(result.lastReviewContextType).toEqual(AutocountContextType.ReviewingInGrid);
    });
  });

  describe('on review', () => {
    [AutocountContextType.ReviewingInGrid, AutocountContextType.ReviewingOnDrawing].forEach((lastReviewContextType) => {
      it('should set context to last review context type', () => {
        const state = {
          activeContext: { type: AutocountContextType.ListingResults },
          lastReviewContextType: lastReviewContextType,
        } as AutocountState;

        const result = autocountReducer(state, review());

        expect(result.activeContext.type).toEqual(lastReviewContextType);
      });
    });
  });

  describe('on updateCountsSuccess', () => {
    let state: AutocountState;
    let updateCountedResult: SearchResult[];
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

    it('should do nothing if searchResults is not defined', () => {
      const result = autocountReducer(state, updateCountsSuccess({ searchResults: null }));
      expect(result).toEqual({ ...state, isCountedUpdated: true });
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

  describe('on patchSearchSuccess', () => {
    let state: AutocountState;
    beforeEach(() => {
      state = {
        activeDrawingSearches: [
          {
            searchId: 'searchId1',
            layerId: 'layerId1',
            styleId: 'styleId1',
          },
          {
            searchId: 'searchId2',
            layerId: 'layerId2',
            styleId: 'styleId2',
          },
        ],
      } as AutocountState;
    });

    it('should update properties on main search if it exist in state', () => {
      const searchId = 'searchId1';
      const updatedSearch = {
        searchId,
        layerId: 'new-layerId',
        styleId: 'new-styleId',
        matches: [{ counted: true }, { counted: false }],
      } as SearchResult;

      const result = autocountReducer(state, patchSearchSuccess({ updatedSearch }));

      expect(result.activeDrawingSearches[0]).toEqual({
        searchId: 'searchId1',
        layerId: 'new-layerId',
        styleId: 'new-styleId',
        matches: [{ counted: true }, { counted: false }],
        totalCounted: 1,
      } as SearchResult);
      expect(result.activeDrawingSearches[1]).toEqual({
        searchId: 'searchId2',
        layerId: 'layerId2',
        styleId: 'styleId2',
      } as SearchResult);
    });

    it('should not update properties on main search if it does not exist in state', () => {
      const searchId = 'searchId3';
      const updatedSearch = {
        searchId,
        layerId: 'new-layerId',
        styleId: 'new-styleId',
        matches: [{ counted: true }, { counted: false }],
      } as SearchResult;

      const result = autocountReducer(state, patchSearchSuccess({ updatedSearch }));

      expect(result.activeDrawingSearches[0]).toEqual({
        searchId: 'searchId1',
        layerId: 'layerId1',
        styleId: 'styleId1',
      } as SearchResult);
      expect(result.activeDrawingSearches[1]).toEqual({
        searchId: 'searchId2',
        layerId: 'layerId2',
        styleId: 'styleId2',
      } as SearchResult);
    });
  });

  describe('on patchSubSearchSuccess', () => {
    let state: AutocountState;
    beforeEach(() => {
      state = {
        activeDrawingSearches: [
          {
            searchId: 'searchId1',
            subSearches: [
              {
                searchId: 'subSearch1_Id_1',
                layerId: 'subSearch1-layerId_1',
                styleId: 'subSearch1-styleId_1',
              },
              {
                searchId: 'subSearch1_Id_2',
                layerId: 'subSearch1-layerId_2',
                styleId: 'subSearch1-styleId_2',
              },
            ],
          },
          {
            searchId: 'searchId2',
            subSearches: [
              {
                searchId: 'subSearch2_Id_1',
                layerId: 'subSearch2-layerId_1',
                styleId: 'subSearch2-styleId_1',
              },
            ],
          },
        ],
      } as AutocountState;
    });

    it('should update LayerId and StyleId on sub-search if it exist in state', () => {
      const subSearchId = 'subSearch1_Id_2';
      const updatedSubSearch = {
        searchId: subSearchId,
        layerId: 'new-layerId',
        styleId: 'new-styleId',
        matches: [{ counted: true }, { counted: false }],
      } as SearchResult;

      const result = autocountReducer(state, patchSubSearchSuccess({ updatedSubSearch }));
      expect(result.activeDrawingSearches[0].subSearches[1]).toEqual({
        searchId: subSearchId,
        layerId: updatedSubSearch.layerId,
        styleId: updatedSubSearch.styleId,
        matches: [{ counted: true }, { counted: false }],
        totalCounted: 1,
      } as SearchResult);
      // not changed
      expect(result.activeDrawingSearches[0].subSearches[0]).toEqual({
        searchId: 'subSearch1_Id_1',
        layerId: 'subSearch1-layerId_1',
        styleId: 'subSearch1-styleId_1',
      } as SearchResult);
      expect(result.activeDrawingSearches[1].subSearches[0]).toEqual({
        searchId: 'subSearch2_Id_1',
        layerId: 'subSearch2-layerId_1',
        styleId: 'subSearch2-styleId_1',
      } as SearchResult);
    });

    it('should not update LayerId and StyleId on sub-search if it does not exist in state', () => {
      const subSearchId = 'subSearch3_Id_1';
      const updatedSubSearch = {
        searchId: subSearchId,
        layerId: 'new-layerId',
        styleId: 'new-styleId',
        matches: [{ counted: true }, { counted: false }],
      } as SearchResult;

      const result = autocountReducer(state, patchSubSearchSuccess({ updatedSubSearch }));
      expect(result.activeDrawingSearches[0].subSearches[0]).toEqual({
        searchId: 'subSearch1_Id_1',
        layerId: 'subSearch1-layerId_1',
        styleId: 'subSearch1-styleId_1',
      } as SearchResult);
      expect(result.activeDrawingSearches[0].subSearches[1]).toEqual({
        searchId: 'subSearch1_Id_2',
        layerId: 'subSearch1-layerId_2',
        styleId: 'subSearch1-styleId_2',
      } as SearchResult);
      expect(result.activeDrawingSearches[1].subSearches[0]).toEqual({
        searchId: 'subSearch2_Id_1',
        layerId: 'subSearch2-layerId_1',
        styleId: 'subSearch2-styleId_1',
      } as SearchResult);
    });
  });

  describe('on runAIForSelectedDrawingsSuccess', () => {
    it('should set pendingAIDetections list', () => {
      const state = {
        pendingAIDetections: [],
      } as AutocountState;

      const drawings: AIDetectionStatus[] = [
        {
          drawingUrl: 'drawingUrl1',
          symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
          otherCategories: [],
        },
        {
          drawingUrl: 'drawingUrl2',
          symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
          otherCategories: [],
        },
      ];

      const result = autocountReducer(state, runAIForSelectedDrawingsSuccess({ drawings }));
      expect(result.pendingAIDetections).toEqual(drawings);
    });

    it('should not add duplicate drawingsUrl to pendingAIDetections list', () => {
      const state = {
        pendingAIDetections: [
          {
            drawingUrl: 'drawingUrl1',
            symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
            otherCategories: [],
          },
        ],
      } as AutocountState;

      const drawings: AIDetectionStatus[] = [
        {
          drawingUrl: 'drawingUrl1',
          symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
          otherCategories: [],
        },
      ];

      const result = autocountReducer(state, runAIForSelectedDrawingsSuccess({ drawings }));
      expect(result.pendingAIDetections).toEqual(drawings);
    });

    it('should add multiple drawingsUrl to pendingAIDetections list', () => {
      const state = {
        pendingAIDetections: [
          {
            drawingUrl: 'test-url1',
            symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
            otherCategories: [],
          },
        ],
      } as AutocountState;

      const result = autocountReducer(
        state,
        runAIForSelectedDrawingsSuccess({
          drawings: [
            {
              drawingUrl: 'test-url2',
              symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
              otherCategories: [],
            },
          ],
        })
      );

      expect(result.pendingAIDetections).toEqual([
        {
          drawingUrl: 'test-url1',
          symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
          otherCategories: [],
        },
        {
          drawingUrl: 'test-url2',
          symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
          otherCategories: [],
        },
      ]);
    });

    it('should update categories for the same drawingUrl', () => {
      const state = {
        pendingAIDetections: [
          {
            drawingUrl: 'drawingUrl1',
            symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
            otherCategories: [],
          },
        ],
      } as AutocountState;

      const drawings: AIDetectionStatus[] = [
        {
          drawingUrl: 'drawingUrl1',
          symbolCategories: [PatternSymbolCategory.OutletsAndReceptacles, PatternSymbolCategory.LightingFixtures],
          otherCategories: [],
        },
      ];

      const result = autocountReducer(state, runAIForSelectedDrawingsSuccess({ drawings }));
      expect(result.pendingAIDetections).toEqual([
        {
          drawingUrl: 'drawingUrl1',
          symbolCategories: [
            PatternSymbolCategory.Communications,
            PatternSymbolCategory.FireAlarm,
            PatternSymbolCategory.OutletsAndReceptacles,
            PatternSymbolCategory.LightingFixtures,
          ],
          otherCategories: [],
        },
      ]);
    });

    it('should update categories to include the schedule item keys', () => {
      const state = {
        pendingAIDetections: [
          {
            drawingUrl: 'drawingUrl1',
            symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
            otherCategories: ['A2'],
          },
        ],
      } as AutocountState;

      const drawings: AIDetectionStatus[] = [
        {
          drawingUrl: 'drawingUrl1',
          symbolCategories: [PatternSymbolCategory.LightingFixtures, PatternSymbolCategory.OutletsAndReceptacles],
          otherCategories: ['A1', 'A2'],
        },
      ];

      const result = autocountReducer(state, runAIForSelectedDrawingsSuccess({ drawings }));
      expect(result.pendingAIDetections).toEqual([
        {
          drawingUrl: 'drawingUrl1',
          symbolCategories: [
            PatternSymbolCategory.Communications,
            PatternSymbolCategory.FireAlarm,
            PatternSymbolCategory.LightingFixtures,
            PatternSymbolCategory.OutletsAndReceptacles,
          ],
          otherCategories: ['A2', 'A1'],
        },
      ]);
    });
  });

  describe('on loadDoneAIDetectionsForEstimateSuccess', () => {
    it('should set doneAIDetections list', () => {
      const state = {
        doneAIDetections: [],
        pendingAIDetections: [],
      } as AutocountState;

      const drawings: AIDetectionStatus[] = [
        {
          drawingUrl: 'drawingUrl1',
          symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
          otherCategories: [],
        },
        {
          drawingUrl: 'drawingUrl2',
          symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
          otherCategories: [],
        },
      ];

      const result = autocountReducer(state, loadDoneAIDetectionsForEstimateSuccess({ drawings }));
      expect(result.doneAIDetections).toEqual(drawings);
    });

    it('should not add duplicate drawingsUrl to doneAIDetections list', () => {
      const state = {
        doneAIDetections: [
          {
            drawingUrl: 'drawingUrl1',
            symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
            otherCategories: [],
          },
        ],
        pendingAIDetections: [],
      } as AutocountState;

      const drawings: AIDetectionStatus[] = [
        {
          drawingUrl: 'drawingUrl1',
          symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
          otherCategories: [],
        },
      ];

      const result = autocountReducer(state, loadDoneAIDetectionsForEstimateSuccess({ drawings }));
      expect(result.doneAIDetections).toEqual(drawings);
    });

    it('should remove item from pendingAIDetections list if match as drawingUrl and all categories', () => {
      const state = {
        doneAIDetections: [
          {
            drawingUrl: 'drawingUrl2',
            symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
            otherCategories: [],
          },
        ],
        pendingAIDetections: [
          {
            drawingUrl: 'drawingUrl1',
            symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
            otherCategories: ['A1'],
          },
        ],
      } as AutocountState;

      const drawings: AIDetectionStatus[] = [
        {
          drawingUrl: 'drawingUrl1',
          symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
          otherCategories: ['A1'],
        },
      ];

      const result = autocountReducer(state, loadDoneAIDetectionsForEstimateSuccess({ drawings }));
      expect(result.pendingAIDetections).toEqual([]);
      expect(result.doneAIDetections).toEqual(drawings);
    });

    it('should update item from pendingAIDetections list if match as drawingUrl but not all categories', () => {
      const state = {
        doneAIDetections: [
          {
            drawingUrl: 'drawingUrl2',
            symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
            otherCategories: [],
          },
        ],
        pendingAIDetections: [
          {
            drawingUrl: 'drawingUrl1',
            symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
            otherCategories: ['A1'],
          },
        ],
      } as AutocountState;

      const drawings: AIDetectionStatus[] = [
        {
          drawingUrl: 'drawingUrl1',
          symbolCategories: [PatternSymbolCategory.Communications],
          otherCategories: [],
        },
      ];

      const result = autocountReducer(state, loadDoneAIDetectionsForEstimateSuccess({ drawings }));
      expect(result.pendingAIDetections).toEqual([
        {
          drawingUrl: 'drawingUrl1',
          symbolCategories: [PatternSymbolCategory.FireAlarm],
          otherCategories: ['A1'],
        },
      ]);
      expect(result.doneAIDetections).toEqual([
        {
          drawingUrl: 'drawingUrl1',
          symbolCategories: [PatternSymbolCategory.Communications],
          otherCategories: [],
        },
      ]);
    });
  });

  describe('on toggleAddingMissedSymbols', () => {
    it('should change the activeContext to AddingMissingSymbols', () => {
      const state = {
        activeContext: { type: AutocountContextType.NotifyingAutomatedFound },
        activeDrawingSearches: [
          { searchId: 'search-id-1', name: 'search', matches: [{ className: 'c1', confidence: 0.99 }] },
        ] as SearchResult[],
        selectedSearchId: 'search-id-1',
      } as AutocountState;

      const result = autocountReducer(state, toggleAddingMissedSymbols());

      expect(result.activeContext.type).toEqual(AutocountContextType.AddingMissedSymbols);
    });

    it('should get the radius of the match with the highest confidence', () => {
      const state = {
        activeContext: { type: AutocountContextType.NotifyingAutomatedFound },
        activeDrawingSearches: [
          {
            searchId: 'search-id-1',
            name: 'search',
            matches: [
              { className: 'c1', confidence: 0.97, width: 10, height: 20 },
              { className: 'c1', confidence: 0.99, width: 12, height: 14 },
              { className: 'c1', confidence: 0.98, width: 15, height: 30 },
            ],
          },
        ] as SearchResult[],
        selectedSearchId: 'search-id-1',
      } as AutocountState;

      const result = autocountReducer(state, toggleAddingMissedSymbols());

      expect(result.activeContext).toEqual({ type: AutocountContextType.AddingMissedSymbols, radius: 14 });
    });

    it('should return undefined radius if no selected search is found', () => {
      const state = {
        activeContext: { type: AutocountContextType.NotifyingAutomatedFound },
        activeDrawingSearches: [
          {
            searchId: 'search-id-1',
            name: 'search',
            matches: [
              { className: 'c1', confidence: 0.97, width: 10, height: 20 },
              { className: 'c1', confidence: 0.99, width: 12, height: 14 },
              { className: 'c1', confidence: 0.98, width: 15, height: 30 },
            ],
          },
        ] as SearchResult[],
        selectedSearchId: 'search-id-2',
      } as AutocountState;

      const result = autocountReducer(state, toggleAddingMissedSymbols());

      expect(result.activeContext).toEqual({ type: AutocountContextType.AddingMissedSymbols, radius: undefined });
    });

    it('should change the context to ReviewOnDrawing if previous context is AddingMissingSymbols', () => {
      const state = {
        activeContext: { type: AutocountContextType.AddingMissedSymbols },
      } as AutocountState;

      const result = autocountReducer(state, toggleAddingMissedSymbols());

      expect(result.activeContext.type).toEqual(AutocountContextType.ReviewingOnDrawing);
    });
  });

  describe('on pendingMissedSymbolsChanged', () => {
    it('should set pendingMissedSymbolsData when a active search is found', () => {
      const search = {
        searchId: 'search-id-1',
        name: 'search',
        matches: [{ className: 'c1', confidence: 0.99, width: 10, height: 20 }],
      } as SearchResult;

      const state = {
        activeDrawingSearches: [search],
        selectedSearchId: 'search-id-1',
      } as AutocountState;

      const missedSymbols = [
        { x: 1, y: 2 },
        { x: 3, y: 4 },
      ] as PendingMissedSymbolsData['missedSymbols'];

      const result = autocountReducer(state, pendingMissedSymbolsChanged(missedSymbols));

      const pendingMissedSymbolsDataToCheck = {
        searchId: search.searchId,
        subSearchId: undefined,
        searchName: search.name,
        missedSymbols: missedSymbols,
        symbolWidth: search.matches[0].width,
        symbolHeight: search.matches[0].height,
      } as PendingMissedSymbolsData;

      expect(result.pendingMissedSymbolsData).toEqual(pendingMissedSymbolsDataToCheck);
    });

    it('should set pendingMissedSymbolsData when a active sub search is found', () => {
      const search = {
        searchId: 'search-id-1',
        name: 'search',
        subSearches: [
          { searchId: 'sub-search-id-1', name: 'sub search 1', matches: [{ className: 'c1', confidence: 0.99 }] },
        ],
      } as SearchResult;

      const state = {
        activeDrawingSearches: [search],
        selectedSearchId: 'sub-search-id-1',
      } as AutocountState;

      const missedSymbols = [
        { x: 1, y: 2 },
        { x: 3, y: 4 },
      ] as PendingMissedSymbolsData['missedSymbols'];

      const result = autocountReducer(state, pendingMissedSymbolsChanged(missedSymbols));

      const pendingMissedSymbolsDataToCheck = {
        searchId: search.searchId,
        subSearchId: 'sub-search-id-1',
        searchName: 'sub search 1',
        missedSymbols: missedSymbols,
        symbolWidth: search.subSearches[0].matches[0].width,
        symbolHeight: search.subSearches[0].matches[0].height,
      } as PendingMissedSymbolsData;

      expect(result.pendingMissedSymbolsData).toEqual(pendingMissedSymbolsDataToCheck);
    });

    it('should not set pendingMissedSymbolsData if no search is found', () => {
      const state = {
        activeDrawingSearches: [],
        selectedSearchId: 'search-id-1',
      } as AutocountState;

      const missedSymbols = [
        { x: 1, y: 2 },
        { x: 3, y: 4 },
      ] as PendingMissedSymbolsData['missedSymbols'];

      const result = autocountReducer(state, pendingMissedSymbolsChanged(missedSymbols));

      expect(result.pendingMissedSymbolsData).toBeUndefined();
    });
  });

  describe('on commitPendingMissedSymbols', () => {
    it('should update active search selectedMatches with missed symbols', () => {
      const search = {
        searchId: 'search-id-1',
        name: 'search',
        matches: [{ className: 'c1', confidence: 0.99, width: 10, height: 20 }],
      } as SearchResult;

      const missedSymbolsData = {
        searchId: search.searchId,
        searchName: search.name,
        missedSymbols: [
          { x: 1, y: 2 },
          { x: 3, y: 4 },
        ],
        symbolWidth: search.matches[0].width,
        symbolHeight: search.matches[0].height,
      } as PendingMissedSymbolsData;

      const addMatchesRequest = {
        matchesToAdd: [
          { className: 'c2missed', confidence: 1, width: 10, height: 20 },
          { className: 'c3missed', confidence: 1, width: 10, height: 20 },
          { className: 'c4missed', confidence: 1, width: 10, height: 20 },
        ],
      } as AddMatchesRequest;

      const state = {
        activeDrawingSearches: [search],
        selectedSearchId: 'search-id-1',
        selectedMatches: [{ className: 'c1', searchId: search.searchId, selected: true }],
        pendingMissedSymbolsData: missedSymbolsData,
      } as AutocountState;

      const result = autocountReducer(state, commitPendingMissedSymbols(missedSymbolsData, addMatchesRequest));

      expect(result.selectedMatches).toEqual([
        { searchId: search.searchId, className: 'c1', selected: true },
        { searchId: search.searchId, className: 'c2missed', selected: true },
        { searchId: search.searchId, className: 'c3missed', selected: true },
        { searchId: search.searchId, className: 'c4missed', selected: true },
      ]);
      expect(result.activeDrawingSearches[0].matches).toEqual([
        { className: 'c1', confidence: 0.99, width: 10, height: 20 },
        { className: 'c2missed', confidence: 1, width: 10, height: 20 },
        { className: 'c3missed', confidence: 1, width: 10, height: 20 },
        { className: 'c4missed', confidence: 1, width: 10, height: 20 },
      ] as Match[]);
      expect(result.pendingMissedSymbolsData).toBeUndefined();
    });

    it('should update active sub search selectedMatches with missed symbols', () => {
      const search = {
        searchId: 'search-id-1',
        name: 'search',
        subSearches: [
          {
            searchId: 'sub-search-id-1',
            name: 'sub search 1',
            matches: [{ className: 'c1', confidence: 0.99, height: 1, width: 2 }],
          },
        ],
      } as SearchResult;

      const missedSymbolsData = {
        searchId: search.searchId,
        subSearchId: 'sub-search-id-1',
        searchName: 'sub search 1',
        missedSymbols: [
          { x: 1, y: 2 },
          { x: 3, y: 4 },
        ],
        symbolWidth: search.subSearches[0].matches[0].width,
        symbolHeight: search.subSearches[0].matches[0].height,
      } as PendingMissedSymbolsData;

      const addMatchesRequest = {
        matchesToAdd: [
          { className: 'c2missed', confidence: 1, width: 10, height: 20 },
          { className: 'c3missed', confidence: 1, width: 10, height: 20 },
          { className: 'c4missed', confidence: 1, width: 10, height: 20 },
        ],
      } as AddMatchesRequest;

      const state = {
        activeDrawingSearches: [search],
        selectedSearchId: 'sub-search-id-1',
        selectedMatches: [{ className: 'c1', searchId: search.searchId, selected: true }],
        pendingMissedSymbolsData: missedSymbolsData,
      } as AutocountState;

      const result = autocountReducer(state, commitPendingMissedSymbols(missedSymbolsData, addMatchesRequest));

      expect(result.selectedMatches).toEqual([
        { searchId: search.searchId, className: 'c1', selected: true },
        { searchId: 'sub-search-id-1', className: 'c2missed', selected: true },
        { searchId: 'sub-search-id-1', className: 'c3missed', selected: true },
        { searchId: 'sub-search-id-1', className: 'c4missed', selected: true },
      ]);
      expect(result.activeDrawingSearches[0].subSearches[0].matches).toEqual([
        { className: 'c1', confidence: 0.99, width: 2, height: 1 },
        { className: 'c2missed', confidence: 1, width: 10, height: 20 },
        { className: 'c3missed', confidence: 1, width: 10, height: 20 },
        { className: 'c4missed', confidence: 1, width: 10, height: 20 },
      ] as Match[]);
      expect(result.pendingMissedSymbolsData).toBeUndefined();
    });

    it('should not update active search selectedMatches if no search is found', () => {
      const missedSymbolsData = {
        searchId: 'search-id-1',
        searchName: 'search',
        missedSymbols: [
          { x: 1, y: 2 },
          { x: 3, y: 4 },
        ],
        symbolWidth: 10,
        symbolHeight: 20,
      } as PendingMissedSymbolsData;

      const addMatchesRequest = {
        matchesToAdd: [
          { className: 'c2missed', confidence: 1, width: 10, height: 20 },
          { className: 'c3missed', confidence: 1, width: 10, height: 20 },
          { className: 'c4missed', confidence: 1, width: 10, height: 20 },
        ],
      } as AddMatchesRequest;

      const state = {
        activeDrawingSearches: [],
        selectedSearchId: 'search-id-1',
        selectedMatches: [],
        pendingMissedSymbolsData: missedSymbolsData,
      } as AutocountState;

      const result = autocountReducer(state, commitPendingMissedSymbols(missedSymbolsData, addMatchesRequest));

      expect(result.selectedMatches).toEqual([
        { searchId: 'search-id-1', className: 'c2missed', selected: true },
        { searchId: 'search-id-1', className: 'c3missed', selected: true },
        { searchId: 'search-id-1', className: 'c4missed', selected: true },
      ]);
      expect(result.activeDrawingSearches).toEqual([]);
      expect(result.pendingMissedSymbolsData).toBeUndefined();
    });
  });

  describe('on loadAISymbolsSuccess', () => {
    it('should update AI symbols', () => {
      const state = {
        AISymbols: [],
      } as AutocountState;

      const symbols: AISymbol[] = [
        { id: '1', name: 'symbol1', category: PatternSymbolCategory.Communications, iconUrl: 'iconUrl1' },
        { id: '2', name: 'symbol2', category: PatternSymbolCategory.Communications, iconUrl: 'iconUrl2' },
        { id: '3', name: 'symbol3', category: PatternSymbolCategory.OutletsAndReceptacles, iconUrl: 'iconUrl3' },
        { id: '4', name: 'symbol4', category: PatternSymbolCategory.OutletsAndReceptacles, iconUrl: 'iconUrl4' },
      ];

      const result = autocountReducer(state, loadAISymbolsSuccess({ aiSymbols: symbols }));

      expect(result.AISymbols).toEqual(symbols);
    });
  });

  describe('on deleteAISymbolsSuccess', () => {
    it('should delete AI symbols', () => {
      const state = {
        AISymbols: [
          { id: '1', name: 'symbol1', category: PatternSymbolCategory.Communications, iconUrl: 'iconUrl1' },
          { id: '2', name: 'symbol2', category: PatternSymbolCategory.Communications, iconUrl: 'iconUrl2' },
          { id: '3', name: 'symbol3', category: PatternSymbolCategory.OutletsAndReceptacles, iconUrl: 'iconUrl3' },
          { id: '4', name: 'symbol4', category: PatternSymbolCategory.OutletsAndReceptacles, iconUrl: 'iconUrl4' },
        ],
      } as AutocountState;

      const result = autocountReducer(state, deleteAISymbolsSuccess({ symbolIds: ['2', '3'] }));

      expect(result.AISymbols).toEqual([
        { id: '1', name: 'symbol1', category: PatternSymbolCategory.Communications, iconUrl: 'iconUrl1' },
        { id: '4', name: 'symbol4', category: PatternSymbolCategory.OutletsAndReceptacles, iconUrl: 'iconUrl4' },
      ]);
    });

    it('should do nothing if symbolIds is empty', () => {
      const state = {
        AISymbols: [
          { id: '1', name: 'symbol1', category: PatternSymbolCategory.Communications, iconUrl: 'iconUrl1' },
          { id: '2', name: 'symbol2', category: PatternSymbolCategory.Communications, iconUrl: 'iconUrl2' },
        ],
      } as AutocountState;

      const result = autocountReducer(state, deleteAISymbolsSuccess({ symbolIds: [] }));

      expect(result.AISymbols).toEqual(state.AISymbols);
    });

    it('should do nothing if symbolIds does not match any existing symbol', () => {
      const state = {
        AISymbols: [
          { id: '1', name: 'symbol1', category: PatternSymbolCategory.Communications, iconUrl: 'iconUrl1' },
          { id: '2', name: 'symbol2', category: PatternSymbolCategory.Communications, iconUrl: 'iconUrl2' },
        ],
      } as AutocountState;

      const result = autocountReducer(state, deleteAISymbolsSuccess({ symbolIds: ['3', '4'] }));

      expect(result.AISymbols).toEqual(state.AISymbols);
    });
  });

  describe('on patchAISymbolsSuccess', () => {
    it('should patch matching AI symbols by id', () => {
      const state = {
        AISymbols: [
          { id: '1', name: 'symbol1', category: PatternSymbolCategory.Communications, iconUrl: 'iconUrl1' },
          { id: '2', name: 'symbol2', category: PatternSymbolCategory.Communications, iconUrl: 'iconUrl2' },
        ],
      } as AutocountState;

      const updatedAISymbols: AISymbol[] = [
        { id: '2', name: 'updatedSymbol2', category: PatternSymbolCategory.FireAlarm, iconUrl: 'updatedIconUrl2' },
      ];

      const result = autocountReducer(state, patchAISymbolsSuccess({ updatedAISymbols }));

      expect(result.AISymbols).toEqual([
        { id: '1', name: 'symbol1', category: PatternSymbolCategory.Communications, iconUrl: 'iconUrl1' },
        { id: '2', name: 'updatedSymbol2', category: PatternSymbolCategory.FireAlarm, iconUrl: 'updatedIconUrl2' },
      ]);
    });

    it('should keep AI symbols unchanged when no ids match', () => {
      const state = {
        AISymbols: [{ id: '1', name: 'symbol1', category: PatternSymbolCategory.Communications, iconUrl: 'iconUrl1' }],
      } as AutocountState;

      const updatedAISymbols: AISymbol[] = [
        { id: '2', name: 'updatedSymbol2', category: PatternSymbolCategory.FireAlarm, iconUrl: 'updatedIconUrl2' },
      ];

      const result = autocountReducer(state, patchAISymbolsSuccess({ updatedAISymbols }));

      expect(result.AISymbols).toEqual(state.AISymbols);
    });
  });

  describe('on loadAISymbolCategoriesSuccess', () => {
    it('should update AI symbol categories', () => {
      const state = {
        AISymbolCategories: [],
      } as AutocountState;

      const categories: PatternSymbolCategory[] = [
        PatternSymbolCategory.Communications,
        PatternSymbolCategory.OutletsAndReceptacles,
        PatternSymbolCategory.LightingFixtures,
        PatternSymbolCategory.FireAlarm,
      ];

      const result = autocountReducer(state, loadAISymbolCategoriesSuccess({ aiSymbolCategories: categories }));

      expect(result.AISymbolCategories).toEqual(categories);
    });
  });
});
