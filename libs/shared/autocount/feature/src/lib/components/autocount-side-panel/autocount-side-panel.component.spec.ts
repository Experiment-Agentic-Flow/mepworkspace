import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { Match, PatternSearchArea, SearchResult } from '@hcworkspace/shared/autocount/model';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxAccordionTestDoubleComponent, DxTemplateTestDoubleDirective } from '@hcworkspace/devextreme-test-doubles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, NEVER, of } from 'rxjs';
import { CropImageService } from '../../application-services/crop-image.service';
import { StateService } from '../../application-services/state.service';
import { AutoCountSidePanelComponent, AUTOCOUNT_POLL_INTERVAL_MS } from './autocount-side-panel.component';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { MockComponent } from 'ng-mocks';
import { hot } from 'jasmine-marbles';
import { formatDate } from '@angular/common';

describe('AutocountSidePanelComponent', () => {
  let component: AutoCountSidePanelComponent;
  let fixture: ComponentFixture<AutoCountSidePanelComponent>;

  let autocountFacade: AutocountFacade;
  let stateService: StateService;
  let cropImageService: CropImageService;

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
          selected: false,
          imgDataURL: '',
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
          selected: false,
          imgDataURL: '',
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
          selected: false,
          imgDataURL: '',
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
          selected: false,
          imgDataURL: '',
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

    cropImageService = MockService(CropImageService);
    spyOn(cropImageService, 'getDataUrls').and.returnValue(Promise.resolve(['__test__']));
    spyOn(cropImageService, 'generatePatternDataUrl');

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        AutoCountSidePanelComponent,
        SliderPanelTestDoubleComponent,
        DxAccordionTestDoubleComponent,
        DxTemplateTestDoubleDirective,
        MockComponent(SpinnerDirective),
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
          provide: CropImageService,
          useValue: cropImageService,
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
      stateService.activeDrawing$ = of({ rasterImagePath: 'test-path' } as Drawing);
      initComponent();
      expect(autocountFacade.loadSearchResults).toHaveBeenCalledWith('test-path');
    }));

    it('should NOT load search results if there is not an active drawing', fakeAsync(() => {
      stateService.activeDrawing$ = of(null);
      initComponent();
      expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
    }));

    it('should reload search results if the active drawing url has changed', fakeAsync(() => {
      const activeDrawingSubject = new BehaviorSubject({ rasterImagePath: 'original-test-path' } as Drawing);
      stateService.activeDrawing$ = activeDrawingSubject.asObservable();

      initComponent();
      activeDrawingSubject.next({ rasterImagePath: 'updated-test-path' } as Drawing);

      expect((autocountFacade.loadSearchResults as jasmine.Spy).calls.allArgs()).toEqual([
        ['original-test-path'],
        ['updated-test-path'],
      ]);
    }));

    it('should NOT reload search results if the active drawing url has NOT changed', fakeAsync(() => {
      const activeDrawingSubject = new BehaviorSubject({ rasterImagePath: 'test-path' } as Drawing);
      stateService.activeDrawing$ = activeDrawingSubject.asObservable();

      initComponent();
      activeDrawingSubject.next({ rasterImagePath: 'test-path' } as Drawing);

      expect((autocountFacade.loadSearchResults as jasmine.Spy).calls.allArgs()).toEqual([['test-path']]);
      expect(autocountFacade.loadSearchResults).toHaveBeenCalledTimes(1);
    }));

    it('should not generate image paths if are no loaded active searches', fakeAsync(() => {
      autocountFacade.activeDrawingSearches$ = of(null);

      initComponent();

      expect(cropImageService.getDataUrls).not.toHaveBeenCalled();
    }));

    it("should not generate image paths if doesn't exist active searches", fakeAsync(() => {
      autocountFacade.activeDrawingSearches$ = of([]);

      initComponent();

      expect(cropImageService.getDataUrls).not.toHaveBeenCalled();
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
        stateService.activeDrawing$ = of({ rasterImagePath: 'test-path' } as Drawing);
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

      it('should poll for a pending sub-search', fakeAsync(() => {
        stateService.activeDrawing$ = of({ rasterImagePath: 'test-path' } as Drawing);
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
        const activeDrawingSubject = new BehaviorSubject({ rasterImagePath: 'original-test-path' } as Drawing);
        stateService.activeDrawing$ = activeDrawingSubject.asObservable();
        autocountFacade.activeDrawingSearches$ = of([
          {
            isAbandoned: false,
            isDone: false,
          } as SearchResult,
        ]);

        initComponent();
        (autocountFacade.loadSearchResults as jasmine.Spy).calls.reset();

        activeDrawingSubject.next({ rasterImagePath: 'updated-test-path' } as Drawing); // changing url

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

        expect(cropImageService.generatePatternDataUrl).not.toHaveBeenCalled();
      }));

      it(`should call cropImageService for pattern data URL generation`, fakeAsync(() => {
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

        expect(cropImageService.generatePatternDataUrl).toHaveBeenCalledWith(searchResult, undefined);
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
      expect(cropImageService.getDataUrls).not.toHaveBeenCalled();
    });

    it('should emit onShowSearchResult', fakeAsync(() => {
      const showAutoCountSearchResultSpy = spyOn(component.showAutoCountSearchResult, 'emit');

      component.onShowSearchResult(searchResult);
      fixture.detectChanges();

      expect(showAutoCountSearchResultSpy).toHaveBeenCalledWith({ searchId: searchResult.searchId });
    }));

    it('should call cropImageService.getDataUrls for each match', fakeAsync(() => {
      const showAutoCountSearchResultSpy = spyOn(component.showAutoCountSearchResult, 'emit');

      component.onShowSearchResult(searchResult);
      fixture.detectChanges();

      searchResult.matches.forEach((match) => {
        const patternSearchArea: PatternSearchArea[] = [
          {
            patternHeight: match.height,
            patternWidth: match.width,
            patternX: match.centerX,
            patternY: match.centerY,
          },
        ];

        expect(cropImageService.getDataUrls).toHaveBeenCalledWith(patternSearchArea, searchResult.url, 100);
      });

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
          selected: false,
          imgDataURL: '',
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
          selected: false,
          imgDataURL: '',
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
          selected: false,
          imgDataURL: '',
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
          selected: false,
          imgDataURL: '',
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
      expect(cropImageService.getDataUrls).not.toHaveBeenCalled();
    });

    it('should call cropImageService.getDataUrls for each match', fakeAsync(() => {
      const showAutoCountSearchResultSpy = spyOn(component.showAutoCountSearchResult, 'emit');

      component.onShowSubSearchResult('searchId', subSearchResult);

      tick();

      subSearchResult.matches.forEach((match) => {
        const patternSearchArea: PatternSearchArea[] = [
          {
            patternHeight: match.height,
            patternWidth: match.width,
            patternX: match.centerX,
            patternY: match.centerY,
          },
        ];

        expect(cropImageService.getDataUrls).toHaveBeenCalledWith(patternSearchArea, searchResult.url, 100);
        expect(match.imgDataURL).toBe('__test__');
      });

      expect(showAutoCountSearchResultSpy).toHaveBeenCalledWith({
        searchId: 'searchId',
        subSearchId: subSearchResult.searchId,
      });
    }));

    it("should not generate match's image if it is generated", fakeAsync(() => {
      const showAutoCountSearchResultSpy = spyOn(component.showAutoCountSearchResult, 'emit');

      subSearchResult.matches.forEach((match, index) => (match.imgDataURL = 'image_path_' + index));
      component.onShowSubSearchResult('searchId', subSearchResult);

      expect(cropImageService.getDataUrls).not.toHaveBeenCalled();

      expect(showAutoCountSearchResultSpy).toHaveBeenCalledWith({
        searchId: 'searchId',
        subSearchId: subSearchResult.searchId,
      });
    }));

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

    it('should return string empty when search result is undefined or null', () => {
      expect(component.getSearchTitle(undefined)).toEqual('');
      expect(component.getSearchTitle(null)).toEqual('');
    });

    it('should return the name of search result', () => {
      const searchName = 'searchName';
      const searchResult = {
        name: searchName,
      } as SearchResult;

      expect(component.getSearchTitle(searchResult)).toEqual(searchName);
    });

    it('should return formated search result start date when the name is not set', () => {
      const startDate = '1/25/2022 13:25';
      const searchResult = {
        startDate,
      } as SearchResult;

      const translocoService = TestBed.inject(TranslocoService);
      const getActiveLangSpy = spyOn(translocoService, 'getActiveLang').and.returnValue('en-US');

      const result = component.getSearchTitle(searchResult);
      const dateTimeUTC = new Date(startDate + 'Z');
      const expected = formatDate(dateTimeUTC, 'MM/dd/yyyy, HH:mm', 'en-US');

      expect(result).toEqual(expected);
      expect(getActiveLangSpy).toHaveBeenCalled();
    });

    it('should return strig empty when name and start date are not populated', () => {
      expect(component.getSearchTitle({} as SearchResult)).toEqual('');
    });
  });
});
