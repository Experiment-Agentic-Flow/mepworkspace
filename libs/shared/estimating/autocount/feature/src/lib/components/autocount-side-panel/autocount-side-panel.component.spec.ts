import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { Match, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import {
  DxAccordionTestDoubleComponent,
  DxTemplateTestDoubleDirective,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { hot } from 'jasmine-marbles';
import { MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, NEVER, of } from 'rxjs';
import { AutocountImageService } from '../../application-services/autocount-image.service';
import { SearchResultService } from '../../application-services/search-result.service';
import { StateService } from '../../application-services/state.service';
import { AutoCountSidePanelComponent, AUTOCOUNT_POLL_INTERVAL_MS } from './autocount-side-panel.component';

describe('AutocountSidePanelComponent', () => {
  let component: AutoCountSidePanelComponent;
  let fixture: ComponentFixture<AutoCountSidePanelComponent>;

  let autocountFacade: AutocountFacade;
  let stateService: StateService;
  let autocountImageService: AutocountImageService;
  let searchResultService: SearchResultService;

  let searchResult: SearchResult;

  beforeEach(async () => {
    searchResult = {
      searchId: '_searchId_',
      userId: '_userId_',
      url: '_url_',
      name: '_name_',
      workspaceName: '_workspaceName_',
      isAbandoned: false,
      isDone: true,
      isRepeatable: true,
      startDate: '08.11.2021',
      confidence: 0.8,
      delta: 1,
      height: 1,
      width: 1,
      matches: [
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.8,
          orientation: 10,
          height: 10,
          width: 10,
          counted: true,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.95,
          orientation: 10,
          height: 10,
          width: 10,
          counted: true,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 1.0,
          orientation: 10,
          height: 10,
          width: 10,
          counted: true,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.84,
          orientation: 10,
          height: 10,
          width: 10,
          counted: true,
        },
      ],
      rotations: [],
      styleId: '_styleId_',
      subSearches: [],
      totalCounted: 0,
    };

    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);
    autocountFacade.activeDrawingSearches$ = of([] as SearchResult[]);

    stateService = MockService(StateService);
    stateService.activeDrawing$ = NEVER;
    stateService.allDrawings$ = NEVER;

    autocountImageService = MockService(AutocountImageService);
    spyOn(autocountImageService, 'getCroppedImageDataURLs').and.returnValue(Promise.resolve(['__test__']));
    spyOn(autocountImageService, 'generatePatternDataUrl');

    searchResultService = MockService(SearchResultService);
    spyOnAllFunctions(searchResultService);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [
        AutoCountSidePanelComponent,
        SliderPanelTestDoubleComponent,
        DxAccordionTestDoubleComponent,
        DxTemplateTestDoubleDirective,
        MockDirective(SpinnerDirective),
      ],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
        {
          provide: AutocountFacade,
          useValue: autocountFacade,
        },
        {
          provide: StateService,
          useValue: stateService,
        },
        {
          provide: AutocountImageService,
          useValue: autocountImageService,
        },
        {
          provide: SearchResultService,
          useValue: searchResultService,
        },
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(AutoCountSidePanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('init', () => {
    it('should load search results for the active drawing url', fakeAsync(() => {
      stateService.activeDrawing$ = of({ pngPath: 'test-path' } as Drawing);
      initComponent();
      expect(autocountFacade.loadSearchResults).toHaveBeenCalledWith('test-path');
    }));

    it('should NOT load search results if there is not an active drawing', fakeAsync(() => {
      stateService.activeDrawing$ = of(null);
      initComponent();
      expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
    }));

    it('should reload search results if the active drawing url has changed', fakeAsync(() => {
      const activeDrawingSubject = new BehaviorSubject({ pngPath: 'original-test-path' } as Drawing);
      stateService.activeDrawing$ = activeDrawingSubject.asObservable();

      initComponent();
      activeDrawingSubject.next({ pngPath: 'updated-test-path' } as Drawing);

      expect((autocountFacade.loadSearchResults as jasmine.Spy).calls.allArgs()).toEqual([
        ['original-test-path'],
        ['updated-test-path'],
      ]);
    }));

    it('should NOT reload search results if the active drawing url has NOT changed', fakeAsync(() => {
      const activeDrawingSubject = new BehaviorSubject({ pngPath: 'test-path' } as Drawing);
      stateService.activeDrawing$ = activeDrawingSubject.asObservable();

      initComponent();
      activeDrawingSubject.next({ pngPath: 'test-path' } as Drawing);

      expect((autocountFacade.loadSearchResults as jasmine.Spy).calls.allArgs()).toEqual([['test-path']]);
      expect(autocountFacade.loadSearchResults).toHaveBeenCalledTimes(1);
    }));

    it('should not generate image paths if are no loaded active searches', fakeAsync(() => {
      autocountFacade.activeDrawingSearches$ = of(null);

      initComponent();

      expect(autocountImageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
    }));

    it("should not generate image paths if doesn't exist active searches", fakeAsync(() => {
      autocountFacade.activeDrawingSearches$ = of([]);

      initComponent();

      expect(autocountImageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
    }));

    it('should filter searches by the "isDone" and "isRepeatable" properties', () => {
      const searches: SearchResult[] = [
        { isDone: true, isRepeatable: true } as SearchResult,
        { isDone: false, isRepeatable: false } as SearchResult,
      ];

      autocountFacade.activeDrawingSearches$ = of(searches);
      stateService.activeDrawing$ = of({} as Drawing);
      stateService.allDrawings$ = of([]);

      initComponent();

      const doneAndRepeatableSearches = searches.filter((search) => search.isDone && search.isRepeatable);
      let results = [];

      component.doneAndRepeatableSearches$.subscribe((searches) => (results = searches));

      expect(results).toEqual(doneAndRepeatableSearches);
    });

    it('should filter drawings and exclude actual drawing', () => {
      const actualDrawing: Drawing = { id: 'drawingId1', isDigitalDrawing: true } as Drawing;
      const drawings: Drawing[] = [
        actualDrawing,
        { id: 'drawingId2', isDigitalDrawing: false } as Drawing,
        { id: 'drawingId3', isDigitalDrawing: true } as Drawing,
      ];

      stateService.activeDrawing$ = of(actualDrawing);
      stateService.allDrawings$ = hot('-a|', { a: drawings });

      initComponent();

      expect(component.targetDrawings$).toBeObservable(
        hot('-a|', { a: drawings.filter((d) => d.isDigitalDrawing && d.id !== actualDrawing.id) })
      );
    });

    it('should not emit value when activeDrawing is undefined', () => {
      const drawings: Drawing[] = [
        { id: 'drawingId1', isDigitalDrawing: false, pngPath: 'pngPath:1' } as Drawing,
        { id: 'drawingId2', isDigitalDrawing: true, pngPath: 'pngPath:2' } as Drawing,
      ];

      stateService.activeDrawing$ = of(undefined);
      stateService.allDrawings$ = hot('-a|', { a: drawings });

      initComponent();

      expect(component.targetDrawings$).toBeObservable(hot('--|'));
    });

    it('should restore selected items if can be found in activeDrawingSearches', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      initComponent();
      component.selectedSearches = [searchResult];
      component.ngOnInit();

      expect(component.selectedSearches).toEqual([searchResult]);
    });

    it('should empty selected items if cannot be found in activeDrawingSearches', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      initComponent();
      const otherSearchResult = { ...searchResult };
      otherSearchResult.searchId = '__otherId__';

      component.selectedSearches = [otherSearchResult];
      component.ngOnInit();

      expect(component.selectedSearches).toEqual([]);
    });

    describe('reloadPendingSearches', () => {
      it('should NOT poll if there are no loaded active searches', fakeAsync(() => {
        autocountFacade.activeDrawingSearches$ = of(null);

        initComponent();

        tick(AUTOCOUNT_POLL_INTERVAL_MS);
        expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
      }));

      it('should poll for a pending search', fakeAsync(() => {
        stateService.activeDrawing$ = of({ pngPath: 'test-path' } as Drawing);
        autocountFacade.activeDrawingSearches$ = of([
          {
            isAbandoned: false,
            isDone: false,
          } as SearchResult,
        ]);

        initComponent();
        (autocountFacade.loadSearchResults as jasmine.Spy).calls.reset();

        tick(AUTOCOUNT_POLL_INTERVAL_MS);
        expect(autocountFacade.loadSearchResults).toHaveBeenCalledWith('test-path');
      }));

      it('should NOT poll for an abandoned search', fakeAsync(() => {
        autocountFacade.activeDrawingSearches$ = of([
          {
            isAbandoned: true,
            isDone: false,
          } as SearchResult,
        ]);

        initComponent();

        tick(AUTOCOUNT_POLL_INTERVAL_MS);
        expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
      }));

      it('should NOT poll for a done search', fakeAsync(() => {
        autocountFacade.activeDrawingSearches$ = of([
          {
            isAbandoned: false,
            isDone: true,
          } as SearchResult,
        ]);

        initComponent();

        tick(AUTOCOUNT_POLL_INTERVAL_MS);
        expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
      }));

      it('should NOT poll for an undefined search', fakeAsync(() => {
        autocountFacade.activeDrawingSearches$ = of([
          {
            isAbandoned: false,
            isDone: true,
          } as SearchResult,
          undefined,
        ]);

        initComponent();

        tick(AUTOCOUNT_POLL_INTERVAL_MS);
        expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
      }));

      it('should poll for a pending sub-search', fakeAsync(() => {
        stateService.activeDrawing$ = of({ pngPath: 'test-path' } as Drawing);
        autocountFacade.activeDrawingSearches$ = of([
          {
            isAbandoned: false,
            isDone: true,
            subSearches: [{ isAbandoned: false, isDone: false }],
          } as SearchResult,
        ]);

        initComponent();
        (autocountFacade.loadSearchResults as jasmine.Spy).calls.reset();

        tick(AUTOCOUNT_POLL_INTERVAL_MS);
        expect(autocountFacade.loadSearchResults).toHaveBeenCalledWith('test-path');
      }));

      it('should NOT poll for an abandoned sub-search', fakeAsync(() => {
        autocountFacade.activeDrawingSearches$ = of([
          {
            isAbandoned: false,
            isDone: true,
            subSearches: [{ isAbandoned: true, isDone: false }],
          } as SearchResult,
        ]);

        initComponent();

        tick(AUTOCOUNT_POLL_INTERVAL_MS);
        expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
      }));

      it('should NOT poll for a done sub-search', fakeAsync(() => {
        autocountFacade.activeDrawingSearches$ = of([
          {
            isAbandoned: false,
            isDone: true,
            subSearches: [{ isAbandoned: false, isDone: true }],
          } as SearchResult,
        ]);

        initComponent();

        tick(AUTOCOUNT_POLL_INTERVAL_MS);
        expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
      }));

      it('should cancel poll if url changed', fakeAsync(() => {
        const activeDrawingSubject = new BehaviorSubject({ pngPath: 'original-test-path' } as Drawing);
        stateService.activeDrawing$ = activeDrawingSubject.asObservable();
        autocountFacade.activeDrawingSearches$ = of([
          {
            isAbandoned: false,
            isDone: false,
          } as SearchResult,
        ]);

        initComponent();
        (autocountFacade.loadSearchResults as jasmine.Spy).calls.reset();

        activeDrawingSubject.next({ pngPath: 'updated-test-path' } as Drawing); // changing url

        tick(AUTOCOUNT_POLL_INTERVAL_MS);

        expect(autocountFacade.loadSearchResults).not.toHaveBeenCalledWith('original-test-path');
      }));

      it('should cancel pending poll if initiating another poll', fakeAsync(() => {
        const searchesSubject = new BehaviorSubject([
          {
            isAbandoned: false,
            isDone: false,
          } as SearchResult,
        ]);
        autocountFacade.activeDrawingSearches$ = searchesSubject.asObservable();

        initComponent();
        (autocountFacade.loadSearchResults as jasmine.Spy).calls.reset();

        searchesSubject.next([
          {
            isAbandoned: false,
            isDone: false,
          } as SearchResult,
        ]); // initiating another poll
        tick(AUTOCOUNT_POLL_INTERVAL_MS);
        expect((autocountFacade.loadSearchResults as jasmine.Spy).calls.count()).toEqual(1);
      }));
    });

    describe('generatePatternDataUrl', () => {
      it(`should not generate image url for undefined search result`, fakeAsync(() => {
        autocountFacade.activeDrawingSearches$ = of(undefined);

        initComponent();
        flush();

        expect(autocountImageService.generatePatternDataUrl).not.toHaveBeenCalled();
      }));

      it(`should call autocountImageService for pattern data URL generation with active drawing rotation`, fakeAsync(() => {
        stateService.activeDrawing$ = of({ pngPath: 'test-Url', rotation: 90 } as Drawing);
        const searchResult = {
          searchId: 'searchId:1',
          url: 'test-Url',
          width: 10,
          height: 11,
          matches: [
            { centerX: 1, centerY: 2, confidence: 1 },
            { centerX: 3, centerY: 4, confidence: 2 },
            { centerX: 5, centerY: 6, confidence: 1 },
          ],
        } as SearchResult;
        autocountFacade.activeDrawingSearches$ = of([searchResult]);

        initComponent();
        flush();

        expect(autocountImageService.generatePatternDataUrl).toHaveBeenCalledWith(searchResult, undefined, 90);
      }));

      it(`should not call autocountImageService for pattern data URL generation when searches are for other drawing`, fakeAsync(() => {
        stateService.activeDrawing$ = of({ pngPath: 'test-path', rotation: 90 } as Drawing);
        const searchResult = {
          searchId: 'searchId:1',
          url: 'test-Url',
          width: 10,
          height: 11,
          matches: [
            { centerX: 1, centerY: 2, confidence: 1 },
            { centerX: 3, centerY: 4, confidence: 2 },
            { centerX: 5, centerY: 6, confidence: 1 },
          ],
        } as SearchResult;
        autocountFacade.activeDrawingSearches$ = of([searchResult]);

        initComponent();
        flush();

        expect(autocountImageService.generatePatternDataUrl).not.toHaveBeenCalled();
      }));
    });
  });

  describe('onPanelClosed', () => {
    it('should emit autoCountPanelCancelled', fakeAsync(() => {
      initComponent();
      const autoCountPanelCancelledSpy = spyOn(component.autoCountPanelCancelled, 'emit');

      component.onPanelClosed();

      fixture.detectChanges();
      expect(autoCountPanelCancelledSpy).toHaveBeenCalled();
    }));
  });

  describe('onNewSearchClicked', () => {
    it('should emit newSearchClicked', fakeAsync(() => {
      initComponent();
      const newSearchClickedSpy = spyOn(component.newSearchClicked, 'emit');

      component.onNewSearchClicked();

      fixture.detectChanges();
      expect(newSearchClickedSpy).toHaveBeenCalled();
    }));
  });

  describe('onShowSearchResult', () => {
    beforeEach(() => {
      initComponent();
    });

    it('should do nothing if the subsearch is not done', () => {
      searchResult.isDone = false;

      const showAutoCountSearchResultSpy = spyOn(component.showAutoCountSearchResult, 'emit');

      component.onShowSearchResult(searchResult);

      expect(showAutoCountSearchResultSpy).not.toHaveBeenCalled();
      expect(autocountImageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
    });

    it('should emit onShowSearchResult', fakeAsync(() => {
      const showAutoCountSearchResultSpy = spyOn(component.showAutoCountSearchResult, 'emit');

      component.onShowSearchResult(searchResult);
      fixture.detectChanges();

      expect(showAutoCountSearchResultSpy).toHaveBeenCalledWith({ searchId: searchResult.searchId });
    }));
  });

  describe('deleteSearchResult()', () => {
    it('should call autocountFacade.deletePatternSearch', () => {
      initComponent();
      component.deleteSearchResult('searchId');
      expect(autocountFacade.deletePatternSearch).toHaveBeenCalledWith('searchId');
    });
  });

  describe('deleteSubSearchResult()', () => {
    it('should call autocountFacade.deletePatternSubSearch', () => {
      initComponent();
      component.deleteSubSearchResult('searchId', 'subSearchId');
      expect(autocountFacade.deletePatternSubSearch).toHaveBeenCalledWith('searchId', 'subSearchId');
    });
  });

  describe('onRepeatSearchClicked', () => {
    it('should emit repeatSearchClicked', fakeAsync(() => {
      initComponent();
      const repeatSearchClickedSpy = spyOn(component.repeatSearchClicked, 'emit');

      component.onRepeatSearchClicked();

      fixture.detectChanges();
      expect(repeatSearchClickedSpy).toHaveBeenCalled();
    }));
  });

  describe('onSelectionChanged', () => {
    beforeEach(() => {
      initComponent();
    });
    it('should remove item from selected items', () => {
      component.selectedSearches = [searchResult];
      component.onSelectionChanged({ removedItems: [searchResult], addedItems: [] });

      expect(component.selectedSearches).toEqual([]);
    });

    it('should not remove item from selected items if cannot be found', () => {
      component.selectedSearches = [searchResult];
      const selectedSearchResult = { ...searchResult };
      selectedSearchResult.searchId = '__selectedSerachId__';
      component.onSelectionChanged({ removedItems: [selectedSearchResult], addedItems: [] });

      expect(component.selectedSearches).toEqual([searchResult]);
    });

    it('should add item in selected items', () => {
      component.onSelectionChanged({ removedItems: [], addedItems: [searchResult] });

      expect(component.selectedSearches).toEqual([searchResult]);
    });

    it('should not change selection for no removed and no added items', () => {
      component.selectedSearches = [searchResult];
      component.onSelectionChanged({ removedItems: [], addedItems: [] });

      expect(component.selectedSearches).toEqual([searchResult]);
    });

    it('should not add twice the same search item', () => {
      component.selectedSearches = [searchResult];
      component.onSelectionChanged({ removedItems: [], addedItems: [searchResult] });

      expect(component.selectedSearches).toEqual([searchResult]);
      expect(component.selectedSearches.length).toEqual(1);
    });
  });

  describe('onShowSubSearchResult()', () => {
    let subSearchResult: SearchResult;
    let matches: Match[];

    beforeEach(() => {
      matches = [
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.8,
          orientation: 10,
          height: 10,
          width: 10,
          counted: true,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.95,
          orientation: 10,
          height: 10,
          width: 10,
          counted: true,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 1.0,
          orientation: 10,
          height: 10,
          width: 10,
          counted: true,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.84,
          orientation: 10,
          height: 10,
          width: 10,
          counted: true,
        },
      ];
      subSearchResult = {
        searchId: '_subSearchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_subSearch_name_',
        isDone: true,
        matches: matches,
      } as SearchResult;

      initComponent();
    });

    it('should do nothing if the subsearch is not done', () => {
      subSearchResult.isDone = false;

      const showAutoCountSearchResultSpy = spyOn(component.showAutoCountSearchResult, 'emit');

      component.onShowSubSearchResult('searchId', subSearchResult);

      expect(showAutoCountSearchResultSpy).not.toHaveBeenCalled();
      expect(autocountImageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
    });

    it('should emit onShowSearchResult', fakeAsync(() => {
      const showAutoCountSearchResultSpy = spyOn(component.showAutoCountSearchResult, 'emit');

      component.onShowSubSearchResult('searchId', subSearchResult);

      expect(showAutoCountSearchResultSpy).toHaveBeenCalledWith({
        searchId: 'searchId',
        subSearchId: subSearchResult.searchId,
      });
    }));
  });

  describe('getSearchTitle()', () => {
    beforeEach(() => {
      initComponent();
    });

    it('should call SearchResultService to get title of search result', () => {
      component.getSearchTitle({} as SearchResult);
      expect(searchResultService.getSearchTitle).toHaveBeenCalledWith({} as any);
    });
  });
});
