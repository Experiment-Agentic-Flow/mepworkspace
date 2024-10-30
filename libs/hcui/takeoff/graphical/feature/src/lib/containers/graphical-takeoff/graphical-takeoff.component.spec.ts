import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NavigationStart, Router, UrlTree } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff, TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  CrudOperation,
  DescriptionByTakeoffIds,
  DrawingCompareConfig,
  SnackbarNames,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor, Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { AutoRenameApi } from '@hcworkspace/shared/estimating/auto-rename/api';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { NOT_SET_SCALE_ID } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { MainGraphicalTakeoffComponent } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { NextTakeoff, SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  DrawingCanvasSnackbarService,
  LinkedViewService,
  ToolsProvider,
} from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import {
  CANVAS_CALLBACK_NAME,
  CanvasCommand,
  COMMAND,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SnackbarComponent, SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TakeoffAutomaticFittingService } from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffContainerComponent, TakeoffReplaceItemComponent } from '@hcworkspace/takeoff/estimate/feature';
import { EstimateLineItem, TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { GraphicalTakeoffFacade, StateService } from '@hcworkspace/takeoff/graphical/data-access';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, firstValueFrom, of, Subject } from 'rxjs';
import { GraphicalTakeoffComponent } from './graphical-takeoff.component';
// import JestHelper from '../../../../test/annotations/jest-helper';

export default class JestHelper {
  static spyOnAllFunctions(service: any) {
    const methods = Object.getOwnPropertyNames(Object.getPrototypeOf(service));

    methods.forEach((method) => {
      if (typeof service[method] === 'function') {
        jest.spyOn(service, method);
      }
    });
  }
}

