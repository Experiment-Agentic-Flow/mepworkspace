import { signal } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { Match, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import {
  DxAccordionTestDoubleComponent,
  DxPopoverTestDoubleComponent,
  DxTemplateTestDoubleDirective,
  DxTooltipTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { hot } from 'jasmine-marbles';
import { MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, NEVER, of } from 'rxjs';
import { AutocountImageService } from '../../application-services/autocount-image.service';
import { SearchResultService } from '../../application-services/search-result.service';
import { StateService } from '../../application-services/state.service';
import { AUTOCOUNT_POLL_INTERVAL_MS, AutoCountSidePanelComponent } from './autocount-side-panel.component';

describe('AutocountSidePanelComponent', () => {
  let component: AutoCountSidePanelComponent;
  let fixture: ComponentFixture<AutoCountSidePanelComponent>;

  let autocountFacade: AutocountFacade;
  let stateService: StateService;
  let autocountImageService: AutocountImageService;
  let searchResultService: SearchResultService;
  let featureFlagsApi: FeatureFlagsApi;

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
      isAutomated: false,
    };

    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);
    autocountFacade.activeDrawingSearches$ = of([] as SearchResult[]);

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: jest.fn().mockImplementation(() => signal(true)),
    });

    stateService = MockService(StateService);
    stateService.activeDrawing$ = NEVER;
    stateService.allActiveDrawings$ = NEVER;

    autocountImageService = MockService(AutocountImageService);
    jest.spyOn(autocountImageService, 'getCroppedImageDataURLs').mockReturnValue(Promise.resolve(['__test__']));
    jest.spyOn(autocountImageService, 'generatePatternDataUrl');

    searchResultService = MockService(SearchResultService);
    spyOnAllFunctions(searchResultService);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        AutoCountSidePanelComponent,
        SliderPanelTestDoubleComponent,
        DxAccordionTestDoubleComponent,
        DxTemplateTestDoubleDirective,
        DxPopoverTestDoubleComponent,
        DxTooltipTestDoubleComponent,
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: AutocountFacade, useValue: autocountFacade },
        { provide: AutocountImageService, useValue: autocountImageService },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: SearchResultService, useValue: searchResultService },
        { provide: StateService, useValue: stateService },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AutoCountSidePanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  describe('constructor', () => {
    it('should initialize automatedSearchResults and customSearchResults lists', () => {
      const automatedSearchResultA: SearchResult = {
        searchId: '_automated_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: 'A',
        workspaceName: '_workspaceName_',
        isAbandoned: false,
        isDone: true,
        isRepeatable: true,
        startDate: '08.11.2021',
        confidence: 0.8,
        delta: 1,
        height: 1,
        width: 1,
        rotations: [],
        matches: [],
        styleId: '_styleId_',
        subSearches: [],
        totalCounted: 0,
        isAutomated: true,
      };
      const automatedSearchResultB = {
        ...automatedSearchResultA,
        name: 'B',
      };
      const automatedSearchResultNoName = {
        ...automatedSearchResultA,
        name: undefined,
      };

      autocountFacade.activeDrawingSearches$ = of([
        searchResult,
        automatedSearchResultB,
        automatedSearchResultNoName,
        automatedSearchResultA,
      ]);
      createComponent();

      expect(component.automatedSearchResults).toEqual([
        automatedSearchResultNoName,
        automatedSearchResultA,
        automatedSearchResultB,
      ]); // should be sorted alphabetically per ACs of HON-28064
      expect(component.customSearchResults).toEqual([searchResult]);
    });
  });

  describe('init', () => {
    it('should load search results for the active drawing url', fakeAsync(() => {
      stateService.activeDrawing$ = of({ pngPath: 'test-path' } as Drawing);
      createComponent();
      expect(autocountFacade.loadSearchResults).toHaveBeenCalledWith('test-path');
    }));

    it('should NOT load search results if there is not an active drawing', fakeAsync(() => {
      stateService.activeDrawing$ = of(null);
      createComponent();
      expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
    }));

    it('should reload search results if the active drawing url has changed', fakeAsync(() => {
      const activeDrawingSubject = new BehaviorSubject({ pngPath: 'original-test-path' } as Drawing);
      stateService.activeDrawing$ = activeDrawingSubject.asObservable();

      jest.spyOn(autocountFacade, 'loadSearchResults');

      createComponent();
      activeDrawingSubject.next({ pngPath: 'updated-test-path' } as Drawing);
      expect(autocountFacade.loadSearchResults).toHaveBeenCalledTimes(2);

      expect((autocountFacade.loadSearchResults as jest.Mock).mock.calls.map((args) => args[0])).toEqual([
        'original-test-path',
        'updated-test-path',
      ]);
    }));

    it('should NOT reload search results if the active drawing url has NOT changed', fakeAsync(() => {
      const activeDrawingSubject = new BehaviorSubject({ pngPath: 'test-path' } as Drawing);
      stateService.activeDrawing$ = activeDrawingSubject.asObservable();

      jest.spyOn(autocountFacade, 'loadSearchResults');

      createComponent();
      activeDrawingSubject.next({ pngPath: 'test-path' } as Drawing);

      expect(autocountFacade.loadSearchResults).toHaveBeenCalledWith('test-path');
      expect(autocountFacade.loadSearchResults).toHaveBeenCalledTimes(1);
    }));

    it('should not generate image paths if are no loaded active searches', fakeAsync(() => {
      autocountFacade.activeDrawingSearches$ = of(null);

      createComponent();

      expect(autocountImageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
    }));

    it("should not generate image paths if doesn't exist active searches", fakeAsync(() => {
      autocountFacade.activeDrawingSearches$ = of([]);

      createComponent();

      expect(autocountImageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
    }));

    it('should filter searches by the "isDone" and "isRepeatable" properties', () => {
      const searches: SearchResult[] = [
        { isDone: true, isRepeatable: true } as SearchResult,
        { isDone: false, isRepeatable: false } as SearchResult,
      ];

      autocountFacade.activeDrawingSearches$ = of(searches);
      stateService.activeDrawing$ = of({} as Drawing);
      stateService.allActiveDrawings$ = of([]);

      createComponent();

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
      stateService.allActiveDrawings$ = hot('-a|', { a: drawings });

      createComponent();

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
      stateService.allActiveDrawings$ = hot('-a|', { a: drawings });

      createComponent();

      expect(component.targetDrawings$).toBeObservable(hot('--|'));
    });

    it('should restore selected items if can be found in activeDrawingSearches', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      createComponent();
      component.selectedSearches = [searchResult];
      component.ngOnInit();

      expect(component.selectedSearches).toEqual([searchResult]);
    });

    it('should empty selected items if cannot be found in activeDrawingSearches', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      createComponent();
      const otherSearchResult = { ...searchResult };
      otherSearchResult.searchId = '__otherId__';

      component.selectedSearches = [otherSearchResult];
      component.ngOnInit();

      expect(component.selectedSearches).toEqual([]);
    });

    describe('reloadPendingSearches', () => {
      it('should NOT poll if there are no loaded active searches', fakeAsync(() => {
        autocountFacade.activeDrawingSearches$ = of(null);

        createComponent();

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

        createComponent();
        (autocountFacade.loadSearchResults as jest.Mock).mockReset();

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

        createComponent();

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

        createComponent();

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

        createComponent();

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

        createComponent();
        (autocountFacade.loadSearchResults as jest.Mock).mockReset();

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

        createComponent();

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

        createComponent();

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

        createComponent();

        (autocountFacade.loadSearchResults as jest.Mock).mockReset();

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

        jest.spyOn(autocountFacade, 'loadSearchResults').mockImplementation();

        createComponent();
        (autocountFacade.loadSearchResults as jest.Mock).mockReset();

        searchesSubject.next([
          {
            isAbandoned: false,
            isDone: false,
          } as SearchResult,
        ]); // initiating another poll
        tick(AUTOCOUNT_POLL_INTERVAL_MS);
        expect(autocountFacade.loadSearchResults).toHaveBeenCalledTimes(1);
      }));
    });

    describe('generatePatternDataUrl', () => {
      it(`should not generate image url for undefined search result`, fakeAsync(() => {
        autocountFacade.activeDrawingSearches$ = of(undefined);

        createComponent();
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

        createComponent();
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

        createComponent();
        flush();

        expect(autocountImageService.generatePatternDataUrl).not.toHaveBeenCalled();
      }));
    });
  });

  describe('onPanelClosed', () => {
    it('should emit autoCountPanelCancelled', fakeAsync(() => {
      createComponent();
      const autoCountPanelCancelledSpy = jest.spyOn(component.autoCountPanelCancelled, 'emit');

      component.onPanelClosed();

      fixture.detectChanges();
      expect(autoCountPanelCancelledSpy).toHaveBeenCalled();
    }));
  });

  describe('onNewSearchClicked', () => {
    it('should emit newSearchClicked', fakeAsync(() => {
      createComponent();
      const newSearchClickedSpy = jest.spyOn(component.newSearchClicked, 'emit');

      component.onNewSearchClicked();

      fixture.detectChanges();
      expect(newSearchClickedSpy).toHaveBeenCalled();
    }));
  });

  describe('onShowSearchResult', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should do nothing if the sub-search is not done', () => {
      searchResult.isDone = false;

      const showAutoCountSearchResultSpy = jest.spyOn(component.showAutoCountSearchResult, 'emit');

      component.onShowSearchResult(searchResult);

      expect(showAutoCountSearchResultSpy).not.toHaveBeenCalled();
      expect(autocountImageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
    });

    it('should emit onShowSearchResult', fakeAsync(() => {
      const showAutoCountSearchResultSpy = jest.spyOn(component.showAutoCountSearchResult, 'emit');

      component.onShowSearchResult(searchResult);
      fixture.detectChanges();

      expect(showAutoCountSearchResultSpy).toHaveBeenCalledWith({ searchId: searchResult.searchId });
    }));
  });

  describe('deleteSearchResult()', () => {
    it('should call autocountFacade.deletePatternSearch', () => {
      createComponent();
      component.deleteSearchResult('searchId');
      expect(autocountFacade.deletePatternSearch).toHaveBeenCalledWith('searchId');
    });
  });

  describe('deleteSubSearchResult()', () => {
    it('should call autocountFacade.deletePatternSubSearch', () => {
      createComponent();
      component.deleteSubSearchResult('searchId', 'subSearchId');
      expect(autocountFacade.deletePatternSubSearch).toHaveBeenCalledWith('searchId', 'subSearchId');
    });
  });

  describe('onRepeatSearchClicked', () => {
    it('should emit repeatSearchClicked', fakeAsync(() => {
      createComponent();
      const repeatSearchClickedSpy = jest.spyOn(component.repeatSearchClicked, 'emit');

      component.onRepeatSearchClicked();

      fixture.detectChanges();
      expect(repeatSearchClickedSpy).toHaveBeenCalled();
    }));
  });

  describe('onSelectionChanged', () => {
    beforeEach(() => {
      createComponent();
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

      createComponent();
    });

    it('should do nothing if the subsearch is not done', () => {
      subSearchResult.isDone = false;

      const showAutoCountSearchResultSpy = jest.spyOn(component.showAutoCountSearchResult, 'emit');

      component.onShowSubSearchResult('searchId', subSearchResult);

      expect(showAutoCountSearchResultSpy).not.toHaveBeenCalled();
      expect(autocountImageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
    });

    it('should emit onShowSearchResult', fakeAsync(() => {
      const showAutoCountSearchResultSpy = jest.spyOn(component.showAutoCountSearchResult, 'emit');

      component.onShowSubSearchResult('searchId', subSearchResult);

      expect(showAutoCountSearchResultSpy).toHaveBeenCalledWith({
        searchId: 'searchId',
        subSearchId: subSearchResult.searchId,
      });
    }));
  });

  describe('getSearchTitle()', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should call SearchResultService to get title of search result', () => {
      component.getSearchTitle({} as SearchResult);
      expect(searchResultService.getSearchTitle).toHaveBeenCalledExactlyOnceWith({} as SearchResult);
    });
  });

  describe('onSuggestSymbolClicked', () => {
    it('should call autocountFacade.drawAISymbolRequest', () => {
      createComponent();
      component.onSuggestSymbolClicked();
      expect(autocountFacade.drawAISymbolRequest).toHaveBeenCalled();
    });
  });
});
