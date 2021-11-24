import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { PatternSearchArea, SearchResult } from '@hcworkspace/shared/autocount/model';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxAccordionTestDoubleComponent, DxTemplateTestDoubleDirective } from '@hcworkspace/devextreme-test-doubles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, NEVER, of } from 'rxjs';
import { CropImageService } from '../../application-services/crop-image.service';
import { StateService } from '../../application-services/state.service';
import { AutoCountSidePanelComponent } from './autocount-side-panel.component';

describe('AutocountSidePanelComponent', () => {
  let component: AutoCountSidePanelComponent;
  let fixture: ComponentFixture<AutoCountSidePanelComponent>;

  let autocountFacade: AutocountFacade;
  let stateService: StateService;
  let cropImageService: CropImageService;
  const promisedData = ['__test__'];

  const searchResult: SearchResult = {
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
  };

  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);
    autocountFacade.activeDrawingSearches$ = NEVER;

    stateService = MockService(StateService);
    stateService.activeDrawing$ = NEVER;

    cropImageService = MockService(CropImageService);
    spyOn(cropImageService, 'getDataUrls').and.returnValue(Promise.resolve(promisedData));

    spyOn(window, 'clearTimeout').and.callThrough();
    spyOn(window, 'setTimeout').and.callThrough();

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        AutoCountSidePanelComponent,
        SliderPanelTestDoubleComponent,
        DxAccordionTestDoubleComponent,
        DxTemplateTestDoubleDirective,
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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
    it('should load search results for the active drawing url', () => {
      stateService.activeDrawing$ = of({ rasterImagePath: 'test-path' } as Drawing);
      initComponent();
      expect(autocountFacade.loadSearchResults).toHaveBeenCalledWith('test-path');
    });

    it('should NOT load search results if there is not an active drawing', () => {
      stateService.activeDrawing$ = of(null);
      initComponent();
      expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
    });

    it('should reload search results if the active drawing url has changed', () => {
      const activeDrawingSubject = new BehaviorSubject({ rasterImagePath: 'original-test-path' } as Drawing);
      stateService.activeDrawing$ = activeDrawingSubject.asObservable();

      initComponent();
      activeDrawingSubject.next({ rasterImagePath: 'updated-test-path' } as Drawing);

      expect((autocountFacade.loadSearchResults as jasmine.Spy).calls.allArgs()).toEqual([
        ['original-test-path'],
        ['updated-test-path'],
      ]);
    });

    it('should NOT reload search results if the active drawing url has NOT changed', () => {
      const activeDrawingSubject = new BehaviorSubject({ rasterImagePath: 'test-path' } as Drawing);
      stateService.activeDrawing$ = activeDrawingSubject.asObservable();

      initComponent();
      activeDrawingSubject.next({ rasterImagePath: 'test-path' } as Drawing);

      expect((autocountFacade.loadSearchResults as jasmine.Spy).calls.allArgs()).toEqual([['test-path']]);
      expect(autocountFacade.loadSearchResults).toHaveBeenCalledTimes(1);
    });

    it('should not generate image paths if are no loaded active searches', () => {
      autocountFacade.activeDrawingSearches$ = of(null);

      initComponent();

      expect(cropImageService.getDataUrls).not.toHaveBeenCalled();
    });

    it("should not generate image paths if doesn't exist active searches", () => {
      autocountFacade.activeDrawingSearches$ = of([]);

      initComponent();

      expect(cropImageService.getDataUrls).not.toHaveBeenCalled();
    });

    describe('reloadPendingSearches', () => {
      it('should NOT poll if there are no loaded active searches', () => {
        autocountFacade.activeDrawingSearches$ = of(null);

        (window.clearTimeout as jasmine.Spy).calls.reset();
        ((window.setTimeout as any) as jasmine.Spy).calls.reset();
        initComponent();

        expect(window.setTimeout).not.toHaveBeenCalled();
        expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
      });

      it(
        'should poll for a pending search',
        waitForAsync(() => {
          stateService.activeDrawing$ = of({ rasterImagePath: 'test-path' } as Drawing);
          autocountFacade.activeDrawingSearches$ = of([
            {
              isAbandoned: false,
              isDone: false,
            } as SearchResult,
          ]);

          (window.clearTimeout as jasmine.Spy).calls.reset();
          ((window.setTimeout as any) as jasmine.Spy).calls.reset();
          initComponent();
          (autocountFacade.loadSearchResults as jasmine.Spy).calls.reset();

          expect(window.setTimeout).toHaveBeenCalled();
          expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
          const timeoutArgs = ((window.setTimeout as any) as jasmine.Spy).calls.mostRecent().args;
          expect(timeoutArgs[1]).toBe(4000);
          timeoutArgs[0]();
          expect(autocountFacade.loadSearchResults).toHaveBeenCalledWith('test-path');
        })
      );

      it('should NOT poll for an abandoned search', () => {
        autocountFacade.activeDrawingSearches$ = of([
          {
            isAbandoned: true,
            isDone: false,
          } as SearchResult,
        ]);

        (window.clearTimeout as jasmine.Spy).calls.reset();
        ((window.setTimeout as any) as jasmine.Spy).calls.reset();
        initComponent();

        expect(window.setTimeout).not.toHaveBeenCalled();
        expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
      });

      it('should NOT poll for a done search', () => {
        autocountFacade.activeDrawingSearches$ = of([
          {
            isAbandoned: false,
            isDone: true,
          } as SearchResult,
        ]);

        (window.clearTimeout as jasmine.Spy).calls.reset();
        ((window.setTimeout as any) as jasmine.Spy).calls.reset();
        initComponent();

        expect(window.setTimeout).not.toHaveBeenCalled();
        expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
      });

      it(
        'should poll for a pending sub-search',
        waitForAsync(() => {
          stateService.activeDrawing$ = of({ rasterImagePath: 'test-path' } as Drawing);
          autocountFacade.activeDrawingSearches$ = of([
            {
              isAbandoned: false,
              isDone: true,
              subSearches: [{ isAbandoned: false, isDone: false }],
            } as SearchResult,
          ]);

          (window.clearTimeout as jasmine.Spy).calls.reset();
          ((window.setTimeout as any) as jasmine.Spy).calls.reset();
          initComponent();
          (autocountFacade.loadSearchResults as jasmine.Spy).calls.reset();

          expect(window.setTimeout).toHaveBeenCalled();
          expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
          const timeoutArgs = ((window.setTimeout as any) as jasmine.Spy).calls.mostRecent().args;
          expect(timeoutArgs[1]).toBe(4000);
          timeoutArgs[0]();
          expect(autocountFacade.loadSearchResults).toHaveBeenCalledWith('test-path');
        })
      );

      it('should NOT poll for an abandoned sub-search', () => {
        autocountFacade.activeDrawingSearches$ = of([
          {
            isAbandoned: false,
            isDone: true,
            subSearches: [{ isAbandoned: true, isDone: false }],
          } as SearchResult,
        ]);

        (window.clearTimeout as jasmine.Spy).calls.reset();
        ((window.setTimeout as any) as jasmine.Spy).calls.reset();
        initComponent();

        expect(window.setTimeout).not.toHaveBeenCalled();
        expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
      });

      it('should NOT poll for a done sub-search', () => {
        autocountFacade.activeDrawingSearches$ = of([
          {
            isAbandoned: false,
            isDone: true,
            subSearches: [{ isAbandoned: false, isDone: true }],
          } as SearchResult,
        ]);

        (window.clearTimeout as jasmine.Spy).calls.reset();
        ((window.setTimeout as any) as jasmine.Spy).calls.reset();
        initComponent();

        expect(window.setTimeout).not.toHaveBeenCalled();
        expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
      });

      it('should cancel poll if url changed', () => {
        const activeDrawingSubject = new BehaviorSubject({ rasterImagePath: 'original-test-path' } as Drawing);
        stateService.activeDrawing$ = activeDrawingSubject.asObservable();
        autocountFacade.activeDrawingSearches$ = of([
          {
            isAbandoned: false,
            isDone: false,
          } as SearchResult,
        ]);

        (window.clearTimeout as jasmine.Spy).calls.reset();
        ((window.setTimeout as any) as jasmine.Spy).calls.reset();
        initComponent();
        (autocountFacade.loadSearchResults as jasmine.Spy).calls.reset();

        expect(window.setTimeout).toHaveBeenCalled();
        const callback = ((window.setTimeout as any) as jasmine.Spy).calls.mostRecent().args[0];
        activeDrawingSubject.next({ rasterImagePath: 'updated-test-path' } as Drawing); // changing url

        callback(); // executing the poll (as if 4 seconds passed)

        expect(autocountFacade.loadSearchResults).not.toHaveBeenCalledWith('original-test-path');
      });

      it('should cancel pending poll if initiating another poll', () => {
        const searchesSubject = new BehaviorSubject([
          {
            isAbandoned: false,
            isDone: false,
          } as SearchResult,
        ]);
        autocountFacade.activeDrawingSearches$ = searchesSubject.asObservable();

        (window.clearTimeout as jasmine.Spy).calls.reset();
        ((window.setTimeout as any) as jasmine.Spy).calls.reset();
        let timeoutId = 0;
        ((window.setTimeout as any) as jasmine.Spy).and.callFake(() => {
          return ++timeoutId;
        });
        initComponent();
        (autocountFacade.loadSearchResults as jasmine.Spy).calls.reset();

        searchesSubject.next([
          {
            isAbandoned: false,
            isDone: false,
          } as SearchResult,
        ]); // initiating another poll
        expect(window.clearTimeout).toHaveBeenCalledWith(1);
      });
    });

    describe('generatePatternDataUrl', () => {
      it(`should not generate image url for undefined search result`, () => {
        autocountFacade.activeDrawingSearches$ = of([null]);
        initComponent();
        expect(cropImageService.getDataUrls).not.toHaveBeenCalled();
      });

      it(`should not generate image url if the search has no url`, () => {
        autocountFacade.activeDrawingSearches$ = of([{} as SearchResult]);
        initComponent();
        expect(cropImageService.getDataUrls).not.toHaveBeenCalled();
      });

      it(`should not generate image url if the search has not matches`, () => {
        autocountFacade.activeDrawingSearches$ = of([{ url: 'test_url' } as SearchResult]);
        initComponent();
        expect(cropImageService.getDataUrls).not.toHaveBeenCalled();
      });

      it(`should not generate image url if the search has empty matches`, () => {
        autocountFacade.activeDrawingSearches$ = of([{ url: 'test_url', matches: [] } as SearchResult]);
        initComponent();
        expect(cropImageService.getDataUrls).not.toHaveBeenCalled();
      });

      it(`should generate image url for search result`, () => {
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
        expect(cropImageService.getDataUrls).toHaveBeenCalledWith(
          [{ patternWidth: 10, patternHeight: 11, patternX: 3, patternY: 4 }],
          searchResult.url,
          0
        );
      });
    });
  });

  describe('onPanelClosed', () => {
    it('should emit autoCountPanelCancelled', () => {
      initComponent();
      const autoCountPanelCancelledSpy = spyOn(component.autoCountPanelCancelled, 'emit');

      component.onPanelClosed();

      fixture.detectChanges();
      expect(autoCountPanelCancelledSpy).toHaveBeenCalled();
    });
  });

  describe('onNewSearchClicked', () => {
    it('should emit newSearchClicked', () => {
      initComponent();
      const newSearchClickedSpy = spyOn(component.newSearchClicked, 'emit');

      component.onNewSearchClicked();

      fixture.detectChanges();
      expect(newSearchClickedSpy).toHaveBeenCalled();
    });
  });

  describe('onShowSearchResult', () => {
    it('should emit onShowSearchResult', () => {
      initComponent();
      const showAutoCountSearchResultSpy = spyOn(component.showAutoCountSearchResult, 'emit');

      component.onShowSearchResult(searchResult);
      fixture.detectChanges();

      expect(showAutoCountSearchResultSpy).toHaveBeenCalledWith(searchResult);
    });

    it('should set match.selected for all matches', () => {
      initComponent();
      const showAutoCountSearchResultSpy = spyOn(component.showAutoCountSearchResult, 'emit');

      component.onShowSearchResult(searchResult);
      fixture.detectChanges();

      searchResult.matches.forEach((match) => {
        expect(match.selected).toBeTruthy();
      });

      expect(showAutoCountSearchResultSpy).toHaveBeenCalledWith(searchResult);
    });

    it('should call cropImageService.getDataUrls for each match', () => {
      initComponent();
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

        expect(cropImageService.getDataUrls).toHaveBeenCalledWith(patternSearchArea, searchResult.url, 50);
      });

      expect(showAutoCountSearchResultSpy).toHaveBeenCalledWith(searchResult);
    });
  });
});
