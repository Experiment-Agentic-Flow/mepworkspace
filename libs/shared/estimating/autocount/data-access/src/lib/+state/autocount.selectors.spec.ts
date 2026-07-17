import {
  AIDetectionStatus,
  AISymbol,
  AutocountContext,
  AutocountContextType,
  MatchExtended,
  MatchSelection,
  PatternSymbolCategory,
  PendingMissedSymbolsData,
  ResultsToDraw,
  SearchResult,
} from '@hcworkspace/shared/estimating/autocount/model';
import { cloneDeep } from 'lodash';
import { AUTOCOUNT_FEATURE_KEY, AutocountPartialState, initialState } from './autocount.reducer';
import {
  areAllUncountedMatchesSelected,
  getActiveContextRequiresCanvas,
  getActiveDrawingSearches,
  getActiveDrawingUrl,
  getAISymbolCategories,
  getAISymbols,
  getDoneAIDetections,
  getExtendedMatches,
  getMatchSelections,
  getPendingAIDetections,
  getPendingMissedSymbolsData,
  getRemainingSelectionCount,
  getResultsToReviewOnDrawing,
  getSelectedSearch,
  getSelectedSearchId,
  getStyleAndLayerIdDraft,
  getSelectedUncountedMatchesSelectedCount,
  getUncountedMatches,
  isAnyUncountedMatchSelected,
  isCountedUpdated,
  isTranslationLoaded,
} from './autocount.selectors';

