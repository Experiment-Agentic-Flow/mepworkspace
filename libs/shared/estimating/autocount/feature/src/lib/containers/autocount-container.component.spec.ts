import { provideZoneChangeDetection, signal, TemplateRef } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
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
import { SharedGraphicalTakeoffApi, TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasTool,
  CanvasToolSource,
  MiscFabricGroupType,
  patternSearchToolName,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import {
  FeatureSnackbarConfig,
  SnackbarComponent,
  SnackbarConfig,
} from '@hcworkspace/shared/user-interface/mep-snackbar';
import { FeatureSnackbarComponent } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, firstValueFrom, Observable, of, Subject } from 'rxjs';
import { AutocountRepeatSearchComponent } from '../components/autocount-repeat-search/autocount-repeat-search.component';
import { AutoCountReviewInGridComponent } from '../components/autocount-review-in-grid/autocount-review-in-grid.component';
import { AutocountReviewOnDrawingComponent } from '../components/autocount-review-on-drawing/autocount-review-on-drawing.component';
import { AutoCountSearchPopupComponent } from '../components/autocount-search-popup/autocount-search-popup.component';
import { AutoCountSidePanelComponent } from '../components/autocount-side-panel/autocount-side-panel.component';
import { AUTOCOUNT_POLL_INTERVAL_MS, AutoCountContainerComponent } from './autocount-container.component';

