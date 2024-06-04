import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  AutocountContext,
  AutocountContextType,
  Count,
  Match,
  PatternSearchArea,
  ResultsToDraw,
  SearchResult,
  SecondarySearchArea,
} from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TOOLS } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasTool, MiscFabricGroupType, TOOL_ID } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import {
  FeatureSnackbarConfig,
  SnackbarComponent,
  SnackbarConfig,
} from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Observable, Subject, firstValueFrom, of } from 'rxjs';
import { AutocountRepeatSearchComponent } from '../components/autocount-repeat-search/autocount-repeat-search.component';
import { AutoCountReviewInGridComponent } from '../components/autocount-review-in-grid/autocount-review-in-grid.component';
import { AutocountReviewOnDrawingBottomPanelComponent } from '../components/autocount-review-on-drawing-bottom-panel/autocount-review-on-drawing-bottom-panel.component';
import { AutoCountSearchPopupComponent } from '../components/autocount-search-popup/autocount-search-popup.component';
import { AutoCountSidePanelComponent } from '../components/autocount-side-panel/autocount-side-panel.component';
import { AutoCountContainerComponent } from './autocount-container.component';

describe('AutoCountContainerComponent', () => {
  let autocountFacade: AutocountFacade;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let drawingsApi: DrawingsApi;
  let annotationsFacade: AnnotationsFacade;
  let annotationObjectInfo: AnnotationObjectInfo;
  let component: AutoCountContainerComponent;
  let fixture: ComponentFixture<AutoCountContainerComponent>;

  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade, {
      activeContext$: EMPTY,
      activeDrawingSearches$: EMPTY,
      selectedSearchId$: EMPTY,
      drawResults$: EMPTY,
      selectedSearch$: EMPTY,
      isCountedUpdated$: EMPTY,
    });
    spyOnAllFunctions(autocountFacade);

    annotationsFacade = MockService(AnnotationsFacade, {
      annotationGroups$: EMPTY,
    });

    drawingsApi = MockService(DrawingsApi, {
      selectedDrawing$: EMPTY,
    });

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get activeTool$() {
        return new BehaviorSubject<CanvasTool>(null) as Observable<CanvasTool>;
      },
      get loadedDrawingId$() {
        return new BehaviorSubject<string>(null) as Observable<string>;
      },
    });

    annotationObjectInfo = MockService(AnnotationObjectInfo);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DevextremeTestDoublesModule,
      ],
      declarations: [
        AutoCountContainerComponent,
        MockComponent(AutoCountSearchPopupComponent),
        MockComponent(AutoCountReviewInGridComponent),
        MockComponent(AutocountReviewOnDrawingBottomPanelComponent),
        MockComponent(AutoCountSidePanelComponent),
        MockComponent(SnackbarComponent),
        MockComponent(AutocountRepeatSearchComponent),
      ],
      providers: [
        { provide: AutocountFacade, useValue: autocountFacade },
        {
          provide: SharedGraphicalTakeoffApi,
          useValue: sharedGraphicalTakeoffApi,
        },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AutoCountContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('autoCountSnackbarConfig$', () => {
    it('should emit feature snackbar config if all conditions are met', async () => {
      const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
      autocountFacade.activeContext$ = activeContext$;
      autocountFacade.closeContext = jasmine.createSpy('closeContext');
      sharedGraphicalTakeoffApi.activateAutoCountTool = jasmine.createSpy('activateAutoCountTool');

      const autoCountDrawSnackbarConfig: SnackbarConfig = {
        id: 'autoCountDraw',
        content: 'autoCount.toast.toastContent',
        type: 'snack-info',
        cancelBtnText: 'autoCount.toast.cancelButton',
      };

      const autoCountDrawSecondarySnackbarConfig: SnackbarConfig = {
        id: 'autoCountDrawSecondary',
        content: 'autoCount.toast.toastContentDefineSecondarySearchArea',
        type: 'snack-info',
        cancelBtnText: 'autoCount.toast.cancelButton',
      };

      createComponent();

      // happy: automated found and drawing has no annotations
      activeContext$.next({ type: AutocountContextType.DrawingPrimarySearch });
      {
        const result = await firstValueFrom(component.autoCountSnackbarConfig$);
        result.onCancel();

        expect(result.config).toEqual(autoCountDrawSnackbarConfig);
        expect(autocountFacade.closeContext).toHaveBeenCalled();
      }

      // happy: automated found and drawing has no annotations
      activeContext$.next({
        type: AutocountContextType.DrawingSecondarySearch,
        secondarySearchArea: {} as SecondarySearchArea, // Add the secondarySearchArea property here
      });
      {
        const result = await firstValueFrom(component.autoCountSnackbarConfig$);
        result.onCancel();

        expect(result.config).toEqual(autoCountDrawSecondarySnackbarConfig);
        expect(autocountFacade.closeContext).toHaveBeenCalled();
      }
    });
  });

  describe('drawResults$', () => {
    it('should draw results', () => {
      const drawResultsS = new Subject<any>();
      autocountFacade.drawResults$ = drawResultsS.asObservable();
      sharedGraphicalTakeoffApi.drawSearchResults = jasmine.createSpy('drawSearchResults');

      createComponent();
      drawResultsS.next({ resultsToDraw: { searchId: 'searchId' } as ResultsToDraw });

      expect(sharedGraphicalTakeoffApi.drawSearchResults).toHaveBeenCalledWith({
        searchId: 'searchId',
      } as ResultsToDraw);
    });
  });

  describe('autoTakeoffSearchResultsCount$', () => {
    it('should emit count of autoTakeoffSearch results if all conditions are met', async () => {
      const activeDrawingSearches$ = new BehaviorSubject<SearchResult[]>([]);
      autocountFacade.activeDrawingSearches$ = activeDrawingSearches$;

      const match = {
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
      };
      const searchResult: SearchResult = {
        searchId: '_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_name_',
        workspaceName: '_workspaceName_',
        isAbandoned: false,
        isDone: true,
        isRepeatable: true,
        startDate: '11/02/2021 07:20',
        confidence: 0.8,
        delta: 1,
        height: 1,
        width: 1,
        matches: [match, match],
        rotations: [],
        styleId: '_styleId_',
        subSearches: [],
        totalCounted: 0,
        isAutomated: false,
      };

      createComponent();

      // no searches, should emit count 0
      activeDrawingSearches$.next(undefined);
      {
        const result = await firstValueFrom(component.autoTakeoffSearchResultsCount$);
        expect(result).toEqual(0);
      }

      // for searches without the automatic boolean checked should emit count 0
      activeDrawingSearches$.next([searchResult] as SearchResult[]);
      {
        const result = await firstValueFrom(component.autoTakeoffSearchResultsCount$);
        expect(result).toEqual(0);
      }

      // for searches with the automatic boolean checked should emit count 2
      searchResult.isAutomated = true;
      activeDrawingSearches$.next([searchResult] as SearchResult[]);
      {
        const result = await firstValueFrom(component.autoTakeoffSearchResultsCount$);
        expect(result).toEqual(2);
      }
    });
  });

  describe('autoTakeoffReviewConfig$', () => {
    it('should emit feature snackbar config if all conditions are met', async () => {
      const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
      const annotationGroups$ = new BehaviorSubject<AnnotationGroup[]>([]);
      autocountFacade.activeContext$ = activeContext$;
      annotationsFacade.annotationGroups$ = annotationGroups$;

      const featureSnackbarConfig: FeatureSnackbarConfig = {
        id: 'automateTakeoff',
        type: 'snack-feature',
        okBtnText: 'automateTakeoff.toast.reviewBtn',
        icon: 'stars',
        label: 'automateTakeoff.toast.label',
      };

      createComponent();

      // happy: automated found and drawing has no annotations
      activeContext$.next({ type: AutocountContextType.NotifyingAutomatedFound });
      annotationGroups$.next([] as AnnotationGroup[]);
      {
        const result = await firstValueFrom(component.autoTakeoffReviewConfig$);
        expect(result).toEqual(featureSnackbarConfig);
      }

      // automated found, but drawing has annotations
      activeContext$.next({ type: AutocountContextType.NotifyingAutomatedFound });
      annotationGroups$.next([{}] as AnnotationGroup[]);
      {
        const result = await firstValueFrom(component.autoTakeoffReviewConfig$);
        expect(result).toBeUndefined();
      }

      // drawing has no annotations, but automated not found either
      activeContext$.next({ type: AutocountContextType.None });
      annotationGroups$.next([] as AnnotationGroup[]);
      {
        const result = await firstValueFrom(component.autoTakeoffReviewConfig$);
        expect(result).toBeUndefined();
      }
    });
  });

  describe('handleAutoCountContextChange', () => {
    describe('on DrawingPrimarySearch', () => {
      it('should activate the autocount tool and primary search snackbar', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;
        createComponent();
        sharedGraphicalTakeoffApi.activateAutoCountTool = jasmine.createSpy('activateAutoCountTool');

        activeContext$.next({ type: AutocountContextType.DrawingPrimarySearch });

        expect(sharedGraphicalTakeoffApi.activateAutoCountTool).toHaveBeenCalled();
      });
    });

    describe('on DrawingSecondarySearch', () => {
      it('should activate the autocount tool and primary search snackbar', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;
        createComponent();
        sharedGraphicalTakeoffApi.activateAutoCountTool = jasmine.createSpy('activateAutoCountTool');

        const secondarySearchArea = { searchId: 'test-search-id' } as SecondarySearchArea;
        activeContext$.next({ type: AutocountContextType.DrawingSecondarySearch, secondarySearchArea });

        expect(sharedGraphicalTakeoffApi.activateAutoCountTool).toHaveBeenCalledWith(secondarySearchArea);
      });
    });

    describe('on DefiningPrimarySearch', () => {
      it('should close tool and snackbar, and initialize the search popup', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;
        const activeToolSubject = new Subject<CanvasTool>();
        spyOnProperty(sharedGraphicalTakeoffApi, 'activeTool$').and.returnValue(activeToolSubject);
        createComponent();
        sharedGraphicalTakeoffApi.activateAutoCountTool = jasmine.createSpy('activateAutoCountTool');
        sharedGraphicalTakeoffApi.cancelRun = jasmine.createSpy('cancelRun');
        component.autoCountSearchPopupComponent.init = jasmine.createSpy('init');
        component.activeDrawing = { pngPath: 'test-png-path', rotation: 270 } as Drawing;

        const area = { source: 'test' } as PatternSearchArea;
        activeToolSubject.next({ source: TOOL_ID.autoCountSearch, name: TOOLS.patternSearch } as CanvasTool);
        activeContext$.next({ type: AutocountContextType.DefiningPrimarySearch, area });

        // close tool
        expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalled();
        expect(sharedGraphicalTakeoffApi.activateAutoCountTool).not.toHaveBeenCalled();

        // initialize popup
        expect(component.autoCountSearchPopupComponent.init).toHaveBeenCalledWith('test-png-path', area, 270);
      });
    });

    describe('on DefiningSecondarySearch', () => {
      it('should close tool and snackbar, and initialize the search popup', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;
        const activeToolSubject = new Subject<CanvasTool>();
        spyOnProperty(sharedGraphicalTakeoffApi, 'activeTool$').and.returnValue(activeToolSubject);
        createComponent();
        activeToolSubject.next({ source: TOOL_ID.autoCountSearch, name: TOOLS.patternSearch } as CanvasTool);
        sharedGraphicalTakeoffApi.activateAutoCountTool = jasmine.createSpy('activateAutoCountTool');
        sharedGraphicalTakeoffApi.cancelRun = jasmine.createSpy('cancelRun');
        component.autoCountSearchPopupComponent.init = jasmine.createSpy('init');
        component.activeDrawing = { pngPath: 'test-png-path', rotation: 270 } as Drawing;

        const area = { source: 'test', secondarySearchArea: { searchId: 'test-search-id' } } as PatternSearchArea;
        activeContext$.next({ type: AutocountContextType.DefiningSecondarySearch, area });

        // close tool
        expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalled();
        expect(sharedGraphicalTakeoffApi.activateAutoCountTool).not.toHaveBeenCalled();

        // initialize popup
        expect(component.autoCountSearchPopupComponent.init).toHaveBeenCalledWith('test-png-path', area, 270);
      });
    });

    describe('on EditingSearch', () => {
      it('should initialize search edit popup', () => {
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
        const searchResult = {
          searchId: 'test-search-id',
          matches,
        } as SearchResult;
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;
        autocountFacade.activeDrawingSearches$ = of([searchResult]);
        autocountFacade.selectedSearchId$ = of('test-search-id');
        autocountFacade.isCountedUpdated$ = of(true);
        spyOnProperty(sharedGraphicalTakeoffApi, 'loadedDrawingId$').and.returnValue(of('test-drawing-id'));
        annotationsFacade.annotationGroups$ = of([]);
        createComponent();
        sharedGraphicalTakeoffApi.activateAutoCountTool = jasmine.createSpy('activateAutoCount');

        spyOn(component.autoCountSearchPopupComponent, 'init');
        component.activeDrawing = { pngPath: 'test-png-path', rotation: 270 } as Drawing;

        activeContext$.next({ type: AutocountContextType.EditingSearch });

        expect(component.autoCountSearchPopupComponent.init).toHaveBeenCalledWith(
          'test-png-path',
          {
            patternHeight: 10,
            patternWidth: 20,
            patternX: 30,
            patternY: 40,
          },
          270,
          searchResult
        );
      });
    });

    describe('on NotifyingAutomatedFound', () => {
      it('should not cancel the active tool', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({
          type: AutocountContextType.None,
        });
        autocountFacade.activeContext$ = activeContext$;
        createComponent();
        sharedGraphicalTakeoffApi.cancelRun = jasmine.createSpy('cancelRun');

        activeContext$.next({ type: AutocountContextType.NotifyingAutomatedFound });
        spyOnProperty(sharedGraphicalTakeoffApi, 'activeTool$').and.returnValue(
          of({
            name: AnnotationGroupType.lengthTakeoff,
          } as CanvasTool)
        );

        expect(sharedGraphicalTakeoffApi.cancelRun).not.toHaveBeenCalled();
      });
    });

    describe('on AddingMissedSymbols', () => {
      it('should activate the missed symbols tool', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;
        createComponent();
        sharedGraphicalTakeoffApi.activateAutoCountMissedSymbolsTool = jasmine.createSpy('activateAutoCountTool');

        activeContext$.next({ type: AutocountContextType.AddingMissedSymbols, radius: 47 });

        expect(sharedGraphicalTakeoffApi.activateAutoCountMissedSymbolsTool).toHaveBeenCalled();
      });
    });
  });

  describe('handleAutoCountToolCancelled', () => {
    it('should cancel drawing primary search when autocount tool cancelled', () => {
      autocountFacade.activeContext$ = of({ type: AutocountContextType.DrawingPrimarySearch });
      const activeToolSubject = new Subject<CanvasTool>();
      spyOnProperty(sharedGraphicalTakeoffApi, 'activeTool$').and.returnValue(activeToolSubject);

      createComponent();
      activeToolSubject.next({ source: TOOL_ID.autoCountSearch } as CanvasTool);
      activeToolSubject.next({ source: undefined } as CanvasTool);

      expect(autocountFacade.closeContext).toHaveBeenCalled();
    });

    it('should cancel drawing secondary search when autocount tool cancelled', () => {
      autocountFacade.activeContext$ = of({
        type: AutocountContextType.DrawingSecondarySearch,
        secondarySearchArea: {} as SecondarySearchArea,
      });
      const activeToolSubject = new Subject<CanvasTool>();
      spyOnProperty(sharedGraphicalTakeoffApi, 'activeTool$').and.returnValue(activeToolSubject);

      createComponent();
      activeToolSubject.next({ source: TOOL_ID.autoCountSearch } as CanvasTool);
      activeToolSubject.next({ source: undefined } as CanvasTool);

      expect(autocountFacade.closeContext).toHaveBeenCalled();
    });

    it('should not cancel auto count context when not drawing search even if autocount tool cancelled', () => {
      // This scenario should be possible if the tool was cancelled as a result of the drawing context being
      // closed. In this case we shouldn't close whatever context is active.

      autocountFacade.activeContext$ = of({ type: AutocountContextType.ListingResults });
      const activeToolSubject = new Subject<CanvasTool>();
      spyOnProperty(sharedGraphicalTakeoffApi, 'activeTool$').and.returnValue(activeToolSubject);

      createComponent();
      activeToolSubject.next({ source: TOOL_ID.autoCountSearch } as CanvasTool);
      activeToolSubject.next({ source: undefined } as CanvasTool);

      expect(autocountFacade.closeContext).not.toHaveBeenCalled();
    });
  });

  describe('handleMissedSymbolsToolCancelled', () => {
    it('should toggle adding missed symbols off if missed symbols tool cancelled', () => {
      autocountFacade.activeContext$ = of({ type: AutocountContextType.AddingMissedSymbols, radius: 50 });
      const activeToolSubject = new Subject<CanvasTool>();
      spyOnProperty(sharedGraphicalTakeoffApi, 'activeTool$').and.returnValue(activeToolSubject);

      createComponent();
      activeToolSubject.next({ name: MiscFabricGroupType.autocountMissedSymbol } as CanvasTool);
      activeToolSubject.next({ name: undefined } as CanvasTool);

      expect(autocountFacade.toggleAddingMissedSymbols).toHaveBeenCalled();
    });

    it('should not toggle adding missed symbols if not already on even if missed symbols tool cancelled', () => {
      // This scenario should be possible if the tool was cancelled as a result of the drawing context being
      // closed. In this case we shouldn't close whatever context is active.

      autocountFacade.activeContext$ = of({ type: AutocountContextType.ReviewingOnDrawing });
      const activeToolSubject = new Subject<CanvasTool>();
      spyOnProperty(sharedGraphicalTakeoffApi, 'activeTool$').and.returnValue(activeToolSubject);

      createComponent();
      activeToolSubject.next({ name: MiscFabricGroupType.autocountMissedSymbol } as CanvasTool);
      activeToolSubject.next({ name: undefined } as CanvasTool);

      expect(autocountFacade.closeContext).not.toHaveBeenCalled();
    });
  });

  describe('onAutoContextCancelled', () => {
    it('should close the AutoCount context', () => {
      createComponent();
      autocountFacade.closeContext = jasmine.createSpy('closeContext');

      component.closeContext();

      expect(autocountFacade.closeContext).toHaveBeenCalled();
    });
  });

  describe('onShowAutoCountSearchResult', () => {
    let searchResult: SearchResult;

    beforeEach(() => {
      searchResult = {
        searchId: '_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_name_',
        workspaceName: '_workspaceName_',
        isAbandoned: false,
        isDone: true,
        isRepeatable: true,
        startDate: '11/02/2021 07:20',
        confidence: 0.8,
        delta: 1,
        height: 1,
        width: 1,
        matches: [],
        rotations: [],
        styleId: '_styleId_',
        subSearches: [],
        totalCounted: 0,
        isAutomated: false,
      };
    });

    it('should open search result dialog', () => {
      createComponent();
      component.autoCountReviewInGridComponent.init = jasmine.createSpy('init');
      sharedGraphicalTakeoffApi.resetActiveTool = jasmine.createSpy('resetActiveTool');
      component.activeDrawing = { pngPath: 'test-png-path', rotation: 90 } as Drawing;
      autocountFacade.selectedSearch$ = of(searchResult);
      autocountFacade.reviewSymbolsInGrid = jasmine.createSpy('reviewSymbolsInGrid');

      component.onShowAutoCountSearchResult({ searchId: searchResult.searchId });

      expect(autocountFacade.reviewSymbolsInGrid).toHaveBeenCalled();
    });

    it('should initialize search result dialog', () => {
      createComponent();
      component.autoCountReviewInGridComponent.init = jasmine.createSpy('init');
      sharedGraphicalTakeoffApi.resetActiveTool = jasmine.createSpy('resetActiveTool');
      component.activeDrawing = { pngPath: 'test-png-path', rotation: 90 } as Drawing;

      component.onShowAutoCountSearchResult({ searchId: searchResult.searchId, subSearchId: 'subSearchId' });

      expect(component.autoCountReviewInGridComponent.init).toHaveBeenCalledWith(
        searchResult.searchId,
        'subSearchId',
        90
      );
    });

    it('should reset active tool if not review on drawing is in progress', () => {
      createComponent();
      component.autoCountReviewInGridComponent.init = jasmine.createSpy('init');
      component.autoCountReviewOnDrawingPanelComponent.init = jasmine.createSpy('init');
      sharedGraphicalTakeoffApi.resetActiveTool = jasmine.createSpy('resetActiveTool');
      component.activeDrawing = { pngPath: 'test-png-path', rotation: 90 } as Drawing;
      autocountFacade.selectedSearch$ = of(searchResult);
      autocountFacade.inReviewOnDrawing$ = of(false);

      component.onShowAutoCountSearchResult(searchResult);

      expect(sharedGraphicalTakeoffApi.resetActiveTool).toHaveBeenCalled();
    });

    it('should setSelectedSearchId as subSearchId when it is defined', () => {
      createComponent();
      const subSearchId = '_subSearchId_';
      component.activeDrawing = { pngPath: 'test-png-path', rotation: 90 } as Drawing;
      sharedGraphicalTakeoffApi.resetActiveTool = jasmine.createSpy('resetActiveTool');
      autocountFacade.setSelectedSearchId = jasmine.createSpy('setSelectedSearchId');

      component.onShowAutoCountSearchResult({ searchId: searchResult.searchId, subSearchId });

      expect(autocountFacade.setSelectedSearchId).toHaveBeenCalledWith(subSearchId);
    });
  });

  describe('onSecondaryAutoCountSnackbarCancelled', () => {
    it('should set context to review in grid', () => {
      createComponent();
      sharedGraphicalTakeoffApi.resetActiveTool = jasmine.createSpy('resetActiveTool');
      component.activeDrawing = { pngPath: 'test-png-path', rotation: 90 } as Drawing;
      autocountFacade.selectedSearch$ = of({ isAutomated: true } as SearchResult);
      autocountFacade.reviewSymbolsInGrid = jasmine.createSpy('reviewSymbolsInGrid');
      component.onSecondaryAutoCountSnackbarCancelled();

      expect(autocountFacade.reviewSymbolsInGrid).toHaveBeenCalled();
    });
  });

  describe('onContentReady', () => {
    [
      {
        input: 'autoCountReviewInGridPopup',
        autoCountContextType: AutocountContextType.DefiningPrimarySearch,
        result: '0px 16px',
      },
      {
        input: 'autoCountRepeatSearchPopup',
        autoCountContextType: AutocountContextType.DefiningRepeatSearch,
        result: '0px 16px',
      },
      {
        input: 'autoCountSearchPatternPopup',
        autoCountContextType: AutocountContextType.ReviewingInGrid,
        result: '0px',
      },
    ].forEach((testCase) => {
      it(`should set padding for dx-popup with id="${testCase.input}"`, () => {
        autocountFacade.activeContext$ = of({ type: testCase.autoCountContextType } as AutocountContext);

        createComponent();

        const popup = fixture.debugElement.query(By.css('#' + testCase.input)).componentInstance as DxPopupComponent;
        const parentElement = document.createElement('div');
        const contentElement = document.createElement('div');
        parentElement.appendChild(contentElement);

        const args = {
          component: { _$content: [{ style: {} }], content: () => contentElement },
          element: { id: testCase.input },
        };

        popup.onContentReady.emit(args);

        expect(contentElement.style.padding).toEqual(testCase.result);
      });
    });

    it('it should set the overflow visible for the container of the dx-popup with id = autoCountSearchPatternPopup', () => {
      createComponent();
      const popup = fixture.debugElement.query(By.css('#autoCountSearchPatternPopup'))
        .componentInstance as DxPopupComponent;

      const parentElement = document.createElement('div');
      parentElement.classList.add('dx-popup-normal');
      parentElement.style.overflow = undefined;

      const contentElement = document.createElement('div');
      parentElement.appendChild(contentElement);

      const args = {
        component: { _$content: [{ style: {} }], content: () => contentElement },
        element: { id: 'autoCountSearchPatternPopup' },
      };

      popup.onContentReady.emit(args);

      expect(contentElement.parentElement.style.overflow).toEqual('visible');
      expect(contentElement.parentElement.classList.contains('dx-popup-normal')).toEqual(false);
      expect(contentElement.style.padding).toEqual('0px');
    });

    it('it should disable the native scrolling for the container of the dx-popup with id = autoCountSearchPatternPopup', () => {
      createComponent();
      const popup = fixture.debugElement.query(By.css('#autoCountSearchPatternPopup'))
        .componentInstance as DxPopupComponent;

      const parentElement = document.createElement('div');

      const contentElement = document.createElement('div');
      contentElement.classList.add('dx-popup-content-scrollable');
      parentElement.appendChild(contentElement);

      const args = {
        component: { _$content: [{ style: {} }], content: () => contentElement },
        element: { id: 'autoCountSearchPatternPopup' },
      };

      popup.onContentReady.emit(args);

      expect(contentElement.classList.contains('dx-popup-content-scrollable')).toEqual(false);
    });

    it('it should let the dropdown from ng-select to be scrollable', () => {
      createComponent();
      const popup = fixture.debugElement.query(By.css('#autoCountSearchPatternPopup'))
        .componentInstance as DxPopupComponent;
      const contentElement = {
        style: { padding: undefined },
        parentElement: { style: { overflow: undefined } },
        onmousewheel: null,
      };
      const args = {
        component: { _$content: [{ style: {} }], content: () => contentElement },
        element: { id: 'autoCountReviewInGridPopup' },
      };

      let target = document.createElement('test');
      target.className = 'ng-option';
      const e = {
        target,
        stopPropagation: jasmine.createSpy(),
      };

      popup.onContentReady.emit(args);
      contentElement.onmousewheel(e);

      expect(e.stopPropagation).toHaveBeenCalledWith();
    });

    it('it should not stop propagation on mouse wheel event if target is not ng-option', () => {
      createComponent();
      const popup = fixture.debugElement.query(By.css('#autoCountSearchPatternPopup'))
        .componentInstance as DxPopupComponent;
      const contentElement = {
        style: { padding: undefined },
        parentElement: { style: { overflow: undefined } },
        onmousewheel: null,
      };
      const args = {
        component: { _$content: [{ style: {} }], content: () => contentElement },
        element: { id: 'autoCountReviewInGridPopup' },
      };

      let target = document.createElement('test');
      target.className = '';
      const e = {
        target,
        stopPropagation: jasmine.createSpy(),
      };

      popup.onContentReady.emit(args);
      contentElement.onmousewheel(e);

      expect(e.stopPropagation).not.toHaveBeenCalledWith();
    });
  });

  describe('getDifferenceBetweenOldAndNewAnnotationsByPosition', () => {
    it('should update position of counts', fakeAsync(() => {
      const searchResult = {
        isDone: true,
        url: 'test-_pngPath_-path',
      } as SearchResult;
      const oldAnnotations = <any>[
        { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 150, top: 150 },
      ];
      const newGroups = <any>[
        {
          id: '1',
          annotations: <any>[{ id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 100, top: 150 }],
        },
        {
          id: '2',
          annotations: <any>[
            { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.searchResults, left: 200, top: 150 },
          ],
        },
      ];
      const countable = <any>[
        { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 100, top: 100 },
        { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.searchResults, left: 200, top: 200 },
      ];

      const count: Count = {
        centerX: 20,
        centerY: 40,
        height: 100,
        width: 200,
      };

      const annotations$ = new BehaviorSubject<AnnotationGroup[]>([]);
      annotations$.next(oldAnnotations);
      annotationsFacade.annotationGroups$ = annotations$;
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.isCountedUpdated$ = of(true);
      drawingsApi.selectedDrawing$ = of({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);
      spyOnProperty(sharedGraphicalTakeoffApi, 'loadedDrawingId$').and.returnValue(of<string>('test-drawing-id'));
      autocountFacade.updateCounts = jasmine.createSpy('updateCounts');
      annotationObjectInfo.getCountableAnnotationsForGroups = jasmine.createSpy().and.returnValue(oldAnnotations);
      sharedGraphicalTakeoffApi.getExistingCounts = jasmine.createSpy('getExistingCounts').and.returnValue(count);

      createComponent();
      component.allCountableAnnotations = oldAnnotations;
      annotations$.next(newGroups);

      tick();

      expect(autocountFacade.updateCounts as jasmine.Spy).toHaveBeenCalledWith('test-_pngPath_-path', count);
    }));
  });

  describe('updateCounted', () => {
    it('should not update counts if active drawing is not loaded', () => {
      const searchResult = {
        isDone: true,
      } as SearchResult;

      drawingsApi.selectedDrawing$ = of({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);
      spyOnProperty(sharedGraphicalTakeoffApi, 'loadedDrawingId$').and.returnValue(of<string>('not-test-drawing-id'));

      autocountFacade.isCountedUpdated$ = of(false);
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.updateCounts = jasmine.createSpy('updateCounts');

      createComponent();

      expect(autocountFacade.updateCounts as jasmine.Spy).not.toHaveBeenCalled();
    });

    it('should update counts if there are difference between old and new counted annotations ', fakeAsync(() => {
      const searchResult = {
        isDone: true,
        url: 'test-_pngPath_-path',
      } as SearchResult;
      const oldAnnotations = <any>[
        { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 150, top: 150 },
      ];
      const newGroups = <any>[
        {
          id: '1',
          annotations: <any>[{ id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 100, top: 100 }],
        },
        {
          id: '2',
          annotations: <any>[
            { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.searchResults, left: 200, top: 200 },
          ],
        },
      ];
      const expected = <any>[
        { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 100, top: 100 },
        { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.searchResults, left: 200, top: 200 },
      ];

      annotationsFacade.annotationGroups$ = of(newGroups);
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.isCountedUpdated$ = of(false);
      drawingsApi.selectedDrawing$ = of({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);
      spyOnProperty(sharedGraphicalTakeoffApi, 'loadedDrawingId$').and.returnValue(of<string>('test-drawing-id'));
      autocountFacade.updateCounts = jasmine.createSpy('updateCounts');
      sharedGraphicalTakeoffApi.getExistingCounts = jasmine.createSpy('getExistingCounts').and.returnValue([]);

      annotationObjectInfo.getCountableAnnotationsForGroups = jasmine.createSpy().and.returnValue(expected);

      createComponent();
      component.allCountableAnnotations = oldAnnotations;

      tick();

      expect(autocountFacade.updateCounts as jasmine.Spy).toHaveBeenCalled();
    }));

    it('should not update counts if no search result is done', () => {
      const searchResult = {
        isDone: false,
        url: '_url_',
      } as SearchResult;
      const newGroups = <any>[
        {
          id: '1',
          annotations: <any>[{ id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 100, top: 100 }],
        },
        {
          id: '2',
          annotations: <any>[
            { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.searchResults, left: 200, top: 200 },
          ],
        },
      ];
      const expected = <any>[
        { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 100, top: 100 },
        { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.searchResults, left: 200, top: 200 },
      ];

      annotationsFacade.annotationGroups$ = of(newGroups);
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.isCountedUpdated$ = of(false);
      drawingsApi.selectedDrawing$ = of({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);
      spyOnProperty(sharedGraphicalTakeoffApi, 'loadedDrawingId$').and.returnValue(of<string>('test-drawing-id'));
      autocountFacade.updateCounts = jasmine.createSpy('updateCounts');
      sharedGraphicalTakeoffApi.getExistingCounts = jasmine.createSpy('getExistingCounts').and.returnValue([]);

      annotationObjectInfo.getCountableAnnotationsForGroups = jasmine.createSpy().and.returnValue(expected);

      createComponent();

      expect(autocountFacade.updateCounts as jasmine.Spy).not.toHaveBeenCalled();
    });

    it('should not update counts if no search result does not belong to active drawing', () => {
      const searchResult = {
        isDone: true,
        url: '_other_url_',
      } as SearchResult;
      const newGroups = <any>[
        {
          id: '1',
          annotations: <any>[{ id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 100, top: 100 }],
        },
        {
          id: '2',
          annotations: <any>[
            { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.searchResults, left: 200, top: 200 },
          ],
        },
      ];
      const expected = <any>[
        { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 100, top: 100 },
        { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.searchResults, left: 200, top: 200 },
      ];

      annotationsFacade.annotationGroups$ = of(newGroups);
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.isCountedUpdated$ = of(false);
      drawingsApi.selectedDrawing$ = of({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);
      spyOnProperty(sharedGraphicalTakeoffApi, 'loadedDrawingId$').and.returnValue(of<string>('test-drawing-id'));
      autocountFacade.updateCounts = jasmine.createSpy('updateCounts');
      sharedGraphicalTakeoffApi.getExistingCounts = jasmine.createSpy('getExistingCounts').and.returnValue([]);

      annotationObjectInfo.getCountableAnnotationsForGroups = jasmine.createSpy().and.returnValue(expected);

      createComponent();

      expect(autocountFacade.updateCounts as jasmine.Spy).not.toHaveBeenCalled();
    });

    it('should update counts if search result is done, drawing is loaded on canvas and counted is not updated', fakeAsync(() => {
      const searchResult = {
        isDone: true,
        url: 'test-_pngPath_-path',
      } as SearchResult;
      const count: Count = {
        centerX: 20,
        centerY: 40,
        height: 100,
        width: 200,
      };
      spyOnProperty(sharedGraphicalTakeoffApi, 'loadedDrawingId$').and.returnValue(of<string>('test-drawing-id'));
      sharedGraphicalTakeoffApi.getExistingCounts = jasmine.createSpy('getExistingCounts').and.returnValue([count]);
      (sharedGraphicalTakeoffApi.getExistingCounts as jasmine.Spy).and.returnValue([count]);
      autocountFacade.isCountedUpdated$ = of(false);
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.updateCounts = jasmine.createSpy('updateCounts');
      annotationsFacade.annotationGroups$ = of([]);
      drawingsApi.selectedDrawing$ = of({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);
      annotationObjectInfo.getCountableAnnotationsForGroups = jasmine
        .createSpy('getCountableAnnotationsForGroups')
        .and.returnValue([]);

      createComponent();

      tick();

      expect(autocountFacade.updateCounts as jasmine.Spy).toHaveBeenCalledWith('test-_pngPath_-path', [count]);
    }));

    it('should not update counts if there are no changes for counted ', () => {
      const oldAnnotations = <any>[
        { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 100, top: 100 },
        { id: '12', groupType: AnnotationsConstants.GROUP_TYPE.searchResults, left: 200, top: 200 },
      ];

      const groups = <any>[
        {
          id: '1',
          annotations: <any>[{ id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 100, top: 100 }],
        },
        {
          id: '2',
          annotations: <any>[
            { id: '12', groupType: AnnotationsConstants.GROUP_TYPE.searchResults, left: 200, top: 200 },
          ],
        },
      ];
      annotationsFacade.annotationGroups$ = of(groups);
      component.allCountableAnnotations = oldAnnotations;

      drawingsApi.selectedDrawing$ = of({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);
      spyOnProperty(sharedGraphicalTakeoffApi, 'loadedDrawingId$').and.returnValue(of<string>('test-drawing-id'));
      autocountFacade.isCountedUpdated$ = of(true);

      annotationObjectInfo.getCountableAnnotationsForGroups = jasmine.createSpy().and.returnValue(oldAnnotations);
      autocountFacade.updateCounts = jasmine.createSpy('updateCounts');

      createComponent();

      expect(autocountFacade.updateCounts as jasmine.Spy).not.toHaveBeenCalled();
    });
  });

  describe('onShowRepeatSearch()', () => {
    it('should define repeat search and reset active tool', () => {
      sharedGraphicalTakeoffApi.resetActiveTool = jasmine.createSpy('resetActiveTool');
      autocountFacade.defineRepeatSearch = jasmine.createSpy('defineRepeatSearch');
      createComponent();

      component.onRepeatSearchClicked();

      expect(sharedGraphicalTakeoffApi.resetActiveTool).toHaveBeenCalled();
      expect(autocountFacade.defineRepeatSearch).toHaveBeenCalled();
    });
  });

  describe('drawAutocountSearch()', () => {
    it('should draw primaru search results', () => {
      autocountFacade.drawPrimarySearch = jasmine.createSpy('drawSearchResults');
      autocountFacade.drawSecondarySearch = jasmine.createSpy('drawSearchResults');
      createComponent();

      component.drawAutocountSearch();

      expect(autocountFacade.drawPrimarySearch).toHaveBeenCalled();
      expect(autocountFacade.drawSecondarySearch).not.toHaveBeenCalled();
    });

    it('should draw secondary search results', () => {
      const searchResult = {
        searchId: 'searchId',
      } as SecondarySearchArea;
      autocountFacade.drawPrimarySearch = jasmine.createSpy('drawSearchResults');
      autocountFacade.drawSecondarySearch = jasmine.createSpy('drawSearchResults');
      createComponent();

      component.drawAutocountSearch(searchResult);

      expect(autocountFacade.drawPrimarySearch).not.toHaveBeenCalled();
      expect(autocountFacade.drawSecondarySearch).toHaveBeenCalledWith(searchResult);
    });
  });

  describe('onAutoTakeoffReviewOpened()', () => {
    it('should set inReviewOnDrawing to true', () => {
      createComponent();
      autocountFacade.toggleListingResults = jasmine.createSpy('toggleListingResults');

      component.onAutoTakeoffReviewOpened();

      expect(autocountFacade.toggleListingResults).toHaveBeenCalled();
    });
  });

  describe('onAutocountSearchPopupShown', () => {
    it('should select name input in popup component', () => {
      createComponent();
      const popup = fixture.debugElement.query(By.css('#autoCountSearchPatternPopup'))
        .componentInstance as DxPopupComponent;
      spyOn(component.autoCountSearchPopupComponent, 'selectNameInput');

      popup.onShown.emit();

      expect(component.autoCountSearchPopupComponent.selectNameInput).toHaveBeenCalled();
    });
  });
});