describe('Autocount Selectors', () => {
  let state: AutocountPartialState;

  beforeEach(() => {
    state = {
      autocount: cloneDeep(initialState),
    };
  });

  describe('getActiveDrawingSearches', () => {
    it('should return activeDrawingSearches', () => {
      const activeDrawingSearches: SearchResult[] = [
        { name: 'test1' } as SearchResult,
        { name: 'test2' } as SearchResult,
      ];
      state[AUTOCOUNT_FEATURE_KEY].activeDrawingSearches = activeDrawingSearches;

      const result = getActiveDrawingSearches(state);

      expect(result).toEqual(activeDrawingSearches);
    });
  });

  describe('getActiveDrawingUrl', () => {
    it('should return activeDrawingUrl', () => {
      const drawingUrl = 'drawingUrl';

      state[AUTOCOUNT_FEATURE_KEY].activeDrawingUrl = drawingUrl;

      const result = getActiveDrawingUrl(state);

      expect(result).toEqual(drawingUrl);
    });
  });

  describe('getSelectedSearchId', () => {
    it('should return selectedSearchId', () => {
      const searchId = 'searchId';

      state[AUTOCOUNT_FEATURE_KEY].selectedSearchId = searchId;

      const result = getSelectedSearchId(state);

      expect(result).toEqual(searchId);
    });
  });

  describe('getStyleAndLayerIdDraft', () => {
    it('should return the temporary style and layer draft for the selected search', () => {
      state[AUTOCOUNT_FEATURE_KEY].selectedSearchId = 'search-id';
      state[AUTOCOUNT_FEATURE_KEY].reviewDrafts = {
        'search-id': { styleId: 'style-id', layerId: 'layer-id' },
      };

      const result = getStyleAndLayerIdDraft(state);

      expect(result).toEqual({
        styleId: 'style-id',
        layerId: 'layer-id',
      });
    });

    it('should return null values when no search is selected', () => {
      const result = getStyleAndLayerIdDraft(state);

      expect(result).toEqual({
        styleId: null,
        layerId: null,
      });
    });

    it('should return null values when the selected search has no draft', () => {
      state[AUTOCOUNT_FEATURE_KEY].selectedSearchId = 'search-id';

      const result = getStyleAndLayerIdDraft(state);

      expect(result).toEqual({
        styleId: null,
        layerId: null,
      });
    });
  });

  describe('isTranslationLoaded', () => {
    it('should return isTranslationLoaded', () => {
      state[AUTOCOUNT_FEATURE_KEY].isTranslationLoaded = true;

      const result = isTranslationLoaded(state);

      expect(result).toEqual(true);
    });
  });

  describe('getSelectedSearch', () => {
    it('should return primary search as selected search', () => {
      const selectedSearch = {
        searchId: 'primary-search-id',
        name: 'search-name',
      } as SearchResult;

      state[AUTOCOUNT_FEATURE_KEY].activeDrawingSearches = [selectedSearch];
      state[AUTOCOUNT_FEATURE_KEY].selectedSearchId = selectedSearch.searchId;

      const result = getSelectedSearch(state);

      expect(result).toBe(selectedSearch);
    });

    it('should return secondary search as selected search', () => {
      const selectedSearch = {
        searchId: 'primary-search-id',
        subSearches: [{ searchId: 'secondary-search-id' }] as SearchResult[],
        name: 'search-name',
      } as SearchResult;

      state[AUTOCOUNT_FEATURE_KEY].activeDrawingSearches = [selectedSearch];
      state[AUTOCOUNT_FEATURE_KEY].selectedSearchId = 'secondary-search-id';

      const result = getSelectedSearch(state);

      expect(result).toBe(selectedSearch.subSearches[0]);
    });

    it('should return empty object when no active searches are present', () => {
      const result = getSelectedSearch(state);

      expect(result).toBe(undefined);
    });
  });

  describe('isCountedUpdated', () => {
    it('should return isCountedUpdated', () => {
      state[AUTOCOUNT_FEATURE_KEY].isCountedUpdated = true;

      const result = isCountedUpdated(state);

      expect(result).toEqual(true);
    });
  });

  describe('getMatchSelections', () => {
    it('should return getMatchSelections', () => {
      const selectedMatches = [
        {
          searchId: 'search-Id1',
          className: 'match1',
          selected: false,
        },
        {
          searchId: 'search-Id2',
          className: 'match2',
          selected: false,
        },
      ] as MatchSelection[];

      state[AUTOCOUNT_FEATURE_KEY].selectedMatches = selectedMatches;

      const result = getMatchSelections(state);

      expect(result).toEqual(selectedMatches);
    });
  });

  describe('getExtendedMatches', () => {
    it('should return extended matches', () => {
      const selectedSearch = {
        searchId: 'search-id',
        matches: [
          {
            className: 'match1',
          },
          {
            className: 'match2',
          },
          {
            className: 'match3',
          },
        ],
      } as SearchResult;
      const selectedMatches = [
        {
          searchId: 'search-id',
          className: 'match1',
          selected: false,
        },
        {
          searchId: 'search-id',
          className: 'match3',
          selected: true,
        },
      ] as MatchSelection[];

      state[AUTOCOUNT_FEATURE_KEY].selectedMatches = selectedMatches;
      state[AUTOCOUNT_FEATURE_KEY].activeDrawingSearches = [selectedSearch];
      state[AUTOCOUNT_FEATURE_KEY].selectedSearchId = 'search-id';

      const result = getExtendedMatches(state);

      expect(result).toEqual([
        {
          className: 'match1',
          selected: false,
        } as MatchExtended,
        {
          className: 'match2',
          selected: false,
        } as MatchExtended,
        {
          className: 'match3',
          selected: true,
        } as MatchExtended,
      ] as MatchExtended[]);
    });

    it('should return empty array when do not have selected search', () => {
      const selectedSearch = {
        searchId: 'search-id',
        matches: [
          {
            className: 'match1',
          },
          {
            className: 'match2',
          },
        ],
        subSearches: [] as SearchResult[],
      } as SearchResult;
      const selectedMatches = [
        {
          searchId: 'search-id',
          className: 'match1',
          selected: false,
        },
        {
          searchId: 'search-id',
          className: 'match2',
          selected: false,
        },
      ] as MatchSelection[];

      state[AUTOCOUNT_FEATURE_KEY].selectedSearchId = undefined;
      state[AUTOCOUNT_FEATURE_KEY].selectedMatches = selectedMatches;
      state[AUTOCOUNT_FEATURE_KEY].activeDrawingSearches = [selectedSearch];

      const result = getExtendedMatches(state);

      expect(result).toEqual([]);
    });
  });

  describe('getUncountedMatches', () => {
    it('should return the uncounted matches sorted by confidence', () => {
      const selectedSearch = {
        searchId: 'search-id',
        matches: [
          {
            className: 'match1',
            counted: false,
            confidence: 0.5,
          },
          {
            className: 'match2',
            counted: false,
            confidence: 0.8,
          },
          {
            className: 'match3',
            counted: true,
            confidence: 0.9,
          },
          {
            className: 'match4',
            counted: false,
            confidence: 0.8,
          },
        ],
      } as SearchResult;

      state[AUTOCOUNT_FEATURE_KEY].activeDrawingSearches = [selectedSearch];
      state[AUTOCOUNT_FEATURE_KEY].selectedSearchId = 'search-id';

      const result = getUncountedMatches(state);

      expect(result).toEqual([
        {
          className: 'match2',
          counted: false,
          confidence: 0.8,
          selected: false,
        } as MatchExtended,
        {
          className: 'match4',
          counted: false,
          confidence: 0.8,
          selected: false,
        } as MatchExtended,
        {
          className: 'match1',
          counted: false,
          confidence: 0.5,
          selected: false,
        } as MatchExtended,
      ] as MatchExtended[]);
    });
  });

  describe('getRemainingSelectionCount', () => {
    it('should return the remaining number of uncounted matches', () => {
      const selectedSearch = {
        searchId: 'search-id',
        matches: [
          {
            className: 'match1',
            counted: false,
            confidence: 0.8,
          },
          {
            className: 'match2',
            counted: false,
            confidence: 0.5,
          },
          {
            className: 'match3',
            counted: true,
            confidence: 0.9,
          },
        ],
      } as SearchResult;

      state[AUTOCOUNT_FEATURE_KEY].activeDrawingSearches = [selectedSearch];
      state[AUTOCOUNT_FEATURE_KEY].selectedSearchId = 'search-id';

      const result = getRemainingSelectionCount(state);

      expect(result).toEqual(2);
    });
  });

  describe('getSelectedUncountedMatchesSelectedCount', () => {
    it('should return the selected uncounted matches selected count', () => {
      const selectedSearch = {
        searchId: 'search-id',
        matches: [
          {
            className: 'match1',
            counted: false,
            confidence: 0.8,
          },
          {
            className: 'match2',
            counted: false,
            confidence: 0.5,
          },
          {
            className: 'match3',
            counted: true,
            confidence: 0.9,
          },
          {
            className: 'match4',
            counted: false,
            confidence: 0.7,
          },
        ],
      } as SearchResult;
      const selectedMatches = [
        {
          searchId: 'search-id',
          className: 'match1',
          selected: false,
        },
        {
          searchId: 'search-id',
          className: 'match2',
          selected: true,
        },
        {
          searchId: 'search-id',
          className: 'match3',
          selected: true,
        },
        {
          searchId: 'search-id',
          className: 'match4',
          selected: true,
        },
      ] as MatchSelection[];

      state[AUTOCOUNT_FEATURE_KEY].selectedMatches = selectedMatches;
      state[AUTOCOUNT_FEATURE_KEY].activeDrawingSearches = [selectedSearch];
      state[AUTOCOUNT_FEATURE_KEY].selectedSearchId = 'search-id';

      const result = getSelectedUncountedMatchesSelectedCount(state);

      expect(result).toEqual(2);
    });
  });

  describe('areAllUncountedMatchesSelected', () => {
    it('should return true if all uncounted matches are selected', () => {
      const selectedSearch = {
        searchId: 'search-id',
        matches: [
          {
            className: 'match1',
            counted: false,
            confidence: 0.8,
          },
          {
            className: 'match2',
            counted: false,
            confidence: 0.5,
          },
          {
            className: 'match3',
            counted: true,
            confidence: 0.9,
          },
          {
            className: 'match4',
            counted: false,
            confidence: 0.7,
          },
        ],
      } as SearchResult;
      const selectedMatches = [
        {
          searchId: 'search-id',
          className: 'match1',
          selected: true,
        },
        {
          searchId: 'search-id',
          className: 'match2',
          selected: true,
        },
        {
          searchId: 'search-id',
          className: 'match3',
          selected: false,
        },
        {
          searchId: 'search-id',
          className: 'match4',
          selected: true,
        },
      ] as MatchSelection[];

      state[AUTOCOUNT_FEATURE_KEY].selectedMatches = selectedMatches;
      state[AUTOCOUNT_FEATURE_KEY].activeDrawingSearches = [selectedSearch];
      state[AUTOCOUNT_FEATURE_KEY].selectedSearchId = 'search-id';

      const result = areAllUncountedMatchesSelected(state);

      expect(result).toEqual(true);
    });

    it('should return false if not all uncounted matches are selected', () => {
      const selectedSearch = {
        searchId: 'search-id',
        matches: [
          {
            className: 'match1',
            counted: false,
            confidence: 0.8,
          },
          {
            className: 'match2',
            counted: false,
            confidence: 0.5,
          },
          {
            className: 'match3',
            counted: true,
            confidence: 0.9,
          },
          {
            className: 'match4',
            counted: false,
            confidence: 0.7,
          },
        ],
      } as SearchResult;
      const selectedMatches = [
        {
          searchId: 'search-id',
          className: 'match1',
          selected: true,
        },
        {
          searchId: 'search-id',
          className: 'match2',
          selected: false,
        },
        {
          searchId: 'search-id',
          className: 'match3',
          selected: true,
        },
        {
          searchId: 'search-id',
          className: 'match4',
          selected: true,
        },
      ] as MatchSelection[];

      state[AUTOCOUNT_FEATURE_KEY].selectedMatches = selectedMatches;
      state[AUTOCOUNT_FEATURE_KEY].activeDrawingSearches = [selectedSearch];
      state[AUTOCOUNT_FEATURE_KEY].selectedSearchId = 'search-id';

      const result = areAllUncountedMatchesSelected(state);

      expect(result).toEqual(false);
    });
  });

  describe('isAnyUncountedMatchSelected', () => {
    it('should return true if any uncounted match is selected', () => {
      const selectedSearch = {
        searchId: 'search-id',
        matches: [
          {
            className: 'match1',
            counted: false,
            confidence: 0.8,
          },
          {
            className: 'match2',
            counted: false,
            confidence: 0.5,
          },
          {
            className: 'match3',
            counted: true,
            confidence: 0.9,
          },
          {
            className: 'match4',
            counted: false,
            confidence: 0.7,
          },
        ],
      } as SearchResult;
      const selectedMatches = [
        {
          searchId: 'search-id',
          className: 'match1',
          selected: true,
        },
        {
          searchId: 'search-id',
          className: 'match2',
          selected: false,
        },
        {
          searchId: 'search-id',
          className: 'match3',
          selected: true,
        },
        {
          searchId: 'search-id',
          className: 'match4',
          selected: false,
        },
      ] as MatchSelection[];

      state[AUTOCOUNT_FEATURE_KEY].selectedMatches = selectedMatches;
      state[AUTOCOUNT_FEATURE_KEY].activeDrawingSearches = [selectedSearch];
      state[AUTOCOUNT_FEATURE_KEY].selectedSearchId = 'search-id';

      const result = isAnyUncountedMatchSelected(state);

      expect(result).toEqual(true);
    });

    it('should return false if no uncounted match is selected', () => {
      const selectedSearch = {
        searchId: 'search-id',
        matches: [
          {
            className: 'match1',
            counted: false,
            confidence: 0.8,
          },
          {
            className: 'match2',
            counted: false,
            confidence: 0.5,
          },
          {
            className: 'match3',
            counted: true,
            confidence: 0.9,
          },
          {
            className: 'match4',
            counted: false,
            confidence: 0.7,
          },
        ],
      } as SearchResult;
      const selectedMatches = [
        {
          searchId: 'search-id',
          className: 'match1',
          selected: false,
        },
        {
          searchId: 'search-id',
          className: 'match2',
          selected: false,
        },
        {
          searchId: 'search-id',
          className: 'match3',
          selected: true,
        },
        {
          searchId: 'search-id',
          className: 'match4',
          selected: false,
        },
      ] as MatchSelection[];

      state[AUTOCOUNT_FEATURE_KEY].selectedMatches = selectedMatches;
      state[AUTOCOUNT_FEATURE_KEY].activeDrawingSearches = [selectedSearch];
      state[AUTOCOUNT_FEATURE_KEY].selectedSearchId = 'search-id';

      const result = isAnyUncountedMatchSelected(state);

      expect(result).toEqual(false);
    });
  });

  describe('getActiveContextRequiresCanvas', () => {
    [
      AutocountContextType.DrawingPrimarySearch,
      AutocountContextType.DrawingSecondarySearch,
      AutocountContextType.ReviewingOnDrawing,
      AutocountContextType.AddingMissedSymbols,
    ].forEach((contextType) => {
      it(`should return true if context is ${contextType}`, () => {
        state[AUTOCOUNT_FEATURE_KEY].activeContext = { type: contextType } as AutocountContext;

        const result = getActiveContextRequiresCanvas(state);

        expect(result).toEqual(true);
      });
    });

    [
      AutocountContextType.None,
      AutocountContextType.ListingResults,
      AutocountContextType.NotifyingAutomatedFound,
    ].forEach((contextType) => {
      it(`should return false if context is ${contextType}`, () => {
        state[AUTOCOUNT_FEATURE_KEY].activeContext = { type: contextType } as AutocountContext;

        const result = getActiveContextRequiresCanvas(state);

        expect(result).toEqual(false);
      });
    });
  });

  describe('getResultsToReviewOnDrawing', () => {
    it('should return the results to review on drawing when review on drawing mode is active', () => {
      const selectedSearch = {
        searchId: 'search-id',
        matches: [
          {
            className: 'match1',
            counted: false,
            confidence: 0.8,
          },
          {
            className: 'match2',
            counted: false,
            confidence: 0.5,
          },
          {
            className: 'match3',
            counted: true,
            confidence: 0.9,
          },
          {
            className: 'match4',
            counted: false,
            confidence: 0.7,
          },
        ],
      } as SearchResult;
      const selectedMatches = [
        {
          searchId: 'search-id',
          className: 'match1',
          selected: true,
        },
        {
          searchId: 'search-id',
          className: 'match2',
          selected: false,
        },
        {
          searchId: 'search-id',
          className: 'match3',
          selected: true,
        },
        {
          searchId: 'search-id',
          className: 'match4',
          selected: true,
        },
      ] as MatchSelection[];

      state[AUTOCOUNT_FEATURE_KEY].selectedMatches = selectedMatches;
      state[AUTOCOUNT_FEATURE_KEY].activeDrawingSearches = [selectedSearch];
      state[AUTOCOUNT_FEATURE_KEY].selectedSearchId = 'search-id';
      state[AUTOCOUNT_FEATURE_KEY].activeContext = { type: AutocountContextType.ReviewingOnDrawing };

      const result = getResultsToReviewOnDrawing(state);

      expect(result).toEqual({
        searchId: 'search-id',
        matches: [
          {
            className: 'match1',
            counted: false,
            confidence: 0.8,
            selected: true,
          },
          {
            className: 'match2',
            counted: false,
            confidence: 0.5,
            selected: false,
          },
          {
            className: 'match3',
            counted: true,
            confidence: 0.9,
            selected: true,
          },
          {
            className: 'match4',
            counted: false,
            confidence: 0.7,
            selected: true,
          },
        ] as MatchExtended[],
        addingMissedSymbols: false,
      } as ResultsToDraw);
    });

    it('should not return the results to review on drawing when review on drawing mode is not active', () => {
      const selectedSearch = {
        searchId: 'search-id',
        matches: [
          {
            className: 'match1',
            counted: false,
            confidence: 0.8,
          },
          {
            className: 'match2',
            counted: false,
            confidence: 0.5,
          },
          {
            className: 'match3',
            counted: true,
            confidence: 0.9,
          },
          {
            className: 'match4',
            counted: false,
            confidence: 0.7,
          },
        ],
      } as SearchResult;
      const selectedMatches = [
        {
          searchId: 'search-id',
          className: 'match1',
          selected: true,
        },
        {
          searchId: 'search-id',
          className: 'match2',
          selected: false,
        },
        {
          searchId: 'search-id',
          className: 'match3',
          selected: true,
        },
        {
          searchId: 'search-id',
          className: 'match4',
          selected: true,
        },
      ] as MatchSelection[];

      state[AUTOCOUNT_FEATURE_KEY].selectedMatches = selectedMatches;
      state[AUTOCOUNT_FEATURE_KEY].activeDrawingSearches = [selectedSearch];
      state[AUTOCOUNT_FEATURE_KEY].selectedSearchId = 'search-id';
      state[AUTOCOUNT_FEATURE_KEY].activeContext = { type: AutocountContextType.ListingResults };

      const result = getResultsToReviewOnDrawing(state);

      expect(result).toEqual(undefined);
    });

    it('should return the results to review on drawing when adding missing symbols mode is active', () => {
      const selectedSearch = {
        searchId: 'search-id',
        matches: [
          {
            className: 'match1',
            counted: false,
            confidence: 0.8,
          },
          {
            className: 'match2',
            counted: false,
            confidence: 0.5,
          },
          {
            className: 'match3',
            counted: true,
            confidence: 0.9,
          },
          {
            className: 'match4',
            counted: false,
            confidence: 0.7,
          },
        ],
      } as SearchResult;
      const selectedMatches = [
        {
          searchId: 'search-id',
          className: 'match1',
          selected: true,
        },
        {
          searchId: 'search-id',
          className: 'match2',
          selected: false,
        },
        {
          searchId: 'search-id',
          className: 'match3',
          selected: true,
        },
        {
          searchId: 'search-id',
          className: 'match4',
          selected: true,
        },
      ] as MatchSelection[];

      state[AUTOCOUNT_FEATURE_KEY].selectedMatches = selectedMatches;
      state[AUTOCOUNT_FEATURE_KEY].activeDrawingSearches = [selectedSearch];
      state[AUTOCOUNT_FEATURE_KEY].selectedSearchId = 'search-id';
      state[AUTOCOUNT_FEATURE_KEY].activeContext = { type: AutocountContextType.AddingMissedSymbols, radius: 10 };

      const result = getResultsToReviewOnDrawing(state);

      expect(result).toEqual({
        searchId: 'search-id',
        matches: [
          {
            className: 'match1',
            counted: false,
            confidence: 0.8,
            selected: true,
          },
          {
            className: 'match2',
            counted: false,
            confidence: 0.5,
            selected: false,
          },
          {
            className: 'match3',
            counted: true,
            confidence: 0.9,
            selected: true,
          },
          {
            className: 'match4',
            counted: false,
            confidence: 0.7,
            selected: true,
          },
        ] as MatchExtended[],
        addingMissedSymbols: true,
      } as ResultsToDraw);
    });
  });

  describe('getPendingAIDetections', () => {
    it('should return the pending AI detections list', () => {
      const pendingAIDetection: AIDetectionStatus[] = [
        {
          drawingUrl: 'drawing1.png',
          symbolCategories: [PatternSymbolCategory.Communications],
          otherCategories: ['category1', 'category2'],
        },
      ];

      state[AUTOCOUNT_FEATURE_KEY].pendingAIDetections = pendingAIDetection;

      const result = getPendingAIDetections(state);

      expect(result).toEqual(pendingAIDetection);
    });
  });

  describe('getDoneAIDetections', () => {
    it('should return the done AI detections list', () => {
      const doneAIDetection: AIDetectionStatus[] = [
        {
          drawingUrl: 'drawing1.png',
          symbolCategories: [PatternSymbolCategory.Communications],
          otherCategories: ['category1', 'category2'],
        },
      ];

      state[AUTOCOUNT_FEATURE_KEY].doneAIDetections = doneAIDetection;

      const result = getDoneAIDetections(state);

      expect(result).toEqual(doneAIDetection);
    });
  });

  describe('getPendingMissedSymbolsData ', () => {
    it('should get pendingMissedSymbolsData from state', () => {
      const pendingMissedSymbolsData = {
        searchId: 'searchId',
        searchName: 'searchName',
        missedSymbols: [
          { x: 1, y: 2 },
          { x: 3, y: 4 },
        ],
        symbolWidth: 10,
        symbolHeight: 20,
      } as PendingMissedSymbolsData;

      state[AUTOCOUNT_FEATURE_KEY].pendingMissedSymbolsData = pendingMissedSymbolsData;

      const result = getPendingMissedSymbolsData(state);

      expect(result).toEqual(pendingMissedSymbolsData);
    });
  });

  describe('getAISymbols', () => {
    it('should return AISymbols from state', () => {
      const aiSymbols: AISymbol[] = [
        {
          id: 'id1',
          name: 'symbol1',
          category: PatternSymbolCategory.Communications,
          iconUrl: 'url1',
        },
        {
          id: 'id2',
          name: 'symbol2',
          category: PatternSymbolCategory.FireAlarm,
          iconUrl: 'url2',
        },
      ];

      state[AUTOCOUNT_FEATURE_KEY].AISymbols = aiSymbols;

      const result = getAISymbols(state);

      expect(result).toEqual(aiSymbols);
    });
  });

  describe('getAISymbolCategories', () => {
    it('should return AISymbolCategories from state', () => {
      const categories: PatternSymbolCategory[] = [
        PatternSymbolCategory.Communications,
        PatternSymbolCategory.FireAlarm,
        PatternSymbolCategory.LightingFixtures,
      ];

      state[AUTOCOUNT_FEATURE_KEY].AISymbolCategories = categories;

      const result = getAISymbolCategories(state);

      expect(result).toEqual(categories);
    });

    it('should return empty array when no categories are set', () => {
      const result = getAISymbolCategories(state);

      expect(result).toEqual([]);
    });
  });
});