describe('AutoCountContainerComponent', () => {
  let autocountFacade: AutocountFacade;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let drawingsApi: DrawingsApi;
  let annotationsFacade: AnnotationsFacade;
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationLayersApi: AnnotationLayersApi;
  let component: AutoCountContainerComponent;
  let fixture: ComponentFixture<AutoCountContainerComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();

    autocountFacade = MockService(AutocountFacade, {
      activeContext$: EMPTY,
      activeContext: signal<AutocountContext>({ type: AutocountContextType.None }),
      activeDrawingSearches$: EMPTY,
      activeDrawingSearches: signal([]),
      drawAndSaveSearchResults$: EMPTY,
      isCountedUpdated$: EMPTY,
      selectedSearchId: signal(undefined),
      selectedSearch: signal(undefined),
    });
    spyOnAllFunctions(autocountFacade);

    annotationsFacade = MockService(AnnotationsFacade, {
      annotationGroups$: EMPTY,
    });

    drawingsApi = MockService(DrawingsApi, {
      selectedDrawing$: EMPTY,
      selectedDrawing: signal(undefined),
    });

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get takeoffInProgress$() {
        return new BehaviorSubject<TakeoffInProgress>(null) as Observable<TakeoffInProgress>;
      },
      get canvasTool$() {
        return new BehaviorSubject<CanvasTool>(null) as Observable<CanvasTool>;
      },
      get canvasTool() {
        return signal(undefined);
      },
      get loadedDrawingId$() {
        return new BehaviorSubject<string>(null) as Observable<string>;
      },
      cancelRun: jest.fn().mockName('cancelRun'),
      setCanvasTool: jest.fn().mockName('setCanvasTool'),
      getExistingCounts: jest.fn().mockName('getExistingCounts'),
      setRightCanvasPanel: jest.fn(),
      closeRightCanvasPanel: jest.fn(),
    });

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    annotationLayersApi = MockService(AnnotationLayersApi, {
      isManageLayersVisible$: EMPTY,
    });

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
        MockComponent(AutocountReviewOnDrawingComponent),
        MockComponent(AutoCountSidePanelComponent),
        MockComponent(SnackbarComponent),
        MockComponent(FeatureSnackbarComponent),
        MockComponent(AutocountRepeatSearchComponent),
      ],
      providers: [
        { provide: AutocountFacade, useValue: autocountFacade },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationLayersApi, useValue: annotationLayersApi },
        provideZoneChangeDetection(),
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
      const activeContext = signal<AutocountContext>({ type: AutocountContextType.None });
      autocountFacade.activeContext = activeContext;
      autocountFacade.closeContext = jest.fn().mockName('closeContext');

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
      activeContext.set({
        type: AutocountContextType.DrawingPrimarySearch,
      });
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
      activeContext.set({
        type: AutocountContextType.DrawingSecondarySearch,
        secondarySearchArea: {} as SecondarySearchArea,
      });
      {
        const result = await firstValueFrom(component.autoCountSnackbarConfig$);
        result.onCancel();

        expect(result.config).toEqual(autoCountDrawSecondarySnackbarConfig);
        expect(autocountFacade.closeContext).toHaveBeenCalled();
      }
    });
  });

  describe('drawAndSaveSearchResults$', () => {
    it('should draw results', () => {
      const drawResultsS = new Subject<any>();
      autocountFacade.drawAndSaveSearchResults$ = drawResultsS.asObservable();
      sharedGraphicalTakeoffApi.drawAndSaveSearchResults = jest.fn().mockName('drawAndSaveSearchResults');

      createComponent();
      drawResultsS.next({ resultsToDraw: { searchId: 'searchId' } as ResultsToDraw });

      expect(sharedGraphicalTakeoffApi.drawAndSaveSearchResults).toHaveBeenCalledWith({
        searchId: 'searchId',
      } as ResultsToDraw);
    });
  });

  describe('takeoffInProgress$', () => {
    it('should close the autocount context if a length takeoff is in progress', () => {
      const takeoffInProgress = new Subject<TakeoffInProgress>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress$', 'get').mockReturnValue(takeoffInProgress);

      createComponent();
      takeoffInProgress.next({ annotationGroupType: AnnotationGroupType.lengthTakeoff } as TakeoffInProgress);

      expect(autocountFacade.closeContext).toHaveBeenCalled();
    });

    it('should close the autocount context if a area takeoff is in progress', () => {
      const takeoffInProgress = new Subject<TakeoffInProgress>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress$', 'get').mockReturnValue(takeoffInProgress);

      createComponent();
      takeoffInProgress.next({ annotationGroupType: AnnotationGroupType.areaTakeoff } as TakeoffInProgress);

      expect(autocountFacade.closeContext).toHaveBeenCalled();
    });

    it('should NOT close the autocount context if a manual count takeoff is in progress', () => {
      const takeoffInProgress = new Subject<TakeoffInProgress>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress$', 'get').mockReturnValue(takeoffInProgress);

      createComponent();
      takeoffInProgress.next({ annotationGroupType: AnnotationGroupType.manualCountTakeoff } as TakeoffInProgress);

      expect(autocountFacade.closeContext).not.toHaveBeenCalled();
    });
  });

  describe('autoTakeoffSearchResultsCount$', () => {
    it('should emit count of autoTakeoffSearch results if all conditions are met', () => {
      const activeDrawingSearches = signal<SearchResult[]>([]);
      autocountFacade.activeDrawingSearches = activeDrawingSearches;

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
        isAutomated: false,
        isAutoScheduleDetection: false,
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
      };

      createComponent();

      // no searches, should emit count 0
      activeDrawingSearches.set(undefined);
      {
        const result = component.autoTakeoffSearchResultsCount();
        expect(result).toEqual(0);
      }

      // for searches without the automatic boolean checked should emit count 0
      activeDrawingSearches.set([searchResult] as SearchResult[]);
      {
        const result = component.autoTakeoffSearchResultsCount();
        expect(result).toEqual(0);
      }

      // for searches with the automatic boolean checked should emit count 2
      searchResult.isAutomated = true;
      activeDrawingSearches.set([searchResult] as SearchResult[]);
      {
        const result = component.autoTakeoffSearchResultsCount();
        expect(result).toEqual(2);
      }
    });
  });

  describe('autoTakeoffReviewConfig$', () => {
    it('should emit feature snackbar config if all conditions are met', async () => {
      const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
      const annotationGroups$ = new BehaviorSubject<AnnotationGroup[]>([]);
      autocountFacade.activeContext$ = activeContext$;
      const autoCountContext = signal<AutocountContext>({ type: AutocountContextType.None });
      autocountFacade.activeContext = autoCountContext;
      annotationsFacade.annotationGroups$ = annotationGroups$;

      const featureSnackbarConfig: FeatureSnackbarConfig = {
        id: 'automateTakeoff',
        type: 'snack-feature',
        okBtnText: 'autoCount.autoTakeoffReviewOnDrawing.review',
        icon: 'stars',
        label: 'autoCount.autoTakeoffReviewOnDrawing.beta',
      };

      createComponent();

      // happy: automated found and drawing has no annotations
      activeContext$.next({ type: AutocountContextType.NotifyingAutomatedFound });
      autoCountContext.set({ type: AutocountContextType.NotifyingAutomatedFound });
      annotationGroups$.next([] as AnnotationGroup[]);
      {
        const result = await firstValueFrom(component.autoTakeoffReviewConfig$);
        expect(result).toEqual(featureSnackbarConfig);
      }

      // automated found, but drawing has annotations
      activeContext$.next({ type: AutocountContextType.NotifyingAutomatedFound });
      autoCountContext.set({ type: AutocountContextType.NotifyingAutomatedFound });
      annotationGroups$.next([{}] as AnnotationGroup[]);
      {
        const result = await firstValueFrom(component.autoTakeoffReviewConfig$);
        expect(result).toBeUndefined();
      }

      // drawing has no annotations, but automated not found either
      activeContext$.next({ type: AutocountContextType.None });
      autoCountContext.set({ type: AutocountContextType.None });
      annotationGroups$.next([] as AnnotationGroup[]);
      {
        const result = await firstValueFrom(component.autoTakeoffReviewConfig$);
        expect(result).toBeUndefined();
      }
    });
  });

  describe('handleAutoCountContextChange', () => {
    describe('on ListingResults', () => {
      it('should set right canvas panel', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;
        const activeContext = signal<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext = activeContext;

        createComponent();

        activeContext$.next({ type: AutocountContextType.ListingResults });
        activeContext.set({ type: AutocountContextType.ListingResults });

        expect(sharedGraphicalTakeoffApi.setRightCanvasPanel).toHaveBeenCalledWith({
          id: 'autoCount',
          title: 'autoCount.panel.autoCount',
          templateRef: expect.any(TemplateRef),
          onClose: expect.any(Function),
        });
      });

      it('should call resetContext on close', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;

        createComponent();

        activeContext$.next({ type: AutocountContextType.ListingResults });

        const onClose = (sharedGraphicalTakeoffApi.setRightCanvasPanel as jest.Mock).mock.calls[0][0].onClose;
        onClose();

        expect(autocountFacade.resetContext).toHaveBeenCalled();
      });
    });

    describe('on ReviewingOnDrawing', () => {
      it('should set right canvas panel without closing it first', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;
        const activeContext = signal<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext = activeContext;

        createComponent();
        (sharedGraphicalTakeoffApi.closeRightCanvasPanel as jest.Mock).mockReset();
        (sharedGraphicalTakeoffApi.setRightCanvasPanel as jest.Mock).mockReset();

        activeContext$.next({ type: AutocountContextType.ReviewingOnDrawing });
        activeContext.set({ type: AutocountContextType.ReviewingOnDrawing });

        expect(sharedGraphicalTakeoffApi.closeRightCanvasPanel).not.toHaveBeenCalled();
        expect(sharedGraphicalTakeoffApi.setRightCanvasPanel).toHaveBeenCalledWith(
          expect.objectContaining({
            id: 'autoCount',
            title: 'autoCount.panel.autoCount',
            onClose: expect.any(Function),
          })
        );
      });

      it('should call resetContext on close', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;

        createComponent();

        activeContext$.next({ type: AutocountContextType.ReviewingOnDrawing });

        const onClose = (sharedGraphicalTakeoffApi.setRightCanvasPanel as jest.Mock).mock.lastCall[0].onClose;
        onClose();

        expect(autocountFacade.resetContext).toHaveBeenCalled();
      });
    });

    describe('on ReviewingInGrid', () => {
      it('should set right canvas panel without closing it first', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;

        createComponent();
        (sharedGraphicalTakeoffApi.closeRightCanvasPanel as jest.Mock).mockReset();
        (sharedGraphicalTakeoffApi.setRightCanvasPanel as jest.Mock).mockReset();

        activeContext$.next({ type: AutocountContextType.ReviewingInGrid });

        expect(sharedGraphicalTakeoffApi.closeRightCanvasPanel).not.toHaveBeenCalled();
        expect(sharedGraphicalTakeoffApi.setRightCanvasPanel).toHaveBeenCalledWith(
          expect.objectContaining({
            id: 'autoCount',
            title: 'autoCount.panel.autoCount',
            onClose: expect.any(Function),
          })
        );
      });

      it('should call resetContext on close', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;

        createComponent();

        activeContext$.next({ type: AutocountContextType.ReviewingInGrid });

        const onClose = (sharedGraphicalTakeoffApi.setRightCanvasPanel as jest.Mock).mock.lastCall[0].onClose;
        onClose();

        expect(autocountFacade.resetContext).toHaveBeenCalled();
      });
    });

    describe('on DrawingPrimarySearch', () => {
      it('should activate the autocount tool and primary search snackbar', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;
        createComponent();

        activeContext$.next({ type: AutocountContextType.DrawingPrimarySearch });

        expect(sharedGraphicalTakeoffApi.setCanvasTool).toHaveBeenCalledWith(
          {
            name: patternSearchToolName,
            source: CanvasToolSource.autoCountSearch,
            secondarySearchArea: undefined,
          },
          false
        );
      });
    });

    describe('on DrawingSecondarySearch', () => {
      it('should activate the autocount tool and primary search snackbar', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;
        createComponent();

        const secondarySearchArea = { searchId: 'test-search-id' } as SecondarySearchArea;
        activeContext$.next({ type: AutocountContextType.DrawingSecondarySearch, secondarySearchArea });

        expect(sharedGraphicalTakeoffApi.setCanvasTool).toHaveBeenCalledWith(
          {
            name: patternSearchToolName,
            source: CanvasToolSource.autoCountSearch,
            secondarySearchArea,
          },
          false
        );
      });
    });

    describe('on DefiningPrimarySearch', () => {
      it('should close tool and snackbar, and initialize the search popup', async () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;
        const canvasTool = signal(undefined);
        jest.spyOn(sharedGraphicalTakeoffApi, 'canvasTool').mockImplementation(() => canvasTool());
        createComponent();
        jest.spyOn(sharedGraphicalTakeoffApi, 'cancelRun');
        jest.spyOn(component.autoCountSearchPopupComponent, 'init');
        drawingsApi.selectedDrawing = signal({ pngPath: 'test-png-path', rotation: 270 } as Drawing);

        const area = { source: 'test' } as PatternSearchArea;
        canvasTool.set({ source: CanvasToolSource.autoCountSearch, name: patternSearchToolName });
        activeContext$.next({ type: AutocountContextType.DefiningPrimarySearch, area });

        // close tool
        expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalled();
        expect(sharedGraphicalTakeoffApi.setCanvasTool).not.toHaveBeenCalled();

        // initialize popup
        expect(component.autoCountSearchPopupComponent.init).toHaveBeenCalledWith('test-png-path', area, 270);
      });
    });

    describe.each([AutocountContextType.DrawingPrimarySearch, AutocountContextType.DefiningPrimarySearch])(
      'on %s',
      (contextType) => {
        it('should keep the autocount search active even when the panel is closed', () => {
          const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
          autocountFacade.activeContext$ = activeContext$;
          const activeContext = signal<AutocountContext>({ type: AutocountContextType.None });
          autocountFacade.activeContext = activeContext;

          createComponent();

          activeContext$.next({ type: AutocountContextType.ListingResults });
          activeContext.set({ type: AutocountContextType.ListingResults });

          const onClose = (sharedGraphicalTakeoffApi.setRightCanvasPanel as jest.Mock).mock.calls[0][0].onClose;

          if (contextType === AutocountContextType.DefiningPrimarySearch) {
            const area = { source: 'test' } as PatternSearchArea;
            activeContext$.next({ type: contextType, area });
            activeContext.set({ type: contextType, area });
          } else {
            const context = { type: contextType } as AutocountContext;
            activeContext$.next(context);
            activeContext.set(context);
          }

          onClose();

          expect(autocountFacade.resetContext).not.toHaveBeenCalled();
        });
      }
    );

    describe('on DefiningSecondarySearch', () => {
      it('should close tool and snackbar, and initialize the search popup', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;
        const canvasTool = signal(undefined);
        jest.spyOn(sharedGraphicalTakeoffApi, 'canvasTool').mockImplementation(() => canvasTool());
        createComponent();
        sharedGraphicalTakeoffApi.cancelRun = jest.fn().mockName('cancelRun');
        component.autoCountSearchPopupComponent.init = jest.fn().mockName('init');
        drawingsApi.selectedDrawing = signal({ pngPath: 'test-png-path', rotation: 270 } as Drawing);

        const area = { source: 'test', secondarySearchArea: { searchId: 'test-search-id' } } as PatternSearchArea;
        canvasTool.set({ source: CanvasToolSource.autoCountSearch, name: patternSearchToolName });
        activeContext$.next({ type: AutocountContextType.DefiningSecondarySearch, area });

        // close tool
        expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalled();
        expect(sharedGraphicalTakeoffApi.setCanvasTool).not.toHaveBeenCalled();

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
        autocountFacade.activeDrawingSearches = signal([searchResult]);
        autocountFacade.selectedSearchId = signal('test-search-id');
        autocountFacade.isCountedUpdated$ = of(true);
        jest.spyOn(sharedGraphicalTakeoffApi, 'loadedDrawingId$', 'get').mockReturnValue(of('test-drawing-id'));
        annotationsFacade.annotationGroups$ = of([]);
        createComponent();

        jest.spyOn(component.autoCountSearchPopupComponent, 'init');
        drawingsApi.selectedDrawing = signal({ pngPath: 'test-png-path', rotation: 270 } as Drawing);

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

    describe('on DefiningRepeatSearch', () => {
      it('should not close the right canvas panel', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;

        createComponent();
        (sharedGraphicalTakeoffApi.closeRightCanvasPanel as jest.Mock).mockReset();

        activeContext$.next({ type: AutocountContextType.DefiningRepeatSearch });

        expect(sharedGraphicalTakeoffApi.closeRightCanvasPanel).not.toHaveBeenCalled();
      });

      it('should not call resetContext when transitioning to DefiningRepeatSearch', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.ListingResults });
        autocountFacade.activeContext$ = activeContext$;

        createComponent();

        activeContext$.next({ type: AutocountContextType.DefiningRepeatSearch });

        expect(autocountFacade.resetContext).not.toHaveBeenCalled();
      });

      it('should not call setRightCanvasPanel', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;

        createComponent();
        (sharedGraphicalTakeoffApi.setRightCanvasPanel as jest.Mock).mockReset();

        activeContext$.next({ type: AutocountContextType.DefiningRepeatSearch });

        expect(sharedGraphicalTakeoffApi.setRightCanvasPanel).not.toHaveBeenCalled();
      });
    });

    describe('on NotifyingAutomatedFound', () => {
      it('should not cancel the active tool', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({
          type: AutocountContextType.None,
        });
        autocountFacade.activeContext$ = activeContext$;
        createComponent();
        sharedGraphicalTakeoffApi.cancelRun = jest.fn().mockName('cancelRun');

        activeContext$.next({ type: AutocountContextType.NotifyingAutomatedFound });
        jest.spyOn(sharedGraphicalTakeoffApi, 'canvasTool$', 'get').mockReturnValue(
          of({
            name: AnnotationGroupType.lengthTakeoff,
          })
        );

        expect(sharedGraphicalTakeoffApi.cancelRun).not.toHaveBeenCalled();
      });
    });

    describe('on AddingMissedSymbols', () => {
      it('should activate the missed symbols tool and set right canvas panel without closing it first', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;
        createComponent();
        (sharedGraphicalTakeoffApi.closeRightCanvasPanel as jest.Mock).mockReset();

        activeContext$.next({ type: AutocountContextType.AddingMissedSymbols, radius: 47 });

        expect(sharedGraphicalTakeoffApi.closeRightCanvasPanel).not.toHaveBeenCalled();
        expect(sharedGraphicalTakeoffApi.setCanvasTool).toHaveBeenCalledWith(
          {
            name: MiscFabricGroupType.autocountMissedSymbol,
          },
          false
        );
        expect(sharedGraphicalTakeoffApi.setRightCanvasPanel).toHaveBeenCalledWith(
          expect.objectContaining({
            id: 'autoCount',
            title: 'autoCount.panel.autoCount',
            onClose: expect.any(Function),
          })
        );
      });

      it('should call resetContext on close', () => {
        const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
        autocountFacade.activeContext$ = activeContext$;

        createComponent();

        activeContext$.next({ type: AutocountContextType.AddingMissedSymbols, radius: 47 });

        const onClose = (sharedGraphicalTakeoffApi.setRightCanvasPanel as jest.Mock).mock.lastCall[0].onClose;
        onClose();

        expect(autocountFacade.resetContext).toHaveBeenCalled();
      });
    });
  });

  describe('handleAutoCountToolCancelled', () => {
    it('should cancel drawing primary search when autocount tool cancelled', fakeAsync(() => {
      autocountFacade.activeContext = signal({ type: AutocountContextType.DrawingPrimarySearch });
      const activeTool = signal<CanvasTool>({
        name: patternSearchToolName,
        source: CanvasToolSource.autoCountSearch,
        secondarySearchArea: undefined,
      });
      jest.spyOn(sharedGraphicalTakeoffApi, 'canvasTool').mockImplementation(activeTool);

      createComponent();

      expect(autocountFacade.closeContext).not.toHaveBeenCalled();

      activeTool.set(undefined); // simulate tool cancellation
      fixture.detectChanges();

      tick();

      expect(autocountFacade.closeContext).toHaveBeenCalled();
    }));

    it('should cancel drawing secondary search when autocount tool cancelled', fakeAsync(() => {
      autocountFacade.activeContext = signal({
        type: AutocountContextType.DrawingSecondarySearch,
        secondarySearchArea: {} as SecondarySearchArea,
      });
      const activeTool = signal<CanvasTool>({
        name: patternSearchToolName,
        source: CanvasToolSource.autoCountSearch,
        secondarySearchArea: undefined,
      });
      jest.spyOn(sharedGraphicalTakeoffApi, 'canvasTool').mockImplementation(activeTool);

      createComponent();

      activeTool.set(undefined);
      fixture.detectChanges();

      tick();

      expect(autocountFacade.closeContext).toHaveBeenCalled();
    }));

    it('should not cancel auto count context when not drawing search even if autocount tool cancelled', () => {
      // This scenario should be possible if the tool was cancelled as a result of the drawing context being
      // closed. In this case we shouldn't close whatever context is active.

      autocountFacade.activeContext$ = of({ type: AutocountContextType.ListingResults });
      const activeToolSubject = new Subject<CanvasTool>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'canvasTool$', 'get').mockReturnValue(activeToolSubject);

      createComponent();
      activeToolSubject.next({
        name: patternSearchToolName,
        source: CanvasToolSource.autoCountSearch,
        secondarySearchArea: undefined,
      });
      activeToolSubject.next(undefined);

      expect(autocountFacade.closeContext).not.toHaveBeenCalled();
    });
  });

  describe('handleMissedSymbolsToolCancelled', () => {
    it('should toggle adding missed symbols off if missed symbols tool cancelled', () => {
      autocountFacade.activeContext$ = of({ type: AutocountContextType.AddingMissedSymbols, radius: 50 });
      const activeToolSubject = new Subject<CanvasTool>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'canvasTool$', 'get').mockReturnValue(activeToolSubject);

      createComponent();
      activeToolSubject.next({ name: MiscFabricGroupType.autocountMissedSymbol });
      activeToolSubject.next(undefined);

      expect(autocountFacade.toggleAddingMissedSymbols).toHaveBeenCalled();
    });

    it('should not toggle adding missed symbols if not already on even if missed symbols tool cancelled', () => {
      // This scenario should be possible if the tool was cancelled as a result of the drawing context being
      // closed. In this case we shouldn't close whatever context is active.

      autocountFacade.activeContext$ = of({ type: AutocountContextType.ReviewingOnDrawing });
      const activeToolSubject = new Subject<CanvasTool>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'canvasTool$', 'get').mockReturnValue(activeToolSubject);

      createComponent();
      activeToolSubject.next({ name: MiscFabricGroupType.autocountMissedSymbol });
      activeToolSubject.next(undefined);

      expect(autocountFacade.closeContext).not.toHaveBeenCalled();
    });
  });

  describe('loadSearchResults', () => {
    it('should load search results for the active drawing url', () => {
      drawingsApi.selectedDrawing = signal({ pngPath: 'test-path' } as Drawing);
      createComponent();
      expect(autocountFacade.loadSearchResults).toHaveBeenCalledWith('test-path');
    });

    it('should NOT load search results if there is not an active drawing', async () => {
      drawingsApi.selectedDrawing = signal(null);

      createComponent();
      await fixture.whenStable();

      expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
    });

    it('should reload search results if the active drawing url has changed', fakeAsync(() => {
      const selectedDrawing = signal({ pngPath: 'original-test-path' } as Drawing);
      drawingsApi.selectedDrawing = selectedDrawing;

      jest.spyOn(autocountFacade, 'loadSearchResults');

      createComponent();
      selectedDrawing.set({ pngPath: 'updated-test-path' } as Drawing);
      fixture.detectChanges();

      tick();
      expect(autocountFacade.loadSearchResults).toHaveBeenCalledTimes(2);

      expect((autocountFacade.loadSearchResults as jest.Mock).mock.calls.map((args) => args[0])).toEqual([
        'original-test-path',
        'updated-test-path',
      ]);
    }));

    it('should NOT reload search results if the active drawing url has NOT changed', () => {
      const selectedDrawing = signal({ pngPath: 'test-path' } as Drawing);
      drawingsApi.selectedDrawing = selectedDrawing;

      jest.spyOn(autocountFacade, 'loadSearchResults');

      createComponent();
      selectedDrawing.set({ pngPath: 'test-path' } as Drawing);

      expect(autocountFacade.loadSearchResults).toHaveBeenCalledWith('test-path');
      expect(autocountFacade.loadSearchResults).toHaveBeenCalledTimes(1);
    });

    describe('reloadPendingSearches', () => {
      it('should NOT poll if there are no loaded active searches', fakeAsync(() => {
        autocountFacade.activeDrawingSearches$ = of(null);

        createComponent();
        (autocountFacade.loadSearchResults as jest.Mock).mockReset();

        tick(AUTOCOUNT_POLL_INTERVAL_MS);
        expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
      }));

      it('should poll for a pending search', fakeAsync(() => {
        drawingsApi.selectedDrawing = signal({ pngPath: 'test-path' } as Drawing);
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
        (autocountFacade.loadSearchResults as jest.Mock).mockReset();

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
        (autocountFacade.loadSearchResults as jest.Mock).mockReset();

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
        (autocountFacade.loadSearchResults as jest.Mock).mockReset();

        tick(AUTOCOUNT_POLL_INTERVAL_MS);
        expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
      }));

      it('should poll for a pending sub-search', fakeAsync(() => {
        drawingsApi.selectedDrawing = signal({ pngPath: 'test-path' } as Drawing);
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
        (autocountFacade.loadSearchResults as jest.Mock).mockReset();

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
        (autocountFacade.loadSearchResults as jest.Mock).mockReset();

        tick(AUTOCOUNT_POLL_INTERVAL_MS);
        expect(autocountFacade.loadSearchResults).not.toHaveBeenCalled();
      }));

      it('should cancel poll if url changed', fakeAsync(() => {
        const activeDrawing = signal({ pngPath: 'original-test-path' } as Drawing);
        drawingsApi.selectedDrawing = activeDrawing;

        autocountFacade.activeDrawingSearches$ = of([
          {
            isAbandoned: false,
            isDone: false,
          } as SearchResult,
        ]);

        createComponent();
        (autocountFacade.loadSearchResults as jest.Mock).mockReset();

        activeDrawing.set({ pngPath: 'updated-test-path' } as Drawing); // changing url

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
  });

  describe('onAutoContextCancelled', () => {
    it('should close the AutoCount context', () => {
      createComponent();
      autocountFacade.closeContext = jest.fn().mockName('closeContext');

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
        isAutomated: false,
        isAutoScheduleDetection: false,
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
      };
    });

    it('should open search result dialog or review on drawing dialog', () => {
      createComponent();
      drawingsApi.selectedDrawing = signal({ pngPath: 'test-png-path', rotation: 90 } as Drawing);

      component.onShowAutoCountSearchResult({ searchId: searchResult.searchId });

      expect(autocountFacade.review).toHaveBeenCalled();
    });

    it('should set review panel inputs for the search result', () => {
      createComponent();
      drawingsApi.selectedDrawing = signal({ pngPath: 'test-png-path', rotation: 90 } as Drawing);

      component.onShowAutoCountSearchResult({ searchId: searchResult.searchId, subSearchId: 'subSearchId' });

      expect(component.reviewPanelSearchId).toEqual(searchResult.searchId);
      expect(component.reviewPanelSubSearchId).toEqual('subSearchId');
      expect(component.reviewPanelDrawingRotation).toEqual(90);
    });

    it('should cancel the active tool', () => {
      createComponent();
      drawingsApi.selectedDrawing = signal({ pngPath: 'test-png-path', rotation: 90 } as Drawing);

      component.onShowAutoCountSearchResult(searchResult);

      expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalled();
    });

    it('should setSelectedSearchId as subSearchId when it is defined', () => {
      createComponent();
      const subSearchId = '_subSearchId_';
      drawingsApi.selectedDrawing = signal({ pngPath: 'test-png-path', rotation: 90 } as Drawing);
      sharedGraphicalTakeoffApi.cancelRun = jest.fn().mockName('cancelRun');
      autocountFacade.setSelectedSearchId = jest.fn().mockName('setSelectedSearchId');

      component.onShowAutoCountSearchResult({ searchId: searchResult.searchId, subSearchId });

      expect(autocountFacade.setSelectedSearchId).toHaveBeenCalledWith(subSearchId);
    });
  });

  describe('onReviewInGridFromPanel', () => {
    it('should set reviewPanelSearchId and reviewPanelSubSearchId', () => {
      // Arrange
      createComponent();

      // Act
      component.onReviewInGridFromPanel({ searchId: 'search-123', subSearchId: 'sub-456' });

      // Assert
      expect(component.reviewPanelSearchId).toBe('search-123');
      expect(component.reviewPanelSubSearchId).toBe('sub-456');
    });

    it('should set reviewPanelSearchId without subSearchId when not provided', () => {
      // Arrange
      createComponent();

      // Act
      component.onReviewInGridFromPanel({ searchId: 'search-123' });

      // Assert
      expect(component.reviewPanelSearchId).toBe('search-123');
      expect(component.reviewPanelSubSearchId).toBeUndefined();
    });
  });

  describe('template @if conditions', () => {
    it('should show the repeat search popup when context is DefiningRepeatSearch', async () => {
      // Arrange
      autocountFacade.activeContext$ = of({ type: AutocountContextType.DefiningRepeatSearch } as AutocountContext);

      // Act
      createComponent();
      await fixture.whenStable();
      fixture.detectChanges();

      // Assert
      const popup = fixture.debugElement.query(By.css(`#${component.autoCountRepeatSearchPopupId}`));
      expect(popup).toBeTruthy();
    });

    it('should not show the repeat search popup when context is not DefiningRepeatSearch', async () => {
      // Arrange
      autocountFacade.activeContext$ = of({ type: AutocountContextType.None } as AutocountContext);

      // Act
      createComponent();
      await fixture.whenStable();
      fixture.detectChanges();

      // Assert
      const popup = fixture.debugElement.query(By.css(`#${component.autoCountRepeatSearchPopupId}`));
      expect(popup).toBeFalsy();
    });

    it('should show the snackbar when autoCountSnackbarConfig$ emits a value', async () => {
      // Arrange
      autocountFacade.activeContext$ = of({ type: AutocountContextType.DrawingPrimarySearch } as AutocountContext);

      // Act
      createComponent();
      await fixture.whenStable();
      fixture.detectChanges();

      // Assert
      const snackbar = fixture.debugElement.query(By.directive(SnackbarComponent));
      expect(snackbar).toBeTruthy();
    });

    it('should not show the snackbar when autoCountSnackbarConfig$ emits null', async () => {
      // Arrange
      autocountFacade.activeContext$ = of({ type: AutocountContextType.None } as AutocountContext);

      // Act
      createComponent();
      await fixture.whenStable();
      fixture.detectChanges();

      // Assert
      const snackbar = fixture.debugElement.query(By.directive(SnackbarComponent));
      expect(snackbar).toBeFalsy();
    });

    it('should show the feature snackbar when autoTakeoffReviewConfig$ emits a value', async () => {
      // Arrange
      autocountFacade.activeContext$ = of({ type: AutocountContextType.NotifyingAutomatedFound } as AutocountContext);
      autocountFacade.activeDrawingSearches = signal([{ isAutomated: true, matches: [{} as Match] } as SearchResult]);
      annotationsFacade.annotationGroups$ = of([]);

      // Act
      createComponent();
      await fixture.whenStable();
      fixture.detectChanges();

      // Assert
      const featureSnackbar = fixture.debugElement.query(By.directive(FeatureSnackbarComponent));
      expect(featureSnackbar).toBeTruthy();
    });

    it('should not show the feature snackbar when no automated search results exist', async () => {
      // Arrange
      autocountFacade.activeContext$ = of({ type: AutocountContextType.NotifyingAutomatedFound } as AutocountContext);
      annotationsFacade.annotationGroups$ = of([]);

      // Act
      createComponent();
      await fixture.whenStable();
      fixture.detectChanges();

      // Assert
      const featureSnackbar = fixture.debugElement.query(By.directive(FeatureSnackbarComponent));
      expect(featureSnackbar).toBeFalsy();
    });

    it('should not show the feature snackbar when autoTakeoffReviewConfig$ emits undefined', async () => {
      // Arrange
      autocountFacade.activeContext$ = of({ type: AutocountContextType.None } as AutocountContext);
      annotationsFacade.annotationGroups$ = of([]);

      // Act
      createComponent();
      await fixture.whenStable();
      fixture.detectChanges();

      // Assert
      const featureSnackbar = fixture.debugElement.query(By.directive(FeatureSnackbarComponent));
      expect(featureSnackbar).toBeFalsy();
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

    ['autoCountSearchPatternPopup'].forEach((id) => {
      it(`it should set the overflow visible for the container of the dx-popup with id = ${id}`, () => {
        createComponent();
        const popup = fixture.debugElement.query(By.css(`#${id}`)).componentInstance as DxPopupComponent;

        const parentElement = document.createElement('div');
        parentElement.classList.add('dx-popup-normal');
        parentElement.style.overflow = undefined;

        const contentElement = document.createElement('div');
        parentElement.appendChild(contentElement);

        const args = {
          component: { _$content: [{ style: {} }], content: () => contentElement },
          element: { id },
        };

        popup.onContentReady.emit(args);

        expect(contentElement.parentElement.style.overflow).toEqual('visible');
        expect(contentElement.parentElement.classList.contains('dx-popup-normal')).toEqual(false);
        expect(contentElement.style.padding).toEqual('0px');
      });

      it(`it should disable the native scrolling for the container of the dx-popup with id = ${id}`, () => {
        createComponent();
        const popup = fixture.debugElement.query(By.css(`#${id}`)).componentInstance as DxPopupComponent;

        const parentElement = document.createElement('div');

        const contentElement = document.createElement('div');
        contentElement.classList.add('dx-popup-content-scrollable');
        parentElement.appendChild(contentElement);

        const args = {
          component: { _$content: [{ style: {} }], content: () => contentElement },
          element: { id },
        };

        popup.onContentReady.emit(args);

        expect(contentElement.classList.contains('dx-popup-content-scrollable')).toEqual(false);
      });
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
        stopPropagation: jest.fn(),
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
        stopPropagation: jest.fn(),
      };

      popup.onContentReady.emit(args);
      contentElement.onmousewheel(e);

      expect(e.stopPropagation).not.toHaveBeenCalledWith();
    });

    it('should do nothing when element id does not match any known popup id', () => {
      // Arrange
      createComponent();
      const popup = fixture.debugElement.query(By.css('#autoCountSearchPatternPopup'))
        .componentInstance as DxPopupComponent;

      const parentElement = document.createElement('div');
      const contentElement = document.createElement('div');
      parentElement.appendChild(contentElement);

      const args = {
        component: { _$content: [{ style: {} }], content: () => contentElement },
        element: { id: 'unknownPopupId' },
      };

      // Act & Assert
      expect(() => popup.onContentReady.emit(args)).not.toThrow();
      expect(contentElement.style.padding).toBe('');
    });
  });

  describe('getDifferenceBetweenOldAndNewAnnotationsByPosition', () => {
    it('should update position of counts', async () => {
      jest.useFakeTimers();
      const searchResult = {
        isDone: true,
        url: 'test-_pngPath_-path',
      } as SearchResult;
      const oldAnnotations = <any>[
        { id: '11', groupType: AnnotationGroupType.manualCountTakeoff, left: 150, top: 150 },
      ];
      const newGroups = <any>[
        {
          id: '1',
          annotations: <any>[{ id: '11', groupType: AnnotationGroupType.manualCountTakeoff, left: 100, top: 150 }],
        },
        {
          id: '2',
          annotations: <any>[{ id: '11', groupType: AnnotationGroupType.autoCountTakeoff, left: 200, top: 150 }],
        },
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
      autocountFacade.activeDrawingSearches = signal([searchResult]);
      autocountFacade.isCountedUpdated$ = of(true);
      drawingsApi.selectedDrawing$ = of({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);
      drawingsApi.selectedDrawing = signal({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);
      jest.spyOn(sharedGraphicalTakeoffApi, 'loadedDrawingId$', 'get').mockReturnValue(of<string>('test-drawing-id'));
      autocountFacade.updateCounts = jest.fn().mockName('updateCounts');
      annotationObjectInfo.getCountableAnnotationsForGroups = jest.fn().mockReturnValue(oldAnnotations);
      sharedGraphicalTakeoffApi.getExistingCounts = jest.fn().mockResolvedValue(count);

      createComponent();
      component.allCountableAnnotations = oldAnnotations;
      annotations$.next(newGroups);

      await jest.runAllTimersAsync();

      expect(autocountFacade.updateCounts).toHaveBeenCalledWith('test-_pngPath_-path', count);

      jest.useRealTimers();
    });
  });

  describe('updateCounted', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should not update counts if active drawing is not loaded', () => {
      const searchResult = {
        isDone: true,
      } as SearchResult;

      drawingsApi.selectedDrawing$ = of({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);
      drawingsApi.selectedDrawing = signal({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);
      jest
        .spyOn(sharedGraphicalTakeoffApi, 'loadedDrawingId$', 'get')
        .mockReturnValue(of<string>('not-test-drawing-id'));

      autocountFacade.isCountedUpdated$ = of(false);
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.updateCounts = jest.fn().mockName('updateCounts');

      createComponent();

      expect(autocountFacade.updateCounts).not.toHaveBeenCalled();
    });

    it('should update counts if there are differences between old and new counted annotations', async () => {
      const searchResult = {
        isDone: true,
        url: 'test-_pngPath_-path',
      } as SearchResult;
      const oldAnnotations = <any>[
        { id: '11', groupType: AnnotationGroupType.manualCountTakeoff, left: 150, top: 150 },
      ];
      const newGroups = <any>[
        {
          id: '1',
          annotations: <any>[{ id: '11', groupType: AnnotationGroupType.manualCountTakeoff, left: 100, top: 100 }],
        },
        {
          id: '2',
          annotations: <any>[{ id: '11', groupType: AnnotationGroupType.autoCountTakeoff, left: 200, top: 200 }],
        },
      ];
      const expected = <any>[
        { id: '11', groupType: AnnotationGroupType.manualCountTakeoff, left: 100, top: 100 },
        { id: '11', groupType: AnnotationGroupType.autoCountTakeoff, left: 200, top: 200 },
      ];

      annotationsFacade.annotationGroups$ = of(newGroups);
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.activeDrawingSearches = signal([searchResult]);
      autocountFacade.isCountedUpdated$ = of(false);
      drawingsApi.selectedDrawing$ = of({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);
      drawingsApi.selectedDrawing = signal({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);

      jest.spyOn(sharedGraphicalTakeoffApi, 'loadedDrawingId$', 'get').mockReturnValue(of<string>('test-drawing-id'));
      jest.spyOn(autocountFacade, 'updateCounts');
      jest.spyOn(sharedGraphicalTakeoffApi, 'getExistingCounts').mockResolvedValue([]);
      jest.spyOn(annotationObjectInfo, 'getCountableAnnotationsForGroups').mockReturnValue(expected);

      createComponent();
      component.allCountableAnnotations = oldAnnotations;

      await jest.runAllTimersAsync();

      expect(autocountFacade.updateCounts).toHaveBeenCalled();
    });

    it('should not update counts if no search result is done', async () => {
      const searchResult = {
        isDone: false,
        url: '_url_',
      } as SearchResult;
      const newGroups = <any>[
        {
          id: '1',
          annotations: <any>[{ id: '11', groupType: AnnotationGroupType.manualCountTakeoff, left: 100, top: 100 }],
        },
        {
          id: '2',
          annotations: <any>[{ id: '11', groupType: AnnotationGroupType.autoCountTakeoff, left: 200, top: 200 }],
        },
      ];
      const expected = <any>[
        { id: '11', groupType: AnnotationGroupType.manualCountTakeoff, left: 100, top: 100 },
        { id: '11', groupType: AnnotationGroupType.autoCountTakeoff, left: 200, top: 200 },
      ];

      annotationsFacade.annotationGroups$ = of(newGroups);
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.activeDrawingSearches = signal([searchResult]);
      autocountFacade.isCountedUpdated$ = of(false);
      drawingsApi.selectedDrawing$ = of({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);
      drawingsApi.selectedDrawing = signal({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);
      jest.spyOn(sharedGraphicalTakeoffApi, 'loadedDrawingId$', 'get').mockReturnValue(of<string>('test-drawing-id'));
      autocountFacade.updateCounts = jest.fn().mockName('updateCounts');
      sharedGraphicalTakeoffApi.getExistingCounts = jest.fn().mockResolvedValue([]);

      annotationObjectInfo.getCountableAnnotationsForGroups = jest.fn().mockReturnValue(expected);

      createComponent();

      await jest.runAllTimersAsync();

      expect(autocountFacade.updateCounts).not.toHaveBeenCalled();
    });

    it('should not update counts if no search result does not belong to active drawing', async () => {
      const searchResult = {
        isDone: true,
        url: '_other_url_',
      } as SearchResult;
      const newGroups = <any>[
        {
          id: '1',
          annotations: <any>[{ id: '11', groupType: AnnotationGroupType.manualCountTakeoff, left: 100, top: 100 }],
        },
        {
          id: '2',
          annotations: <any>[{ id: '11', groupType: AnnotationGroupType.autoCountTakeoff, left: 200, top: 200 }],
        },
      ];
      const expected = <any>[
        { id: '11', groupType: AnnotationGroupType.manualCountTakeoff, left: 100, top: 100 },
        { id: '11', groupType: AnnotationGroupType.autoCountTakeoff, left: 200, top: 200 },
      ];

      annotationsFacade.annotationGroups$ = of(newGroups);
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.activeDrawingSearches = signal([searchResult]);
      autocountFacade.isCountedUpdated$ = of(false);
      drawingsApi.selectedDrawing$ = of({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);
      drawingsApi.selectedDrawing = signal({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);
      jest.spyOn(sharedGraphicalTakeoffApi, 'loadedDrawingId$', 'get').mockReturnValue(of<string>('test-drawing-id'));
      autocountFacade.updateCounts = jest.fn().mockName('updateCounts');
      sharedGraphicalTakeoffApi.getExistingCounts = jest.fn().mockResolvedValue([]);

      annotationObjectInfo.getCountableAnnotationsForGroups = jest.fn().mockReturnValue(expected);

      createComponent();

      await jest.runAllTimersAsync();

      expect(autocountFacade.updateCounts).not.toHaveBeenCalled();
    });

    it('should update counts if search result is done, drawing is loaded on canvas and counted is not updated', async () => {
      const searchResult = {
        isDone: true,
        url: 'test-_pngPath_-path',
      } as SearchResult;
      const count = {
        centerX: 20,
        centerY: 40,
        height: 100,
        width: 200,
      };

      jest.spyOn(sharedGraphicalTakeoffApi, 'loadedDrawingId$', 'get').mockReturnValue(of<string>('test-drawing-id'));
      jest.spyOn(sharedGraphicalTakeoffApi, 'getExistingCounts').mockReturnValue(Promise.resolve([count]));
      autocountFacade.isCountedUpdated$ = of(false);
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.activeDrawingSearches = signal([searchResult]);
      jest.spyOn(autocountFacade, 'updateCounts');
      annotationsFacade.annotationGroups$ = of([]);
      drawingsApi.selectedDrawing$ = of({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);
      drawingsApi.selectedDrawing = signal({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);
      jest.spyOn(annotationObjectInfo, 'getCountableAnnotationsForGroups').mockReturnValue([]);

      createComponent();

      await jest.runAllTimersAsync();

      expect(autocountFacade.updateCounts).toHaveBeenCalledWith('test-_pngPath_-path', [count]);
    });

    it('should not update counts if there are no changes for counted ', () => {
      const oldAnnotations = <any>[
        { id: '11', groupType: AnnotationGroupType.manualCountTakeoff, left: 100, top: 100 },
        { id: '12', groupType: AnnotationGroupType.autoCountTakeoff, left: 200, top: 200 },
      ];

      const groups = <any>[
        {
          id: '1',
          annotations: <any>[{ id: '11', groupType: AnnotationGroupType.manualCountTakeoff, left: 100, top: 100 }],
        },
        {
          id: '2',
          annotations: <any>[{ id: '12', groupType: AnnotationGroupType.autoCountTakeoff, left: 200, top: 200 }],
        },
      ];
      annotationsFacade.annotationGroups$ = of(groups);

      createComponent();
      component.allCountableAnnotations = oldAnnotations;

      drawingsApi.selectedDrawing$ = of({ pngPath: 'test-_pngPath_-path', id: 'test-drawing-id' } as Drawing);
      jest.spyOn(sharedGraphicalTakeoffApi, 'loadedDrawingId$', 'get').mockReturnValue(of<string>('test-drawing-id'));
      autocountFacade.isCountedUpdated$ = of(true);

      annotationObjectInfo.getCountableAnnotationsForGroups = jest.fn().mockReturnValue(oldAnnotations);
      autocountFacade.updateCounts = jest.fn().mockName('updateCounts');

      expect(autocountFacade.updateCounts).not.toHaveBeenCalled();
    });
  });

  describe('onShowRepeatSearch()', () => {
    it('should define repeat search and reset active tool', () => {
      sharedGraphicalTakeoffApi.cancelRun = jest.fn().mockName('cancelRun');
      autocountFacade.defineRepeatSearch = jest.fn().mockName('defineRepeatSearch');
      createComponent();

      component.onRepeatSearchClicked();

      expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalled();
      expect(autocountFacade.defineRepeatSearch).toHaveBeenCalled();
    });
  });

  describe('drawAutocountSearch()', () => {
    it('should draw primaru search results', () => {
      autocountFacade.drawPrimarySearch = jest.fn().mockName('drawPrimarySearch');
      autocountFacade.drawSecondarySearch = jest.fn().mockName('drawSecondarySearch');
      createComponent();

      component.drawAutocountSearch();

      expect(autocountFacade.drawPrimarySearch).toHaveBeenCalled();
      expect(autocountFacade.drawSecondarySearch).not.toHaveBeenCalled();
    });

    it('should draw secondary search results', () => {
      const searchResult = {
        searchId: 'searchId',
      } as SecondarySearchArea;
      autocountFacade.drawPrimarySearch = jest.fn().mockName('drawPrimarySearch');
      autocountFacade.drawSecondarySearch = jest.fn().mockName('drawSecondarySearch');
      createComponent();

      component.drawAutocountSearch(searchResult);

      expect(autocountFacade.drawPrimarySearch).not.toHaveBeenCalled();
      expect(autocountFacade.drawSecondarySearch).toHaveBeenCalledWith(searchResult);
    });
  });

  describe('onAutoTakeoffReviewOpened()', () => {
    it('should toggle listing results', () => {
      createComponent();
      autocountFacade.toggleListingResults = jest.fn().mockName('toggleListingResults');

      component.onAutoTakeoffReviewOpened();

      expect(autocountFacade.toggleListingResults).toHaveBeenCalled();
    });
  });

  describe('onAutocountSearchPopupShown', () => {
    it('should select name input in popup component', () => {
      createComponent();
      const popup = fixture.debugElement.query(By.css('#autoCountSearchPatternPopup'))
        .componentInstance as DxPopupComponent;
      jest.spyOn(component.autoCountSearchPopupComponent, 'selectNameInput');

      popup.onShown.emit();

      expect(component.autoCountSearchPopupComponent.selectNameInput).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should emit on the unsubscribe subject', () => {
      // Arrange
      createComponent();
      const nextSpy = jest.fn();
      component.unsubscribe.subscribe({ next: nextSpy });

      // Act
      component.ngOnDestroy();

      // Assert
      expect(nextSpy).toHaveBeenCalled();
    });
  });
});
