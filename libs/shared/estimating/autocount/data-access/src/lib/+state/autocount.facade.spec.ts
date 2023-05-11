import { TestBed } from '@angular/core/testing';
import {
  Count,
  MatchSelection,
  RepeatSearchOptions,
  RepeatSearchSource,
  RepeatSearchTarget,
  SearchPatchOption,
  SearchResult,
  SearchTemplate,
  UpdateSubSearchModel,
} from '@hcworkspace/shared/estimating/autocount/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as AutocountActions from './autocount.actions';
import { AutocountFacade } from './autocount.facade';
import { AutocountPartialState, initialState } from './autocount.reducer';
import * as AutocountSelectors from './autocount.selectors';

describe('AutocountFacade', () => {
  let autocountFacade: AutocountFacade;
  let store: MockStore<AutocountPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AutocountFacade, provideMockStore({ initialState })],
    });

    store = TestBed.inject(Store) as MockStore<AutocountPartialState>;
    spyOn(store, 'dispatch');
    spyOn(store, 'select');
  });

  it('activeDrawingSearches$ should return selected from store', (done) => {
    const activeDrawingSearches: SearchResult[] = [
      { name: 'test1' } as SearchResult,
      { name: 'test2' } as SearchResult,
    ];

    (store.select as jasmine.Spy).and.callFake((selector) => {
      if (selector === AutocountSelectors.getActiveDrawingSearches) {
        return of(activeDrawingSearches);
      }
      return EMPTY;
    });
    autocountFacade = TestBed.inject(AutocountFacade);

    autocountFacade.activeDrawingSearches$.subscribe((data) => {
      expect(data).toEqual(activeDrawingSearches);
      done();
    });
  });

  describe('loadSearchResults', () => {
    it('should dispatch load action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      autocountFacade.loadSearchResults('test-url');
      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.loadSearches('test-url'));
    });
  });

  describe('createPatternSearch', () => {
    it('should dispatch create action', () => {
      const template = {
        name: 'template',
      } as SearchTemplate;
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.createPatternSearch(template);

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.createPatternSearch(template));
    });
  });

  describe('deletePatternSearch', () => {
    it('should dispatch delete search action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.deletePatternSearch('searchId');

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.deletePatternSearch('searchId'));
    });
  });

  describe('deletePatternSubSearch', () => {
    it('should dispatch delete sub search action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.deletePatternSubSearch('searchId', 'subSearchId');

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.deletePatternSubSearch('searchId', 'subSearchId'));
    });
  });

  describe('setSelectedSearchId', () => {
    it('should dispatch set selected search id action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.setSelectedSearchId('searchId');

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.setSelectedSearchId('searchId'));
    });
  });

  describe('setTranslationLoaded', () => {
    it('should dispatch setTranslationLoaded action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.setTranslationLoaded(true);

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.setTranslationLoaded(true));
    });
  });

  describe('updateSelectedMatches', () => {
    it('should dispatch updateSelectedMatches action', () => {
      const selectedMatches: MatchSelection[] = [{ searchId: 'search-Id1', className: 'match2', selected: true }];

      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.updateSelectedMatches(selectedMatches);

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.updateSelectedMatches({ selectedMatches }));
    });
  });

  describe('deletePatternSearchMatches', () => {
    it('should dispatch delete matches action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.deletePatternSearchMatches('searchId', ['match23']);

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.deletePatternSearchMatches('searchId', ['match23']));
    });
  });

  describe('deleteSelectedMatches', () => {
    it('should dispatch deleteSelectedMatches', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.deleteSelectedMatches();

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.deleteSelectedMatches());
    });
  });

  describe('updateCounts', () => {
    it('should dispatch update Counts action', () => {
      const counts: Count[] = [
        {
          centerX: 100,
          centerY: 100,
          width: 100,
          height: 100,
        },
      ];
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.updateCounts('test-url', counts);

      expect(store.dispatch).toHaveBeenCalledWith(
        AutocountActions.updateCounts({ drawingUrl: 'test-url', counts: counts })
      );
    });
  });

  describe('repeatSearches', () => {
    it('should dispatch repeat searches action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      const searchIds = ['searchId1', 'searchId2'];
      const targets: RepeatSearchTarget[] = [
        {
          fileUrl: 'fileUrl1',
          workspaceLabel: 'label1',
          subRegionPoints: [
            { x: 2, y: 3 },
            { x: 2, y: 3 },
            { x: 2, y: 3 },
            { x: 2, y: 3 },
          ],
        },
        {
          fileUrl: 'fileUrl2',
          workspaceLabel: 'label2',
          subRegionPoints: [
            { x: 2, y: 3 },
            { x: 2, y: 3 },
            { x: 2, y: 3 },
            { x: 2, y: 3 },
          ],
        },
      ];

      autocountFacade.repeatSearches(searchIds, targets);

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.repeatSearches(searchIds, targets));
    });
  });

  describe('rerunSearch', () => {
    it('should dispatch rerun searches action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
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

      autocountFacade.rerunSearch(repeatSearchSource, fileUrl, options);

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.rerunSearch(repeatSearchSource, fileUrl, options));
    });
  });

  describe('patchSearch()', () => {
    it('should dispatch patch search action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      const searchId = 'searchId';
      const searchPatchOptions: SearchPatchOption[] = [
        {
          op: 'replace',
          path: '/prop-name',
          value: 'something',
        },
      ];

      autocountFacade.patchSearch(searchId, searchPatchOptions);
      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.patchSearch(searchId, searchPatchOptions));
    });
  });

  describe('patchSearch()', () => {
    it('should dispatch update sub-Search action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      const subSearchModel: UpdateSubSearchModel = {
        layerId: 'layerId',
        searchId: 'searchId',
        styleId: 'styleId',
        subSearchId: 'sub-SearchId',
      };

      autocountFacade.updateSubSearch(subSearchModel);
      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.updateSubSearch({ subSearchModel }));
    });
  });
});