describe('GraphicalTakeoffComponent', () => {
  let component: GraphicalTakeoffComponent;
  let fixture: ComponentFixture<GraphicalTakeoffComponent>;
  let takeoffAutomaticFittingService: TakeoffAutomaticFittingService;

  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let annotationsFacade: AnnotationsFacade;
  let autocountFacade: AutocountFacade;
  let linkedViewService: LinkedViewService;
  let canvasManager: CanvasManager;
  let customItemsTakeoffFacade: CustomItemsTakeoffFacade;
  let drawingCanvasSnackbarService: DrawingCanvasSnackbarService;
  let graphicalTakeoffFacade: GraphicalTakeoffFacade;
  let router: Router;
  let stateService: StateService;
  let toolsProvider: ToolsProvider;
  let takeoffPanelFacade: TakeoffPanelFacade;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let takeoffOrchestratorApi: TakeoffOrchestratorApi;
  let annotationsApi: AnnotationsApi;

  const takeoffSubject = new Subject<ActiveTakeoff>();
  const measureTypeChangedSubject = new Subject<{ measureType: ItemMeasureType }>();
  const takeoffFinishedSubject = new Subject<void>();
  const takeoffQtyClearedSubject = new Subject<void>();
  const routerEventsSubject = new Subject<any>();
  const isCanvasDetachedSubject = new Subject<boolean>();
  const isCanvasDetachableSubject = new Subject<boolean>();
  const linkAnnotationSubject = new Subject<{
    selectedLineItemId: string;
    itemDescription: string;
    lineItemType: AnnotationGroupType;
  }>();

  beforeEach(async () => {
    const navigationFacade = MockService(NavigationFacade);
    const localStorageService = MockService(LocalStorageService);
    const toastService = MockService(MepToastService);
    const coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      activeTakeoff$: takeoffSubject.asObservable(),
      takeoffStarted$: takeoffSubject.asObservable(),
      measureTypeChanged$: measureTypeChangedSubject.asObservable(),
      takeoffQuantityCleared$: takeoffQtyClearedSubject.asObservable(),
      takeoffFinished$: takeoffFinishedSubject.asObservable(),
    });

    stateService = MockService(StateService, {
      currentAnnotation$: of({ id: '12345' } as AnnotationGroup),
      featureAutomaticFittings$: of(false),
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
      isPrimaryDrawingDetachable$: isCanvasDetachableSubject.asObservable(),
      isLineItemReplaced$: of(false),
      updateDescriptionsByTakeoffIds: () => {},
      updateScale: () => {},
      linkAnnotation$: linkAnnotationSubject.asObservable(),
    });
    stateService.isPrimaryDrawingDetached$ = new BehaviorSubject<boolean>(false);
    stateService.isPrimaryDrawingDetachable$ = new BehaviorSubject<boolean>(false);
    graphicalTakeoffFacade = MockService(GraphicalTakeoffFacade);
    graphicalTakeoffFacade.saveAnnotationsSuccess$ = new BehaviorSubject<boolean>(false);
    JestHelper.spyOnAllFunctions(graphicalTakeoffFacade);

    takeoffPanelFacade = MockService(TakeoffPanelFacade, {
      isTakeoffPanelOpen$: of(false),
    });
    JestHelper.spyOnAllFunctions(takeoffPanelFacade);

    drawingCanvasSnackbarService = MockService(DrawingCanvasSnackbarService);
    JestHelper.spyOnAllFunctions(drawingCanvasSnackbarService);

    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor, {
      getGroupQuantities() {
        return <Quantities>{};
      },
    });
    JestHelper.spyOnAllFunctions(annotationQuantityProcessor);
    jest.spyOn(annotationQuantityProcessor, 'getGroupQuantities').mockReturnValue(<any>{});

    canvasManager = MockService(CanvasManager);
    JestHelper.spyOnAllFunctions(canvasManager);

    annotationsFacade = MockService(AnnotationsFacade);
    JestHelper.spyOnAllFunctions(annotationsFacade);

    autocountFacade = MockService(AutocountFacade, {
      activeContextRequiresCanvas$: of(false),
    });
    JestHelper.spyOnAllFunctions(autocountFacade);

    linkedViewService = MockService(LinkedViewService, {
      linkingProgress$: EMPTY,
    });
    JestHelper.spyOnAllFunctions(linkedViewService);

    toolsProvider = MockService(ToolsProvider, {
      get manualCountTakeoffAnnotation(): CanvasCommand {
        return {
          id: 'manualCountTakeoff',
          type: TOOL_TYPE.annotation,
          category: TOOL_CATEGORY.annotations,
          command: COMMAND.drawAnnotation,
          executeImmediately: true,
          name: 'manualCountTakeoff',
          tool: {
            name: AnnotationGroupType.manualCountTakeoff,
            isAddition: false,
            groupId: '',
            takeoffId: null,
          },
          svgIcon: '',
          enabled: true,
          active: false,
          hotkey: KEY_BINDING_ACTION.count,
        };
      },
      get lengthTakeoffAnnotation(): CanvasCommand {
        return {
          id: 'canvasToolLength',
          type: TOOL_TYPE.annotation,
          command: COMMAND.drawAnnotation,
          category: TOOL_CATEGORY.annotations,
          executeImmediately: true,
          name: '',
          tool: {
            name: AnnotationGroupType.lengthTakeoff,
            isAddition: false,
            groupId: '',
            takeoffId: null,
            hoverCursor: 'default',
          },
          svgIcon: '',
          enabled: true,
          active: false,
          hotkey: KEY_BINDING_ACTION.length,
        };
      },
    });

    customItemsTakeoffFacade = MockService(CustomItemsTakeoffFacade);

    takeoffAutomaticFittingService = MockService(TakeoffAutomaticFittingService);
    JestHelper.spyOnAllFunctions(takeoffAutomaticFittingService);

    const autoRenameApi = MockService(AutoRenameApi, {
      isAutoRenameSnapshotPanelOpen$: EMPTY,
    });

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get nextTakeoff() {
        return undefined;
      },
      get nextTakeoff$() {
        return of(undefined);
      },
      clearNextTakeoff: jest.fn(() => 'clearNextTakeoff'),
      setNextTakeoff: jest.fn(() => 'setNextTakeoff'),
    });

    takeoffOrchestratorApi = MockService(TakeoffOrchestratorApi, {
      createTakeoffHubConnection() {},
      disconnectTakeoffHub() {},
    });
    JestHelper.spyOnAllFunctions(takeoffOrchestratorApi);

    annotationsApi = MockService(AnnotationsApi, {
      deleteLinkedGroupConfirmed$: new BehaviorSubject(null as AnnotationGroup),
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
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AutocountFacade, useValue: autocountFacade },
        { provide: LinkedViewService, useValue: linkedViewService },
        { provide: ToolsProvider, useValue: toolsProvider },
        { provide: AutoRenameApi, useValue: autoRenameApi },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
        { provide: CustomItemsTakeoffFacade, useValue: customItemsTakeoffFacade },
        { provide: DrawingCanvasSnackbarService, useValue: drawingCanvasSnackbarService },
        { provide: GraphicalTakeoffFacade, useValue: graphicalTakeoffFacade },
        { provide: LocalStorageService, useValue: localStorageService },
        { provide: MepToastService, useValue: toastService },
        { provide: NavigationFacade, useValue: navigationFacade },
        { provide: StateService, useValue: stateService },
        { provide: TakeoffAutomaticFittingService, useValue: takeoffAutomaticFittingService },
        { provide: TakeoffPanelFacade, useValue: takeoffPanelFacade },
        { provide: ToolsProvider, useValue: toolsProvider },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: TakeoffOrchestratorApi, useValue: takeoffOrchestratorApi },
        { provide: AnnotationsApi, useValue: annotationsApi },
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

      expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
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

        const expectedTakeoffTool = {
          ...toolsProvider.lengthTakeoffAnnotation,
          tool: { ...toolsProvider.lengthTakeoffAnnotation.tool, itemDescription: undefined },
        };
        expect(canvasManager.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, '12345');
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

        const expectedTakeoffTool = {
          ...toolsProvider.manualCountTakeoffAnnotation,
          tool: { ...toolsProvider.manualCountTakeoffAnnotation.tool, itemDescription: undefined },
        };
        expect(canvasManager.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, '12345');
        expect(takeoffAutomaticFittingService.clearSolutions).toHaveBeenCalled();
      }));
    });

    describe('takeoffStarted$', () => {
      let fixture: ComponentFixture<GraphicalTakeoffComponent>;
      let component: GraphicalTakeoffComponent;
      let takeoffStartedSubject = new Subject<ActiveTakeoff>();

      beforeEach(() => {
        stateService.userId$ = of('user123');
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
          stateService.featureAutomaticFittings$ = of(true);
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

        const expectedTakeoffTool = {
          ...toolsProvider.manualCountTakeoffAnnotation,
          tool: { ...toolsProvider.manualCountTakeoffAnnotation.tool, itemDescription: 'test description' },
        };
        expect(canvasManager.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, 'test-takeoff-id');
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
        expect(canvasManager.setTakeoffTool).not.toHaveBeenCalled();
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

        expect(canvasManager.setTakeoffTool).not.toHaveBeenCalled();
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

        expect(canvasManager.setTakeoffTool).not.toHaveBeenCalled();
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
        expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
        expect(takeoffAutomaticFittingService.finalizeFittingGeneration).toHaveBeenCalled();
      });
    });

    describe('Count Annotation Drawn', () => {
      it('should set annotation quantities if they exist or are set to null', () => {
        const quantitySubject = new BehaviorSubject<Quantities>(undefined);
        stateService.currentAnnotation$ = of({ id: 'annotation-group-A' } as AnnotationGroup);
        stateService.currentAnnotationLinkedQty$ = quantitySubject.asObservable();

        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const updateCountSpy =jest.spyOn(coreTakeoffFacade, 'updateTakeoffCount');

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
        const updateCountSpy =jest.spyOn(coreTakeoffFacade, 'updateTakeoffCount');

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
        const updateLengthSpy =jest.spyOn(coreTakeoffFacade, 'updateTakeoffLength');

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
  });

  describe('handleDrawingChanged', () => {
    it('should set activeDrawing', () => {
      const drawing = {
        id: 'id',
        isDigitalDrawing: false,
        name: 'name',
      } as Drawing;
      stateService.selectedDrawing$ = of(drawing);
      linkedViewService.linkingProgress$ = new BehaviorSubject(LinkedViewStep.notStarted);

      createComponent();

      expect(component.activeDrawing).toEqual(drawing);
    });

    it('should set isScaleSet on true if the drawing has a scale', () => {
      const drawing = {
        id: 'id',
        isDigitalDrawing: false,
        name: 'name',
        scaleId: 'scaleId',
      } as Drawing;
      stateService.selectedDrawing$ = of(drawing);
      linkedViewService.linkingProgress$ = new BehaviorSubject(LinkedViewStep.notStarted);

      createComponent();

      expect(component.isScaleSet).toEqual(true);
    });

    [null, undefined, NOT_SET_SCALE_ID, ''].forEach((testCase) => {
      it(`should set isScaleSet on false if the drawing doesn't have a scale`, () => {
        const selectedDrawingSubject = new BehaviorSubject<Drawing>({
          scaleId: 'scaleId',
          isDigitalDrawing: true,
        } as Drawing);
        stateService.selectedDrawing$ = selectedDrawingSubject;
        linkedViewService.linkingProgress$ = new BehaviorSubject(LinkedViewStep.notStarted);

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
      stateService.selectedDrawing$ = of(drawing);
      linkedViewService.linkingProgress$ = new BehaviorSubject(LinkedViewStep.notStarted);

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
      stateService.selectedDrawing$ = of(drawing);

      createComponent();

      expect(takeoffPanelFacade.takeoffPanelCancelled).not.toHaveBeenCalled();
    });

    it('should close the bottom panel for drawing without scale', () => {
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({} as Drawing);
      stateService.selectedDrawing$ = selectedDrawingSubject;
      linkedViewService.linkingProgress$ = new BehaviorSubject(LinkedViewStep.notStarted);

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
    ].forEach((testCase) => {
      it(`should ${testCase.expectedResult ? 'open and enable' : 'close and disable'} the bottom panel when is scale is set is ${!!testCase.scaleId} 
        and is digital drawing is ${testCase.isDigitalDrawing} and linkingProgress is ${testCase.linkingProgress}`, () => {
        const selectedDrawingSubject = new BehaviorSubject<Drawing>({} as Drawing);
        stateService.selectedDrawing$ = selectedDrawingSubject;
        linkedViewService.linkingProgress$ = new BehaviorSubject(testCase.linkingProgress);

        createComponent();
        jest.spyOn(component, 'openAndEnableBottomPanel').mockReturnValue()
        jest.spyOn(component, 'closeAndDisableBottomPanel').mockReturnValue()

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

  describe('onCanvasCallback', () => {
    describe('on saveLinkedAnnotationGroupsCallBack', () => {
      it('happy', () => {
        // ARRANGE
        const linkedGroupToSave1 = {
          id: 'linked-group-to-save-id-1',
          estimateLineItemId: 'takeoff-to-save-id-1',
          estimateId: 'estimate-id',
        } as AnnotationGroup;
        const linkedGroupToDelete1 = {
          id: 'linked-group-to-delete-id-1',
          estimateLineItemId: 'takeoff-to-delete-id-1',
          estimateId: 'estimate-id',
        } as AnnotationGroup;
        const linkedGroupToSave2 = {
          id: 'linked-group-to-save-id-2',
          estimateLineItemId: 'takeoff-to-save-id-2',
          estimateId: 'estimate-id',
        } as AnnotationGroup;
        const linkedGroupToDelete2 = {
          id: 'linked-group-to-delete-id-2',
          estimateLineItemId: 'takeoff-to-delete-id-2',
          estimateId: 'estimate-id',
        } as AnnotationGroup;
        const unlinkedGroupToSave = {
          id: 'unlinked-group-to-save-id-1',
          estimateLineItemId: undefined,
          estimateId: 'estimate-id',
        } as AnnotationGroup;
        const unlinkedGroupToDelete = {
          id: 'unlinked-group-to-delete-id-1',
          estimateLineItemId: undefined,
          estimateId: 'estimate-id',
        } as AnnotationGroup;

        jest.spyOn(annotationQuantityProcessor, 'getGroupQuantities').mockImplementation(
          (group: AnnotationGroup): Quantities => {
            switch (group) {
              case linkedGroupToSave1: {
                return {
                  countedCount: 1001,
                  countedLength: 1002,
                } as Quantities;
              }
              case linkedGroupToSave2: {
                return {
                  countedCount: 2001,
                  countedLength: 2002,
                } as Quantities;
              }
            }
          }
        );
        jest.spyOn(stateService, 'startDeleteTakeoff');

        const data = [
          {
            annotationGroup: linkedGroupToSave1,
            crudOperation: CrudOperation.save,
          },
          {
            annotationGroup: unlinkedGroupToSave,
            crudOperation: CrudOperation.save,
          },
          {
            annotationGroup: linkedGroupToDelete1,
            crudOperation: CrudOperation.delete,
          },
          {
            annotationGroup: unlinkedGroupToDelete,
            crudOperation: CrudOperation.delete,
          },
          {
            annotationGroup: linkedGroupToSave2,
            crudOperation: CrudOperation.save,
          },
          {
            annotationGroup: linkedGroupToDelete2,
            crudOperation: CrudOperation.delete,
          },
        ] as AnnotationGroupSaveObject[];

        // ACT
        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        component.onCanvasCallback({
          name: CANVAS_CALLBACK_NAME.saveLinkedAnnotationGroupsCallBack,
          data,
        });

        // ASSERT
        expect(graphicalTakeoffFacade.updateLineItemByChangingAnnotationGroup).toHaveBeenCalledTimes(2);
        expect(graphicalTakeoffFacade.updateLineItemByChangingAnnotationGroup).toHaveBeenCalledWith([], {
          annotationGroup: linkedGroupToSave1,
          countedCount: 1001,
          countedLength: 1002,
        });
        expect(graphicalTakeoffFacade.updateLineItemByChangingAnnotationGroup).toHaveBeenCalledWith([], {
          annotationGroup: linkedGroupToSave2,
          countedCount: 2001,
          countedLength: 2002,
        });

        expect(stateService.startDeleteTakeoff).toHaveBeenCalledTimes(2);
        expect(stateService.startDeleteTakeoff).toHaveBeenCalledWith({
          estimateLineItemId: 'takeoff-to-delete-id-1',
          annotationGroupId: 'linked-group-to-delete-id-1',
          estimateId: 'estimate-id',
        });
        expect(stateService.startDeleteTakeoff).toHaveBeenCalledWith({
          estimateLineItemId: 'takeoff-to-delete-id-2',
          annotationGroupId: 'linked-group-to-delete-id-2',
          estimateId: 'estimate-id',
        });

        expect(annotationsFacade.saveAnnotationGroups).toHaveBeenCalledWith([
          {
            annotationGroup: unlinkedGroupToSave,
            crudOperation: CrudOperation.save,
          },
          {
            annotationGroup: unlinkedGroupToDelete,
            crudOperation: CrudOperation.delete,
          },
        ] as AnnotationGroupSaveObject[]);
      });
    });
  });

  describe('closeAndDisableBottomPanel', () => {
    let splitComponent: SplitComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.isBottomPanelOpen = false;
      splitComponent = fixture.debugElement.query(By.directive(SplitComponent)).injector.get(SplitComponent);
    });
    it('should close the bottom panel and set isSplitDisabled to true if the split area and split component are truthy ', () => {
      fixture.detectChanges();
      component.isSplitDisabled = false;

      component.closeAndDisableBottomPanel();

      expect(component.isSplitDisabled).toEqual(true);
    });

    it('should not set isSplitDisabled if the split area is falsy', () => {
      fixture.detectChanges();
      component.splitArea = undefined;
      component.isSplitDisabled = false;

      component.closeAndDisableBottomPanel();

      expect(component.isSplitDisabled).toEqual(false);
      expect(component.splitComponent).toBeTruthy();
    });

    it('should not set isSplitDisabled if the split component is falsy', () => {
      fixture.detectChanges();
      component.splitComponent = undefined;
      component.isSplitDisabled = false;

      component.closeAndDisableBottomPanel();

      expect(component.isSplitDisabled).toEqual(false);
      expect(component.splitArea).toBeTruthy();
    });
  });

  describe('setActiveBottomPanel', () => {
    let splitComponent: SplitComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.isBottomPanelOpen = false;
      splitComponent = fixture.debugElement.query(By.directive(SplitComponent)).injector.get(SplitComponent);
    });

    it('should show library takeoff on bottom panel when libary tab option clicked', () => {
      component.setActiveBottomPanel(TakeoffBottomPanelType.Library);
      fixture.detectChanges();

      expect(component.takeoffContainer.isPanelOpen).toBeTruthy();
      expect(component.takeoffContainer.activePanel).toEqual(TakeoffBottomPanelType.Library);
      expect(splitComponent.unit).toBe('percent');
      expect(component.splitArea.first.size).toEqual(component.defaultCanvasSplit);
      expect(component.splitArea.last.size).toEqual(component.defaultBottomPanelSplit);
      expect(component.isSplitDisabled).toBeFalsy();
    });

    it('should show favorites takeoff on bottom panel when favorites tab option clicked', () => {
      component.setActiveBottomPanel(TakeoffBottomPanelType.Favorites);
      fixture.detectChanges();

      expect(component.takeoffContainer.isPanelOpen).toBeTruthy();
      expect(component.takeoffContainer.activePanel).toEqual(TakeoffBottomPanelType.Favorites);
      expect(splitComponent.unit).toBe('percent');
      expect(component.splitArea.first.size).toEqual(component.defaultCanvasSplit);
      expect(component.splitArea.last.size).toEqual(component.defaultBottomPanelSplit);
      expect(component.isSplitDisabled).toBeFalsy();
    });

    it('should show recommended takeoff on bottom panel when recommended items tab option clicked', () => {
      component.setActiveBottomPanel(TakeoffBottomPanelType.Recommended);
      fixture.detectChanges();

      expect(component.takeoffContainer.isPanelOpen).toBeTruthy();
      expect(component.takeoffContainer.activePanel).toEqual(TakeoffBottomPanelType.Recommended);
      expect(splitComponent.unit).toBe('percent');
      expect(component.splitArea.first.size).toEqual(component.defaultCanvasSplit);
      expect(component.splitArea.last.size).toEqual(component.defaultBottomPanelSplit);
      expect(component.isSplitDisabled).toBeFalsy();
    });

    it('should show custom items on bottom panel when custom item tab option clicked', () => {
      component.setActiveBottomPanel(TakeoffBottomPanelType.CustomItem);
      fixture.detectChanges();

      expect(component.takeoffContainer.isPanelOpen).toBeTruthy();
      expect(component.takeoffContainer.activePanel).toEqual(TakeoffBottomPanelType.CustomItem);
      expect(splitComponent.unit).toBe('percent');
      expect(component.splitArea.first.size).toEqual(component.defaultCanvasSplit);
      expect(component.splitArea.last.size).toEqual(component.defaultBottomPanelSplit);
      expect(component.isSplitDisabled).toBeFalsy();
    });

    it('should show edtimate assemblies on bottom panel when custom item tab option clicked', () => {
      component.setActiveBottomPanel(TakeoffBottomPanelType.EstimateAssemblies);
      fixture.detectChanges();

      expect(component.takeoffContainer.isPanelOpen).toBeTruthy();
      expect(component.takeoffContainer.activePanel).toEqual(TakeoffBottomPanelType.EstimateAssemblies);
      expect(splitComponent.unit).toBe('percent');
      expect(component.splitArea.first.size).toEqual(component.defaultCanvasSplit);
      expect(component.splitArea.last.size).toEqual(component.defaultBottomPanelSplit);
      expect(component.isSplitDisabled).toBeFalsy();
    });

    it('should show HVAC takeoff component on bottom panel when Ductwork tab is clicked', () => {
      component.setActiveBottomPanel(TakeoffBottomPanelType.HVAC);
      fixture.detectChanges();

      expect(component.takeoffContainer.isPanelOpen).toBeTruthy();
      expect(component.takeoffContainer.activePanel).toEqual(TakeoffBottomPanelType.HVAC);
      expect(splitComponent.unit).toBe('percent');
      expect(component.splitArea.first.size).toEqual(component.defaultCanvasSplit);
      expect(component.splitArea.last.size).toEqual(component.defaultBottomPanelSplit);
      expect(component.isSplitDisabled).toBeFalsy();
    });

    it('should show assembly takeoff component on bottom panel when Assemblies tab is clicked', () => {
      component.setActiveBottomPanel(TakeoffBottomPanelType.Assemblies);
      fixture.detectChanges();

      expect(component.takeoffContainer.isPanelOpen).toBeTruthy();
      expect(component.takeoffContainer.activePanel).toEqual(TakeoffBottomPanelType.Assemblies);
      expect(splitComponent.unit).toBe('percent');
      expect(component.splitArea.first.size).toEqual(component.defaultCanvasSplit);
      expect(component.splitArea.last.size).toEqual(component.defaultBottomPanelSplit);
      expect(component.isSplitDisabled).toBeFalsy();
    });

    it('should close bottom panel when same tab option clicked', () => {
      component.isBottomPanelOpen = true;
      component.activeBottomPanel = TakeoffBottomPanelType.AuditTrail;
      fixture.detectChanges();

      component.setActiveBottomPanel(TakeoffBottomPanelType.AuditTrail);
      fixture.detectChanges();

      expect(component.takeoffContainer.isPanelOpen).toBeFalsy();
      expect(component.takeoffContainer.activePanel).toBeUndefined();
      expect(splitComponent.unit).toBe('pixel');
      expect(component.splitArea.last.size).toEqual(component.defaultCollapsedBottomPanelSplitPixel);
      expect(component.isSplitDisabled).toBeTruthy();
    });
  });

  describe('openAndEnableBottomPanel', () => {
    [
      { panelType: TakeoffBottomPanelType.AuditTrail, toolbarOption: ToolbarOptions.AuditTrail },
      { panelType: TakeoffBottomPanelType.Library, toolbarOption: ToolbarOptions.Search },
      { panelType: TakeoffBottomPanelType.Favorites, toolbarOption: ToolbarOptions.Favorites },
      { panelType: TakeoffBottomPanelType.CustomItem, toolbarOption: ToolbarOptions.CustomItem },
      { panelType: TakeoffBottomPanelType.EstimateAssemblies, toolbarOption: ToolbarOptions.EstimateAssemblies },
      { panelType: TakeoffBottomPanelType.Recommended, toolbarOption: ToolbarOptions.Recommended },
    ].forEach(({ panelType, toolbarOption }) => {
      it('should set the activeBottomPanel correctly when calling openAndEnableBottomPanel', () => {
        createComponent();
        component.takeoffContainer.activeToolbarItem = undefined;
        component.activeBottomPanel = panelType;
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

  describe('Slider size', () => {
    it('should set when loading the component the default sizes for the canvas and bottom panel when there is no locally stored a split size', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.splitArea.first.size).toEqual(component.defaultCanvasSplit);
      expect(component.splitArea.last.size).toEqual(component.defaultBottomPanelSplit);
    });

    it('should set when loading the component the new calculated sizes for the canvas and bottom panel based on the locally stored split size', () => {
      const localStorageService = TestBed.inject(LocalStorageService);
      jest.spyOn(localStorageService, 'get').mockReturnValue(50);
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.splitArea.first.size).toEqual(50);
      expect(component.splitArea.last.size).toEqual(50);
    });
  });

  describe('Slider drag', () => {
    it('should store the bottom panel size in local storage when dragging the slider', () => {
      const userId = 'userId1';
      stateService.userId$ = of(userId);
      const localStorageService = TestBed.inject(LocalStorageService);
      const localStorageSpy = jest.spyOn(localStorageService, 'set');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.onDragEnd({ sizes: [35, 65] });
      expect(localStorageSpy).toHaveBeenCalledTimes(1);
      expect(localStorageSpy).toHaveBeenCalledWith(`graphical-takeoff-slider-user-state-${userId}`, 65);
    });
  });

  describe('onScaleChanged', () => {
    let drawingCanvasBaseComponent: MainGraphicalTakeoffComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      jest.spyOn(stateService, 'updateScale');
      drawingCanvasBaseComponent = fixture.debugElement
        .query(By.directive(MainGraphicalTakeoffComponent))
        .injector.get(MainGraphicalTakeoffComponent);
    });

    it('should update estimate line items when canvas scale change', () => {
      drawingCanvasBaseComponent.scaleChanged.emit({ activeDrawing: { id: '1' }, scaleMultiplier: 2 });

      expect(stateService.updateScale).toHaveBeenCalledWith('1', 2);
    });

    it('should not update estimate line items when canvas scale change with scale multiplier is 1', () => {
      drawingCanvasBaseComponent.scaleChanged.emit({ scaleMultiplier: 1 });

      expect(stateService.updateScale).not.toHaveBeenCalled();
    });

    it('should not update estimate line items when canvas scale change with scale multiplier is infinity', () => {
      drawingCanvasBaseComponent.scaleChanged.emit({ scaleMultiplier: Infinity });

      expect(stateService.updateScale).not.toHaveBeenCalled();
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

      expect(component.openAndEnableBottomPanel).toHaveBeenCalledTimes(1);
    });
  });

  describe('onActivateDrawingCompareMode()', () => {
    it('should activate drawing compare mode, configure the drawings to use, hide the nav sidebar, and show the loading spinner', () => {
      const navigationFacade = TestBed.inject(NavigationFacade);
      jest.spyOn(navigationFacade, 'setIsSidebarShown');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      const drawingConfig = {
        originalDrawing: { id: 'abc123' },
        revisedDrawing: { id: 'def456' },
        realignMode: false,
      } as DrawingCompareConfig;

      jest.spyOn(component, 'onToggleSpinner');

      component.onActivateDrawingCompareMode(drawingConfig);

      expect(component.isDrawingCompareMode).toBe(true);
      expect(component.drawingCompareConfig).toEqual(drawingConfig);
      expect(component.drawingCompareConfig.realignMode).toBe(false);
      expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(false);
      expect(component.onToggleSpinner).toHaveBeenCalledWith(true);
    });

    it('should activate drawing compare mode and set realignMode to true', () => {
      const navigationFacade = TestBed.inject(NavigationFacade);
      jest.spyOn(navigationFacade, 'setIsSidebarShown');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      const drawingConfig = {
        originalDrawing: { id: 'abc123' },
        revisedDrawing: { id: 'def456' },
        realignMode: true,
      } as DrawingCompareConfig;

      jest.spyOn(component, 'onToggleSpinner');

      component.onActivateDrawingCompareMode(drawingConfig);

      expect(component.isDrawingCompareMode).toBe(true);
      expect(component.drawingCompareConfig).toEqual(drawingConfig);
      expect(component.drawingCompareConfig.realignMode).toBe(true);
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

      expect(component.isDrawingCompareMode).toBe(false);
      expect(component.drawingCompareConfig).toBeFalsy();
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

    const annotationDetails = {
      annotationGroup: {} as AnnotationGroup,
      countedCount: 3,
      countedLength: 5,
    };
    const mockEventData = {
      annotationGroup: annotationDetails.annotationGroup,
      countedCount: annotationDetails.countedCount,
      countedLength: annotationDetails.countedLength,
      idsToDelete: ['id1'],
    };
    const mepDrawingsCanvasBase = fixture.debugElement
      .query(By.directive(MainGraphicalTakeoffComponent))
      .injector.get(MainGraphicalTakeoffComponent);
    mepDrawingsCanvasBase.canvasLineItemAnnotationsUpdated.emit(mockEventData);

    expect(graphicalTakeoffFacade.updateLineItemByChangingAnnotationGroup).toHaveBeenCalledWith(
      mockEventData.idsToDelete,
      annotationDetails
    );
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

  describe('deleteLinkedGroupConfirmed$', () => {
    it('should call startDeleteTakeoff on stateService when deleteLinkedGroupConfirmed$ is emitted', () => {
      const annotationGroupToDelete = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;

      const deleteLinkedGroupConfirmed$ =
        annotationsApi.deleteLinkedGroupConfirmed$ as BehaviorSubject<AnnotationGroup>;

      jest.spyOn(stateService, 'startDeleteTakeoff');

      createComponent();

      deleteLinkedGroupConfirmed$.next(annotationGroupToDelete);

      expect(stateService.startDeleteTakeoff).toHaveBeenCalledTimes(1);
      expect(stateService.startDeleteTakeoff).toHaveBeenCalledWith({
        estimateLineItemId: annotationGroupToDelete.estimateLineItemId,
        annotationGroupId: annotationGroupToDelete.id,
        estimateId: annotationGroupToDelete.estimateId,
      });
    });
  });

  it('should call createTakeoffHubConnection with the selectedEstimateId and userId', () => {
    const selectedEstimateId = 'estimate112';
    const userId = 'userId1';
    stateService.selectedEstimateId$ = of(selectedEstimateId);
    stateService.userId$ = of(userId);
    jest.spyOn(takeoffOrchestratorApi, 'createTakeoffHubConnection');

    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    fixture.detectChanges();

    expect(takeoffOrchestratorApi.createTakeoffHubConnection).toHaveBeenCalledTimes(1);
    expect(takeoffOrchestratorApi.createTakeoffHubConnection).toHaveBeenCalledWith(selectedEstimateId, userId);
  });

  describe('onDestroy', () => {
    it('should call disconnectTakeoffHub with the selectedEstimateId and userId', () => {
      const selectedEstimateId = 'estimate112';
      const userId = 'userId1';
      stateService.selectedEstimateId$ = of(selectedEstimateId);
      stateService.userId$ = of(userId);
      jest.spyOn(takeoffOrchestratorApi, 'disconnectTakeoffHub');
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.ngOnDestroy();

      expect(takeoffOrchestratorApi.disconnectTakeoffHub).toHaveBeenCalledTimes(1);
      expect(takeoffOrchestratorApi.disconnectTakeoffHub).toHaveBeenCalledWith(selectedEstimateId, userId);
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
        linkSuccessResult: { success: true, estimateLineItemId: '', annotationGroupId: null, itemDescription: '' },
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

    it('should call clearNextTakeoff from activeCanvasService when linkSuccessResult$ ', () => {
      stateService.linkSuccessResult$ = of({
        success: true,
        estimateLineItemId: '',
        annotationGroupId: null,
        itemDescription: '',
      });

      createComponent();

      expect(sharedGraphicalTakeoffApi.clearNextTakeoff).toHaveBeenCalled();
    });

    it('should call linkLineItemAnnotation with correct count and length quantities when link button is clicked', () => {
      let groupQuantities: Quantities = {
        countedCount: 3,
        countedLength: 3.5,
      } as Quantities;
      const annotationQuantityProcessor = TestBed.inject(AnnotationQuantityProcessor);
      jest.spyOn(annotationQuantityProcessor, 'getGroupQuantities').mockReturnValue(groupQuantities);
      const selectedAnnotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        sourceName: 'recepticle',
      } as AnnotationGroup;
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.selectedLineItemId = 'estimateLineItemId';
      component.itemDescription = 'itemDescription';
      stateService.selectedAnnotationGroup$ = of(selectedAnnotationGroup);
      const linkLineItemAnnotationSpy = jest.spyOn(stateService, 'linkLineItemAnnotation');

      fixture.detectChanges();
      component.onAnnotationLinkBtnClicked();

      expect(linkLineItemAnnotationSpy).toHaveBeenCalledTimes(1);
      expect(linkLineItemAnnotationSpy).toHaveBeenCalledWith({
        estimateLineItemId: 'estimateLineItemId',
        annotationGroupId: selectedAnnotationGroup.id,
        estimateId: selectedAnnotationGroup.estimateId,
        count: groupQuantities.countedCount,
        length: groupQuantities.countedLength,
        itemDescription: 'itemDescription',
        annotationSourceName: 'recepticle',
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

      expect(canvasManager.resetAllAnnotationsSelectionBehavior).toHaveBeenCalledTimes(1);
    });

    it('should enable the canvas toolbar when linking to annotation is canceled', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isCanvasToolbarDisabled = true;
      fixture.detectChanges();

      component.onAnnotationLinkCancelled();

      expect(component.isCanvasToolbarDisabled).toBe(false);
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
        component.isDrawingCompareMode = false;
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
      component.isDrawingCompareMode = false;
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
      component.isDrawingCompareMode = false;
      fixture.detectChanges();
      const mepSnackbar = fixture.debugElement.query(By.directive(SnackbarComponent));

      expect(mepSnackbar).not.toBeNull();
    });

    [null, undefined].forEach((annotationLinkConfig) => {
      it(`should not be visible if annotationLinkConfig is ${annotationLinkConfig}`, () => {
        drawingCanvasSnackbarService.annotationLinkConfig = annotationLinkConfig;
        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        component.isDrawingCompareMode = false;
        const mepSnackbar = fixture.debugElement.query(By.directive(SnackbarComponent));
        fixture.detectChanges();

        expect(mepSnackbar).toBeNull();
      });
    });
  });

  it('should stop the spinner when isDeleteTakeoffSuccessfully$ is true', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const stateService = TestBed.inject(StateService);
    jest.spyOn(stateService,'deleteErrorInformation$', "get").mockReturnValue(of(undefined));
    jest.spyOn(stateService,'isDeleteTakeoffSuccessfully$', "get").mockReturnValue(of(true));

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
    jest.spyOn(stateService, 'deleteErrorInformation$', "get").mockReturnValue(of(undefined));
    jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', "get").mockReturnValue(of(false));


    const component = fixture.componentInstance;
    const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner');

    fixture.detectChanges();

    expect(onToggleSpinnerSpy).not.toHaveBeenCalled();
  });

  it('should stop the spinner when deleteErrorInformation$ is defined', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const stateService = TestBed.inject(StateService);
    jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', "get").mockReturnValue(of(undefined));
    jest.spyOn(stateService, 'deleteErrorInformation$', "get").mockReturnValue(of({ errorMessage: 'error on delete' }));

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
      jest.spyOn(stateService, 'isDeleteTakeoffSuccessfully$', "get").mockReturnValue(of(undefined));
      jest.spyOn(stateService, 'deleteErrorInformation$', "get").mockReturnValue(of(item.deleteErrorInformation));

      const component = fixture.componentInstance;
      const onToggleSpinnerSpy = jest.spyOn(component, 'onToggleSpinner');

      fixture.detectChanges();

      expect(onToggleSpinnerSpy).not.toHaveBeenCalled();
    });
  });

  describe('setDetailWhenIsLinkToEstimateStep()', () => {
    it('should not show annotation link snackbar when takeoff is not progress', () => {
      const nextTakeoffSubject = new Subject<NextTakeoff>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'nextTakeoff$', "get").mockReturnValue((nextTakeoffSubject.asObservable()));

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      nextTakeoffSubject.next(null);

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledTimes(1);
      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledWith(false);
    });

    it('should not show annotation link snackbar when takeoff is progress, but linking is not progress', () => {
      const nextTakeoffSubject = new Subject<NextTakeoff>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'nextTakeoff$', 'get').mockReturnValue(
        nextTakeoffSubject.asObservable()
      );

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      nextTakeoffSubject.next({
        takeoffId: 'takeoffId',
        isLinkToEstimatingStep: false,
      } as NextTakeoff);

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledTimes(1);
      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledWith(false);
    });

    it('should show annotation link snackbar when linking is in progress', () => {
      const nextTakeoffSubject = new Subject<NextTakeoff>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'nextTakeoff$', 'get').mockReturnValue(
        nextTakeoffSubject.asObservable()
      );

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      nextTakeoffSubject.next({
        takeoffId: 'takeoffId',
        isLinkToEstimatingStep: true,
      } as NextTakeoff);

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledWith(true);
    });

    it('should set disableBottomPanel$ and isCanvasToolbarDisabled with true when nextTakeoff is defined', () => {
      const nextTakeoffSubject = new Subject<NextTakeoff>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'nextTakeoff$', 'get').mockReturnValue(
        nextTakeoffSubject.asObservable()
      );

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      nextTakeoffSubject.next({
        takeoffId: 'takeoffId',
      } as NextTakeoff);

      const results = [];
      component.disableBottomPanel$.subscribe((result) => {
        results.push(result);
      });

      expect(component.isCanvasToolbarDisabled).toBe(true);
      expect(component.isAnnotationDetailsPanelOpen).toBe(false);
      expect(results[0]).toBe(true);
    });

    it('should set disableBottomPanel$ and isAnnotationDetailsPanelOpen with false when nextTakeoff is undefined', () => {
      const nextTakeoffSubject = new Subject<NextTakeoff>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'nextTakeoff$', 'get').mockReturnValue(
        nextTakeoffSubject.asObservable()
      );

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      nextTakeoffSubject.next(null);

      const results = [];
      component.disableBottomPanel$.subscribe((result) => {
        results.push(result);
      });

      expect(component.isCanvasToolbarDisabled).toBe(false);
      expect(component.isAnnotationDetailsPanelOpen).toBe(true);
      expect(results[0]).toBe(false);
    });
  });

  describe('showBottomPanel$', () => {
    it('should emit false if autocount context requires canvas', async () => {
      autocountFacade.activeContextRequiresCanvas$ = of(true);

      createComponent();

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
    ].forEach((testCase) => {
      it(`should ${testCase.expectedResults[0] ? 'close and disable' : 'open and enable'} the bottom panel when the LinkedView is ${testCase.linkedViewStep}`, () => {
        const linkingProgress$ = new BehaviorSubject(LinkedViewStep.notStarted);
        linkedViewService.linkingProgress$ = linkingProgress$;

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
      jest.spyOn(router, 'events', "get").mockReturnValue(routerEventsSubject.asObservable());

      createComponent();
      component.takeoffContainer.activeToolbarItem = ToolbarOptions.CustomItem;
      component.activeBottomPanel = TakeoffBottomPanelType.CustomItem;
      fixture.detectChanges();

      const navigationStartEvent = new NavigationStart(1, '/estimate-takeoff');
      routerEventsSubject.next(navigationStartEvent);

      expect(component.takeoffContainer.activeToolbarItem).toBe(ToolbarOptions.AuditTrail);
      expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.AuditTrail);
    });

    it('should not set activeBottomPanel with AuditTrail if activeToolbarItem is already set as AuditTrail', () => {
      router = TestBed.inject(Router);
      jest.spyOn(router, 'events', "get").mockReturnValue(routerEventsSubject.asObservable());

      createComponent();
      component.takeoffContainer.activeToolbarItem = ToolbarOptions.AuditTrail;
      component.activeBottomPanel = TakeoffBottomPanelType.AuditTrail;
      fixture.detectChanges();

      const setActiveBottomPanelSpy = jest.spyOn(component, 'setActiveBottomPanel');
      const navigationStartEvent = new NavigationStart(1, '/estimate-takeoff');
      routerEventsSubject.next(navigationStartEvent);

      expect(component.takeoffContainer.activeToolbarItem).toBe(ToolbarOptions.AuditTrail);
      expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.AuditTrail);
      expect(setActiveBottomPanelSpy).not.toHaveBeenCalled();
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

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      
      const spy = jest.spyOn(router, 'navigate').mockReturnValue((<any>{}));

      (stateService.isPrimaryDrawingDetachable$ as BehaviorSubject<boolean>).next(true);
      (stateService.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      expect(serializeUrlSpy).toHaveBeenCalledWith(expectedUrlTree);
      expect(window.open).toHaveBeenCalledWith('mockSerializeUrl', '_blank')
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(['split-window-takeoff']);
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
    it('should set NextTakeoff on active canvas with lengthTakeoffAnnotation for lengthTakeoff', () => {
      const selectedLineItemId = '1';
      const itemDescription = 'description';
      const lineItemType = AnnotationGroupType.lengthTakeoff;

      stateService.linkAnnotation$ = of({ selectedLineItemId, itemDescription, lineItemType });
      createComponent();

      const expectedTakeoffTool = {
        ...toolsProvider.lengthTakeoffAnnotation,
        tool: { ...toolsProvider.lengthTakeoffAnnotation.tool },
      };

      expect(sharedGraphicalTakeoffApi.setNextTakeoff).toHaveBeenCalledTimes(1)
      expect(sharedGraphicalTakeoffApi.setNextTakeoff).toHaveBeenCalledWith({
        takeoffId: '1',
        command: expectedTakeoffTool,
        isLinkToEstimatingStep: true,
        canDraw: false,
      });
    });

    it('should set NextTakeoff on active canvas with manualCountTakeoffAnnotation for manualCountTakeoff', () => {
      const selectedLineItemId = '1';
      const itemDescription = 'description';
      const lineItemType = AnnotationGroupType.manualCountTakeoff;

      stateService.linkAnnotation$ = of({ selectedLineItemId, itemDescription, lineItemType });
      createComponent();

      const expectedTakeoffTool = {
        ...toolsProvider.manualCountTakeoffAnnotation,
        tool: { ...toolsProvider.manualCountTakeoffAnnotation.tool },
      };

      expect(sharedGraphicalTakeoffApi.setNextTakeoff).toHaveBeenCalledTimes(1)
      expect(sharedGraphicalTakeoffApi.setNextTakeoff).toHaveBeenCalledWith({
        takeoffId: '1',
        command: expectedTakeoffTool,
        isLinkToEstimatingStep: true,
        canDraw: false,
      });
    });
  });

  describe('onTakeoffToolbarMenuClicked', () => {
    [
      TakeoffBottomPanelType.Assemblies,
      TakeoffBottomPanelType.AuditTrail,
      TakeoffBottomPanelType.CustomItem,
      TakeoffBottomPanelType.EstimateAssemblies,
      TakeoffBottomPanelType.Favorites,
      TakeoffBottomPanelType.HVAC,
      TakeoffBottomPanelType.Library,
      TakeoffBottomPanelType.Recommended,
    ].forEach((testCase) => {
      it(`should set the ${testCase} bottom panel`, () => {
        createComponent();
        component.activeBottomPanel = undefined;
        fixture.detectChanges();

        component.onTakeoffToolbarMenuClicked(testCase);

        expect(component.activeBottomPanel).toBe(testCase);
        expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
      });
    });
  });
});
