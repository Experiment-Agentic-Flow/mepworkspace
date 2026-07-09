import { TestBed } from '@angular/core/testing';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MemoizedSelector, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { AllDrawingsTextSearchActions, TextSearchActions } from './text-search.actions';
import { TEXT_SEARCH_FEATURE_KEY, TextSearchFeatureState } from './text-search.reducer';
import { textSearchQuery } from './text-search.selectors';
import { TextSearchFacade } from './text-search.facade';

describe('TextSearchFacade', () => {
  let facade: TextSearchFacade;
  let store: MockStore;
  let estimatesApiMock: { selectedEstimateId$: Subject<string> };
  let featureFlagsApiMock: { getFlagStatus: jest.Mock };
  let actions$: Subject<unknown>;

  const mockMatches = [
    {
      drawingId: 'd1',
      fileKey: 'k1',
      boundingBox: [0, 0, 1, 0, 1, 1, 0, 1] as [number, number, number, number, number, number, number, number],
    },
  ];

  const initialState: { [TEXT_SEARCH_FEATURE_KEY]: TextSearchFeatureState } = {
    [TEXT_SEARCH_FEATURE_KEY]: {
      textSearch: { status: 'idle', drawingId: null, query: null, matches: [], error: null },
      allDrawingsTextSearch: { countStatus: 'idle', query: null, estimateId: null, counts: [], error: null },
    },
  };

  beforeEach(() => {
    estimatesApiMock = { selectedEstimateId$: new Subject<string>() };
    featureFlagsApiMock = { getFlagStatus: jest.fn().mockReturnValue(of(false)) };
    actions$ = new Subject<unknown>();

    TestBed.configureTestingModule({
      providers: [
        TextSearchFacade,
        provideMockStore({ initialState }),
        provideMockActions(() => actions$),
        { provide: EstimatesApi, useValue: estimatesApiMock },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiMock },
      ],
    });

    facade = TestBed.inject(TextSearchFacade);
    store = TestBed.inject(MockStore);
  });

  afterEach(() => {
    store.resetSelectors();
  });

  describe('isTextSearchEnabled', () => {
    it('should call getFlagStatus with the correct flag name', () => {
      expect(featureFlagsApiMock.getFlagStatus).toHaveBeenCalledWith('TruEst_LC_2DCanvas_TextSearch');
    });
  });

  describe('clearTextSearch', () => {
    it('should dispatch clearTextSearch action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      facade.clearTextSearch();
      expect(dispatchSpy).toHaveBeenCalledWith(TextSearchActions.clearTextSearch());
    });
  });

  describe('clearAllDrawingsTextSearch', () => {
    it('should dispatch clearAllDrawingsTextSearch action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      facade.clearAllDrawingsTextSearch();
      expect(dispatchSpy).toHaveBeenCalledWith(AllDrawingsTextSearchActions.clearAllDrawingsTextSearch());
    });
  });

  describe('searchDrawing', () => {
    it('should dispatch searchDrawing and return matches on success', (done) => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      const statusSelector = store.overrideSelector(textSearchQuery.getTextSearchStatus, 'idle' as const);
      const matchesSelector = store.overrideSelector(textSearchQuery.getTextSearchMatches, [] as typeof mockMatches);

      facade.searchDrawing('d1', 'k1', 'pipe').subscribe((matches) => {
        expect(matches).toEqual(mockMatches);
        done();
      });

      expect(dispatchSpy).toHaveBeenCalledWith(
        TextSearchActions.searchDrawing({ drawingId: 'd1', fileKey: 'k1', query: 'pipe' })
      );

      statusSelector.setResult('success');
      matchesSelector.setResult(mockMatches);
      store.refreshState();
    });

    it('should throw on search failure', (done) => {
      const statusSelector = store.overrideSelector(textSearchQuery.getTextSearchStatus, 'idle' as const);
      store.overrideSelector(textSearchQuery.getTextSearchMatches, []);

      facade.searchDrawing('d1', 'k1', 'pipe').subscribe({
        error: (err: Error) => {
          expect(err.message).toBe('OCR search failed');
          done();
        },
      });

      statusSelector.setResult('failure');
      store.refreshState();
    });
  });

  describe('countAllDrawings', () => {
    it('should dispatch countAllDrawings and return counts on success', (done) => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const counts = [{ fileKey: 'k1', count: 2 }];

      const countStatusSelector = store.overrideSelector(
        textSearchQuery.getAllDrawingsTextSearchCountStatus,
        'idle' as const
      );
      const countsSelector = store.overrideSelector(textSearchQuery.getAllDrawingsTextSearchCounts, [] as typeof counts);

      facade.countAllDrawings('duct').subscribe((result) => {
        expect(result).toEqual(counts);
        done();
      });

      estimatesApiMock.selectedEstimateId$.next('est1');

      expect(dispatchSpy).toHaveBeenCalledWith(
        AllDrawingsTextSearchActions.countAllDrawings({ estimateId: 'est1', query: 'duct' })
      );

      countStatusSelector.setResult('success');
      countsSelector.setResult(counts);
      store.refreshState();
    });

    it('should throw on countAllDrawings failure', (done) => {
      const countStatusSelector = store.overrideSelector(
        textSearchQuery.getAllDrawingsTextSearchCountStatus,
        'idle' as const
      );
      store.overrideSelector(textSearchQuery.getAllDrawingsTextSearchCounts, []);

      facade.countAllDrawings('duct').subscribe({
        error: (err: Error) => {
          expect(err.message).toBe('OCR all-drawings count search failed');
          done();
        },
      });

      estimatesApiMock.selectedEstimateId$.next('est1');
      countStatusSelector.setResult('failure');
      store.refreshState();
    });
  });

  describe('toggleSearchText', () => {
    it('should set isSearchTextVisible to true when it starts as false', () => {
      expect(facade.isSearchTextVisible()).toBe(false);

      facade.toggleSearchText();

      expect(facade.isSearchTextVisible()).toBe(true);
    });

    it('should set isSearchTextVisible to false when it starts as true', () => {
      facade.isSearchTextVisible.set(true);

      facade.toggleSearchText();

      expect(facade.isSearchTextVisible()).toBe(false);
    });
  });

  describe('highlightTextSearchResults', () => {
    it('should set highlights and active index', () => {
      const highlights = [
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

      facade.highlightTextSearchResults(highlights, 0);

      expect(facade.textSearchHighlights()).toEqual(highlights);
      expect(facade.activeTextHighlightIndex()).toBe(0);
    });
  });

  describe('clearTextSearchHighlights', () => {
    it('should reset highlights and active index', () => {
      const highlights = [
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
      facade.highlightTextSearchResults(highlights, 0);

      facade.clearTextSearchHighlights();

      expect(facade.textSearchHighlights()).toEqual([]);
      expect(facade.activeTextHighlightIndex()).toBe(-1);
    });
  });

  describe('closeSearchText', () => {
    it('should clear highlights and hide search text when search text is visible', () => {
      const clearSpy = jest.spyOn(facade, 'clearTextSearchHighlights');
      facade.isSearchTextVisible.set(true);

      facade.closeSearchText();

      expect(clearSpy).toHaveBeenCalled();
      expect(facade.isSearchTextVisible()).toBe(false);
      expect(facade.textSearchHighlights()).toEqual([]);
      expect(facade.activeTextHighlightIndex()).toBe(-1);
    });

    it('should do nothing when search text is not visible', () => {
      const clearSpy = jest.spyOn(facade, 'clearTextSearchHighlights');
      facade.isSearchTextVisible.set(false);

      facade.closeSearchText();

      expect(clearSpy).not.toHaveBeenCalled();
      expect(facade.isSearchTextVisible()).toBe(false);
    });
  });

  describe('isTextExtractionInProgress', () => {
    it('should be false initially', () => {
      expect(facade.isTextExtractionInProgress()).toBe(false);
    });

    it('should be true when triggerTextExtraction action is dispatched', () => {
      actions$.next(TextSearchActions.triggerTextExtraction({
        drawingId: 'd1',
        fileKey: 'key1',
        query: 'test'
      }));

      expect(facade.isTextExtractionInProgress()).toBe(true);
    });

    it('should be false when triggerTextExtractionSuccess action is dispatched', () => {
      // First trigger extraction
      actions$.next(TextSearchActions.triggerTextExtraction({
        drawingId: 'd1',
        fileKey: 'key1',
        query: 'test'
      }));
      expect(facade.isTextExtractionInProgress()).toBe(true);

      // Then complete extraction
      actions$.next(TextSearchActions.triggerTextExtractionSuccess({
        drawingId: 'd1',
        fileKey: 'key1',
        query: 'test'
      }));

      expect(facade.isTextExtractionInProgress()).toBe(false);
    });

    it('should be false when triggerTextExtractionFailure action is dispatched', () => {
      // First trigger extraction
      actions$.next(TextSearchActions.triggerTextExtraction({
        drawingId: 'd1',
        fileKey: 'key1',
        query: 'test'
      }));
      expect(facade.isTextExtractionInProgress()).toBe(true);

      // Then fail extraction
      actions$.next(TextSearchActions.triggerTextExtractionFailure({
        error: new Error('Extraction failed')
      }));

      expect(facade.isTextExtractionInProgress()).toBe(false);
    });
  });
});
