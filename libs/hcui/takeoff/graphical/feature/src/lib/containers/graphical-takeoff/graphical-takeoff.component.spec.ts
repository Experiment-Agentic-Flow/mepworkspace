import { QueryList, signal } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NavigationStart, Router, UrlTree } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { GridRefreshService } from '@hcworkspace/hcui/takeoff/core/feature';
import { ActiveTakeoff, TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationGroupPersistenceData, AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupType,
  DescriptionByTakeoffIds,
  SnackbarNames,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor, Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { AutoRenameApi } from '@hcworkspace/shared/estimating/auto-rename/api';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { NOT_SET_SCALE_ID } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MainGraphicalTakeoffComponent } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import {
  CancelRunData,
  SharedGraphicalTakeoffApi,
  TakeoffInProgress,
} from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager, LinkedViewService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { DrawingCanvasSnackbarService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { MultiPageRunInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SnackbarComponent, SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TakeoffAutomaticFittingService } from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffContainerComponent, TakeoffReplaceItemComponent } from '@hcworkspace/takeoff/estimate/feature';
import { EstimateLineItem, TakeoffContainerType } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { GraphicalTakeoffFacade, StateService } from '@hcworkspace/takeoff/graphical/data-access';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, first, firstValueFrom, of, Subject } from 'rxjs';
import { FeatureFlags } from '../../../../../takeoff-graphical-flags';
import { GRAPHICAL_CONTAINERS_STORAGE_KEY, GraphicalTakeoffComponent } from './graphical-takeoff.component';

