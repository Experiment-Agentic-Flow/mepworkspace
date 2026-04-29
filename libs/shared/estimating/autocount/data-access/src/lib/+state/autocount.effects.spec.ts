import { TestBed } from '@angular/core/testing';
import {
  AIDetectionStatus,
  AISymbol,
  AutocountAICategory,
  AutocountContext,
  AutocountContextType,
  Count,
  CreateAISymbolsRequest,
  Match,
  MatchSelection,
  PendingMissedSymbolsData,
  RepeatSearchOptions,
  RepeatSearchSource,
  SearchResult,
  SearchTemplate,
} from '@hcworkspace/shared/estimating/autocount/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Observable, of } from 'rxjs';
import { AISymbolService } from '../services/ai-symbol.service';
import { AddMatchesRequest, AutocountService } from '../services/autocount.service';
import * as AutocountActions from './autocount.actions';
import { AutocountEffects } from './autocount.effects';
import { AutocountFacade } from './autocount.facade';

describe('AutocountEffects', () => {
  let actions$: Observable<any>;
  let autocountEffects: AutocountEffects;
  let autocountService: AutocountService;
  let autocountFacade: AutocountFacade;
  let mepToastService: MepToastService;
  let aiSymbolService: AISymbolService;

  beforeEach(() => {
    aiSymbolService = MockService(AISymbolService);
    spyOnAllFunctions(aiSymbolService);

    autocountService = MockService(AutocountService);
    spyOnAllFunctions(autocountService);

    autocountFacade = MockService(AutocountFacade, {
      activeContext$: EMPTY,
    });

    mepToastService = MockService(MepToastService);
    spyOnAllFunctions(mepToastService);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        AutocountEffects,
        provideMockActions(() => actions$),
        { provide: AISymbolService, useValue: aiSymbolService },
        { provide: AutocountService, useValue: autocountService },
        { provide: AutocountFacade, useValue: autocountFacade },
        { provide: MepToastService, useValue: mepToastService },
      ],
    });
  });

  describe('loadSearches$', () => {
    it('should dispatch loadSearchesSuccess on success', () => {
      const data: SearchResult[] = [{ name: 'test1' } as SearchResult, { name: 'test2' } as SearchResult];
      (autocountService.getPatternResults as jest.Mock).mockImplementation(() => {
        return of({ data });
      });
      actions$ = hot('-a-|', { a: AutocountActions.loadSearches('test-url') });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.loadSearches$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.loadSearchesSuccess({
            drawingUrl: 'test-url',
            searchResults: data,
          }),
        })
      );
    });

    it('should dispatch loadSearchesFailure on error', () => {
      (autocountService.getPatternResults as jest.Mock).mockReturnValue(cold('#', {}, 'sad thing'));
      actions$ = hot('-a', { a: AutocountActions.loadSearches('test-url') });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.loadSearches$).toBeObservable(
        hot('-a', {
          a: AutocountActions.loadSearchesFailure({ error: 'sad thing' }),
        })
      );
    });
  });

  describe('reloadSearches$', () => {
    it('should dispatch loadSearches on success', () => {
      (autocountService.getPatternResults as jest.Mock).mockImplementation(() => {
        return of({ data: [] });
      });
      actions$ = hot('-a-|', { a: AutocountActions.reloadSearches() });

      autocountFacade.activeDrawingUrl$ = hot('a', { a: 'drawingUrl' });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.reloadSearches$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.loadSearches('drawingUrl'),
        })
      );
    });

    it('should be empty observable if no drawing URL is available', () => {
      (autocountService.getPatternResults as jest.Mock).mockImplementation(() => {
        return of({ data: [] });
      });

      actions$ = hot('-a-|', { a: AutocountActions.reloadSearches() });

      autocountFacade.activeDrawingUrl$ = hot('a', { a: null });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.reloadSearches$).toBeObservable(hot('---|'));
    });
  });

  describe('createSearch$', () => {
    it('should dispatch loadSearches on success', () => {
      const template = {
        url: 'test-url',
      } as SearchTemplate;
      (autocountService.createPatternSearch as jest.Mock).mockImplementation(() => {
        return of(true);
      });
      actions$ = hot('-a-|', { a: AutocountActions.createPatternSearch(template) });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.createSearch$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.loadSearches('test-url'),
        })
      );
      expect(autocountEffects.createSearch$).toSatisfyOnFlush(() => {
        expect(mepToastService.success).toHaveBeenCalledWith('autoCount.action.createSearchSuccess');
      });
    });

    it('should dispatch loadSearchesFailure on error', () => {
      (autocountService.createPatternSearch as jest.Mock).mockReturnValue(cold('#', {}, 'sad thing'));
      actions$ = hot('-a', { a: AutocountActions.createPatternSearch({} as SearchTemplate) });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.createSearch$).toBeObservable(
        hot('-a', {
          a: AutocountActions.createPatternSearchFailure({ error: 'sad thing' }),
        })
      );
    });
  });

  describe('deleteSearch$', () => {
    it('should dispatch deletePatternSearchSuccess on success', () => {
      (autocountService.deletePatternSearchResult as jest.Mock).mockImplementation(() => {
        return of(true);
      });
      actions$ = hot('-a-|', { a: AutocountActions.deletePatternSearch('searchId') });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.deleteSearch$).toBeObservable(
        hot('-a-|', { a: AutocountActions.deletePatternSearchSuccess('searchId') })
      );
      expect(autocountEffects.deleteSearch$).toSatisfyOnFlush(() => {
        expect(mepToastService.success).toHaveBeenCalledWith('autoCount.action.deleteSearchSuccess');
      });
    });

    it('should dispatch deletePatternSearchFailure on error', () => {
      (autocountService.deletePatternSearchResult as jest.Mock).mockReturnValue(cold('#', {}, 'error'));
      actions$ = hot('-a', { a: AutocountActions.deletePatternSearch('searchId') });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.deleteSearch$).toBeObservable(
        hot('-a', {
          a: AutocountActions.deletePatternSearchFailure({
            searchId: 'searchId',
            error: 'error',
          }),
        })
      );
    });
  });

  describe('deleteSearchFailure$', () => {
    it('should dispatch loadSearches', () => {
      actions$ = hot('-a', {
        a: AutocountActions.deletePatternSearchFailure({
          searchId: 'searchId',
          error: 'error',
        }),
      });

      autocountFacade.activeDrawingUrl$ = hot('a', { a: 'drawingUrl' });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.deleteSearchFailure$).toBeObservable(
        hot('-a', { a: AutocountActions.loadSearches('drawingUrl') })
      );
      expect(autocountEffects.deleteSearchFailure$).toSatisfyOnFlush(() => {
        expect(mepToastService.error).toHaveBeenCalledWith('autoCount.action.deleteSearchFailed');
      });
    });
  });

  describe('deleteSubSearch$', () => {
    it('should dispatch deletePatternSearchSuccess on success', () => {
      (autocountService.deletePatternSubSearchResult as jest.Mock).mockImplementation(() => {
        return of(true);
      });
      actions$ = hot('-a-|', { a: AutocountActions.deletePatternSubSearch('searchId', 'subSearchId') });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.deleteSubSearch$).toBeObservable(
        hot('-a-|', { a: AutocountActions.deletePatternSubSearchSuccess('searchId', 'subSearchId') })
      );
      expect(autocountEffects.deleteSubSearch$).toSatisfyOnFlush(() => {
        expect(mepToastService.success).toHaveBeenCalledWith('autoCount.action.deleteSearchSuccess');
      });
    });

    it('should dispatch deletePatternSearchFailure on error', () => {
      (autocountService.deletePatternSubSearchResult as jest.Mock).mockReturnValue(cold('#', {}, 'error'));
      actions$ = hot('-a', { a: AutocountActions.deletePatternSubSearch('searchId', 'subSearchId') });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.deleteSubSearch$).toBeObservable(
        hot('-a', {
          a: AutocountActions.deletePatternSubSearchFailure({
            searchId: 'searchId',
            subSearchId: 'subSearchId',
            error: 'error',
          }),
        })
      );
    });
  });

  describe('deleteSubSearchFailure$', () => {
    it('should dispatch loadSearches', () => {
      actions$ = hot('-a', {
        a: AutocountActions.deletePatternSubSearchFailure({
          searchId: 'searchId',
          subSearchId: 'subSearchId',
          error: 'error',
        }),
      });

      autocountFacade.activeDrawingUrl$ = hot('a', { a: 'drawingUrl' });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.deleteSubSearchFailure$).toBeObservable(
        hot('-a', { a: AutocountActions.loadSearches('drawingUrl') })
      );
      expect(autocountEffects.deleteSubSearchFailure$).toSatisfyOnFlush(() => {
        expect(mepToastService.error).toHaveBeenCalledWith('autoCount.action.deleteSearchFailed');
      });
    });
  });

  describe('deletePatternSearchMatchesFailure$', () => {
    it('should dispatch loadSearches', () => {
      actions$ = hot('-a', {
        a: AutocountActions.deletePatternSearchMatchesFailure({
          searchId: 'searchId',
          matches: [],
          error: 'error',
        }),
      });

      autocountFacade.activeDrawingUrl$ = hot('a', { a: 'drawingUrl' });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.deletePatternSearchMatchesFailure$).toBeObservable(
        hot('-a', { a: AutocountActions.loadSearches('drawingUrl') })
      );
      expect(autocountEffects.deletePatternSearchMatchesFailure$).toSatisfyOnFlush(() => {
        expect(mepToastService.error).toHaveBeenCalledWith('autoCount.action.deleteSearchFailed');
      });
    });
  });

  describe('deletePatternSearchMatches$', () => {
    it('should dispatch deletePatternSearchMatchesSuccess on success', () => {
      (autocountService.deletePatternMatchResult as jest.Mock).mockImplementation(() => {
        return of(true);
      });
      actions$ = hot('-a-|', { a: AutocountActions.deletePatternSearchMatches('searchId', ['match23']) });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.deletePatternSearchMatches$).toBeObservable(
        hot('-a-|', { a: AutocountActions.deletePatternSearchMatchesSuccess('searchId', ['match23']) })
      );
      expect(autocountEffects.deletePatternSearchMatches$).toSatisfyOnFlush(() => {
        expect(mepToastService.success).toHaveBeenCalledWith('autoCount.action.oneOrMoreResultsDeleted');
      });
    });

    it('should dispatch deletePatternSearchMatchesFailure on error', () => {
      (autocountService.deletePatternMatchResult as jest.Mock).mockReturnValue(cold('#', {}, 'error'));
      actions$ = hot('-a', { a: AutocountActions.deletePatternSearchMatches('searchId', ['match23']) });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.deletePatternSearchMatches$).toBeObservable(
        hot('-a', {
          a: AutocountActions.deletePatternSearchMatchesFailure({
            searchId: 'searchId',
            matches: ['match23'],
            error: 'error',
          }),
        })
      );
    });
  });

  describe('deleteSelectedMatches$', () => {
    it('should dispatch deletePatternSearchMatches, if there are any selected matches', () => {
      const selectedMatches: MatchSelection[] = [
        { searchId: 's1', className: 'c1', selected: true },
        { searchId: 's1', className: 'c2', selected: false },
        { searchId: 's1', className: 'c3', selected: true },
        { searchId: 's1', className: 'c4', selected: false },
      ];
      autocountFacade.matchSelections$ = of(selectedMatches);
      actions$ = hot('-a-|', { a: AutocountActions.deleteSelectedMatches() });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.deleteSelectedMatches$).toBeObservable(
        hot('-a-|', { a: AutocountActions.deletePatternSearchMatches('s1', ['c1', 'c3']) })
      );
    });

    it('should dispatch noSelectedMatchesToDelete, if there are no selected matches', () => {
      const selectedMatches: MatchSelection[] = [
        { searchId: 's1', className: 'c1', selected: false },
        { searchId: 's1', className: 'c2', selected: false },
        { searchId: 's1', className: 'c3', selected: false },
        { searchId: 's1', className: 'c4', selected: false },
      ];
      autocountFacade.matchSelections$ = of(selectedMatches);
      actions$ = hot('-a-|', { a: AutocountActions.deleteSelectedMatches() });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.deleteSelectedMatches$).toBeObservable(
        hot('-a-|', { a: AutocountActions.noSelectedMatchesToDelete() })
      );
    });

    it('should dispatch noSelectedMatchesToDelete, if there is no selected search', () => {
      const selectedMatches: MatchSelection[] = [];
      autocountFacade.matchSelections$ = of(selectedMatches);
      actions$ = hot('-a-|', { a: AutocountActions.deleteSelectedMatches() });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.deleteSelectedMatches$).toBeObservable(
        hot('-a-|', { a: AutocountActions.noSelectedMatchesToDelete() })
      );
    });
  });

  describe('updateCounts$', () => {
    it('should dispatch updateCountsSuccess on success', () => {
      const data: SearchResult[] = [{ name: 'test1' } as SearchResult, { name: 'test2' } as SearchResult];
      const httpResponse = { data, status: 'success', message: null };
      (autocountService.getUpdatedCounts as jest.Mock).mockImplementation(() => {
        return of(httpResponse);
      });
      const counts: Count[] = [
        {
          centerX: 100,
          centerY: 100,
          width: 100,
          height: 100,
        },
      ];

      const action = AutocountActions.updateCounts({ drawingUrl: 'test_url', counts: counts });
      actions$ = hot('-a-|', {
        a: action,
      });

      const outcome = AutocountActions.updateCountsSuccess({ searchResults: data });
      const expected = hot('-a-|', { a: outcome });

      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.updateCounts$).toBeObservable(expected);
    });

    it('should dispatch updateCountsFailure on status response = error', () => {
      const httpResponse = { data: null, status: 'error', message: 'failed message' };
      (autocountService.getUpdatedCounts as jest.Mock).mockReturnValue(of(httpResponse));
      const counts: Count[] = [
        {
          centerX: 100,
          centerY: 100,
          width: 100,
          height: 100,
        },
      ];

      const action = AutocountActions.updateCounts({ drawingUrl: 'test_url', counts: counts });
      actions$ = hot('-a', { a: action });

      const outcome = AutocountActions.updateCountsFailure({ error: httpResponse.message });
      const expected = hot('-a', { a: outcome });
      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.updateCounts$).toBeObservable(expected);
    });

    it('should dispatch updateCountsFailure on error', () => {
      (autocountService.getUpdatedCounts as jest.Mock).mockReturnValue(cold('#|', {}, 'error'));
      const counts: Count[] = [
        {
          centerX: 100,
          centerY: 100,
          width: 100,
          height: 100,
        },
      ];

      const action = AutocountActions.updateCounts({ drawingUrl: 'test_url', counts: counts });
      actions$ = hot('-a', {
        a: action,
      });

      const outcome = AutocountActions.updateCountsFailure({ error: 'error' });
      const expected = hot('-a', { a: outcome });
      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.updateCounts$).toBeObservable(expected);
    });
  });

  describe('repeatSearches$', () => {
    it('should dispatch repeatSearchesSuccess on success', () => {
      (autocountService.repeatSearches as jest.Mock).mockImplementation(() => {
        return of(true);
      });

      const searchIds = ['searchId1', 'searchId2'];
      const targets = [{ fileUrl: 'fileUrl1' }, { fileUrl: 'fileUrl2' }];

      actions$ = hot('-a-|', {
        a: AutocountActions.repeatSearches(searchIds, targets),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.repeatSearches$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.repeatSearchesSuccess(searchIds, targets),
        })
      );
      expect(autocountEffects.repeatSearches$).toSatisfyOnFlush(() => {
        expect(mepToastService.success).toHaveBeenCalledWith('autoCount.repeatSearch.repeatSearchesToaster');
      });
    });

    it('should dispatch repeatSearchesFailure on error', () => {
      (autocountService.repeatSearches as jest.Mock).mockReturnValue(cold('#', {}, 'error'));
      const searchIds = ['searchId1', 'searchId2'];
      const targets = [{ fileUrl: 'fileUrl1' }, { fileUrl: 'fileUrl2' }];

      actions$ = hot('-a', {
        a: AutocountActions.repeatSearches(searchIds, targets),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.repeatSearches$).toBeObservable(
        hot('-a', {
          a: AutocountActions.repeatSearchesFailure({
            searchIds,
            targets,
            error: 'error',
          }),
        })
      );
    });
  });

  describe('rerunSearch$', () => {
    it('should dispatch rerunSearchSuccess on success', () => {
      (autocountService.repeatSearches as jest.Mock).mockImplementation(() => {
        return of(true);
      });

      const searchId = 'searchId1';
      const fileUrl = 'fileUrl1';
      const options: RepeatSearchOptions = {
        rotations: [0, 90],
        minimumConfidence: 20,
        useExistingSubRegion: true,
      };
      const repeatSearchSource: RepeatSearchSource = {
        searchId: 'searchId1',
        name: '_rename_',
      };

      actions$ = hot('-a-|', {
        a: AutocountActions.rerunSearch(repeatSearchSource, fileUrl, options),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.rerunSearch$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.rerunSearchSuccess(searchId, fileUrl),
        })
      );
      expect(autocountEffects.rerunSearch$).toSatisfyOnFlush(() => {
        expect(mepToastService.success).toHaveBeenCalledWith('autoCount.action.createSearchSuccess');
      });
    });

    it('should dispatch rerunSearchFailure on error', () => {
      (autocountService.repeatSearches as jest.Mock).mockReturnValue(cold('#', {}, 'error'));
      const fileUrl = 'fileUrl1';
      const options: RepeatSearchOptions = {
        rotations: [0, 90],
        minimumConfidence: 20,
        useExistingSubRegion: true,
      };
      const repeatSearchSource: RepeatSearchSource = {
        searchId: 'searchId1',
        name: '_rename_',
      };

      actions$ = hot('-a', {
        a: AutocountActions.rerunSearch(repeatSearchSource, fileUrl, options),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.rerunSearch$).toBeObservable(
        hot('-a', {
          a: AutocountActions.rerunSearchFailure({
            error: 'error',
          }),
        })
      );
    });
  });

  describe('rerunSearchSuccess$', () => {
    it('should dispatch loadSearches on success', () => {
      (autocountService.deletePatternSearchResult as jest.Mock).mockImplementation(() => {
        return of(true);
      });

      const searchId = 'searchId1';
      const fileUrl = 'fileUrl1';

      actions$ = hot('-a-|', {
        a: AutocountActions.rerunSearchSuccess(searchId, fileUrl),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.rerunSearchSuccess$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.loadSearches(fileUrl),
        })
      );
    });

    it('should dispatch deletePatternSearchFailure on error', () => {
      (autocountService.deletePatternSearchResult as jest.Mock).mockReturnValue(cold('#', {}, 'error'));
      const searchId = 'searchId1';
      const fileUrl = 'fileUrl1';

      actions$ = hot('-a', {
        a: AutocountActions.rerunSearchSuccess(searchId, fileUrl),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.rerunSearchSuccess$).toBeObservable(
        hot('-a', {
          a: AutocountActions.deletePatternSearchFailure({
            searchId: 'searchId1',
            error: 'error',
          }),
        })
      );
    });
  });

  describe('patchSearch$', () => {
    it('should dispatch patchSearchSuccess on success', () => {
      const testSearchId = 'test-search-id';

      jest.spyOn(autocountService, 'patchSearch').mockImplementation((searchId, patch) => {
        return of({
          searchId,
          ...patch,
        } as SearchResult);
      });

      actions$ = hot('-a-|', {
        a: AutocountActions.patchSearch({
          searchId: testSearchId,
          patch: { layerId: 'new-layer-id' },
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.patchSearch$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.patchSearchSuccess({
            updatedSearch: {
              searchId: testSearchId,
              layerId: 'new-layer-id',
            } as SearchResult,
          }),
        })
      );
    });

    it('should dispatch patchSearchFailure on error', () => {
      const testSearchId = 'test-search-id';

      (autocountService.patchSearch as jest.Mock).mockReturnValue(cold('#', {}, 'error'));

      actions$ = hot('-a-|', {
        a: AutocountActions.patchSearch({
          searchId: testSearchId,
          patch: { layerId: 'new-layer-id' },
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.patchSearch$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.patchSearchFailure('error'),
        })
      );
    });
  });

  describe('patchSubSearch$', () => {
    it('should dispatch patchSubSearchSuccess on success', () => {
      const testSearchId = 'test-search-id';
      const testSubSearchId = 'test-sub-search-id';

      jest.spyOn(autocountService, 'patchSubSearch').mockImplementation((searchId, subSearchId, patch) => {
        if (searchId === testSearchId) {
          return of({
            searchId: subSearchId,
            ...patch,
          } as SearchResult);
        }
      });

      actions$ = hot('-a-|', {
        a: AutocountActions.patchSubSearch({
          searchId: testSearchId,
          subSearchId: testSubSearchId,
          patch: { name: 'New SecondaryName' },
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.patchSubSearch$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.patchSubSearchSuccess({
            updatedSubSearch: {
              searchId: testSubSearchId,
              name: 'New SecondaryName',
            } as SearchResult,
          }),
        })
      );
    });

    it('should dispatch patchSubSearchFailure on error', () => {
      const testSearchId = 'test-search-id';
      const testSubSearchId = 'test-sub-search-id';

      (autocountService.patchSubSearch as jest.Mock).mockReturnValue(cold('#', {}, { error: 'error' }));

      actions$ = hot('-a-|', {
        a: AutocountActions.patchSubSearch({
          searchId: testSearchId,
          subSearchId: testSubSearchId,
          patch: { name: 'New SecondaryName' },
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.patchSubSearch$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.patchSubSearchFailure({ error: 'error' }),
        })
      );
    });
  });

  describe('commitPendingMissedSymbols$', () => {
    it('should dispatch commitPendingMissedSymbolsSuccess on success', () => {
      const pendingMissedSymbols = {
        searchId: 'testSearchId',
        searchName: 'Test Search Name',
        subSearchId: 'testSubSearchId',
      } as PendingMissedSymbolsData;

      const matches = [
        {
          height: 1,
          width: 2,
          centerX: 3,
          centerY: 4,
          confidence: 0.8,
        },
        {
          height: 10,
          width: 20,
          centerX: 30,
          centerY: 40,
          confidence: 0.95,
        },
      ] as Match[];

      const addMatchesRequest = {
        matchesToAdd: matches,
      } as AddMatchesRequest;

      (autocountService.addMatchesToSearch as jest.Mock).mockImplementation(() => {
        return of(null);
      });

      actions$ = hot('-a-|', {
        a: AutocountActions.commitPendingMissedSymbols(pendingMissedSymbols, addMatchesRequest),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.commitPendingMissedSymbols$).toBeObservable(
        hot('-a-|', { a: AutocountActions.commitPendingMissedSymbolsSuccess() })
      );
      expect(autocountEffects.commitPendingMissedSymbols$).toSatisfyOnFlush(() => {
        expect(autocountService.addMatchesToSearch).toHaveBeenCalledWith(
          pendingMissedSymbols.searchId,
          addMatchesRequest,
          pendingMissedSymbols.subSearchId
        );
        expect(mepToastService.success).toHaveBeenCalledWith('autoCount.action.commitPendingMissedSymbolsSuccess');
      });
    });

    it('should dispatch commitPendingMissedSymbolsFailure on error', () => {
      const pendingMissedSymbols = {
        searchId: 'testSearchId',
        searchName: 'Test Search Name',
      } as PendingMissedSymbolsData;

      const matches = [
        {
          height: 1,
          width: 2,
          centerX: 3,
          centerY: 4,
          confidence: 0.8,
        },
        {
          height: 10,
          width: 20,
          centerX: 30,
          centerY: 40,
          confidence: 0.95,
        },
      ] as Match[];

      const addMatchesRequest = {
        matchesToAdd: matches,
      } as AddMatchesRequest;

      (autocountService.addMatchesToSearch as jest.Mock).mockReturnValue(cold('#', {}, 'error'));

      actions$ = hot('-a-|', {
        a: AutocountActions.commitPendingMissedSymbols(pendingMissedSymbols, addMatchesRequest),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.commitPendingMissedSymbols$).toBeObservable(
        hot('-a-|', { a: AutocountActions.commitPendingMissedSymbolsFailure({ error: 'error' }) })
      );
      expect(autocountEffects.commitPendingMissedSymbols$).toSatisfyOnFlush(() => {
        expect(mepToastService.error).toHaveBeenCalledWith('autoCount.action.commitPendingMissedSymbolsFailed');
      });
    });
  });

  describe('commitPendingMissedSymbolsFailure$', () => {
    it('should reload searches on failure', () => {
      actions$ = hot('-a-|', { a: AutocountActions.commitPendingMissedSymbolsFailure({ error: 'error' }) });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.commitPendingMissedSymbolsFailure$).toBeObservable(
        hot('-a-|', { a: AutocountActions.reloadSearches() })
      );
    });
  });

  describe('runAIForSelectedDrawings$', () => {
    it('should dispatch runAIForSelectedDrawingsSuccess on success with data', () => {
      (autocountService.runAIForSelectedDrawings as jest.Mock).mockImplementation(() => {
        return of({ data: true });
      });
      autocountFacade.pendingAIDetections$ = of([]);
      autocountFacade.doneAIDetections$ = of([]);
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawings({
          estimateId: 'estimateId',
          drawingsUrl: ['drawingUrl1', 'drawingUrl2'],
          categories: ['category1', 'category2'],
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawings$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsSuccess({
            drawings: [
              { drawingUrl: 'drawingUrl1', categories: ['category1', 'category2'] },
              { drawingUrl: 'drawingUrl2', categories: ['category1', 'category2'] },
            ],
          }),
        })
      );
      expect(autocountEffects.runAIForSelectedDrawings$).toSatisfyOnFlush(() => {
        expect(autocountService.runAIForSelectedDrawings).toHaveBeenCalledWith('estimateId', [
          { drawingUrl: 'drawingUrl1', categories: ['category1', 'category2'] },
          { drawingUrl: 'drawingUrl2', categories: ['category1', 'category2'] },
        ]);
      });
    });

    it('should dispatch runAIForSelectedDrawingsError on success without data', () => {
      (autocountService.runAIForSelectedDrawings as jest.Mock).mockImplementation(() => {
        return of({ data: false });
      });
      autocountFacade.pendingAIDetections$ = of([]);
      autocountFacade.doneAIDetections$ = of([]);
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawings({
          estimateId: 'estimateId',
          drawingsUrl: ['drawingUrl1', 'drawingUrl2'],
          categories: ['category1', 'category2'],
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawings$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsFailure({ error: 'Failed to start AI for drawings' }),
        })
      );
    });

    it('should not dispatch runAIForSelectedDrawingsSuccess if AI is in pending for selected drawings', () => {
      (autocountService.runAIForSelectedDrawings as jest.Mock).mockImplementation(() => {
        return of(true);
      });
      autocountFacade.pendingAIDetections$ = of([
        {
          drawingUrl: 'drawingUrl',
          categories: ['category1', 'category2'],
        },
      ]);
      autocountFacade.doneAIDetections$ = of([]);
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawings({
          estimateId: 'estimateId',
          drawingsUrl: ['drawingUrl'],
          categories: ['category1', 'category2'],
        }),
      });
      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawings$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsSuccess({
            drawings: [],
          }),
        })
      );
      expect(autocountEffects.runAIForSelectedDrawings$).toSatisfyOnFlush(() => {
        expect(autocountService.runAIForSelectedDrawings).not.toHaveBeenCalled();
      });
    });

    it('should not dispatch runAIForSelectedDrawingsSuccess if AI is already done for selected drawings', () => {
      (autocountService.runAIForSelectedDrawings as jest.Mock).mockImplementation(() => {
        return of(true);
      });
      autocountFacade.pendingAIDetections$ = of([]);
      autocountFacade.doneAIDetections$ = of([{ drawingUrl: 'drawingUrl', categories: ['category1', 'category2'] }]);
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawings({
          estimateId: 'estimateId',
          drawingsUrl: ['drawingUrl'],
          categories: ['category1', 'category2'],
        }),
      });
      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawings$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsSuccess({
            drawings: [],
          }),
        })
      );
      expect(autocountEffects.runAIForSelectedDrawings$).toSatisfyOnFlush(() => {
        expect(autocountService.runAIForSelectedDrawings).not.toHaveBeenCalled();
      });
    });

    it('should dispatch runAIForSelectedDrawingsFailure on error', () => {
      (autocountService.runAIForSelectedDrawings as jest.Mock).mockReturnValue(cold('#', {}, { error: 'error' }));
      autocountFacade.pendingAIDetections$ = of([]);
      autocountFacade.doneAIDetections$ = of([]);
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawings({
          estimateId: 'estimateId',
          drawingsUrl: ['drawingUrl'],
          categories: ['category1', 'category2'],
        }),
      });
      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawings$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsFailure({ error: 'error' }),
        })
      );
    });

    it('should dispatch runAIForSelectedDrawingsSuccess on success with data if AI is in pending for other drawings', () => {
      (autocountService.runAIForSelectedDrawings as jest.Mock).mockImplementation(() => {
        return of({ data: true });
      });
      autocountFacade.pendingAIDetections$ = of([
        {
          drawingUrl: 'drawingUrl1',
          categories: ['category1', 'category2'],
        },
      ]);
      autocountFacade.doneAIDetections$ = of([]);
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawings({
          estimateId: 'estimateId',
          drawingsUrl: ['drawingUrl1'],
          categories: ['category3', 'category4'],
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawings$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsSuccess({
            drawings: [{ drawingUrl: 'drawingUrl1', categories: ['category3', 'category4'] }],
          }),
        })
      );
      expect(autocountEffects.runAIForSelectedDrawings$).toSatisfyOnFlush(() => {
        expect(autocountService.runAIForSelectedDrawings).toHaveBeenCalledWith('estimateId', [
          { drawingUrl: 'drawingUrl1', categories: ['category3', 'category4'] },
        ]);
      });
    });

    it('should dispatch runAIForSelectedDrawingsSuccess on success with data if AI is already done for other drawings', () => {
      (autocountService.runAIForSelectedDrawings as jest.Mock).mockImplementation(() => {
        return of({ data: true });
      });
      autocountFacade.pendingAIDetections$ = of([]);
      autocountFacade.doneAIDetections$ = of([{ drawingUrl: 'drawingUrl1', categories: ['category1', 'category2'] }]);
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawings({
          estimateId: 'estimateId',
          drawingsUrl: ['drawingUrl1'],
          categories: ['category3', 'category4'],
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawings$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsSuccess({
            drawings: [{ drawingUrl: 'drawingUrl1', categories: ['category3', 'category4'] }],
          }),
        })
      );
      expect(autocountEffects.runAIForSelectedDrawings$).toSatisfyOnFlush(() => {
        expect(autocountService.runAIForSelectedDrawings).toHaveBeenCalledWith('estimateId', [
          { drawingUrl: 'drawingUrl1', categories: ['category3', 'category4'] },
        ]);
      });
    });
  });

  describe('runAIForSelectedDrawingsV2$', () => {
    it('should dispatch runAIForSelectedDrawingsSuccess on success with data', () => {
      (autocountService.runAIForSelectedDrawingsV2 as jest.Mock).mockImplementation(() => {
        return of({ data: true });
      });
      autocountFacade.pendingAIDetections$ = of([]);
      autocountFacade.doneAIDetections$ = of([]);
      const scheduleItems = [{ id: 'item1', name: 'Item 1' }] as any[];
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawingsV2({
          estimateId: 'estimateId',
          drawingsUrls: [
            { pngDrawingUrl: 'drawingUrl1.png', pdfDrawingUrl: 'drawingUrl1.pdf' },
            { pngDrawingUrl: 'drawingUrl2.png', pdfDrawingUrl: 'drawingUrl2.pdf' },
          ],
          categories: ['category1', 'category2'],
          scheduleItems,
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsSuccess({
            drawings: [
              { drawingUrl: 'drawingUrl1.png', categories: ['category1', 'category2'], scheduleItems },
              { drawingUrl: 'drawingUrl2.png', categories: ['category1', 'category2'], scheduleItems },
            ],
          }),
        })
      );
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toSatisfyOnFlush(() => {
        expect(autocountService.runAIForSelectedDrawingsV2).toHaveBeenCalledWith('estimateId', [
          {
            drawingUrl: 'drawingUrl1.png',
            pdfDrawingUrl: 'drawingUrl1.pdf',
            categories: ['category1', 'category2'],
            scheduleItems,
          },
          {
            drawingUrl: 'drawingUrl2.png',
            pdfDrawingUrl: 'drawingUrl2.pdf',
            categories: ['category1', 'category2'],
            scheduleItems,
          },
        ]);
      });
    });

    it('should dispatch runAIForSelectedDrawingsError on success without data', () => {
      (autocountService.runAIForSelectedDrawingsV2 as jest.Mock).mockImplementation(() => {
        return of({ data: false });
      });
      autocountFacade.pendingAIDetections$ = of([]);
      autocountFacade.doneAIDetections$ = of([]);
      const scheduleItems = [{ id: 'item1', name: 'Item 1' }] as any[];
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawingsV2({
          estimateId: 'estimateId',
          drawingsUrls: [{ pngDrawingUrl: 'drawingUrl1.png', pdfDrawingUrl: 'drawingUrl1.pdf' }],
          categories: ['category1', 'category2'],
          scheduleItems,
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsFailure({ error: 'Failed to start AI for drawings' }),
        })
      );
    });

    it('should not dispatch runAIForSelectedDrawingsSuccess if AI is in pending for selected drawings for both categories and Schedule Items', () => {
      (autocountService.runAIForSelectedDrawingsV2 as jest.Mock).mockImplementation(() => {
        return of(true);
      });
      autocountFacade.pendingAIDetections$ = of([
        {
          drawingUrl: 'drawingUrl.png',
          categories: ['category1', 'category2', 'A1'],
        },
      ]);
      autocountFacade.doneAIDetections$ = of([]);
      const scheduleItems = [{ key: 'A1', category: 'Category1' }] as any[];
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawingsV2({
          estimateId: 'estimateId',
          drawingsUrls: [{ pngDrawingUrl: 'drawingUrl.png', pdfDrawingUrl: 'drawingUrl.pdf' }],
          categories: ['category1', 'category2'],
          scheduleItems,
        }),
      });
      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsSuccess({
            drawings: [],
          }),
        })
      );
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toSatisfyOnFlush(() => {
        expect(autocountService.runAIForSelectedDrawingsV2).not.toHaveBeenCalled();
      });
    });

    it('should not dispatch runAIForSelectedDrawingsSuccess if AI is already done for selected drawings', () => {
      (autocountService.runAIForSelectedDrawingsV2 as jest.Mock).mockImplementation(() => {
        return of(true);
      });
      autocountFacade.pendingAIDetections$ = of([]);
      autocountFacade.doneAIDetections$ = of([
        { drawingUrl: 'drawingUrl.png', categories: ['category1', 'category2', 'A1'] },
      ]);
      const scheduleItems = [{ key: 'A1', category: 'Category1' }] as any[];
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawingsV2({
          estimateId: 'estimateId',
          drawingsUrls: [{ pngDrawingUrl: 'drawingUrl.png', pdfDrawingUrl: 'drawingUrl.pdf' }],
          categories: ['category1', 'category2'],
          scheduleItems,
        }),
      });
      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsSuccess({
            drawings: [],
          }),
        })
      );
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toSatisfyOnFlush(() => {
        expect(autocountService.runAIForSelectedDrawingsV2).not.toHaveBeenCalled();
      });
    });

    it('should dispatch runAIForSelectedDrawingsFailure on error', () => {
      (autocountService.runAIForSelectedDrawingsV2 as jest.Mock).mockReturnValue(cold('#', {}, { error: 'error' }));
      autocountFacade.pendingAIDetections$ = of([]);
      autocountFacade.doneAIDetections$ = of([]);
      const scheduleItems = [{ key: 'A1', category: 'Category1' }] as any[];
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawingsV2({
          estimateId: 'estimateId',
          drawingsUrls: [{ pngDrawingUrl: 'drawingUrl.png', pdfDrawingUrl: 'drawingUrl.pdf' }],
          categories: ['category1', 'category2'],
          scheduleItems,
        }),
      });
      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsFailure({ error: 'error' }),
        })
      );
    });

    it('should dispatch runAIForSelectedDrawingsSuccess on success with data if AI is in pending for different categories', () => {
      (autocountService.runAIForSelectedDrawingsV2 as jest.Mock).mockImplementation(() => {
        return of({ data: true });
      });
      autocountFacade.pendingAIDetections$ = of([
        {
          drawingUrl: 'drawingUrl1.png',
          categories: ['category1', 'category2'],
        },
      ]);
      autocountFacade.doneAIDetections$ = of([]);
      const scheduleItems = [] as any[];
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawingsV2({
          estimateId: 'estimateId',
          drawingsUrls: [{ pngDrawingUrl: 'drawingUrl1.png', pdfDrawingUrl: 'drawingUrl1.pdf' }],
          categories: ['category3', 'category4'],
          scheduleItems,
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsSuccess({
            drawings: [{ drawingUrl: 'drawingUrl1.png', categories: ['category3', 'category4'], scheduleItems }],
          }),
        })
      );
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toSatisfyOnFlush(() => {
        expect(autocountService.runAIForSelectedDrawingsV2).toHaveBeenCalledWith('estimateId', [
          {
            drawingUrl: 'drawingUrl1.png',
            pdfDrawingUrl: 'drawingUrl1.pdf',
            categories: ['category3', 'category4'],
            scheduleItems,
          },
        ]);
      });
    });

    it('should dispatch runAIForSelectedDrawingsSuccess on success with data if AI is in pending for different schedule keys', () => {
      (autocountService.runAIForSelectedDrawingsV2 as jest.Mock).mockImplementation(() => {
        return of({ data: true });
      });
      autocountFacade.pendingAIDetections$ = of([
        {
          drawingUrl: 'drawingUrl1.png',
          categories: ['category1', 'category2', 'A1'],
        },
      ]);
      autocountFacade.doneAIDetections$ = of([]);
      const scheduleItems = [{ key: 'A2', category: 'category1' }] as any[];
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawingsV2({
          estimateId: 'estimateId',
          drawingsUrls: [{ pngDrawingUrl: 'drawingUrl1.png', pdfDrawingUrl: 'drawingUrl1.pdf' }],
          categories: [],
          scheduleItems,
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsSuccess({
            drawings: [{ drawingUrl: 'drawingUrl1.png', categories: [], scheduleItems }],
          }),
        })
      );
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toSatisfyOnFlush(() => {
        expect(autocountService.runAIForSelectedDrawingsV2).toHaveBeenCalledWith('estimateId', [
          { drawingUrl: 'drawingUrl1.png', pdfDrawingUrl: 'drawingUrl1.pdf', categories: [], scheduleItems },
        ]);
      });
    });

    it('should dispatch runAIForSelectedDrawingsSuccess on success with data if AI is already done for different categories', () => {
      (autocountService.runAIForSelectedDrawingsV2 as jest.Mock).mockImplementation(() => {
        return of({ data: true });
      });
      autocountFacade.pendingAIDetections$ = of([]);
      autocountFacade.doneAIDetections$ = of([
        { drawingUrl: 'drawingUrl1.png', categories: ['category1', 'category2'] },
      ]);
      const scheduleItems = [] as any[];
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawingsV2({
          estimateId: 'estimateId',
          drawingsUrls: [{ pngDrawingUrl: 'drawingUrl1.png', pdfDrawingUrl: 'drawingUrl1.pdf' }],
          categories: ['category3', 'category4'],
          scheduleItems,
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsSuccess({
            drawings: [{ drawingUrl: 'drawingUrl1.png', categories: ['category3', 'category4'], scheduleItems }],
          }),
        })
      );
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toSatisfyOnFlush(() => {
        expect(autocountService.runAIForSelectedDrawingsV2).toHaveBeenCalledWith('estimateId', [
          {
            drawingUrl: 'drawingUrl1.png',
            pdfDrawingUrl: 'drawingUrl1.pdf',
            categories: ['category3', 'category4'],
            scheduleItems,
          },
        ]);
      });
    });

    it('should dispatch runAIForSelectedDrawingsSuccess on success with data if AI is already done for different keys', () => {
      (autocountService.runAIForSelectedDrawingsV2 as jest.Mock).mockImplementation(() => {
        return of({ data: true });
      });
      autocountFacade.pendingAIDetections$ = of([]);
      autocountFacade.doneAIDetections$ = of([
        { drawingUrl: 'drawingUrl1.png', categories: ['category1', 'category2', 'A1', 'A2'] },
      ]);
      const scheduleItems = [{ key: 'A3', category: 'category1' }] as any[];
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawingsV2({
          estimateId: 'estimateId',
          drawingsUrls: [{ pngDrawingUrl: 'drawingUrl1.png', pdfDrawingUrl: 'drawingUrl1.pdf' }],
          categories: ['category3', 'category4'],
          scheduleItems,
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsSuccess({
            drawings: [
              {
                drawingUrl: 'drawingUrl1.png',
                categories: ['category3', 'category4'],
                scheduleItems: [{ key: 'A3', category: 'category1' }],
              },
            ],
          }),
        })
      );
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toSatisfyOnFlush(() => {
        expect(autocountService.runAIForSelectedDrawingsV2).toHaveBeenCalledWith('estimateId', [
          {
            drawingUrl: 'drawingUrl1.png',
            pdfDrawingUrl: 'drawingUrl1.pdf',
            categories: ['category3', 'category4'],
            scheduleItems: [{ key: 'A3', category: 'category1' }],
          },
        ]);
      });
    });

    it('should filter out categories that are already pending and only include different ones', () => {
      (autocountService.runAIForSelectedDrawingsV2 as jest.Mock).mockImplementation(() => {
        return of({ data: true });
      });
      autocountFacade.pendingAIDetections$ = of([
        {
          drawingUrl: 'drawingUrl1.png',
          categories: ['category1'],
        },
      ]);
      autocountFacade.doneAIDetections$ = of([]);
      const scheduleItems = [{ key: 'A1', category: 'category1' }] as any[];
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawingsV2({
          estimateId: 'estimateId',
          drawingsUrls: [{ pngDrawingUrl: 'drawingUrl1.png', pdfDrawingUrl: 'drawingUrl1.pdf' }],
          categories: ['category1', 'category2', 'category3'],
          scheduleItems,
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsSuccess({
            drawings: [{ drawingUrl: 'drawingUrl1.png', categories: ['category2', 'category3'], scheduleItems }],
          }),
        })
      );
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toSatisfyOnFlush(() => {
        expect(autocountService.runAIForSelectedDrawingsV2).toHaveBeenCalledWith('estimateId', [
          {
            drawingUrl: 'drawingUrl1.png',
            pdfDrawingUrl: 'drawingUrl1.pdf',
            categories: ['category2', 'category3'],
            scheduleItems,
          },
        ]);
      });
    });

    it('should filter out schedule keys that are already pending and only include different ones', () => {
      (autocountService.runAIForSelectedDrawingsV2 as jest.Mock).mockImplementation(() => {
        return of({ data: true });
      });
      autocountFacade.pendingAIDetections$ = of([
        {
          drawingUrl: 'drawingUrl1.png',
          categories: ['category1', 'A1'],
        },
      ]);
      autocountFacade.doneAIDetections$ = of([]);
      const scheduleItems = [
        { key: 'A1', category: 'category1' },
        { key: 'A2', category: 'category1' },
      ] as any[];
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawingsV2({
          estimateId: 'estimateId',
          drawingsUrls: [{ pngDrawingUrl: 'drawingUrl1.png', pdfDrawingUrl: 'drawingUrl1.pdf' }],
          categories: ['category1', 'category2', 'category3'],
          scheduleItems,
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsSuccess({
            drawings: [
              {
                drawingUrl: 'drawingUrl1.png',
                categories: ['category2', 'category3'],
                scheduleItems: [{ key: 'A2', category: 'category1' }],
              },
            ],
          }),
        })
      );
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toSatisfyOnFlush(() => {
        expect(autocountService.runAIForSelectedDrawingsV2).toHaveBeenCalledWith('estimateId', [
          {
            drawingUrl: 'drawingUrl1.png',
            pdfDrawingUrl: 'drawingUrl1.pdf',
            categories: ['category2', 'category3'],
            scheduleItems: [{ key: 'A2', category: 'category1' }],
          },
        ]);
      });
    });

    it('should filter out categories that are already done and only include different ones', () => {
      (autocountService.runAIForSelectedDrawingsV2 as jest.Mock).mockImplementation(() => {
        return of({ data: true });
      });
      autocountFacade.pendingAIDetections$ = of([]);
      autocountFacade.doneAIDetections$ = of([
        {
          drawingUrl: 'drawingUrl1.png',
          categories: ['category1'],
        },
      ]);
      const scheduleItems = [] as any[];
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawingsV2({
          estimateId: 'estimateId',
          drawingsUrls: [{ pngDrawingUrl: 'drawingUrl1.png', pdfDrawingUrl: 'drawingUrl1.pdf' }],
          categories: ['category1', 'category2', 'category3'],
          scheduleItems,
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsSuccess({
            drawings: [{ drawingUrl: 'drawingUrl1.png', categories: ['category2', 'category3'], scheduleItems }],
          }),
        })
      );
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toSatisfyOnFlush(() => {
        expect(autocountService.runAIForSelectedDrawingsV2).toHaveBeenCalledWith('estimateId', [
          {
            drawingUrl: 'drawingUrl1.png',
            pdfDrawingUrl: 'drawingUrl1.pdf',
            categories: ['category2', 'category3'],
            scheduleItems,
          },
        ]);
      });
    });

    it('should filter out schedule keys that are already done and only include different ones', () => {
      (autocountService.runAIForSelectedDrawingsV2 as jest.Mock).mockImplementation(() => {
        return of({ data: true });
      });
      autocountFacade.pendingAIDetections$ = of([]);
      autocountFacade.doneAIDetections$ = of([
        {
          drawingUrl: 'drawingUrl1.png',
          categories: ['category1', 'A1'],
        },
      ]);
      const scheduleItems = [
        { key: 'A1', category: 'category1' },
        { key: 'A2', category: 'category1' },
      ] as any[];

      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawingsV2({
          estimateId: 'estimateId',
          drawingsUrls: [{ pngDrawingUrl: 'drawingUrl1.png', pdfDrawingUrl: 'drawingUrl1.pdf' }],
          categories: ['category1', 'category2', 'category3'],
          scheduleItems,
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsSuccess({
            drawings: [
              {
                drawingUrl: 'drawingUrl1.png',
                categories: ['category2', 'category3'],
                scheduleItems: [{ key: 'A2', category: 'category1' }],
              },
            ],
          }),
        })
      );
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toSatisfyOnFlush(() => {
        expect(autocountService.runAIForSelectedDrawingsV2).toHaveBeenCalledWith('estimateId', [
          {
            drawingUrl: 'drawingUrl1.png',
            pdfDrawingUrl: 'drawingUrl1.pdf',
            categories: ['category2', 'category3'],
            scheduleItems: [{ key: 'A2', category: 'category1' }],
          },
        ]);
      });
    });

    it('should prioritize pending detection over done detection when filtering categories', () => {
      (autocountService.runAIForSelectedDrawingsV2 as jest.Mock).mockImplementation(() => {
        return of({ data: true });
      });
      autocountFacade.pendingAIDetections$ = of([
        {
          drawingUrl: 'drawingUrl1.png',
          categories: ['category1'],
        },
      ]);
      autocountFacade.doneAIDetections$ = of([
        {
          drawingUrl: 'drawingUrl1.png',
          categories: ['category2'],
        },
      ]);
      const scheduleItems = [] as any[];
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawingsV2({
          estimateId: 'estimateId',
          drawingsUrls: [{ pngDrawingUrl: 'drawingUrl1.png', pdfDrawingUrl: 'drawingUrl1.pdf' }],
          categories: ['category1', 'category2', 'category3'],
          scheduleItems,
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsSuccess({
            drawings: [{ drawingUrl: 'drawingUrl1.png', categories: ['category2', 'category3'], scheduleItems }],
          }),
        })
      );
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toSatisfyOnFlush(() => {
        expect(autocountService.runAIForSelectedDrawingsV2).toHaveBeenCalledWith('estimateId', [
          {
            drawingUrl: 'drawingUrl1.png',
            pdfDrawingUrl: 'drawingUrl1.pdf',
            categories: ['category2', 'category3'],
            scheduleItems,
          },
        ]);
      });
    });

    it('should prioritize pending detection over done detection when filtering schedule keys', () => {
      (autocountService.runAIForSelectedDrawingsV2 as jest.Mock).mockImplementation(() => {
        return of({ data: true });
      });
      autocountFacade.pendingAIDetections$ = of([
        {
          drawingUrl: 'drawingUrl1.png',
          categories: ['category1', 'A1'],
        },
      ]);
      autocountFacade.doneAIDetections$ = of([
        {
          drawingUrl: 'drawingUrl1.png',
          categories: ['category2', 'A2'],
        },
      ]);
      const scheduleItems = [
        { key: 'A1', category: 'category1' },
        { key: 'A2', category: 'category1' },
        { key: 'A3', category: 'category1' },
      ] as any[];
      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawingsV2({
          estimateId: 'estimateId',
          drawingsUrls: [{ pngDrawingUrl: 'drawingUrl1.png', pdfDrawingUrl: 'drawingUrl1.pdf' }],
          categories: ['category1', 'category2', 'category3'],
          scheduleItems,
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsSuccess({
            drawings: [
              {
                drawingUrl: 'drawingUrl1.png',
                categories: ['category2', 'category3'],
                scheduleItems: [
                  { key: 'A2', category: 'category1' },
                  { key: 'A3', category: 'category1' },
                ],
              },
            ],
          }),
        })
      );
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toSatisfyOnFlush(() => {
        expect(autocountService.runAIForSelectedDrawingsV2).toHaveBeenCalledWith('estimateId', [
          {
            drawingUrl: 'drawingUrl1.png',
            pdfDrawingUrl: 'drawingUrl1.pdf',
            categories: ['category2', 'category3'],
            scheduleItems: [
              { key: 'A2', category: 'category1' },
              { key: 'A3', category: 'category1' },
            ],
          },
        ]);
      });
    });

    it('should handle multiple drawings with mixed pending and done statuses', () => {
      (autocountService.runAIForSelectedDrawingsV2 as jest.Mock).mockImplementation(() => {
        return of({ data: true });
      });
      autocountFacade.pendingAIDetections$ = of([
        {
          drawingUrl: 'drawingUrl1.png',
          categories: ['category1', 'A1'],
        },
      ]);
      autocountFacade.doneAIDetections$ = of([
        {
          drawingUrl: 'drawingUrl2.png',
          categories: ['category1', 'A1'],
        },
      ]);

      actions$ = hot('-a-|', {
        a: AutocountActions.runAIForSelectedDrawingsV2({
          estimateId: 'estimateId',
          drawingsUrls: [
            { pngDrawingUrl: 'drawingUrl1.png', pdfDrawingUrl: 'drawingUrl1.pdf' },
            { pngDrawingUrl: 'drawingUrl2.png', pdfDrawingUrl: 'drawingUrl2.pdf' },
            { pngDrawingUrl: 'drawingUrl3.png', pdfDrawingUrl: 'drawingUrl3.pdf' },
          ],
          categories: ['category1', 'category2'],
          scheduleItems: [
            { key: 'A2', category: 'category1' },
            { key: 'A1', category: 'category1' },
          ],
        }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.runAIForSelectedDrawingsSuccess({
            drawings: [
              {
                drawingUrl: 'drawingUrl1.png',
                categories: ['category2'],
                scheduleItems: [{ key: 'A2', category: 'category1' }],
              },
              {
                drawingUrl: 'drawingUrl2.png',
                categories: ['category2'],
                scheduleItems: [{ key: 'A2', category: 'category1' }],
              },
              {
                drawingUrl: 'drawingUrl3.png',
                categories: ['category1', 'category2'],
                scheduleItems: [
                  { key: 'A2', category: 'category1' },
                  { key: 'A1', category: 'category1' },
                ],
              },
            ],
          }),
        })
      );
      expect(autocountEffects.runAIForSelectedDrawingsV2$).toSatisfyOnFlush(() => {
        expect(autocountService.runAIForSelectedDrawingsV2).toHaveBeenCalledWith('estimateId', [
          {
            drawingUrl: 'drawingUrl1.png',
            pdfDrawingUrl: 'drawingUrl1.pdf',
            categories: ['category2'],
            scheduleItems: [{ key: 'A2', category: 'category1' }],
          },
          {
            drawingUrl: 'drawingUrl2.png',
            pdfDrawingUrl: 'drawingUrl2.pdf',
            categories: ['category2'],
            scheduleItems: [{ key: 'A2', category: 'category1' }],
          },
          {
            drawingUrl: 'drawingUrl3.png',
            pdfDrawingUrl: 'drawingUrl3.pdf',
            categories: ['category1', 'category2'],
            scheduleItems: [
              { key: 'A2', category: 'category1' },
              { key: 'A1', category: 'category1' },
            ],
          },
        ]);
      });
    });
  });

  describe('loadDoneAIDetectionsForEstimate$', () => {
    it('should dispatch loadDoneAIDetectionsForEstimateSuccess on success', () => {
      const doneAIStatus: AIDetectionStatus[] = [{ drawingUrl: 'drawingUrl', categories: ['category1', 'category2'] }];

      (autocountService.loadDoneAIDetectionsForEstimate as jest.Mock).mockReturnValue(of({ data: doneAIStatus }));

      actions$ = hot('-a-|', {
        a: AutocountActions.loadDoneAIDetectionsForEstimate('estimateId'),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.loadDoneAIDetectionsForEstimate$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.loadDoneAIDetectionsForEstimateSuccess({
            drawings: doneAIStatus,
          }),
        })
      );
      expect(autocountEffects.loadDoneAIDetectionsForEstimate$).toSatisfyOnFlush(() => {
        expect(autocountService.loadDoneAIDetectionsForEstimate).toHaveBeenCalledWith('estimateId');
      });
    });

    it('should dispatch loadDoneAIDetectionsForEstimateFailure on error', () => {
      (autocountService.loadDoneAIDetectionsForEstimate as jest.Mock).mockReturnValue(
        cold('#', {}, { error: 'error' })
      );

      actions$ = hot('-a-|', {
        a: AutocountActions.loadDoneAIDetectionsForEstimate('estimateId'),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.loadDoneAIDetectionsForEstimate$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.loadDoneAIDetectionsForEstimateFailure({ error: 'error' }),
        })
      );
    });
  });

  describe('savePendingMissedSymbolsOnContextChange', () => {
    it('should call autocountFacade.commitPendingMissedSymbols on activeContext changed', () => {
      autocountFacade.commitPendingMissedSymbols = jest.fn().mockName('commitPendingMissedSymbols');
      const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.ReviewingInGrid });
      autocountFacade.activeContext$ = activeContext$;

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountFacade.commitPendingMissedSymbols).toHaveBeenCalledTimes(1);
    });

    it('should not call autocountFacade.commitPendingMissedSymbols if activeContext is AddingMissedSymbols', () => {
      autocountFacade.commitPendingMissedSymbols = jest.fn().mockName('commitPendingMissedSymbols');
      const activeContext$ = new BehaviorSubject<AutocountContext>({
        type: AutocountContextType.AddingMissedSymbols,
        radius: 1,
      });
      autocountFacade.activeContext$ = activeContext$;

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountFacade.commitPendingMissedSymbols).not.toHaveBeenCalled();
    });
  });

  describe('createAISymbols$', () => {
    it('should dispatch createAISymbolsSuccess on success', () => {
      const createAISymbolsRequest: CreateAISymbolsRequest = {
        bBoxes: [
          { centerX: 10, centerY: 10, width: 5, height: 5 },
          { centerX: 20, centerY: 20, width: 5, height: 5 },
        ],
        drawingUrl: 'drawingUrl',
        category: AutocountAICategory.Communications,
        className: 'className',
      };

      (aiSymbolService.createAISymbols as jest.Mock).mockReturnValue(of(undefined));

      actions$ = hot('-a-|', {
        a: AutocountActions.createAISymbols({ createAISymbolsRequest }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.createAISymbols$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.createAISymbolsSuccess(),
        })
      );

      expect(autocountEffects.createAISymbols$).toSatisfyOnFlush(() => {
        expect(aiSymbolService.createAISymbols).toHaveBeenCalledWith(createAISymbolsRequest);
      });
    });

    it('should dispatch createAISymbolsFailure on error', () => {
      const createAISymbolsRequest: CreateAISymbolsRequest = {
        bBoxes: [{ centerX: 10, centerY: 10, width: 5, height: 5 }],
        drawingUrl: 'drawingUrl',
        category: AutocountAICategory.Communications,
        className: 'className',
      };

      (aiSymbolService.createAISymbols as jest.Mock).mockReturnValue(cold('#', {}, { error: 'error' }));

      actions$ = hot('-a-|', {
        a: AutocountActions.createAISymbols({ createAISymbolsRequest }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.createAISymbols$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.createAISymbolsFailure({ error: { error: 'error' } }),
        })
      );

      expect(autocountEffects.createAISymbols$).toSatisfyOnFlush(() => {
        expect(aiSymbolService.createAISymbols).toHaveBeenCalledWith(createAISymbolsRequest);
      });
    });
  });

  describe('loadAISymbols$', () => {
    it('should dispatch loadAISymbolsSuccess on success', () => {
      const aiSymbols: AISymbol[] = [
        {
          id: 'symbol1',
          category: AutocountAICategory.Communications,
          iconUrl: 'iconUrl1',
          name: 'symbolName1',
        },
        {
          id: 'symbol2',
          category: AutocountAICategory.FireAlarm,
          iconUrl: 'iconUrl2',
          name: 'symbolName2',
        },
      ];

      actions$ = hot('-a-|', {
        a: AutocountActions.loadAISymbols(),
      });

      (aiSymbolService.loadAISymbols as jest.Mock).mockReturnValue(of(aiSymbols));

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.loadAISymbols$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.loadAISymbolsSuccess({ aiSymbols }),
        })
      );

      expect(autocountEffects.loadAISymbols$).toSatisfyOnFlush(() => {
        expect(aiSymbolService.loadAISymbols).toHaveBeenCalled();
      });
    });

    it('should dispatch loadAISymbolsFailure on error', () => {
      (aiSymbolService.loadAISymbols as jest.Mock).mockReturnValue(cold('#', {}, { error: 'error' }));

      actions$ = hot('-a-|', {
        a: AutocountActions.loadAISymbols(),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.loadAISymbols$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.loadAISymbolsFailure({ error: { error: 'error' } }),
        })
      );

      expect(autocountEffects.loadAISymbols$).toSatisfyOnFlush(() => {
        expect(aiSymbolService.loadAISymbols).toHaveBeenCalled();
      });
    });
  });

  describe('deleteAISymbol$', () => {
    it('should dispatch deleteAISymbolSuccess on success', () => {
      const symbolId = 'symbolId';
      (aiSymbolService.deleteAISymbols as jest.Mock).mockReturnValue(of(undefined));

      actions$ = hot('-a-|', {
        a: AutocountActions.deleteAISymbols({ symbolIds: [symbolId] }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.deleteAISymbols$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.deleteAISymbolsSuccess({ symbolIds: [symbolId] }),
        })
      );

      expect(autocountEffects.deleteAISymbols$).toSatisfyOnFlush(() => {
        expect(aiSymbolService.deleteAISymbols).toHaveBeenCalledWith([symbolId]);
      });
    });

    it('should dispatch deleteAISymbolsFailure on error', () => {
      const symbolId = 'symbolId';
      (aiSymbolService.deleteAISymbols as jest.Mock).mockReturnValue(cold('#', {}, { error: 'error' }));

      actions$ = hot('-a-|', {
        a: AutocountActions.deleteAISymbols({ symbolIds: [symbolId] }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.deleteAISymbols$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.deleteAISymbolsFailure({ error: { error: 'error' } }),
        })
      );

      expect(autocountEffects.deleteAISymbols$).toSatisfyOnFlush(() => {
        expect(aiSymbolService.deleteAISymbols).toHaveBeenCalledWith([symbolId]);
      });
    });
  });

  describe('patchAISymbols$', () => {
    it('should dispatch patchAISymbolsSuccess on success', () => {
      const aiSymbolsPatch = {
        symbolsIds: ['symbol1'],
        category: AutocountAICategory.FireAlarm,
      };
      const updatedAISymbols: AISymbol[] = [
        {
          id: 'symbol1',
          category: AutocountAICategory.FireAlarm,
          iconUrl: 'iconUrl1',
          name: 'updatedSymbolName1',
        },
      ];

      actions$ = hot('-a-|', {
        a: AutocountActions.patchAISymbols({ aiSymbolsPatch }),
      });

      (aiSymbolService.patchAISymbols as jest.Mock).mockReturnValue(of(updatedAISymbols));

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.patchAISymbols$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.patchAISymbolsSuccess({ updatedAISymbols }),
        })
      );

      expect(autocountEffects.patchAISymbols$).toSatisfyOnFlush(() => {
        expect(aiSymbolService.patchAISymbols).toHaveBeenCalledWith(aiSymbolsPatch);
      });
    });

    it('should dispatch patchAISymbolsFailure on error', () => {
      const aiSymbolsPatch = {
        symbolsIds: ['symbol1'],
        category: AutocountAICategory.FireAlarm,
      };

      (aiSymbolService.patchAISymbols as jest.Mock).mockReturnValue(cold('#', {}, { error: 'error' }));

      actions$ = hot('-a-|', {
        a: AutocountActions.patchAISymbols({ aiSymbolsPatch }),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.patchAISymbols$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.patchAISymbolsFailure({ error: { error: 'error' } }),
        })
      );

      expect(autocountEffects.patchAISymbols$).toSatisfyOnFlush(() => {
        expect(aiSymbolService.patchAISymbols).toHaveBeenCalledWith(aiSymbolsPatch);
      });
    });
  });

  describe('loadAISymbolCategories$', () => {
    it('should dispatch loadAISymbolCategoriesSuccess on success', () => {
      const aiSymbolCategories: AutocountAICategory[] = [
        AutocountAICategory.Communications,
        AutocountAICategory.FireAlarm,
      ];

      actions$ = hot('-a-|', {
        a: AutocountActions.loadAISymbolCategories(),
      });

      (aiSymbolService.loadAISymbolCategories as jest.Mock).mockReturnValue(of(aiSymbolCategories));

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.loadAISymbolCategories$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.loadAISymbolCategoriesSuccess({ aiSymbolCategories }),
        })
      );

      expect(autocountEffects.loadAISymbolCategories$).toSatisfyOnFlush(() => {
        expect(aiSymbolService.loadAISymbolCategories).toHaveBeenCalled();
      });
    });

    it('should dispatch loadAISymbolCategoriesFailure on error', () => {
      (aiSymbolService.loadAISymbolCategories as jest.Mock).mockReturnValue(cold('#', {}, { error: 'error' }));

      actions$ = hot('-a-|', {
        a: AutocountActions.loadAISymbolCategories(),
      });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.loadAISymbolCategories$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.loadAISymbolCategoriesFailure({ error: { error: 'error' } }),
        })
      );

      expect(autocountEffects.loadAISymbolCategories$).toSatisfyOnFlush(() => {
        expect(aiSymbolService.loadAISymbolCategories).toHaveBeenCalled();
      });
    });
  });
});
