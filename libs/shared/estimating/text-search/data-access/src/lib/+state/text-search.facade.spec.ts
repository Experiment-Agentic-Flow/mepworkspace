import { TestBed } from '@angular/core/testing';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MemoizedSelector, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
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

    TestBed.configureTestingModule({
      providers: [
        TextSearchFacade,
        provideMockStore({ initialState }),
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
  });
});