describe('GraphicalTakeoffComponent', () => {
  // Window size constants for all tests
  const STANDARD_WINDOW_HEIGHT = 800;
  const LARGE_WINDOW_HEIGHT = 1000;
  const MEDIUM_WINDOW_HEIGHT = 900;

  let component: GraphicalTakeoffComponent;
  let fixture: ComponentFixture<GraphicalTakeoffComponent>;
  let takeoffAutomaticFittingService: TakeoffAutomaticFittingService;

  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let annotationsApi: AnnotationsApi;
  let autocountFacade: AutocountFacade;
  let canvasManager: CanvasManager;
  let coreTakeoffFacade: CoreTakeoffFacade;
  let customItemsTakeoffFacade: CustomItemsTakeoffFacade;
  let drawingCanvasSnackbarService: DrawingCanvasSnackbarService;
  let drawingCompareApi: DrawingCompareApi;
  let estimatesApi: EstimatesApi;
  let graphicalTakeoffFacade: GraphicalTakeoffFacade;
  let linkedViewService: LinkedViewService;
  let mepDialogService: MepDialogService;
  let router: Router;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let stateService: StateService;
  let takeoffOrchestratorApi: TakeoffOrchestratorApi;
  let takeoffPanelFacade: TakeoffPanelFacade;
  let featureFlagsApi: FeatureFlagsApi;
  let drawingsApi: DrawingsApi;
  let mepAuthenticationApi: AuthenticateApi;
  let gridRefreshService: GridRefreshService;

  const takeoffSubject = new Subject<ActiveTakeoff>();
  const measureTypeChangedSubject = new Subject<{ measureType: ItemMeasureType }>();
  const takeoffFinishedSubject = new Subject<void>();
  const takeoffQtyClearedSubject = new Subject<void>();
  const routerEventsSubject = new Subject<any>();
  const isCanvasDetachedSubject = new Subject<boolean>();
  const linkAnnotationSubject = new Subject<{
    selectedLineItemId: string;
    itemDescription: string;
    lineItemType: AnnotationGroupType;
  }>();

  beforeEach(async () => {
    const navigationFacade = MockService(NavigationFacade);
    const localStorageService = MockService(LocalStorageService);
    const toastService = MockService(MepToastService);
    coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      activeTakeoff$: takeoffSubject.asObservable(),
      takeoffStarted$: takeoffSubject.asObservable(),
      measureTypeChanged$: measureTypeChangedSubject.asObservable(),
      panelCommitted$: EMPTY,
      takeoffQuantityCleared$: takeoffQtyClearedSubject.asObservable(),
      takeoffFinished$: takeoffFinishedSubject.asObservable(),
    });
    mepAuthenticationApi = MockService(AuthenticateApi, { userId: signal('12345') });
    spyOnAllFunctions(coreTakeoffFacade);

    stateService = MockService(StateService, {
      currentAnnotation$: of({ id: '12345' } as AnnotationGroup),
      selectedDrawing$: of({} as Drawing),
      selectedEstimateId$: of('1234'),
      currentAnnotationLinkedQty$: of({} as Quantities),
      annotationGroups$: of([]),
      isAutoFittingsToggled$: of(false),
      selectedLineItem$: EMPTY,
      userId$: of('12343'),
      userName$: of('test user'),
      linkSuccessResult$: of(),
      selectedAnnotationGroup$: of({} as AnnotationGroup),
      linkErrorInformation$: of(),
      startDeleteTakeoff: () => {},
      linkLineItemAnnotation() {},
      get isDeleteTakeoffSuccessfully$() {
        return EMPTY;
      },
      get deleteErrorInformation$() {
        return EMPTY;
      },
      isPrimaryDrawingDetached$: isCanvasDetachedSubject.asObservable(),
      isLineItemReplaced$: of(false),
      updateDescriptionsByTakeoffIds: () => {},
      linkAnnotation$: linkAnnotationSubject.asObservable(),
    });
    stateService.isPrimaryDrawingDetached$ = new BehaviorSubject<boolean>(false);
    graphicalTakeoffFacade = MockService(GraphicalTakeoffFacade);
    graphicalTakeoffFacade.saveAnnotationsSuccess$ = new BehaviorSubject<boolean>(false);
    spyOnAllFunctions(graphicalTakeoffFacade);

    takeoffPanelFacade = MockService(TakeoffPanelFacade, {
      isTakeoffPanelOpen$: of(false),
    });
    spyOnAllFunctions(takeoffPanelFacade);

    drawingCanvasSnackbarService = MockService(DrawingCanvasSnackbarService);
    spyOnAllFunctions(drawingCanvasSnackbarService);

    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor, {
      getGroupQuantities() {
        return <Quantities>{};
      },
    });
    spyOnAllFunctions(annotationQuantityProcessor);
    jest.spyOn(annotationQuantityProcessor, 'getGroupQuantities').mockReturnValue(<any>{});

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    drawingCompareApi = MockService(DrawingCompareApi, {
      isAlignmentInProgress: signal(false),
    });
    spyOnAllFunctions(drawingCompareApi);

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId: signal(null),
    });
    spyOnAllFunctions(estimatesApi);

    autocountFacade = MockService(AutocountFacade, {
      activeContextRequiresCanvas$: of(false),
    });
    spyOnAllFunctions(autocountFacade);

    linkedViewService = MockService(LinkedViewService, {
      get linkingProgress$() {
        return of(LinkedViewStep.notStarted);
      },
    });
    spyOnAllFunctions(linkedViewService);

    customItemsTakeoffFacade = MockService(CustomItemsTakeoffFacade);

    takeoffAutomaticFittingService = MockService(TakeoffAutomaticFittingService);
    spyOnAllFunctions(takeoffAutomaticFittingService);

    const autoRenameApi = MockService(AutoRenameApi, {
      isAutoRenameSnapshotPanelOpen$: EMPTY,
    });

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get takeoffInProgress() {
        return signal(undefined);
      },
      get takeoffInProgress$() {
        return of(undefined);
      },
      get cancelRunSuccess$() {
        return EMPTY;
      },
      get multiPageRunInfo$() {
        return of(null);
      },
      get isMultiPageRunInProgress() {
        return signal(false);
      },
      clearTakeoffInProgress: jest.fn(() => 'clearTakeoffInProgress'),
      startTakeoff: jest.fn(() => 'startTakeoff'),
      cancelRun: jest.fn(() => 'cancelRun'),
      endRun: jest.fn(() => 'endRun'),
      get splitMode() {
        return signal(false);
      },
      get mergeMode() {
        return signal(false);
      },
    });

    takeoffOrchestratorApi = MockService(TakeoffOrchestratorApi, {
      createTakeoffHubConnection() {},
      disconnectTakeoffHub() {},
    });
    spyOnAllFunctions(takeoffOrchestratorApi);

    annotationsApi = MockService(AnnotationsApi, {
      persistGroups: jest.fn(),
      linkedAnnotationGroupsPersistenceRequiresHandling$: new Subject<AnnotationGroupPersistenceData>(),
      linkedAnnotationGroupsDeletionRequiresHandling$: new Subject<AnnotationGroup>(),
    });

    mepDialogService = MockService(MepDialogService, {
      deleteConfirmation: () => ({
        afterClosed$: EMPTY,
      }),
    });

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    drawingsApi = MockService(DrawingsApi, {
      isChangeScaleInProgress$: of(false),
      showSpinnerDuringScaleChange: true,
      selectedDrawing$: of({} as Drawing),
    });
    spyOnAllFunctions(drawingsApi);

    gridRefreshService = MockService(GridRefreshService);
    spyOnAllFunctions(gridRefreshService);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule,
      ],
      declarations: [
        GraphicalTakeoffComponent,
        MockComponent(TakeoffContainerComponent),
        MockComponent(MainGraphicalTakeoffComponent),
        MockComponent(SplitComponent),
        MockDirective(SplitAreaDirective),
        MockDirective(SpinnerDirective),
        MockComponent(SnackbarComponent),
        MockComponent(TakeoffReplaceItemComponent),
      ],
      providers: [
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantityProcessor },
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AutocountFacade, useValue: autocountFacade },
        { provide: AutoRenameApi, useValue: autoRenameApi },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
        { provide: CustomItemsTakeoffFacade, useValue: customItemsTakeoffFacade },
        { provide: DrawingCanvasSnackbarService, useValue: drawingCanvasSnackbarService },
        { provide: DrawingCompareApi, useValue: drawingCompareApi },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: GraphicalTakeoffFacade, useValue: graphicalTakeoffFacade },
        { provide: LinkedViewService, useValue: linkedViewService },
        { provide: LocalStorageService, useValue: localStorageService },
        { provide: MepDialogService, useValue: mepDialogService },
        { provide: MepToastService, useValue: toastService },
        { provide: NavigationFacade, useValue: navigationFacade },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: StateService, useValue: stateService },
        { provide: TakeoffAutomaticFittingService, useValue: takeoffAutomaticFittingService },
        { provide: TakeoffOrchestratorApi, useValue: takeoffOrchestratorApi },
        { provide: TakeoffPanelFacade, useValue: takeoffPanelFacade },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: AuthenticateApi, useValue: mepAuthenticationApi },
        { provide: GridRefreshService, useValue: gridRefreshService },
      ],
    })
      .overrideComponent(GraphicalTakeoffComponent, {
        set: {
          providers: [
            {
              provide: TakeoffPanelFacade,
              useFactory: () => takeoffPanelFacade,
            },
            {
              provide: TakeoffAutomaticFittingService,
              useFactory: () => takeoffAutomaticFittingService,
            },
          ],
        },
      })
      .compileComponents();
  });

  beforeEach(() => {
    // reset so that they are not retained between tests
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create component', () => {
    createComponent();

    expect(component).toBeTruthy();
  });

  describe('saveAnnotationsSuccess', () => {
    it('should call openAndEnableBottomPanel when saveAnnotation was successful', () => {
      createComponent();
      jest.spyOn(component, 'openAndEnableBottomPanel').mockReturnValue(<any>{});

      (graphicalTakeoffFacade.saveAnnotationsSuccess$ as BehaviorSubject<boolean>).next(true);

      expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(true);
      expect(component.openAndEnableBottomPanel).toHaveBeenCalled();
    });
  });

  describe('Disable Graphical Takeoff', () => {
    it(`should be disabled when editing existing takeoff`, () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      coreTakeoffFacade.takeoffStarted$ = of({ mode: TakeoffMode.Edit, isLinked: false } as ActiveTakeoff);

      createComponent();

      expect(component.disableGraphicalTakeoff).toEqual(true);
    });

    it(`should be disabled when starting takeoff that has been pre-linked with annotations`, () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      coreTakeoffFacade.takeoffStarted$ = of({ mode: TakeoffMode.Add, isLinked: true } as ActiveTakeoff);

      createComponent();

      expect(component.disableGraphicalTakeoff).toEqual(true);
    });

    it(`should be enabled when starting takeoff that is not pre-linked with annotations`, () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      coreTakeoffFacade.takeoffStarted$ = of({ mode: TakeoffMode.Add, isLinked: false } as ActiveTakeoff);

      createComponent();

      expect(component.disableGraphicalTakeoff).toEqual(false);
    });
  });

  describe('Takeoff Annotation Orchestration', () => {
    describe('measureTypeChanged$', () => {
      it('should reset takeoff, create a new annotation group and call takeoffAutomaticFittingService', fakeAsync(() => {
        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;

        component.activeDrawing = {
          id: 'Draw1',
          isDigitalDrawing: true,
        };
        fixture.detectChanges();

        takeoffSubject.next({
          id: '12345',
          measureType: ItemMeasureType.Count,
          mode: TakeoffMode.Add,
        } as ActiveTakeoff);
        measureTypeChangedSubject.next({ measureType: ItemMeasureType.Length });

        tick();

        expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
          takeoffId: '12345',
          itemDescription: undefined,
          annotationGroupType: AnnotationGroupType.lengthTakeoff,
          isLinkToEstimatingStep: false,
          canDraw: true,
        });
        expect(takeoffAutomaticFittingService.updateFittingsGeneration).toHaveBeenCalledWith(ItemMeasureType.Length);
      }));
    });

    describe('takeoffQuantityCleared$', () => {
      it('should reset takeoff, create a new annotation group and call takeoffAutomaticFittingService', fakeAsync(() => {
        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        component.activeDrawing = {
          id: 'Draw1',
          isDigitalDrawing: true,
        };
        fixture.detectChanges();

        takeoffSubject.next({
          id: '12345',
          measureType: ItemMeasureType.Count,
        } as ActiveTakeoff);
        takeoffQtyClearedSubject.next();

        tick();

        expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
          takeoffId: '12345',
          itemDescription: undefined,
          annotationGroupType: AnnotationGroupType.manualCountTakeoff,
          isLinkToEstimatingStep: false,
          canDraw: true,
        });
        expect(takeoffAutomaticFittingService.clearSolutions).toHaveBeenCalled();
      }));
    });

    describe('takeoffStarted$', () => {
      let fixture: ComponentFixture<GraphicalTakeoffComponent>;
      let component: GraphicalTakeoffComponent;
      let takeoffStartedSubject = new Subject<ActiveTakeoff>();

      beforeEach(() => {
        stateService.userName$ = of('Test user');
        takeoffStartedSubject = new Subject<ActiveTakeoff>();
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.takeoffStarted$ = takeoffStartedSubject.asObservable();
        stateService.selectedEstimateId$ = of('EST_123');

        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        component.activeDrawing = {
          id: 'Draw1',
          isDigitalDrawing: true,
        };
      });

      describe('Automatic fittings', () => {
        beforeEach(() => {
          fixture.detectChanges();
        });

        it('should initialize automatic fittings when adding takeoff that is not prelinked to annotations', () => {
          takeoffStartedSubject.next({
            id: '1',
            measureType: ItemMeasureType.Length,
            isAssembly: true,
            isLinked: false,
            mode: TakeoffMode.Add,
          } as ActiveTakeoff);

          expect(takeoffAutomaticFittingService.initFittingsGeneration).toHaveBeenCalled();
        });

        it('should initialize automatic fittings with the takeoff measure and assembly information', () => {
          takeoffStartedSubject.next({
            id: '1',
            measureType: ItemMeasureType.Length,
            isAssembly: true,
            isLinked: false,
            mode: TakeoffMode.Add,
          } as ActiveTakeoff);

          expect(takeoffAutomaticFittingService.initFittingsGeneration).toHaveBeenCalledWith(
            ItemMeasureType.Length,
            true
          );
        });

        it('should NOT initialize automatic fittings when adding takeoff that is prelinked to annotations', () => {
          takeoffStartedSubject.next({
            id: '1',
            measureType: ItemMeasureType.Length,
            isAssembly: true,
            isLinked: true,
            mode: TakeoffMode.Add,
          } as ActiveTakeoff);

          expect(takeoffAutomaticFittingService.initFittingsGeneration).not.toHaveBeenCalled();
        });

        it('should NOT initialize automatic fittings when editing takeoff', () => {
          takeoffStartedSubject.next({
            id: '1',
            measureType: ItemMeasureType.Length,
            isAssembly: true,
            isLinked: false,
            mode: TakeoffMode.Edit,
          } as ActiveTakeoff);

          expect(takeoffAutomaticFittingService.initFittingsGeneration).not.toHaveBeenCalled();
        });
      });

      it('should for digital drawings close the bottom panel, reset takeoff and create a new annotation group', () => {
        jest.spyOn(component, 'closeAndDisableBottomPanel');
        fixture.detectChanges();

        takeoffStartedSubject.next({
          id: 'test-takeoff-id',
          measureType: ItemMeasureType.Count,
          description: 'test description',
          mode: TakeoffMode.Add,
        } as ActiveTakeoff);

        expect(component.closeAndDisableBottomPanel).toHaveBeenCalled();

        expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
          takeoffId: 'test-takeoff-id',
          itemDescription: 'test description',
          annotationGroupType: AnnotationGroupType.manualCountTakeoff,
          isLinkToEstimatingStep: false,
          canDraw: true,
        });
      });

      it(`should for non digital drawing close the bottom panel but not create a new annotation group`, () => {
        jest.spyOn(component, 'closeAndDisableBottomPanel');
        component.activeDrawing = {
          id: 'Draw1',
          isDigitalDrawing: false,
        };

        fixture.detectChanges();

        takeoffStartedSubject.next({
          id: '12345',
          measureType: ItemMeasureType.Count,
          mode: TakeoffMode.Add,
        } as ActiveTakeoff);

        expect(component.closeAndDisableBottomPanel).toHaveBeenCalled();
        expect(sharedGraphicalTakeoffApi.startTakeoff).not.toHaveBeenCalled();
      });

      it(`should not call settakeofftool when in edit mode`, () => {
        jest.spyOn(component, 'closeAndDisableBottomPanel');
        component.activeDrawing = {
          id: 'Draw1',
          isDigitalDrawing: true,
        };

        fixture.detectChanges();

        takeoffStartedSubject.next({
          id: 'test-takeoff-id',
          measureType: ItemMeasureType.Count,
          description: 'test description',
          mode: TakeoffMode.Edit,
        } as ActiveTakeoff);

        expect(sharedGraphicalTakeoffApi.startTakeoff).not.toHaveBeenCalled();
      });

      it(`should not call settakeofftool when in linking mode`, () => {
        component.activeDrawing = {
          id: 'Draw1',
          isDigitalDrawing: true,
        };

        fixture.detectChanges();

        takeoffStartedSubject.next({
          id: 'test-takeoff-id',
          measureType: ItemMeasureType.Count,
          description: 'test description',
          mode: TakeoffMode.Add,
          isLinked: true,
        } as ActiveTakeoff);

        expect(sharedGraphicalTakeoffApi.startTakeoff).not.toHaveBeenCalled();
      });
    });

    describe('takeoffFinished$', () => {
      it('should open the bottom panel, call the cancelCurrentTakeoff service to reset annotation state and call takeoffAutomaticFittingService', () => {
        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;

        jest.spyOn(component, 'openAndEnableBottomPanel');
        fixture.detectChanges();

        takeoffFinishedSubject.next();

        expect(component.openAndEnableBottomPanel).toHaveBeenCalled();
        expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(true);
        expect(takeoffAutomaticFittingService.finalizeFittingGeneration).toHaveBeenCalled();
      });
    });

    describe('Count Annotation Drawn', () => {
      it('should set annotation quantities if they exist or are set to null', () => {
        const quantitySubject = new BehaviorSubject<Quantities>(undefined);
        stateService.currentAnnotation$ = of({ id: 'annotation-group-A' } as AnnotationGroup);
        stateService.currentAnnotationLinkedQty$ = quantitySubject.asObservable();

        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const updateCountSpy = jest.spyOn(coreTakeoffFacade, 'updateTakeoffCount');

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        fixture.detectChanges();

        quantitySubject.next({ countedCount: 1 } as Quantities);
        quantitySubject.next({} as Quantities);
        expect(updateCountSpy).toHaveBeenCalledTimes(3);
        expect(updateCountSpy).toHaveBeenCalledWith(null);
        expect(updateCountSpy).toHaveBeenCalledWith(1);
        expect(updateCountSpy).toHaveBeenCalledWith(null);
      });

      it('should update the takeoff count when a count annotation is drawn', () => {
        const quantitySubject = new BehaviorSubject<Quantities>({ countedCount: 0 } as Quantities);

        stateService.currentAnnotation$ = of({ id: 'annotation-group-A' } as AnnotationGroup);
        stateService.currentAnnotationLinkedQty$ = quantitySubject.asObservable();

        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const updateCountSpy = jest.spyOn(coreTakeoffFacade, 'updateTakeoffCount');

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        fixture.detectChanges();

        quantitySubject.next({ countedCount: 1 } as Quantities);
        quantitySubject.next({ countedCount: 2 } as Quantities);

        expect(updateCountSpy).toHaveBeenCalledWith(1);
        expect(updateCountSpy).toHaveBeenCalledWith(2);
      });
    });

    describe('Length Annotation Drawn', () => {
      it('should set annotation length quantities if they exist or are set to null', () => {
        const quantitySubject = new BehaviorSubject<Quantities>(undefined);

        stateService.currentAnnotation$ = of({ id: 'annotation-group-A' } as AnnotationGroup);
        stateService.currentAnnotationLinkedQty$ = quantitySubject.asObservable();

        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const updateLengthSpy = jest.spyOn(coreTakeoffFacade, 'updateTakeoffLength');

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        fixture.detectChanges();

        quantitySubject.next({ countedLength: 1 } as Quantities);
        quantitySubject.next({} as Quantities);
        expect(updateLengthSpy).toHaveBeenCalledTimes(3);
        expect(updateLengthSpy).toHaveBeenCalledWith(null);
        expect(updateLengthSpy).toHaveBeenCalledWith(1);
        expect(updateLengthSpy).toHaveBeenCalledWith(null);
      });

      it('should update the takeoff length when a length annotation is drawn', () => {
        const quantitySubject = new BehaviorSubject<Quantities>({ countedLength: 0 } as Quantities);

        stateService.currentAnnotation$ = of({ id: 'annotation-group-A' } as AnnotationGroup);
        stateService.currentAnnotationLinkedQty$ = quantitySubject.asObservable();

        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const updateLengthSpy = jest.spyOn(coreTakeoffFacade, 'updateTakeoffLength');

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        fixture.detectChanges();

        quantitySubject.next({ countedLength: 1 } as Quantities);
        quantitySubject.next({ countedLength: 2 } as Quantities);

        expect(updateLengthSpy).toHaveBeenCalledWith(1);
        expect(updateLengthSpy).toHaveBeenCalledWith(2);
      });
    });

    describe('endRun', () => {
      let panelCommittedSubject: Subject<void>;
      let activeTakeoffSubject: Subject<ActiveTakeoff>;

      beforeEach(() => {
        panelCommittedSubject = new Subject<void>();
        activeTakeoffSubject = new Subject<ActiveTakeoff>();

        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.panelCommitted$ = panelCommittedSubject.asObservable();
        coreTakeoffFacade.activeTakeoff$ = activeTakeoffSubject.asObservable();
        jest.spyOn(coreTakeoffFacade, 'commitTakeoff');

        createComponent();
      });

      it('should call endRun when takeoff is linked and in add mode', () => {
        const activeTakeoff = {
          isLinked: true,
          mode: TakeoffMode.Add,
        } as ActiveTakeoff;

        activeTakeoffSubject.next(activeTakeoff);
        panelCommittedSubject.next();

        expect(sharedGraphicalTakeoffApi.endRun).toHaveBeenCalled();
        expect(coreTakeoffFacade.commitTakeoff).not.toHaveBeenCalled();
      });

      it('should call commitTakeoff when takeoff is not linked', () => {
        const activeTakeoff = {
          isLinked: false,
          mode: TakeoffMode.Add,
        } as ActiveTakeoff;

        activeTakeoffSubject.next(activeTakeoff);
        panelCommittedSubject.next();

        expect(sharedGraphicalTakeoffApi.endRun).not.toHaveBeenCalled();
        expect(coreTakeoffFacade.commitTakeoff).toHaveBeenCalled();
      });

      it('should call commitTakeoff when takeoff is not in add mode', () => {
        const activeTakeoff = {
          isLinked: true,
          mode: TakeoffMode.Edit,
        } as ActiveTakeoff;

        activeTakeoffSubject.next(activeTakeoff);
        panelCommittedSubject.next();

        expect(sharedGraphicalTakeoffApi.endRun).not.toHaveBeenCalled();
        expect(coreTakeoffFacade.commitTakeoff).toHaveBeenCalled();
      });
    });
  });

  describe('handleDrawingChanged', () => {
    it('should set activeDrawing', () => {
      const drawing = {
        id: 'id',
        isDigitalDrawing: false,
        name: 'name',
      } as Drawing;
      drawingsApi.selectedDrawing$ = of(drawing);
      jest.spyOn(linkedViewService, 'linkingProgress$', 'get').mockReturnValue(of(LinkedViewStep.notStarted));

      createComponent();

      expect(component.activeDrawing).toEqual(drawing);
    });

    it('should only react to changes when isDrawingEquivalent returns false', () => {
      //Arrange
      const drawingSubject = new Subject<Drawing>();
      drawingsApi.selectedDrawing$ = drawingSubject.asObservable();
      createComponent();

      const drawing1 = { id: 'drawing1', scaleId: 'scale1' } as Drawing;
      const drawing2 = { id: 'drawing1', scaleId: 'scale1' } as Drawing; // Same drawing
      const drawing3 = { id: 'drawing2', scaleId: 'scale1' } as Drawing; // Different drawing

      let callCount = 0;
      jest.spyOn(component as any, 'openAndEnableBottomPanel').mockImplementation(() => {
        callCount++;
      });

      // Act & Assert
      drawingSubject.next(drawing1);
      expect(callCount).toBe(1);

      drawingSubject.next(drawing2);
      expect(callCount).toBe(1);

      drawingSubject.next(drawing3);
      expect(callCount).toBe(2);
    });

    it('should set isScaleSet on true if the drawing has a scale', () => {
      const drawing = {
        id: 'id',
        isDigitalDrawing: false,
        name: 'name',
        scaleId: 'scaleId',
      } as Drawing;
      drawingsApi.selectedDrawing$ = of(drawing);
      jest.spyOn(linkedViewService, 'linkingProgress$', 'get').mockReturnValue(of(LinkedViewStep.notStarted));

      createComponent();

      expect(component.isScaleSet).toEqual(true);
    });

    [null, undefined, NOT_SET_SCALE_ID, ''].forEach((testCase) => {
      it(`should set isScaleSet on false if the drawing doesn't have a scale`, () => {
        const selectedDrawingSubject = new BehaviorSubject<Drawing>({
          scaleId: 'scaleId',
          isDigitalDrawing: true,
        } as Drawing);
        drawingsApi.selectedDrawing$ = selectedDrawingSubject;
        jest.spyOn(linkedViewService, 'linkingProgress$', 'get').mockReturnValue(of(LinkedViewStep.notStarted));

        createComponent();
        component.isScaleSet = true;
        fixture.detectChanges();

        const drawing = {
          id: 'id',
          isDigitalDrawing: false,
          name: 'name',
          scaleId: testCase,
        } as Drawing;
        selectedDrawingSubject.next(drawing);

        expect(component.isScaleSet).toEqual(false);
      });
    });

    it('should call cancel takeoff panel if it is opened', () => {
      takeoffPanelFacade.isTakeoffPanelOpen$ = of(true);
      const drawing = {
        id: 'id',
        isDigitalDrawing: false,
        name: 'name',
        scaleId: 'scaleId',
      } as Drawing;
      drawingsApi.selectedDrawing$ = of(drawing);
      jest.spyOn(linkedViewService, 'linkingProgress$', 'get').mockReturnValue(of(LinkedViewStep.notStarted));

      createComponent();

      expect(takeoffPanelFacade.takeoffPanelCancelled).toHaveBeenCalled();
    });

    it('should NOT call cancel takeoff panel is NOT opened ', () => {
      takeoffPanelFacade.isTakeoffPanelOpen$ = of(false);
      const drawing = {
        id: 'id',
        isDigitalDrawing: false,
        name: 'name',
        scaleId: 'scaleId',
      } as Drawing;
      drawingsApi.selectedDrawing$ = of(drawing);

      createComponent();

      expect(takeoffPanelFacade.takeoffPanelCancelled).not.toHaveBeenCalled();
    });

    it('should close the bottom panel for drawing without scale', () => {
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({} as Drawing);
      drawingsApi.selectedDrawing$ = selectedDrawingSubject;
      jest.spyOn(linkedViewService, 'linkingProgress$', 'get').mockReturnValue(of(LinkedViewStep.notStarted));

      createComponent();
      component.isBottomPanelOpen = true;
      fixture.detectChanges();

      const drawing = {
        id: 'id',
        isDigitalDrawing: true,
        name: 'name',
        scaleId: null,
      } as Drawing;

      selectedDrawingSubject.next(drawing);

      expect(component.isBottomPanelOpen).toEqual(false);
    });

    [
      { scaleId: 'scaleId', isDigitalDrawing: true, linkingProgress: LinkedViewStep.notStarted, expectedResult: true },
      { scaleId: 'scaleId', isDigitalDrawing: false, linkingProgress: LinkedViewStep.notStarted, expectedResult: true },
      { scaleId: '', isDigitalDrawing: true, linkingProgress: LinkedViewStep.notStarted, expectedResult: false },
      { scaleId: '', isDigitalDrawing: false, linkingProgress: LinkedViewStep.notStarted, expectedResult: true },
      {
        scaleId: 'scaleId',
        isDigitalDrawing: true,
        linkingProgress: LinkedViewStep.secondLinkAdded,
        expectedResult: true,
      },
      {
        scaleId: 'scaleId',
        isDigitalDrawing: false,
        linkingProgress: LinkedViewStep.secondLinkAdded,
        expectedResult: true,
      },
      { scaleId: '', isDigitalDrawing: true, linkingProgress: LinkedViewStep.secondLinkAdded, expectedResult: false },
      { scaleId: '', isDigitalDrawing: false, linkingProgress: LinkedViewStep.secondLinkAdded, expectedResult: true },
      { scaleId: 'scaleId', isDigitalDrawing: true, linkingProgress: LinkedViewStep.started, expectedResult: false },
      { scaleId: 'scaleId', isDigitalDrawing: false, linkingProgress: LinkedViewStep.started, expectedResult: false },
      { scaleId: '', isDigitalDrawing: true, linkingProgress: LinkedViewStep.started, expectedResult: false },
      { scaleId: '', isDigitalDrawing: false, linkingProgress: LinkedViewStep.started, expectedResult: false },
      {
        scaleId: 'scaleId',
        isDigitalDrawing: true,
        linkingProgress: LinkedViewStep.firstLinkAdded,
        expectedResult: false,
      },
      {
        scaleId: 'scaleId',
        isDigitalDrawing: false,
        linkingProgress: LinkedViewStep.firstLinkAdded,
        expectedResult: false,
      },
      { scaleId: '', isDigitalDrawing: true, linkingProgress: LinkedViewStep.firstLinkAdded, expectedResult: false },
      { scaleId: '', isDigitalDrawing: false, linkingProgress: LinkedViewStep.firstLinkAdded, expectedResult: false },
      { scaleId: 'scaleId', isDigitalDrawing: true, linkingProgress: undefined, expectedResult: true },
      { scaleId: '', isDigitalDrawing: false, linkingProgress: undefined, expectedResult: true },
    ].forEach((testCase) => {
      it(`should ${testCase.expectedResult ? 'open and enable' : 'close and disable'} the bottom panel when is scale is set is ${!!testCase.scaleId}
        and is digital drawing is ${testCase.isDigitalDrawing} and linkingProgress is ${testCase.linkingProgress}`, () => {
        const selectedDrawingSubject = new BehaviorSubject<Drawing>({} as Drawing);
        drawingsApi.selectedDrawing$ = selectedDrawingSubject;
        jest.spyOn(linkedViewService, 'linkingProgress$', 'get').mockReturnValue(of(testCase.linkingProgress));

        createComponent();
        jest.spyOn(component, 'openAndEnableBottomPanel').mockReturnValue();
        jest.spyOn(component, 'closeAndDisableBottomPanel').mockReturnValue();

        const drawing = {
          id: 'id',
          isDigitalDrawing: testCase.isDigitalDrawing,
          name: 'name',
          scaleId: testCase.scaleId,
        } as Drawing;

        selectedDrawingSubject.next(drawing);

        if (testCase.expectedResult) {
          expect(component.openAndEnableBottomPanel).toHaveBeenCalled();
          expect(component.closeAndDisableBottomPanel).not.toHaveBeenCalled();
        } else {
          expect(component.openAndEnableBottomPanel).not.toHaveBeenCalled();
          expect(component.closeAndDisableBottomPanel).toHaveBeenCalled();
        }
      });
    });

    it('should not cancel takeoff if multiPageRunInfo is not null', () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo$', 'get').mockReturnValue(
        of({
          multiPageId: 'multiPageId',
        } as MultiPageRunInfo)
      );

      createComponent();
      component.isBottomPanelOpen = true;

      expect(takeoffPanelFacade.takeoffPanelCancelled).not.toHaveBeenCalled();
    });

    it('should not affect panels when multiPageRunInfo is not null', () => {
      // Arrange
      const drawingSubject = new Subject<Drawing>();
      drawingsApi.selectedDrawing$ = drawingSubject.asObservable();
      jest.spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo$', 'get').mockReturnValue(
        of({
          multiPageId: 'multiPageId',
        } as MultiPageRunInfo)
      );
      jest.spyOn(takeoffPanelFacade, 'takeoffPanelCancelled');

      createComponent();

      jest.spyOn(component as any, 'closeAndDisableBottomPanel');
      jest.spyOn(component as any, 'openAndEnableBottomPanel');
      const drawing = { id: 'drawing1', scaleId: 'scale1' } as Drawing;

      // Act
      drawingSubject.next(drawing);

      // Assert
      expect(component['openAndEnableBottomPanel']).not.toHaveBeenCalled();
      expect(component['closeAndDisableBottomPanel']).not.toHaveBeenCalled();
      expect(takeoffPanelFacade.takeoffPanelCancelled).not.toHaveBeenCalled();
    });
  });

  it('should set selectedLineItem', () => {
    const selectedLineItem: EstimateLineItem = {
      estimateId: 'estimateId',
    } as EstimateLineItem;
    stateService.selectedLineItem$ = of(selectedLineItem);

    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.estimateLineItem).toEqual(selectedLineItem);
  });

  describe('closeAndDisableBottomPanel', () => {
    let splitComponent: SplitComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.isBottomPanelOpen = false;
      splitComponent = fixture.debugElement.query(By.directive(SplitComponent)).injector.get(SplitComponent);
      Object.defineProperty(window, 'innerHeight', { value: STANDARD_WINDOW_HEIGHT, writable: true });
    });

    it('should close the bottom panel and set isSplitDisabled to true if the split area and split component are truthy', () => {
      // Arrange
      fixture.detectChanges();
      component.isSplitDisabled = false;

      // Act
      component.closeAndDisableBottomPanel();

      // Assert
      expect(component.isSplitDisabled).toEqual(true);
      expect(component.canvasSplitSize).toEqual(window.innerHeight - component.BOTTOM_PANEL_MIN_SIZE);
      expect(component.bottomPanelSplitSize).toEqual(component.BOTTOM_PANEL_MIN_SIZE);
      expect(component.bottomContainerConfig.isContainerVisible).toBeFalsy();
    });
  });

  describe('setActiveBottomPanel', () => {
    // Create a mock SplitComponent
    let mockSplitComponent = {
      unit: undefined,
    };
    beforeEach(() => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      // Create a mock QueryList with SplitAreaDirective items
      const mockSplitAreas = new QueryList<SplitAreaDirective>();
      const firstArea = { size: 0 } as SplitAreaDirective;
      const lastArea = { size: 0 } as SplitAreaDirective;
      mockSplitAreas.reset([firstArea, lastArea]);
      // Manually set the ViewChild/ViewChildren properties
      component.splitComponent = mockSplitComponent as SplitComponent;
      component.splitArea = mockSplitAreas;

      // Set up the takeoff container mock
      component.takeoffContainer = {
        activeToolbarItem: undefined,
        isPanelOpen: false,
        activeContainer: undefined,
      } as TakeoffContainerComponent;

      component.isBottomPanelVisible.set(false);
      fixture.detectChanges();
    });

    it('should show library takeoff on bottom panel when library tab option clicked', () => {
      component.setActiveContainer(TakeoffContainerType.Library);
      fixture.detectChanges();

      expect(component.takeoffContainer.isPanelOpen).toBeTruthy();
      expect(component.takeoffContainer.activeContainer).toEqual(TakeoffContainerType.Library);
    });

    it('should show favorites takeoff on bottom panel when favorites tab option clicked', () => {
      component.setActiveContainer(TakeoffContainerType.Favorites);
      fixture.detectChanges();

      expect(component.takeoffContainer.isPanelOpen).toBeTruthy();
      expect(component.takeoffContainer.activeContainer).toEqual(TakeoffContainerType.Favorites);
    });

    it('should show recommended takeoff on bottom panel when recommended items tab option clicked', () => {
      component.setActiveContainer(TakeoffContainerType.Recommended);
      fixture.detectChanges();

      expect(component.takeoffContainer.isPanelOpen).toBeTruthy();
      expect(component.takeoffContainer.activeContainer).toEqual(TakeoffContainerType.Recommended);
    });

    it('should show custom items on bottom panel when custom item tab option clicked', () => {
      component.setActiveContainer(TakeoffContainerType.CustomItem);
      fixture.detectChanges();

      expect(component.takeoffContainer.isPanelOpen).toBeTruthy();
      expect(component.takeoffContainer.activeContainer).toEqual(TakeoffContainerType.CustomItem);
    });

    it('should show estimate assemblies on bottom panel when custom item tab option clicked', () => {
      component.setActiveContainer(TakeoffContainerType.EstimateAssemblies);
      fixture.detectChanges();

      expect(component.takeoffContainer.isPanelOpen).toBeTruthy();
      expect(component.takeoffContainer.activeContainer).toEqual(TakeoffContainerType.EstimateAssemblies);
    });

    it('should show HVAC takeoff component on bottom panel when Ductwork tab is clicked', () => {
      component.setActiveContainer(TakeoffContainerType.HVAC);
      fixture.detectChanges();

      expect(component.takeoffContainer.isPanelOpen).toBeTruthy();
      expect(component.takeoffContainer.activeContainer).toEqual(TakeoffContainerType.HVAC);
    });

    it('should show assembly takeoff component on bottom panel when Assemblies tab is clicked', () => {
      component.setActiveContainer(TakeoffContainerType.Assemblies);
      fixture.detectChanges();

      expect(component.takeoffContainer.isPanelOpen).toBeTruthy();
      expect(component.takeoffContainer.activeContainer).toEqual(TakeoffContainerType.Assemblies);
    });

    it('should set isBottomPanelVisible on true when toolbar item changes and isBottomPanelVisible is false', () => {
      component.isBottomPanelVisible.set(false);
      component.closeAndDisableBottomPanel();
      component.setActiveContainer(TakeoffContainerType.Favorites);
      expect(component.activeContainer).toEqual(TakeoffContainerType.Favorites);
      expect(component.isBottomPanelVisible()).toBe(true);
    });

    it('should close bottom panel when same tab option clicked', () => {
      component.isBottomPanelVisible.set(true);
      component.activeContainer = TakeoffContainerType.AuditTrail;
      fixture.detectChanges();

      component.setActiveContainer(TakeoffContainerType.AuditTrail);
      fixture.detectChanges();

      expect(component.takeoffContainer.isPanelOpen).toBeFalsy();
    });

    it('should not close bottom panel when same tab option clicked and isSplitAuditTrailEnabled is true', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === FeatureFlags.TruEst_DEV_ImproveAuditTrailVisibility) {
          return signal(true);
        }
        return signal(false);
      });
      createComponent();
      component.isBottomPanelVisible.set(true);
      component.activeContainer = TakeoffContainerType.AuditTrail;
      fixture.detectChanges();

      expect(component.takeoffContainer.isPanelOpen).toBeTruthy();
      expect(component.takeoffContainer.activeContainer).toEqual(TakeoffContainerType.AuditTrail);
    });

    it('should open panel when isBottomPanelOpen is false', () => {
      component.isBottomPanelOpen = false;
      component.bottomContainerConfig.isContainerVisible = true;
      component.setActiveContainer(TakeoffContainerType.Library);

      expect(component.isBottomPanelVisible()).toBe(true);
      expect(component.activeContainer).toEqual(TakeoffContainerType.Library);
    });

    it('should open panel when isContainerVisible is false', () => {
      component.isBottomPanelOpen = true;
      component.bottomContainerConfig.isContainerVisible = false;
      component.setActiveContainer(TakeoffContainerType.Library);

      expect(component.isBottomPanelVisible()).toBe(true);
      expect(component.activeContainer).toEqual(TakeoffContainerType.Library);
    });
  });

  describe('openAndEnableBottomPanel', () => {
    [
      { containerType: TakeoffContainerType.AuditTrail, toolbarOption: ToolbarOptions.AuditTrail },
      { containerType: TakeoffContainerType.Library, toolbarOption: ToolbarOptions.Search },
      { containerType: TakeoffContainerType.Favorites, toolbarOption: ToolbarOptions.Favorites },
      { containerType: TakeoffContainerType.CustomItem, toolbarOption: ToolbarOptions.CustomItem },
      { containerType: TakeoffContainerType.EstimateAssemblies, toolbarOption: ToolbarOptions.EstimateAssemblies },
      { containerType: TakeoffContainerType.Recommended, toolbarOption: ToolbarOptions.Recommended },
    ].forEach(({ containerType, toolbarOption }) => {
      it('should set the activeContainer correctly when calling openAndEnableBottomPanel', () => {
        createComponent();
        component.takeoffContainer.activeToolbarItem = undefined;
        component.activeContainer = containerType;
        fixture.detectChanges();

        component.openAndEnableBottomPanel();

        expect(component.isBottomPanelOpen).toBe(true);
        expect(component.takeoffContainer.activeToolbarItem).toEqual(toolbarOption);
      });
    });

    it('should not open panel for drawing without scale', () => {
      createComponent();
      component.isBottomPanelOpen = false;
      component.activeDrawing = {
        id: 'id',
        isDigitalDrawing: true,
        name: 'name',
        scaleId: null,
      } as Drawing;
      fixture.detectChanges();

      component.openAndEnableBottomPanel();

      expect(component.isBottomPanelOpen).toBe(false);
    });

    it('should not open panel if activeDrawing is null', () => {
      createComponent();
      component.isBottomPanelOpen = false;
      component.activeDrawing = null;
      fixture.detectChanges();

      component.openAndEnableBottomPanel();

      expect(component.isBottomPanelOpen).toBe(false);
    });
  });

  describe('Component Constants', () => {
    it('should define proper panel size constants', () => {
      createComponent();

      expect(component.DEFAULT_CANVAS_SIZE).toBe(700);
      expect(component.DEFAULT_BOTTOM_PANEL_SIZE).toBe(350);
      expect(component.BOTTOM_PANEL_MIN_SIZE).toBe(46);
      expect(component.MIN_CANVAS_SIZE).toBe(180);
      expect(component.BREADCRUMB_HEIGHT).toBe(36);
    });
  });

  describe('Slider size', () => {
    beforeEach(() => {
      Object.defineProperty(window, 'innerHeight', { value: STANDARD_WINDOW_HEIGHT, writable: true });
    });

    it('should set when loading the component the default sizes for the canvas and bottom panel when there is no locally stored a split size', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      expect(component.bottomContainerConfig.size).toEqual(component.DEFAULT_BOTTOM_PANEL_SIZE);
    });

    it('should set when loading the component the new calculated sizes for the canvas and bottom panel based on the locally stored split size', () => {
      const localStorageService = TestBed.inject(LocalStorageService);
      jest.spyOn(localStorageService, 'get').mockReturnValue({
        isContainerVisible: true,
        size: 350,
      });
      const userId = 'userId1';
      mepAuthenticationApi.userId = signal(userId);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.bottomContainerConfig.size).toEqual(350);
    });
  });

  describe('Slider drag', () => {
    it('should store the bottom panel size in local storage when dragging the slider', () => {
      const userId = 'userId1';
      mepAuthenticationApi.userId = signal(userId);
      const localStorageService = TestBed.inject(LocalStorageService);
      const localStorageSpy = jest.spyOn(localStorageService, 'set');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.onDragEnd({ sizes: [35, 65] });
      expect(localStorageSpy).toHaveBeenCalledTimes(3);
      expect(localStorageSpy).toHaveBeenCalledWith(`${GRAPHICAL_CONTAINERS_STORAGE_KEY}-${userId}`, {
        isContainerVisible: true,
        size: 65,
      });
    });
  });

  describe('refreshGridWithoutDataReload', () => {
    it('should call gridRefreshService.triggerGridRefreshWithoutDataReload when activeContainer is AuditTrail', () => {
      // Arrange
      createComponent();
      component.activeContainer = TakeoffContainerType.AuditTrail;
      fixture.detectChanges();
      jest.clearAllMocks();

      // Act
      component.onDragEnd({ sizes: [60, 40] });

      // Assert
      expect(gridRefreshService.triggerGridRefreshWithoutDataReload).toHaveBeenCalled();
    });

    it('should not call gridRefreshService.triggerGridRefreshWithoutDataReload when activeContainer is not AuditTrail', () => {
      // Arrange
      createComponent();
      component.activeContainer = TakeoffContainerType.Library;
      fixture.detectChanges();
      jest.clearAllMocks();

      // Act
      component.onDragEnd({ sizes: [60, 40] });

      // Assert
      expect(gridRefreshService.triggerGridRefreshWithoutDataReload).not.toHaveBeenCalled();
    });
  });

  describe('Auto Rename Panel', () => {
    it('should close the bottom panel when the auto rename panel is open', () => {
      const autoRenameApi = TestBed.inject(AutoRenameApi);
      autoRenameApi.isAutoRenameSnapshotPanelOpen$ = of(true);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      jest.spyOn(component, 'closeAndDisableBottomPanel');
      fixture.detectChanges();

      expect(component.closeAndDisableBottomPanel).toHaveBeenCalledTimes(1);
    });

    it('should open the bottom panel when auto rename panel is closed', () => {
      const autoRenameApi = TestBed.inject(AutoRenameApi);
      autoRenameApi.isAutoRenameSnapshotPanelOpen$ = of(false);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      jest.spyOn(component, 'openAndEnableBottomPanel');
      fixture.detectChanges();

      expect(component.openAndEnableBottomPanel).toHaveBeenCalledTimes(2);
    });
  });

  describe('onActivateDrawingCompareMode()', () => {
    it('should activate drawing compare mode, hide the nav sidebar, and show the loading spinner', () => {
      const navigationFacade = TestBed.inject(NavigationFacade);
      jest.spyOn(navigationFacade, 'setIsSidebarShown');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;

      jest.spyOn(component, 'onToggleSpinner');

      component.onActivateDrawingCompareMode();

      expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(false);
      expect(component.onToggleSpinner).toHaveBeenCalledWith(true);
    });
  });

  describe('onDeactivateDrawingCompareMode()', () => {
    it('should always set drawing compare mode to false, reset the drawings to use, show the nav sidebar, and hide the loading spinner', () => {
      const navigationFacade = TestBed.inject(NavigationFacade);
      jest.spyOn(navigationFacade, 'setIsSidebarShown');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      jest.spyOn(component, 'onToggleSpinner');

      component.onDeactivateDrawingCompareMode(null);

      expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(true);
      expect(component.onToggleSpinner).toHaveBeenCalledWith(false);
    });

    it('should show a success message and hide the bottom panel if drawing compare is complete', () => {
      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'success');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isBottomPanelOpen = true;

      component.onDeactivateDrawingCompareMode({ success: true, message: 'woohoo!' });

      expect(toastService.success).toHaveBeenCalledWith('woohoo!', null, 5000);
      expect(component.isBottomPanelOpen).toBe(false);
    });

    it('should show an error toast message and hide the bottom panel if drawing compare fails', () => {
      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'error');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isBottomPanelOpen = true;

      component.onDeactivateDrawingCompareMode({ success: false, message: 'failed!' });

      expect(toastService.error).toHaveBeenCalledWith('failed!', null, 5000);
      expect(component.isBottomPanelOpen).toBe(false);
    });

    it('should not show a success message or hide the bottom panel if drawing compare is (cancelled)', () => {
      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'success');

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      jest.spyOn(component, 'onToggleSpinner');
      component.isBottomPanelOpen = true;

      component.onDeactivateDrawingCompareMode(null);

      expect(toastService.success).not.toHaveBeenCalled();
      expect(component.isBottomPanelOpen).toBe(true);
      expect(component.onToggleSpinner).toHaveBeenCalledWith(false);
    });
  });

  describe('onToggleSpinner()', () => {
    it('should show the spinner', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;

      component.onToggleSpinner(true);
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toEqual(true);
      expect(spinner.mepSpinnerSize).toEqual('large');
      expect(spinner.mepSpinnerPosition).toEqual('centre');
    });

    it('should hide the spinner', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;

      component.onToggleSpinner(false);
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toEqual(false);
      expect(spinner.mepSpinnerSize).toEqual('large');
      expect(spinner.mepSpinnerPosition).toEqual('centre');
    });
  });

  describe('onDuplicateItemPanelOpenChangeFromAuditTrail', () => {
    it('should close the bottom panel when duplicate item panel is opened from audit trail', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.onDuplicateItemPanelOpenChangeFromAuditTrail(true);
      fixture.detectChanges();

      expect(component.isBottomPanelOpen).toEqual(false);
    });

    it('should open the bottom panel when duplicate item panel is closed from audit trail', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.onDuplicateItemPanelOpenChangeFromAuditTrail(false);
      fixture.detectChanges();

      expect(component.isBottomPanelOpen).toEqual(true);
    });
  });

  it('should set new value for selectedItemIdFromAuditTrail when onSelectItemIdFromAuditTrail is called', () => {
    const expectedId = '123456';
    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.onSelectItemIdFromAuditTrail(expectedId);

    fixture.detectChanges();

    const results = [];
    component.selectedItemIdFromAuditTrail$.subscribe((result) => {
      results.push(result);
    });

    expect(results[0]).toBe(expectedId);
  });

  it('updateLineItemAnnotationGroup should call updateLineItemByChangingAnnotationGroup on the graphicalTakeoffFacade', () => {
    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should set annotationGroups from StateService', () => {
    const expectedAnnotationGroups = [
      {
        id: 'test-group-id',
        estimateLineItemId: 'test-takeoff-id',
        annotations: [
          {
            id: 'annotation-1',
            multiDrawingLink: {
              linkGroupId: 'PENDING',
            },
          },
        ],
      } as AnnotationGroup,
    ];
    stateService.annotationGroups$ = of(expectedAnnotationGroups);

    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.annotationGroups).toEqual(expectedAnnotationGroups);
  });

  it('should set the userid and username for the current user', () => {
    const selectedEstimateId = 'estimate112';
    stateService.selectedEstimateId$ = of(selectedEstimateId);
    const userId = 'userId1';
    const username = 'user test';
    stateService.userId$ = of(userId);
    stateService.userName$ = of(username);

    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.username).toEqual('user test');
    expect(component.userId).toEqual('userId1');
  });

  describe('linkedAnnotationGroupsPersistenceRequiresHandling$', () => {
    it('should call commitTakeoff on coreTakeoffFacade when takeoffInProgress is true', () => {
      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToSave: [annotationGroup],
        groupIdsToDelete: [],
      } as AnnotationGroupPersistenceData;

      const linkedAnnotationGroupsPersistenceRequiresHandling$ =
        annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>;

      jest.spyOn(coreTakeoffFacade, 'commitTakeoff');
      jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockReturnValue({
        takeoffId: 'takeoff-id',
      } as TakeoffInProgress);

      createComponent();

      linkedAnnotationGroupsPersistenceRequiresHandling$.next(annotationGroupPersistenceData);

      expect(coreTakeoffFacade.commitTakeoff).toHaveBeenCalledTimes(1);
      expect(coreTakeoffFacade.commitTakeoff).toHaveBeenCalledWith([annotationGroup]);
    });

    it('should not call commitTakeoff when takeoffInProgress is false', () => {
      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const idsToDelete = ['id1', 'id2', 'id3'];
      const annotationGroupPersistenceData = {
        groupsToSave: [annotationGroup],
        groupIdsToDelete: [],
        takeoffIdsToDelete: idsToDelete
      } as AnnotationGroupPersistenceData;

      const linkedAnnotationGroupsPersistenceRequiresHandling$ =
        annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>;

      jest.spyOn(coreTakeoffFacade, 'commitTakeoff');
      jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockReturnValue(undefined);

      createComponent();

      linkedAnnotationGroupsPersistenceRequiresHandling$.next(annotationGroupPersistenceData);

      expect(coreTakeoffFacade.commitTakeoff).not.toHaveBeenCalled();
    });

    describe('when there is more than 1 group to create/to update that should not be committed', () => {
      it('should update line items for linked annotations groups and should persist any unlinked annotations when TruEst_DEV_FaultToleranceUpdate feature flag is disabled', () => {
        const linkedAnnotationGroupToCreate = {
          id: 'annotationGroup1Id',
          estimateId: 'estimate1Id',
          estimateLineItemId: 'estimateLineItemId',
        } as AnnotationGroup;

        const unlinkedAnnotationGroupToCreate = {
          id: 'annotationGroup1Id',
          estimateId: 'estimate1Id',
        } as AnnotationGroup;

        const linkedAnnotationGroupToUpdate = {
          id: 'annotationGroup1Id',
          estimateId: 'estimate1Id',
          estimateLineItemId: 'estimateLineItemId',
        } as AnnotationGroup;

        const unlinkedAnnotationGroupToUpdate = {
          id: 'annotationGroup1Id',
          estimateId: 'estimate1Id',
        } as AnnotationGroup;
        
        const idsToDelete = ['id1', 'id2', 'id3'];

        const annotationGroupPersistenceData = {
          groupsToSave: [
            linkedAnnotationGroupToCreate,
            unlinkedAnnotationGroupToCreate,
            linkedAnnotationGroupToUpdate,
            unlinkedAnnotationGroupToUpdate,
          ],
          groupIdsToDelete: [],
          takeoffIdsToDelete: idsToDelete,
        } as AnnotationGroupPersistenceData;

        const quantities1 = { countedCount: 1, countedLength: 2 } as Quantities;
        const quantities2 = { countedCount: 3, countedLength: 4 } as Quantities;

        jest
          .spyOn(annotationQuantityProcessor, 'getGroupQuantities')
          .mockReturnValueOnce(quantities1)
          .mockReturnValueOnce(quantities2);
        jest.spyOn(graphicalTakeoffFacade, 'updateLineItemsByChangingAnnotationGroups').mockImplementation();
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
          if (flag === FeatureFlags.TruEst_DEV_FaultToleranceUpdate) {
            return signal(false);
          }
          return signal(true);
        });

        const linkedAnnotationGroupsPersistenceRequiresHandling$ =
          annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>;

        createComponent();

        linkedAnnotationGroupsPersistenceRequiresHandling$.next(annotationGroupPersistenceData);

        const calls = (graphicalTakeoffFacade.updateLineItemsByChangingAnnotationGroups as jest.Mock).mock.calls;

        expect(annotationQuantityProcessor.getGroupQuantities).toHaveBeenCalledTimes(2);

        expect(graphicalTakeoffFacade.updateLineItemsByChangingAnnotationGroups).toHaveBeenCalledTimes(1);
        expect(calls[0]).toEqual([
          [
            {
              itemIds: idsToDelete,
              annotationDetails: {
                annotationGroup: linkedAnnotationGroupToCreate,
                countedCount: quantities1.countedCount,
                countedLength: quantities1.countedLength,
              },
            },
            {
              itemIds: idsToDelete,
              annotationDetails: {
                annotationGroup: linkedAnnotationGroupToUpdate,
                countedCount: quantities2.countedCount,
                countedLength: quantities2.countedLength,
              },
            },
          ],
        ]);
        expect(annotationsApi.persistGroups).toHaveBeenCalledTimes(1);
        expect(annotationsApi.persistGroups).toHaveBeenCalledWith({
          groupsToSave: [unlinkedAnnotationGroupToCreate, unlinkedAnnotationGroupToUpdate],
          groupIdsToDelete: [],
          takeoffIdsToDelete: [],
        });
      });
      it('should update line items for linked annotations groups of an AddToRun + MultiPageRun operations combined when TruEst_DEV_FaultToleranceUpdate feature flag is disabled', () => {
        const linkedAnnotationGroupsToCreate = [
          {
            id: 'annotationGroup2Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          },
          {
            id: 'annotationGroup3Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          },
        ] as AnnotationGroup[];

        const linkedAnnotationGroupsToUpdate = [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          },
        ] as AnnotationGroup[];
        
        const idsToDelete = ['id1', 'id2', 'id3'];

        const annotationGroupPersistenceData = {
          groupsToSave: linkedAnnotationGroupsToCreate.concat(linkedAnnotationGroupsToUpdate),
          groupIdsToDelete: [],
          takeoffIdsToDelete: idsToDelete,
        } as AnnotationGroupPersistenceData;

        const quantities1 = { countedCount: 1, countedLength: 2 } as Quantities;
        const quantities2 = { countedCount: 5, countedLength: 6 } as Quantities;
        const quantities3 = { countedCount: 3, countedLength: 4 } as Quantities;

        jest
          .spyOn(annotationQuantityProcessor, 'getGroupQuantities')
          .mockReturnValueOnce(quantities1)
          .mockReturnValueOnce(quantities2)
          .mockReturnValueOnce(quantities3);
        jest.spyOn(graphicalTakeoffFacade, 'updateLineItemsByChangingAnnotationGroups').mockImplementation();
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
          if (flag === FeatureFlags.TruEst_DEV_FaultToleranceUpdate) {
            return signal(false);
          }
          return signal(true);
        });

        const linkedAnnotationGroupsPersistenceRequiresHandling$ =
          annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>;

        createComponent();

        linkedAnnotationGroupsPersistenceRequiresHandling$.next(annotationGroupPersistenceData);

        const calls = (graphicalTakeoffFacade.updateLineItemsByChangingAnnotationGroups as jest.Mock).mock.calls;

        expect(annotationQuantityProcessor.getGroupQuantities).toHaveBeenCalledTimes(3);

        expect(graphicalTakeoffFacade.updateLineItemsByChangingAnnotationGroups).toHaveBeenCalledTimes(1);
        expect(calls[0]).toEqual([
          [
            {
              itemIds: idsToDelete,
              annotationDetails: {
                annotationGroup: linkedAnnotationGroupsToCreate[0],
                countedCount: quantities1.countedCount,
                countedLength: quantities1.countedLength,
              },
            },
            {
              itemIds: idsToDelete,
              annotationDetails: {
                annotationGroup: linkedAnnotationGroupsToCreate[1],
                countedCount: quantities2.countedCount,
                countedLength: quantities2.countedLength,
              },
            },
            {
              itemIds: idsToDelete,
              annotationDetails: {
                annotationGroup: linkedAnnotationGroupsToUpdate[0],
                countedCount: quantities3.countedCount,
                countedLength: quantities3.countedLength,
              },
            },
          ],
        ]);
      });

      it('should update line items for linked annotations groups when TruEst_DEV_FaultToleranceUpdate feature flag is enabled', () => {
        const linkedAnnotationGroupToUpdate = {
          id: 'annotationGroup1Id',
          estimateId: 'estimate1Id',
          estimateLineItemId: 'estimateLineItemId',
        } as AnnotationGroup;

        const actionType = ActionType.addToRun;

        const idsToDelete = ['id1', 'id2', 'id3'];

        const annotationGroupPersistenceData = {
          groupsToSave: [linkedAnnotationGroupToUpdate],
          groupIdsToDelete: [],
          takeoffIdsToDelete: idsToDelete,
          actionType: actionType,
        } as AnnotationGroupPersistenceData;

        const quantities = { countedCount: 1, countedLength: 2 } as Quantities;

        jest.spyOn(annotationQuantityProcessor, 'getGroupQuantities').mockReturnValueOnce(quantities);
        jest.spyOn(graphicalTakeoffFacade, 'updateTakeoff').mockImplementation();
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
          if (flag === FeatureFlags.TruEst_DEV_FaultToleranceUpdate) {
            return signal(true);
          }
          return signal(false);
        });

        const linkedAnnotationGroupsPersistenceRequiresHandling$ =
          annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>;

        createComponent();

        linkedAnnotationGroupsPersistenceRequiresHandling$.next(annotationGroupPersistenceData);

        const calls = (graphicalTakeoffFacade.updateTakeoff as jest.Mock).mock.calls;

        expect(annotationQuantityProcessor.getGroupQuantities).toHaveBeenCalledTimes(1);
        expect(graphicalTakeoffFacade.updateTakeoff).toHaveBeenCalledTimes(1);
        expect(calls[0]).toEqual([
          {
            estimateId: 'estimate1Id',
            automaticFittingsToDelete: idsToDelete,
            estimateLineItemQuantityUpdates: [{ estimateLineItemId: 'estimateLineItemId', length: 2, count: 1 }],
            annotationGroups: [linkedAnnotationGroupToUpdate],
          },
          actionType,
        ]);
      });
      it('should update line items for linked annotations groups of an AddToRun + MultiPageRun operations combined when TruEst_DEV_FaultToleranceUpdate feature flag is enabled', () => {
        const linkedAnnotationGroupsToUpdate = [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId1',
          },
        ] as AnnotationGroup[];

        const linkedAnnotationGroupsToCreate = [
          {
            id: 'annotationGroup2Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId1',
          },
          {
            id: 'annotationGroup3Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId1',
          },
        ] as AnnotationGroup[];

        // The action type is createGroup because this operation is triggered by final commit after you AddToRun + MultiPageRun
        const actionType = ActionType.createGroup;

        const idsToDelete = ['id1', 'id2', 'id3'];

        const annotationGroupPersistenceData = {
          groupsToSave: linkedAnnotationGroupsToCreate.concat(linkedAnnotationGroupsToUpdate),
          groupIdsToDelete: [],
          takeoffIdsToDelete: idsToDelete,
          actionType: actionType,
        } as AnnotationGroupPersistenceData;

        const quantities1 = { countedCount: 1, countedLength: 2 } as Quantities;
        const quantities2 = { countedCount: 3, countedLength: 4 } as Quantities;
        const quantities3 = { countedCount: 5, countedLength: 6 } as Quantities;

        jest
          .spyOn(annotationQuantityProcessor, 'getGroupQuantities')
          .mockReturnValueOnce(quantities1)
          .mockReturnValueOnce(quantities2)
          .mockReturnValueOnce(quantities3);
        jest.spyOn(graphicalTakeoffFacade, 'updateLineItemsByChangingAnnotationGroups').mockImplementation();
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
          if (flag === FeatureFlags.TruEst_DEV_FaultToleranceUpdate) {
            return signal(true);
          }
          return signal(false);
        });

        const linkedAnnotationGroupsPersistenceRequiresHandling$ =
          annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>;

        createComponent();

        linkedAnnotationGroupsPersistenceRequiresHandling$.next(annotationGroupPersistenceData);

        const calls = (graphicalTakeoffFacade.updateTakeoff as jest.Mock).mock.calls;

        expect(annotationQuantityProcessor.getGroupQuantities).toHaveBeenCalledTimes(3);
        expect(graphicalTakeoffFacade.updateTakeoff).toHaveBeenCalledTimes(1);
        expect(calls[0]).toEqual([
          {
            estimateId: 'estimate1Id',
            automaticFittingsToDelete: idsToDelete,
            estimateLineItemQuantityUpdates: [
              {
                estimateLineItemId: 'estimateLineItemId1',
                length: quantities3.countedLength,
                count: quantities3.countedCount,
              },
            ],
            annotationGroups: [...linkedAnnotationGroupsToCreate, ...linkedAnnotationGroupsToUpdate],
          },
          actionType,
        ]);
      });
    });
  });

  describe('linkedAnnotationGroupsDeletionRequiresHandling$', () => {
    it('should delete the linked annotation groups', () => {
      const annotationGroupToDelete = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;

      const selectedEstimateId = signal('selectedEstimateId');

      jest.spyOn(stateService, 'startDeleteTakeoff').mockImplementation();
      jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(selectedEstimateId);

      const linkedAnnotationGroupsDeletionRequiresHandling$ =
        annotationsApi.linkedAnnotationGroupsDeletionRequiresHandling$ as Subject<AnnotationGroup>;
      jest.spyOn(mepDialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });

      createComponent();

      linkedAnnotationGroupsDeletionRequiresHandling$.next(annotationGroupToDelete as AnnotationGroup);

      expect(stateService.startDeleteTakeoff).toHaveBeenCalledTimes(1);
      expect(stateService.startDeleteTakeoff).toHaveBeenCalledWith({
        estimateLineItemIdList: [annotationGroupToDelete.estimateLineItemId],
        annotationGroupIdList: [annotationGroupToDelete.id],
        estimateId: 'selectedEstimateId',
      });
    });
  });

  it('should call createTakeoffHubConnection with the selectedEstimateId, userId and transactionId', () => {
    const selectedEstimateId = 'estimate112';
    const userId = 'userId1';
    const transactionId = 'transactionId1';
    stateService.selectedEstimateId$ = of(selectedEstimateId);
    stateService.userId$ = of(userId);
    jest.spyOn(takeoffOrchestratorApi, 'createTakeoffHubConnection');

    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    fixture.componentInstance.transactionId = transactionId;
    fixture.detectChanges();

    expect(takeoffOrchestratorApi.createTakeoffHubConnection).toHaveBeenCalledTimes(1);
    expect(takeoffOrchestratorApi.createTakeoffHubConnection).toHaveBeenCalledWith(
      selectedEstimateId,
      userId,
      transactionId
    );
  });

  describe('onDestroy', () => {
    it('should call disconnectTakeoffHub with the selectedEstimateId, userId and transactionId', () => {
      const selectedEstimateId = 'estimate112';
      const userId = 'userId1';
      const transactionId = 'transactionId1';
      stateService.selectedEstimateId$ = of(selectedEstimateId);
      stateService.userId$ = of(userId);
      jest.spyOn(takeoffOrchestratorApi, 'disconnectTakeoffHub');
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.transactionId = transactionId;
      fixture.detectChanges();

      component.ngOnDestroy();

      expect(takeoffOrchestratorApi.disconnectTakeoffHub).toHaveBeenCalledTimes(1);
      expect(takeoffOrchestratorApi.disconnectTakeoffHub).toHaveBeenCalledWith(
        selectedEstimateId,
        userId,
        transactionId
      );
    });
  });

  describe('selectedAnnotationGroup$ subscribe in ngOnInit', () => {
    it('should set value for selectedAnnotationGroup', () => {
      const selectedAnnotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
      } as AnnotationGroup;
      stateService.selectedAnnotationGroup$ = of(selectedAnnotationGroup);
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.selectedAnnotationGroup).toBe(selectedAnnotationGroup);
    });
  });

  describe('onAnnotationLinkBtnClicked', () => {
    it('should show the spinner when link button is clicked', () => {
      const selectedAnnotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        sourceName: 'recepticle',
      } as AnnotationGroup;
      stateService.selectedAnnotationGroup$ = of(selectedAnnotationGroup);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;

      component.selectedLineItemId = 'estimateLineItemId';
      fixture.detectChanges();
      const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner');

      component.onAnnotationLinkBtnClicked();
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toEqual(true);
      expect(spinner.mepSpinnerSize).toEqual('large');
      expect(spinner.mepSpinnerPosition).toEqual('centre');
      expect(onToggleSpinnerSpy).toHaveBeenCalledTimes(1);
      expect(onToggleSpinnerSpy).toHaveBeenCalledWith(true);
    });

    [
      {
        linkSuccessResult: { success: true, estimateLineItemId: '', measurementId: null, itemDescription: '' },
        linkErrorInformation: undefined,
      },
      {
        isLinkedSuccessfully: false,
        linkErrorInformation: { errorMessage: 'error' },
      },
      {
        isLinkedSuccessfully: undefined,
        linkErrorInformation: { errorMessage: 'error' },
      },
    ].forEach((testCase) => {
      it('should stop the spinner when linkSuccessResult$ or linkErrorInformation$', () => {
        stateService.linkSuccessResult$ = of(testCase.linkSuccessResult);
        stateService.linkErrorInformation$ = of(testCase.linkErrorInformation);

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner');

        fixture.detectChanges();

        const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
        expect(spinner.mepSpinner).toEqual(false);
        expect(onToggleSpinnerSpy).toHaveBeenCalledTimes(1);
        expect(onToggleSpinnerSpy).toHaveBeenCalledWith(false);
      });
    });

    it('should call clearTakeoffInProgress from activeCanvasService when linkSuccessResult$ ', () => {
      stateService.linkSuccessResult$ = of({
        success: true,
        estimateLineItemId: '',
        measurementId: null,
        itemDescription: '',
      });

      createComponent();

      expect(sharedGraphicalTakeoffApi.clearTakeoffInProgress).toHaveBeenCalled();
    });

    it('should call linkLineItemAnnotation with correct count and length quantities when link button is clicked for a non-MPR item', () => {
      let groupQuantities: Quantities = {
        countedCount: 3,
        countedLength: 3.5,
      } as Quantities;
      const annotationQuantityProcessor = TestBed.inject(AnnotationQuantityProcessor);
      jest.spyOn(annotationQuantityProcessor, 'getGroupQuantities').mockReturnValue(groupQuantities);
      const selectedAnnotationGroup = {
        id: 'annotationGroupId',
        multiPageId: null,
        estimateId: 'estimateId',
        sourceName: 'recepticle',
        drawingId: 'drawing-1',
      } as AnnotationGroup;
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.activeDrawing = { id: 'drawing-1' } as any;
      component.selectedLineItemId = 'estimateLineItemId';
      component.itemDescription = 'itemDescription';
      stateService.selectedAnnotationGroup$ = of(selectedAnnotationGroup);
      const linkLineItemAnnotationSpy = jest.spyOn(stateService, 'linkLineItemAnnotation');

      fixture.detectChanges();
      component.onAnnotationLinkBtnClicked();

      expect(linkLineItemAnnotationSpy).toHaveBeenCalledTimes(1);
      expect(linkLineItemAnnotationSpy).toHaveBeenCalledWith({
        estimateLineItemId: 'estimateLineItemId',
        measurementId: selectedAnnotationGroup.id,
        estimateId: selectedAnnotationGroup.estimateId,
        count: groupQuantities.countedCount,
        length: groupQuantities.countedLength,
        itemDescription: 'itemDescription',
        annotationSourceName: 'recepticle',
        drawingId: selectedAnnotationGroup.drawingId,
      });
    });

    it('should call linkLineItemAnnotation with correct count and length quantities when link button is clicked for an MPR item', () => {
      let groupQuantities: Quantities = {
        countedCount: 3,
        countedLength: 3.5,
      } as Quantities;
      const annotationQuantityProcessor = TestBed.inject(AnnotationQuantityProcessor);
      jest.spyOn(annotationQuantityProcessor, 'getGroupQuantities').mockReturnValue(groupQuantities);
      const selectedAnnotationGroup = {
        id: 'annotationGroupId',
        multiPageId: 'multiPageId',
        estimateId: 'estimateId',
        sourceName: 'recepticle',
        drawingId: 'drawing-1',
        annotations: [
          {
            multiDrawingLink: {
              allCounts: [{ revisionId: 'revision-1' }]
            }
          }
        ]
      } as AnnotationGroup;
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.activeDrawing = { id: 'drawing-1' } as any;
      component.selectedLineItemId = 'estimateLineItemId';
      component.itemDescription = 'itemDescription';
      stateService.selectedAnnotationGroup$ = of(selectedAnnotationGroup);
      const linkLineItemAnnotationSpy = jest.spyOn(stateService, 'linkLineItemAnnotation');

      fixture.detectChanges();
      component.onAnnotationLinkBtnClicked();

      expect(linkLineItemAnnotationSpy).toHaveBeenCalledTimes(1);
      expect(linkLineItemAnnotationSpy).toHaveBeenCalledWith({
        estimateLineItemId: 'estimateLineItemId',
        measurementId: selectedAnnotationGroup.multiPageId,
        estimateId: selectedAnnotationGroup.estimateId,
        count: groupQuantities.countedCount,
        length: groupQuantities.countedLength,
        itemDescription: 'itemDescription',
        annotationSourceName: 'recepticle',
        drawingId: 'revision-1', // Coming from multiDrawingLink.allCounts[0].revisionId
      });
    });
  });

  describe('onAnnotationLinkCancelled', () => {
    it('should call toggleAnnotationLink with false', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.onAnnotationLinkCancelled();

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledWith(false);
    });

    it('should make all annotations selectable', () => {
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onAnnotationLinkCancelled();

      expect(canvasManager.setAllObjectsSelectionBehavior).toHaveBeenCalledTimes(1);
    });

    it('should call clear takeoffInProgress API', () => {
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onAnnotationLinkCancelled();

      expect(sharedGraphicalTakeoffApi.clearTakeoffInProgress).toHaveBeenCalledTimes(1);
    });
  });

  describe('mep-snackbar', () => {
    [null, undefined].forEach((selectedAnnotationGroup) => {
      it('should disable the link button if there is no annotation selected', () => {
        stateService.selectedAnnotationGroup$ = of(selectedAnnotationGroup);

        drawingCanvasSnackbarService.annotationLinkConfig = {
          id: SnackbarNames.AnnotationLink,
        } as SnackbarConfig;
        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        const mepSnackbar = fixture.debugElement.query(By.directive(SnackbarComponent)).injector.get(SnackbarComponent);

        expect(mepSnackbar.isOkBtnDisabled).toEqual(true);
      });
    });

    it('should enable the link button if there is an annotation selected', () => {
      const annotationGroup: AnnotationGroup = { id: 'id1' } as AnnotationGroup;

      stateService.selectedAnnotationGroup$ = of(annotationGroup);

      drawingCanvasSnackbarService.annotationLinkConfig = {
        id: SnackbarNames.AnnotationLink,
      } as SnackbarConfig;
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const mepSnackbar = fixture.debugElement.query(By.directive(SnackbarComponent)).injector.get(SnackbarComponent);

      expect(mepSnackbar.isOkBtnDisabled).toEqual(false);
    });

    it('should be visible if annotationLinkConfig is not null', () => {
      drawingCanvasSnackbarService.annotationLinkConfig = {
        id: SnackbarNames.AnnotationLink,
      } as SnackbarConfig;

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const mepSnackbar = fixture.debugElement.query(By.directive(SnackbarComponent));

      expect(mepSnackbar).not.toBeNull();
    });

    [null, undefined].forEach((annotationLinkConfig) => {
      it(`should not be visible if annotationLinkConfig is ${annotationLinkConfig}`, () => {
        drawingCanvasSnackbarService.annotationLinkConfig = annotationLinkConfig;
        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        const mepSnackbar = fixture.debugElement.query(By.directive(SnackbarComponent));
        fixture.detectChanges();

        expect(mepSnackbar).toBeNull();
      });
    });
  });

  it('should stop the spinner when isDeleteTakeoffSuccessfully$ is true', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const stateService = TestBed.inject(StateService);
    jest.spyOn(stateService, 'deleteErrorInformation$', 'get').mockReturnValue(of(undefined));
    jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(true));

    const component = fixture.componentInstance;
    const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner');

    fixture.detectChanges();

    const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
    expect(spinner.mepSpinner).toEqual(false);
    expect(onToggleSpinnerSpy).toHaveBeenCalledTimes(1);
    expect(onToggleSpinnerSpy).toHaveBeenCalledWith(false);
  });

  it('should not stop the spinner when isDeleteTakeoffSuccessfully$ is false', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const stateService = TestBed.inject(StateService);
    jest.spyOn(stateService, 'deleteErrorInformation$', 'get').mockReturnValue(of(undefined));
    jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(false));

    const component = fixture.componentInstance;
    const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner');

    fixture.detectChanges();

    expect(onToggleSpinnerSpy).not.toHaveBeenCalled();
  });

  it('should stop the spinner when deleteErrorInformation$ is defined', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const stateService = TestBed.inject(StateService);
    jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(undefined));
    jest.spyOn(stateService, 'deleteErrorInformation$', 'get').mockReturnValue(of({ errorMessage: 'error on delete' }));

    const component = fixture.componentInstance;
    const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner');

    fixture.detectChanges();

    const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
    expect(spinner.mepSpinner).toEqual(false);
    expect(onToggleSpinnerSpy).toHaveBeenCalledTimes(1);
    expect(onToggleSpinnerSpy).toHaveBeenCalledWith(false);
  });

  [
    { deleteErrorInformation: { errorMessage: null } },
    { deleteErrorInformation: { errorMessage: undefined } },
    { deleteErrorInformation: undefined },
    { deleteErrorInformation: null },
    { deleteErrorInformation: { errorMessage: undefined } },
  ].forEach((item) => {
    it(`should not stop the spinner when deleteErrorInformation$ is undefined`, () => {
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const stateService = TestBed.inject(StateService);
      jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', 'get').mockReturnValue(of(undefined));
      jest.spyOn(stateService, 'deleteErrorInformation$', 'get').mockReturnValue(of(item.deleteErrorInformation));

      const component = fixture.componentInstance;
      const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner');

      fixture.detectChanges();

      expect(onToggleSpinnerSpy).not.toHaveBeenCalled();
    });
  });

  describe('setDetailWhenIsLinkToEstimateStep()', () => {
    it('should not show annotation link snackbar when takeoff is not progress', () => {
      const takeoffInProgressSubject = new Subject<TakeoffInProgress>();
      jest
        .spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress$', 'get')
        .mockReturnValue(takeoffInProgressSubject.asObservable());

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      takeoffInProgressSubject.next(null);

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledTimes(1);
      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledWith(false);
    });
    it('should not show annotation link snackbar when takeoff is progress, but linking is not progress', () => {
      const takeoffInProgressSubject = new Subject<TakeoffInProgress>();
      jest
        .spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress$', 'get')
        .mockReturnValue(takeoffInProgressSubject.asObservable());

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      takeoffInProgressSubject.next({
        takeoffId: 'takeoffId',
        isLinkToEstimatingStep: false,
      } as TakeoffInProgress);

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledTimes(1);
      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledWith(false);
    });

    it('should show annotation link snackbar when linking is in progress', () => {
      const takeoffInProgressSubject = new Subject<TakeoffInProgress>();
      jest
        .spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress$', 'get')
        .mockReturnValue(takeoffInProgressSubject.asObservable());

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      takeoffInProgressSubject.next({
        takeoffId: 'takeoffId',
        isLinkToEstimatingStep: true,
      } as TakeoffInProgress);

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledWith(true);
    });

    it('should set disableBottomPanel$ = true when nextTakeoff is defined', () => {
      const takeoffInProgressSubject = new Subject<TakeoffInProgress>();
      jest
        .spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress$', 'get')
        .mockReturnValue(takeoffInProgressSubject.asObservable());

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      takeoffInProgressSubject.next({
        takeoffId: 'takeoffId',
      } as TakeoffInProgress);

      const results = [];
      component.disableBottomPanel$.subscribe((result) => {
        results.push(result);
      });

      expect(results[0]).toBe(true);
    });

    it('should set disableBottomPanel$ with false when nextTakeoff is undefined', () => {
      const takeoffInProgressSubject = new Subject<TakeoffInProgress>();
      jest
        .spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress$', 'get')
        .mockReturnValue(takeoffInProgressSubject.asObservable());

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      takeoffInProgressSubject.next(null);

      const results = [];
      component.disableBottomPanel$.subscribe((result) => {
        results.push(result);
      });

      expect(results[0]).toBe(false);
    });
  });

  describe('showBottomPanel$', () => {
    it('should emit false if autocount context requires canvas', async () => {
      autocountFacade.activeContextRequiresCanvas$ = of(true);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      expect(await firstValueFrom(component.showBottomPanel$)).toBe(false);
    });

    it('can emit true if autocount context does not require canvas', async () => {
      autocountFacade.activeContextRequiresCanvas$ = of(false);

      createComponent();

      expect(await firstValueFrom(component.showBottomPanel$)).toBe(true);
    });
  });

  describe('closeAndOpenBottomPanelDuringLinkedView()', () => {
    [
      { linkedViewStep: LinkedViewStep.started, expectedResults: [true, false] },
      { linkedViewStep: LinkedViewStep.firstLinkAdded, expectedResults: [true, false] },
      { linkedViewStep: LinkedViewStep.secondLinkAdded, expectedResults: [false, true] },
      { linkedViewStep: LinkedViewStep.notStarted, expectedResults: [false, true] },
      { linkedViewStep: undefined, expectedResults: [false, true] },
    ].forEach((testCase) => {
      it(`should ${testCase.expectedResults[0] ? 'close and disable' : 'open and enable'} the bottom panel when the LinkedView is ${testCase.linkedViewStep}`, () => {
        const linkingProgress$ = new BehaviorSubject(LinkedViewStep.notStarted);
        jest.spyOn(linkedViewService, 'linkingProgress$', 'get').mockReturnValue(linkingProgress$);

        createComponent();
        linkingProgress$.next(testCase.linkedViewStep);

        const results = [];
        component.disableBottomPanel$.subscribe((result) => {
          results.push(result);
        });
        expect(results[0]).toBe(testCase.expectedResults[0]);
        expect(component.isBottomPanelOpen).toBe(testCase.expectedResults[1]);
      });
    });
  });

  describe('handleCancelRunSuccess', () => {
    it('should cancel takeoff when cancel from context menu', () => {
      jest.spyOn(coreTakeoffFacade, 'cancelTakeoff');
      jest
        .spyOn(sharedGraphicalTakeoffApi, 'cancelRunSuccess$', 'get')
        .mockReturnValue(of({ isExternal: false } as CancelRunData));

      createComponent();

      expect(coreTakeoffFacade.cancelTakeoff).toHaveBeenCalled();
    });

    it('should cancel takeoff when cancel with escape key', () => {
      jest.spyOn(coreTakeoffFacade, 'cancelTakeoff');
      jest
        .spyOn(sharedGraphicalTakeoffApi, 'cancelRunSuccess$', 'get')
        .mockReturnValue(of({ isExternal: undefined, groupId: 'group-id' } as CancelRunData));

      createComponent();

      expect(coreTakeoffFacade.cancelTakeoff).toHaveBeenCalled();
    });

    it('should not cancel takeoff if takeoff not cancelled from context menu or escape key', () => {
      jest.spyOn(coreTakeoffFacade, 'cancelTakeoff');
      jest
        .spyOn(sharedGraphicalTakeoffApi, 'cancelRunSuccess$', 'get')
        .mockReturnValue(of({ isExternal: true } as CancelRunData));

      createComponent();

      expect(coreTakeoffFacade.cancelTakeoff).not.toHaveBeenCalled();
    });
  });

  it('should call loadCustomItems when the replacement is successful', () => {
    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const spy = jest.spyOn(customItemsTakeoffFacade, 'loadCustomItems');

    component.onReplacementSuccess();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith();
  });

  describe('Initial values', () => {
    it('should set hasGraphicalTakeoff on true for takeoff container', () => {
      createComponent();
      let takeoffContainerComponent = fixture.debugElement
        .query(By.directive(TakeoffContainerComponent))
        .injector.get(TakeoffContainerComponent);

      expect(takeoffContainerComponent.hasGraphicalTakeoff).toBeTruthy();
    });
  });

  describe('routing', () => {
    it('should set activeBottomPanel with AuditTrail when navigating to the route with the path: /estimate-takeoff ', () => {
      router = TestBed.inject(Router);
      jest.spyOn(router, 'events', 'get').mockReturnValue(routerEventsSubject.asObservable());

      createComponent();
      component.takeoffContainer.activeToolbarItem = ToolbarOptions.CustomItem;
      component.activeContainer = TakeoffContainerType.CustomItem;
      fixture.detectChanges();

      const navigationStartEvent = new NavigationStart(1, '/estimate-takeoff');
      routerEventsSubject.next(navigationStartEvent);

      expect(component.takeoffContainer.activeToolbarItem).toBe(ToolbarOptions.AuditTrail);
      expect(component.activeContainer).toBe(TakeoffContainerType.AuditTrail);
    });

    it('should not set activeContainer with AuditTrail if activeToolbarItem is already set as AuditTrail', () => {
      router = TestBed.inject(Router);
      jest.spyOn(router, 'events', 'get').mockReturnValue(routerEventsSubject.asObservable());

      createComponent();
      component.takeoffContainer.activeToolbarItem = ToolbarOptions.AuditTrail;
      component.activeContainer = TakeoffContainerType.AuditTrail;
      fixture.detectChanges();

      const setActiveContainerSpy = jest.spyOn(component, 'setActiveContainer');
      const navigationStartEvent = new NavigationStart(1, '/estimate-takeoff');
      routerEventsSubject.next(navigationStartEvent);

      expect(component.takeoffContainer.activeToolbarItem).toBe(ToolbarOptions.AuditTrail);
      expect(component.activeContainer).toBe(TakeoffContainerType.AuditTrail);
      expect(setActiveContainerSpy).not.toHaveBeenCalled();
    });
  });

  describe('isCanvasDetached$', () => {
    it('should hide canvas if canvas is detachable and is detached', () => {
      const router = TestBed.inject(Router);
      const serializeUrlSpy = jest.spyOn(router, 'serializeUrl');
      const windowFocusSpy = { focus: jest.fn() };
      jest.spyOn(window, 'open').mockReturnValue(windowFocusSpy as unknown as Window);

      const expectedUrlTree: UrlTree = router.createUrlTree(['/drawings']);

      jest.spyOn(router, 'createUrlTree').mockReturnValue(expectedUrlTree);
      jest.spyOn(router, 'serializeUrl').mockReturnValue('mockSerializeUrl');

      const testDrawingId = 'test-drawing-123';
      drawingsApi.selectedDrawing = signal({ id: testDrawingId } as Drawing);
      const mockWindow = { stateOptions: {} };

      jest.spyOn(window, 'open').mockReturnValue(mockWindow as unknown as Window);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const spy = jest.spyOn(router, 'navigate').mockReturnValue(<any>{});

      (stateService.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      expect(serializeUrlSpy).toHaveBeenCalledWith(expectedUrlTree);
      expect(window.open).toHaveBeenCalledWith('mockSerializeUrl', '_blank');
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(['split-window-takeoff']);
      expect(mockWindow.stateOptions).toHaveProperty('selectedDrawingId', testDrawingId);
    });
  });

  describe('updateDescriptionsByTakeoffIds', () => {
    [
      {
        isLineItemReplacedStatus: false,
        selectedLineItem: <EstimateLineItem>{
          itemDescription: 'description',
        },
        selectItemFromAuditTrailEmit: 'selectId',
      },
      {
        isLineItemReplacedStatus: true,
        selectedLineItem: null,
        selectItemFromAuditTrailEmit: 'selectId',
      },
      {
        isLineItemReplacedStatus: true,
        selectedLineItem: undefined,
        selectItemFromAuditTrailEmit: 'selectId',
      },
      {
        isLineItemReplacedStatus: true,
        selectedLineItem: <EstimateLineItem>{
          itemDescription: 'description',
        },
        selectItemFromAuditTrailEmit: null,
      },
      {
        isLineItemReplacedStatus: true,
        selectedLineItem: <EstimateLineItem>{
          itemDescription: 'description',
        },
        selectItemFromAuditTrailEmit: undefined,
      },
    ].forEach((testCase) => {
      it('should not update the annotation description when not replacing line item', () => {
        stateService.isLineItemReplaced$ = of(testCase.isLineItemReplacedStatus);
        const selectedLineItem: EstimateLineItem = testCase.selectedLineItem;
        stateService.selectedLineItem$ = of(selectedLineItem);

        const updateDescriptionsByTakeoffIdsSpy = jest.spyOn(stateService, 'updateDescriptionsByTakeoffIds');

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const selectItemFromAuditTrailMock = testCase.selectItemFromAuditTrailEmit;
        component.onSelectItemIdFromAuditTrail(selectItemFromAuditTrailMock);
        fixture.detectChanges();

        expect(updateDescriptionsByTakeoffIdsSpy).not.toHaveBeenCalled();
      });
    });

    it('should update the annotation description when replacing line item', () => {
      const expectedPayload: DescriptionByTakeoffIds = {
        takeoffIds: ['selectedAuditTrailItemId'],
        description: 'description',
      };
      stateService.isLineItemReplaced$ = of(true);
      const selectedLineItem: EstimateLineItem = <EstimateLineItem>{
        itemDescription: 'description',
      };
      stateService.selectedLineItem$ = of(selectedLineItem);

      const updateDescriptionsByTakeoffIdsSpy = jest.spyOn(stateService, 'updateDescriptionsByTakeoffIds');

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const selectItemFromAuditTrailMock = 'selectedAuditTrailItemId';
      component.onSelectItemIdFromAuditTrail(selectItemFromAuditTrailMock);
      fixture.detectChanges();

      expect(updateDescriptionsByTakeoffIdsSpy).toHaveBeenCalledTimes(1);
      expect(updateDescriptionsByTakeoffIdsSpy).toHaveBeenCalledWith(expectedPayload);
    });
  });

  describe('linkAnnotation', () => {
    it('should set TakeoffInProgress on active canvas with lengthTakeoffAnnotation for lengthTakeoff', () => {
      const selectedLineItemId = '1';
      const itemDescription = 'description';
      const lineItemType = AnnotationGroupType.lengthTakeoff;

      stateService.linkAnnotation$ = of({ selectedLineItemId, itemDescription, lineItemType });
      createComponent();

      expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledTimes(1);
      expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
        takeoffId: '1',
        itemDescription: 'description',
        annotationGroupType: AnnotationGroupType.lengthTakeoff,
        isLinkToEstimatingStep: true,
        canDraw: false,
      });
    });

    it('should set TakeoffInProgress on active canvas with manualCountTakeoffAnnotation for manualCountTakeoff', () => {
      const selectedLineItemId = '1';
      const itemDescription = 'description';
      const lineItemType = AnnotationGroupType.manualCountTakeoff;

      stateService.linkAnnotation$ = of({ selectedLineItemId, itemDescription, lineItemType });
      createComponent();

      expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledTimes(1);
      expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
        takeoffId: '1',
        itemDescription: 'description',
        annotationGroupType: AnnotationGroupType.manualCountTakeoff,
        isLinkToEstimatingStep: true,
        canDraw: false,
      });
    });
  });

  describe('onTakeoffToolbarMenuClicked', () => {
    [
      TakeoffContainerType.Assemblies,
      TakeoffContainerType.AuditTrail,
      TakeoffContainerType.CustomItem,
      TakeoffContainerType.EstimateAssemblies,
      TakeoffContainerType.Favorites,
      TakeoffContainerType.HVAC,
      TakeoffContainerType.Library,
      TakeoffContainerType.Recommended,
    ].forEach((testCase) => {
      it(`should set the ${testCase} container`, () => {
        createComponent();
        component.activeContainer = undefined;
        fixture.detectChanges();

        component.onTakeoffToolbarMenuClicked(testCase);

        expect(component.activeContainer).toBe(testCase);
        expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(true);
      });
    });
  });

  describe('isDrawingEquivalent', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should return false when drawing IDs are different', () => {
      const prevDrawing = { id: 'drawing1', scaleId: 'scale1' } as Drawing;
      const currDrawing = { id: 'drawing2', scaleId: 'scale1' } as Drawing;

      const result = component['isDrawingEquivalent'](prevDrawing, currDrawing);

      expect(result).toBe(false);
    });

    it('should return true when drawings are identical', () => {
      const prevDrawing = { id: 'drawing1', scaleId: 'scale1' } as Drawing;
      const currDrawing = { id: 'drawing1', scaleId: 'scale1' } as Drawing;

      const result = component['isDrawingEquivalent'](prevDrawing, currDrawing);

      expect(result).toBe(true);
    });

    it('should return false when scale status changes from not set to set', () => {
      const prevDrawing = { id: 'drawing1', scaleId: NOT_SET_SCALE_ID } as Drawing;
      const currDrawing = { id: 'drawing1', scaleId: 'scale1' } as Drawing;

      const result = component['isDrawingEquivalent'](prevDrawing, currDrawing);

      expect(result).toBe(false);
    });

    it('should return false when scale status changes from set to not set', () => {
      const prevDrawing = { id: 'drawing1', scaleId: 'scale1' } as Drawing;
      const currDrawing = { id: 'drawing1', scaleId: NOT_SET_SCALE_ID } as Drawing;

      const result = component['isDrawingEquivalent'](prevDrawing, currDrawing);

      expect(result).toBe(false);
    });

    it('should return false when scale is removed', () => {
      const prevDrawing = { id: 'drawing1', scaleId: 'scale1' } as Drawing;
      const currDrawing = { id: 'drawing1', scaleId: null } as Drawing;

      const result = component['isDrawingEquivalent'](prevDrawing, currDrawing);

      expect(result).toBe(false);
    });

    it('should return true when both drawings have no scale', () => {
      const prevDrawing = { id: 'drawing1', scaleId: null } as Drawing;
      const currDrawing = { id: 'drawing1', scaleId: null } as Drawing;

      const result = component['isDrawingEquivalent'](prevDrawing, currDrawing);

      expect(result).toBe(true);
    });

    it('should handle undefined drawings gracefully', () => {
      const prevDrawing = undefined;
      const currDrawing = { id: 'drawing1', scaleId: 'scale1' } as Drawing;

      const result = component['isDrawingEquivalent'](prevDrawing, currDrawing);

      expect(result).toBe(false);
    });
  });

  describe('DrawingsApi Integration', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should inject the DrawingsApi dependency', () => {
      expect(drawingsApi).toBeTruthy();
    });

    it('should expose isChangeScaleInProgress$ from DrawingsApi', () => {
      expect(component.isChangeScaleInProgress$).toBeDefined();
    });

    it('should update when isChangeScaleInProgress$ changes', fakeAsync(() => {
      const mockSubject = new BehaviorSubject<boolean>(false);
      drawingsApi.isChangeScaleInProgress$ = mockSubject.asObservable();

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.isChangeScaleInProgress$.pipe(first()).subscribe((value) => {
        expect(value).toBe(false);
      });
      tick();

      mockSubject.next(true);

      component.isChangeScaleInProgress$.pipe(first()).subscribe((value) => {
        expect(value).toBe(true);
      });
      tick();
    }));
  });

  describe('Spinner visibility based on isChangeScaleInProgress$', () => {
    let isChangeScaleInProgressSubject: Subject<boolean>;
    let showSpinnerDuringScaleChangeSubject: Subject<boolean>;

    beforeEach(() => {
      isChangeScaleInProgressSubject = new Subject<boolean>();

      drawingsApi.isChangeScaleInProgress$ = isChangeScaleInProgressSubject.asObservable();
      drawingsApi.showSpinnerDuringScaleChange = true;
    });

    it('should update spinner visibility when isChangeScaleInProgress$ changes', fakeAsync(() => {
      createComponent();
      let visibilityValue: boolean | undefined;

      component.isChangeScaleInProgress$.subscribe((val) => {
        visibilityValue = val;
      });

      expect(visibilityValue).toBe(undefined);

      isChangeScaleInProgressSubject.next(true);
      tick();
      expect(visibilityValue).toBe(true);

      isChangeScaleInProgressSubject.next(false);
      tick();
      expect(visibilityValue).toBe(false);

      isChangeScaleInProgressSubject.next(false);
      drawingsApi.showSpinnerDuringScaleChange = false;
      tick();
      expect(visibilityValue).toBe(false);
    }));

    it('should return true if either source emits true', fakeAsync(() => {
      createComponent();
      let visibilityValue: boolean | undefined;

      component.isChangeScaleInProgress$.subscribe((val) => {
        visibilityValue = val;
      });

      isChangeScaleInProgressSubject.next(true);
      drawingsApi.showSpinnerDuringScaleChange = true;
      tick();
      expect(visibilityValue).toBe(true);
    }));
  });
  describe('onDragEnd', () => {
    it('should update bottomContainerConfig size with the new value and save to localStorage', () => {
      const localStorageService = TestBed.inject(LocalStorageService);
      const localStorageSpy = jest.spyOn(localStorageService, 'set');

      createComponent();
      const testSize = 35;

      component.onDragEnd({ sizes: [65, testSize] });

      expect(component.bottomContainerConfig.size).toBe(testSize);
      expect(component.bottomContainerConfig.isContainerVisible).toBe(true);
      expect(localStorageSpy).toHaveBeenCalledWith(
        `${GRAPHICAL_CONTAINERS_STORAGE_KEY}-${mepAuthenticationApi.userId()}`,
        component.bottomContainerConfig
      );
    });

    it('should handle panel minimization correctly', () => {
      //Arrange
      const localStorageService = TestBed.inject(LocalStorageService);
      const localStorageSpy = jest.spyOn(localStorageService, 'set');
      createComponent();

      // Act
      component.onDragEnd({ sizes: [component.canvasSplitSize, component.BOTTOM_PANEL_MIN_SIZE] });

      // Assert
      expect(component.bottomContainerConfig.isContainerVisible).toBe(false);
      expect(component.isBottomPanelVisible()).toBe(false);
      expect(localStorageSpy).toHaveBeenCalled();
    });

    it('should refresh grid only for audit trail container with intermediate sizes', () => {
      // Arrange
      createComponent();
      component.activeContainer = TakeoffContainerType.AuditTrail;
      jest.clearAllMocks();

      // Act
      component.onDragEnd({ sizes: [500, 300] });

      // Assert
      expect(gridRefreshService.triggerGridRefreshWithoutDataReload).toHaveBeenCalledTimes(1);
    });

    it('should not refresh grid for minimized bottom panel', () => {
      // Arrange
      createComponent();
      component.activeContainer = TakeoffContainerType.AuditTrail;
      jest.clearAllMocks();

      // Act
      component.onDragEnd({ sizes: [800, component.BOTTOM_PANEL_MIN_SIZE] });

      // Assert
      expect(gridRefreshService.triggerGridRefreshWithoutDataReload).not.toHaveBeenCalled();
    });

    it('should limit bottom panel size to maxBottomPanelSize', () => {
      // Arrange
      createComponent();
      jest.clearAllMocks();
      Object.defineProperty(window, 'innerHeight', { value: MEDIUM_WINDOW_HEIGHT, writable: true });
      const maxSize = window.innerHeight - component.MIN_CANVAS_SIZE; // 900 - 180 = 720
      const oversizedPanel = maxSize + 100; // Try to set larger than max allowed

      // Act
      component.onDragEnd({ sizes: [100, oversizedPanel] });

      // Assert
      expect(component.bottomContainerConfig.size).toBe(maxSize);
    });
  });

  describe('Constructor initialization', () => {
    it('should set bottomContainerConfig with default values when localStorage has no stored value for bottomContainerConfig', () => {
      const localStorageService = TestBed.inject(LocalStorageService);
      jest.spyOn(localStorageService, 'get').mockReturnValue(null);
      const localStorageSpy = jest.spyOn(localStorageService, 'set');
      createComponent();

      expect(component.bottomContainerConfig).toEqual({
        isContainerVisible: true,
        size: component.DEFAULT_BOTTOM_PANEL_SIZE,
      });
      expect(localStorageSpy).toHaveBeenCalled();
    });

    it('should set bottomContainerConfig from localStorage when localStorage has value for bottomContainerConfig', () => {
      const localStorageService = TestBed.inject(LocalStorageService);
      jest.spyOn(localStorageService, 'get').mockReturnValue({
        isContainerVisible: true,
        size: 250,
      });
      const localStorageSpy = jest.spyOn(localStorageService, 'set');
      createComponent();

      expect(component.bottomContainerConfig).toEqual({
        isContainerVisible: true,
        size: 250,
      });
      expect(localStorageSpy).toHaveBeenCalled();
    });

    it('should setup window resize listener in constructor', () => {
      const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
      createComponent();
      expect(addEventListenerSpy).toHaveBeenCalledWith('resize', expect.any(Function));
    });

    it('should not trigger collapse/expand when isBottomPanelVisible is undefined', () => {
      createComponent();

      component.isBottomPanelVisible.set(undefined);

      expect(component.canvasSplitSize).not.toBeUndefined();
      expect(component.bottomPanelSplitSize).not.toBeUndefined();
      expect(component.bottomContainerConfig.isContainerVisible).toBeTruthy();
    });

    it('should trigger collapseBottomPanel when isBottomPanelVisible is false', () => {
      const localStorageService = TestBed.inject(LocalStorageService);
      const localStorageSpy = jest.spyOn(localStorageService, 'set');
      Object.defineProperty(window, 'innerHeight', { value: STANDARD_WINDOW_HEIGHT, writable: true });
      createComponent();

      component.isBottomPanelVisible.set(false);
      fixture.detectChanges();

      expect(component.canvasSplitSize).toEqual(window.innerHeight - component.BOTTOM_PANEL_MIN_SIZE);
      expect(component.bottomPanelSplitSize).toEqual(component.BOTTOM_PANEL_MIN_SIZE);
      expect(component.bottomContainerConfig.isContainerVisible).toBeFalsy();
      expect(localStorageSpy).toHaveBeenCalled();
    });

    it('should trigger expandBottomPanel when isBottomPanelVisible is true', () => {
      const localStorageService = TestBed.inject(LocalStorageService);
      const localStorageSpy = jest.spyOn(localStorageService, 'set');
      Object.defineProperty(window, 'innerHeight', { value: STANDARD_WINDOW_HEIGHT, writable: true });
      createComponent();

      component.isBottomPanelVisible.set(true);
      fixture.detectChanges();

      expect(component.bottomPanelSplitSize).toEqual(component.DEFAULT_BOTTOM_PANEL_SIZE);
      expect(component.bottomContainerConfig.isContainerVisible).toBeTruthy();
      expect(component.isSplitDisabled).toBeFalsy();
      expect(component.isBottomPanelOpen).toBeTruthy();
      expect(localStorageSpy).toHaveBeenCalled();
    });
    describe('effect for merge and split mode', () => {
      it('should close and disable bottom panel when merge mode is active', () => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'mergeMode').mockReturnValue(true);
        jest.spyOn(sharedGraphicalTakeoffApi, 'splitMode').mockReturnValue(false);

        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        jest.spyOn(component, 'closeAndDisableBottomPanel');
        jest.spyOn(component, 'openAndEnableBottomPanel');
        fixture.detectChanges();

        expect(component.closeAndDisableBottomPanel).toHaveBeenCalled();
        expect(component.openAndEnableBottomPanel).not.toHaveBeenCalled();
      });

      it('should close and disable bottom panel when split mode is active', () => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'mergeMode').mockReturnValue(false);
        jest.spyOn(sharedGraphicalTakeoffApi, 'splitMode').mockReturnValue(true);

        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        jest.spyOn(component, 'closeAndDisableBottomPanel');
        jest.spyOn(component, 'openAndEnableBottomPanel');
        fixture.detectChanges();

        expect(component.closeAndDisableBottomPanel).toHaveBeenCalled();
        expect(component.openAndEnableBottomPanel).not.toHaveBeenCalled();
      });
      it('should open and enable bottom panel when neither merge nor split mode is active', () => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'mergeMode').mockReturnValue(false);
        jest.spyOn(sharedGraphicalTakeoffApi, 'splitMode').mockReturnValue(false);

        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        jest.spyOn(component, 'closeAndDisableBottomPanel');
        jest.spyOn(component, 'openAndEnableBottomPanel');
        fixture.detectChanges();

        expect(component.closeAndDisableBottomPanel).not.toHaveBeenCalled();
        expect(component.openAndEnableBottomPanel).toHaveBeenCalled();
      });
    });
  });

  describe('Panel expansion and collapse', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      Object.defineProperty(window, 'innerHeight', { value: STANDARD_WINDOW_HEIGHT, writable: true });
      fixture.detectChanges();
    });

    it('should properly collapse the bottom panel', () => {
      // Arrange
      const localStorageService = TestBed.inject(LocalStorageService);
      const localStorageSpy = jest.spyOn(localStorageService, 'set');

      // Act
      component['collapseBottomPanel']();

      // Assert
      expect(component.canvasSplitSize).toEqual(window.innerHeight - component.BOTTOM_PANEL_MIN_SIZE);
      expect(component.bottomPanelSplitSize).toEqual(component.BOTTOM_PANEL_MIN_SIZE);
      expect(component.bottomContainerConfig.isContainerVisible).toBeFalsy();
      expect(localStorageSpy).toHaveBeenCalled();
    });

    it('should properly expand the bottom panel', () => {
      // Arrange
      const localStorageService = TestBed.inject(LocalStorageService);
      const localStorageSpy = jest.spyOn(localStorageService, 'set');
      component.bottomContainerConfig.size = 300;

      // Act
      component['expandBottomPanel']();

      // Assert
      expect(component.canvasSplitSize).toEqual(window.innerHeight - component.BREADCRUMB_HEIGHT - 300);
      expect(component.bottomPanelSplitSize).toEqual(300);
      expect(component.bottomContainerConfig.isContainerVisible).toBeTruthy();
      expect(localStorageSpy).toHaveBeenCalled();
    });

    it('should apply the latest split size from configuration', () => {
      // Arrange
      component.bottomContainerConfig.size = 250;

      // Act
      component['applyLatestSplitSize']();

      // Assert
      expect(component.canvasSplitSize).toEqual(window.innerHeight - component.BREADCRUMB_HEIGHT - 250);
      expect(component.bottomPanelSplitSize).toEqual(250);
    });

    it('should use default bottom panel size when no size is configured', () => {
      // Arrange
      component.bottomContainerConfig.size = undefined;

      // Act
      component['applyLatestSplitSize']();

      // Assert
      expect(component.canvasSplitSize).toEqual(
        window.innerHeight - component.BREADCRUMB_HEIGHT - component.DEFAULT_BOTTOM_PANEL_SIZE
      );
      expect(component.bottomPanelSplitSize).toEqual(component.DEFAULT_BOTTOM_PANEL_SIZE);
    });

    it('should limit panel size to max allowed size', () => {
      // Arrange
      const OVERSIZED_PANEL_EXTRA = 100;
      const maxSize = STANDARD_WINDOW_HEIGHT - component.MIN_CANVAS_SIZE;
      component.bottomContainerConfig.size = maxSize + OVERSIZED_PANEL_EXTRA; // Set size over the maximum

      // Act
      component['applyLatestSplitSize']();

      // Assert
      expect(component.bottomPanelSplitSize).toEqual(maxSize);
      expect(component.bottomContainerConfig.size).toEqual(maxSize);
    });
  });

  describe('Window Resize Handling', () => {
    beforeEach(() => {
      createComponent();
      jest.spyOn(component as any, 'handleWindowResize');
      jest.spyOn(component as any, 'applyLatestSplitSize');
    });

    it('should add window resize event listener on init', () => {
      const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
      createComponent();
      expect(addEventListenerSpy).toHaveBeenCalledWith('resize', expect.any(Function));
    });

    it('should remove window resize event listener on destroy', () => {
      const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');
      createComponent();
      component.ngOnDestroy();
      expect(removeEventListenerSpy).toHaveBeenCalledWith('resize', expect.any(Function));
    });

    it('should call applyLatestSplitSize when window is resized and bottom panel is open', () => {
      // Arrange
      component.isBottomPanelOpen = true;
      component.bottomContainerConfig.isContainerVisible = true;

      // Act
      component['handleWindowResize']();

      // Assert
      expect(component['applyLatestSplitSize']).toHaveBeenCalled();
    });

    it('should not call applyLatestSplitSize when window is resized but bottom panel is closed', () => {
      // Arrange
      component.isBottomPanelOpen = false;
      component.bottomContainerConfig.isContainerVisible = true;

      // Act
      component['handleWindowResize']();

      // Assert
      expect(component['applyLatestSplitSize']).not.toHaveBeenCalled();
    });

    it('should not call applyLatestSplitSize when window is resized but panel is not visible', () => {
      // Arrange
      component.isBottomPanelOpen = true;
      component.bottomContainerConfig.isContainerVisible = false;

      // Act
      component['handleWindowResize']();

      // Assert
      expect(component['applyLatestSplitSize']).not.toHaveBeenCalled();
    });
  });

  describe('maxBottomPanelSize', () => {
    it('should calculate maxBottomPanelSize correctly based on window height', () => {
      // Arrange
      createComponent();
      Object.defineProperty(window, 'innerHeight', { value: LARGE_WINDOW_HEIGHT, writable: true });

      // Act & Assert
      expect(component.maxBottomPanelSize).toBe(LARGE_WINDOW_HEIGHT - component.MIN_CANVAS_SIZE);

      Object.defineProperty(window, 'innerHeight', { value: MEDIUM_WINDOW_HEIGHT, writable: true });
      expect(component.maxBottomPanelSize).toBe(MEDIUM_WINDOW_HEIGHT - component.MIN_CANVAS_SIZE);
    });
  });

  describe('handleMultiPageRunToolActivation', () => {
    it('should collapse the bottom panel when a multi page run is in progress', () => {
      const multiPageRunSubject = new Subject<any>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo$', 'get').mockReturnValue(multiPageRunSubject);
      jest.spyOn(sharedGraphicalTakeoffApi, 'isMultiPageRunInProgress').mockReturnValue(true);

      createComponent();
      jest.spyOn(component as any, 'collapseBottomPanel');
      component.isBottomPanelVisible.set(true);

      (component as any).handleMultiPageRunToolActivation();

      multiPageRunSubject.next({ addToGroupId: 'some-group-id' });

      expect((component as any).collapseBottomPanel).toHaveBeenCalled();
      expect(component.isBottomPanelVisible()).toBe(false);
    });

    it('should not collapse the bottom panel when a multi page run is in progress', () => {
      const multiPageRunSubject = new Subject<any>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo$', 'get').mockReturnValue(multiPageRunSubject);
      jest.spyOn(sharedGraphicalTakeoffApi, 'isMultiPageRunInProgress').mockReturnValue(false);

      createComponent();
      jest.spyOn(component as any, 'collapseBottomPanel');
      component.isBottomPanelVisible.set(true);

      (component as any).handleMultiPageRunToolActivation();

      multiPageRunSubject.next({ addToGroupId: 'some-group-id' });

      expect((component as any).collapseBottomPanel).not.toHaveBeenCalled();
      expect(component.isBottomPanelVisible()).toBe(true);
    });
  });
});
