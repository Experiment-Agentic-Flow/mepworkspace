import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NavigationStart, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import {
  AssemblyType,
  Catalog,
  DiscriminatorIndustry,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import {
  AutomaticFittingsFacade,
  AutomaticFittingsToggleFacade,
} from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { CoreTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  CrudOperation,
  DescriptionByTakeoffIds,
  SnackbarNames,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationQuantityProcessor,
  Quantities,
} from '@hcworkspace/shared/estimating/annotations/util';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import {
  ActiveCanvasService,
  CanvasManager,
  NextTakeoff,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  CompareDrawingsComponent,
  DrawingCanvasSnackbarService,
  MainGraphicalTakeoffComponent,
  ToolsProvider,
} from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import {
  CANVAS_CALLBACK_NAME,
  CanvasCommand,
  COMMAND,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { SnackbarComponent } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { GraphicalTakeoffFacade, StateService } from '@hcworkspace/takeoff/graphical/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { TakeoffReplaceItemComponent } from 'libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-audit-trail-item-replace/takeoff-audit-trail-item-replace.component';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { TakeoffBottomPanelComponent } from '../../components/takeoff-bottom-panel/takeoff-bottom-panel.component';
import { TakeoffBottomPanelType } from '../../models/takeoff-bottom-panel-type.model';
import { GraphicalTakeoffComponent } from './graphical-takeoff.component';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';

describe('GraphicalTakeoffComponent', () => {
  let component: GraphicalTakeoffComponent;
  let fixture: ComponentFixture<GraphicalTakeoffComponent>;

  let activeCanvasService: ActiveCanvasService;
  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let annotationsFacade: AnnotationsFacade;
  let autocountFacade: AutocountFacade;
  let canvasManager: CanvasManager;
  let customItemsTakeoffFacade: CustomItemsTakeoffFacade;
  let drawingCanvasSnackbarService: DrawingCanvasSnackbarService;
  let graphicalTakeoffFacade: GraphicalTakeoffFacade;
  let router: Router;
  let stateService: StateService;
  let toolsProvider: ToolsProvider;

  const takeoffSubject = new Subject<ActiveTakeoff>();
  const measureTypeChangedSubject = new Subject<{ measureType: ItemMeasureType }>();
  const takeoffFinishedSubject = new Subject<void>();
  const takeoffQtyClearedSubject = new Subject<void>();
  const routerEventsSubject = new Subject<any>();
  const isCanvasDetachedSubject = new Subject<boolean>();
  const isCanvasDetachableSubject = new Subject<boolean>();

  beforeEach(async () => {
    const navigationFacade = MockService(NavigationFacade);
    const localStorageService = MockService(LocalStorageService);
    const toastService = MockService(ToastService);
    const coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      activeTakeoff$: takeoffSubject.asObservable(),
      takeoffStarted$: takeoffSubject.asObservable(),
      measureTypeChanged$: measureTypeChangedSubject.asObservable(),
      takeoffQuantityCleared$: takeoffQtyClearedSubject.asObservable(),
      takeoffFinished$: takeoffFinishedSubject.asObservable(),
    });

    stateService = MockService(StateService, {
      selectedEstimate$: of(<any>{ industry: undefined }),
      currentAnnotation$: of(<any>{ id: '12345' }),
      isAnnotationGroupUpdated$: of(false),
      featureAutomaticFittings$: of(false),
      isAnnotationGroupDeleted$: of(false),
      selectedDrawing$: of(<any>{}),
      selectedEstimateId$: of('1234'),
      isAssembliesTakeoffEnabled$: of(false),
      currentAnnotationLinkedQty$: of(<any>{}),
      annotationGroups$: of(<any>[]),
      isAutoFittingsToggled$: of(false),
      selectedLineItem$: EMPTY,
      userId$: of('12343'),
      userName$: of('test user'),
      hvacIndustryEnabled$: of(false),
      linkSuccessResult$: of(),
      isAutoRenameSnapshotPanelOpen$: EMPTY,
      selectedAnnotationGroup$: of(<any>{}),
      linkErrorInformation$: of(),
      startDeleteTakeoff: () => {},
      createTakeoffHubConnection: () => {},
      disconnectTakeoffHub: () => {},
      linkLineItemAnnotation() {},
      get isDeleteTakeoffSuccessfully$() {
        return EMPTY;
      },
      get deleteErrorInformation$() {
        return EMPTY;
      },
      featureDevAutomaticFittingsPreview$: of(false),
      isPrimaryDrawingDetached$: isCanvasDetachedSubject.asObservable(),
      isPrimaryDrawingDetachable$: isCanvasDetachableSubject.asObservable(),
      featureSaveEditedAssembly$: of(false),
      isLineItemReplaced$: of(false),
      updateDescriptionsByTakeoffIds: () => {},
    });

    graphicalTakeoffFacade = MockService(GraphicalTakeoffFacade, {
      saveAnnotationsSuccess$: of(false),
      updateScaleSuccess$: of(false),
    });
    spyOnAllFunctions(graphicalTakeoffFacade);

    const takeoffPanelFacade = MockService(TakeoffPanelFacade, {
      isTakeoffPanelOpenForEdit$: of(false),
    });

    drawingCanvasSnackbarService = MockService(DrawingCanvasSnackbarService);
    spyOnAllFunctions(drawingCanvasSnackbarService);

    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor, {
      getGroupQuantities() {
        return <Quantities>{};
      },
    });
    spyOnAllFunctions(annotationQuantityProcessor);
    (annotationQuantityProcessor.getGroupQuantities as jasmine.Spy).and.returnValue({});

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    const annotationObjectInfo = MockService(AnnotationObjectInfo, {
      canGroupBeLinkedWithEstimating() {
        return false;
      },
    });

    activeCanvasService = MockService(ActiveCanvasService, {
      nextTakeoff$: of(null),
    });
    spyOnAllFunctions(activeCanvasService);

    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);

    autocountFacade = MockService(AutocountFacade, {
      inReviewOnDrawing$: EMPTY,
    });
    spyOnAllFunctions(autocountFacade);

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

    const automaticFittingsFacade = MockService(AutomaticFittingsFacade, {
      clearSolutionsFromState() {},
      addConnector() {},
      removeLastConnector() {},
    });

    const automaticFittingsToggleFacade = MockService(AutomaticFittingsToggleFacade, {
      isFittingGenerationEnabled$: of(false),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        RouterTestingModule
      ],
      declarations: [
        GraphicalTakeoffComponent,
        MockComponent(MainGraphicalTakeoffComponent),
        MockComponent(CompareDrawingsComponent),
        MockComponent(TakeoffToolbarComponent),
        MockComponent(TakeoffBottomPanelComponent),
        MockComponent(SplitComponent),
        MockDirective(SplitAreaDirective),
        MockDirective(SpinnerDirective),
        MockComponent(SnackbarComponent),
        MockComponent(TakeoffReplaceItemComponent),
      ],
      providers: [
        { provide: StateService, useValue: stateService },
        { provide: GraphicalTakeoffFacade, useValue: graphicalTakeoffFacade },
        { provide: NavigationFacade, useValue: navigationFacade },
        { provide: ToastService, useValue: toastService },
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
        { provide: LocalStorageService, useValue: localStorageService },
        { provide: DrawingCanvasSnackbarService, useValue: drawingCanvasSnackbarService },
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantityProcessor },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AutocountFacade, useValue: autocountFacade },
        { provide: ToolsProvider, useValue: toolsProvider },
        { provide: CustomItemsTakeoffFacade, useValue: customItemsTakeoffFacade },
        { provide: AutomaticFittingsFacade, useValue: automaticFittingsFacade },
        { provide: AutomaticFittingsToggleFacade, useValue: automaticFittingsToggleFacade },
        { provide: TakeoffPanelFacade, useValue: takeoffPanelFacade },
      ],
    })
      .overrideComponent(GraphicalTakeoffComponent, {
        set: {
          providers: [
            {
              provide: TakeoffPanelFacade,
              useFactory: () => takeoffPanelFacade,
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

  describe('showHvacTakeoff$', () => {
    it('should return true if the hvac industry enabled flag is set true and the selected estimate is of type HVAC ', () => {
      stateService.hvacIndustryEnabled$ = of(true);
      stateService.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.HVAC });

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const results = [];
      component.showHvacTakeoff$.subscribe((result) => {
        results.push(result);
      });

      fixture.componentInstance.ngOnInit();
      expect(results[0]).toBe(true);
    });
  });

  describe('isTakeoffPanelOpenForEdit$', () => {
    it('should disable Graphical Takeoff if true ', () => {
      const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
      takeoffPanelFacade.isTakeoffPanelOpenForEdit$ = of(true);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.disableGraphicalTakeoff).toBe(true);
    });
  });

  describe('Takeoff / Annotations Orchestration', () => {
    describe('measureTypeChanged$', () => {
      it('should reset takeoff and create a new annotation group', fakeAsync(() => {
        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;

        component.activeDrawing = {
          id: 'Draw1',
          isDigitalDrawing: true,
        };
        fixture.detectChanges();

        takeoffSubject.next(<any>{
          id: '12345',
          measureType: ItemMeasureType.Count,
        });
        measureTypeChangedSubject.next({ measureType: ItemMeasureType.Length });

        tick();

        const expectedTakeoffTool = {
          ...toolsProvider.lengthTakeoffAnnotation,
          tool: { ...toolsProvider.lengthTakeoffAnnotation.tool, itemDescription: undefined },
        };
        expect(canvasManager.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, '12345');
      }));
    });

    describe('takeoffQuantityCleared$', () => {
      it('should reset takeoff and create a new annotation group', fakeAsync(() => {
        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        component.activeDrawing = {
          id: 'Draw1',
          isDigitalDrawing: true,
        };
        fixture.detectChanges();

        takeoffSubject.next(<any>{
          id: '12345',
          measureType: ItemMeasureType.Count,
        });
        takeoffQtyClearedSubject.next();

        tick();

        const expectedTakeoffTool = {
          ...toolsProvider.manualCountTakeoffAnnotation,
          tool: { ...toolsProvider.manualCountTakeoffAnnotation.tool, itemDescription: undefined },
        };
        expect(canvasManager.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, '12345');
      }));
    });

    describe('takeoffStarted$', () => {
      let fixture: ComponentFixture<GraphicalTakeoffComponent>;
      let component: GraphicalTakeoffComponent;

      beforeEach(() => {
        stateService.userId$ = of('user123');
        stateService.userName$ = of('Test user');

        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        stateService.selectedEstimateId$ = of('EST_123');
        spyOn(component, 'closeAndDisableBottomPanel');
        component.activeDrawing = {
          id: 'Draw1',
          isDigitalDrawing: true,
        };
      });
      it('for digital drawing - should close the bottom panel, reset takeoff, create a new annotation group when the canvas is visible', () => {
        component.isCanvasVisible = true;

        fixture.detectChanges();

        takeoffSubject.next({
          id: 'test-takeoff-id',
          measureType: ItemMeasureType.Count,
          description: 'test description',
        } as ActiveTakeoff);

        expect(component.closeAndDisableBottomPanel).toHaveBeenCalled();
        const expectedTakeoffTool = {
          ...toolsProvider.manualCountTakeoffAnnotation,
          tool: { ...toolsProvider.manualCountTakeoffAnnotation.tool, itemDescription: 'test description' },
        };
        expect(canvasManager.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, 'test-takeoff-id');
        expect(graphicalTakeoffFacade.setTakeoffToolInSplitWindow).not.toHaveBeenCalled();
      });

      it('for digital drawing - should close the bottom panel, reset takeoff, create a new annotation group when the canvas is not visible', () => {
        component.isCanvasVisible = false;

        fixture.detectChanges();

        takeoffSubject.next({
          id: 'test-takeoff-id',
          measureType: ItemMeasureType.Count,
          description: 'test description',
        } as ActiveTakeoff);

        expect(component.closeAndDisableBottomPanel).toHaveBeenCalled();
        const expectedTakeoffTool = {
          ...toolsProvider.manualCountTakeoffAnnotation,
          tool: { ...toolsProvider.manualCountTakeoffAnnotation.tool, itemDescription: 'test description' },
        };
        expect(graphicalTakeoffFacade.setTakeoffToolInSplitWindow).toHaveBeenCalledWith(
          expectedTakeoffTool,
          'test-takeoff-id'
        );
        expect(canvasManager.setTakeoffTool).not.toHaveBeenCalled();
      });

      it(`for non digital drawing - should close the bottom panel but not create a new annotation group`, () => {
        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        stateService.selectedEstimateId$ = of('EST_123');
        spyOn(component, 'closeAndDisableBottomPanel');
        component.activeDrawing = {
          id: 'Draw1',
          isDigitalDrawing: false,
        };
        fixture.detectChanges();

        takeoffSubject.next({
          id: '12345',
          measureType: ItemMeasureType.Count,
        } as ActiveTakeoff);

        expect(component.closeAndDisableBottomPanel).toHaveBeenCalled();
        expect(canvasManager.setTakeoffTool).not.toHaveBeenCalled();
      });

      it(`should not call settakeofftool when in edit mode`, () => {
        stateService.userId$ = of('user123');
        stateService.userName$ = of('Test user');

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        stateService.selectedEstimateId$ = of('EST_123');
        spyOn(component, 'closeAndDisableBottomPanel');
        component.activeDrawing = {
          id: 'Draw1',
          isDigitalDrawing: true,
        };

        fixture.detectChanges();

        takeoffSubject.next({
          id: 'test-takeoff-id',
          measureType: ItemMeasureType.Count,
          description: 'test description',
          isInEditMode: true
        } as any);

        expect(component.closeAndDisableBottomPanel).toHaveBeenCalled();
        const expectedTakeoffTool = {
          ...toolsProvider.manualCountTakeoffAnnotation,
          tool: { ...toolsProvider.manualCountTakeoffAnnotation.tool, itemDescription: 'test description' },
        };
        expect(canvasManager.setTakeoffTool).not.toHaveBeenCalled();
      });
    });

    describe('takeoffFinished$', () => {
      it('should open the bottom panel and call the cancelCurrentTakeoff service to reset annotation state', () => {
        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;

        spyOn(component, 'openAndEnableBottomPanel');
        fixture.detectChanges();

        takeoffFinishedSubject.next();

        expect(component.openAndEnableBottomPanel).toHaveBeenCalled();
        expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
      });
    });

    describe('Count Annotation Drawn', () => {
      it('should set annotation quantities if there exists or are set to null', () => {
        const quantitySubject = new BehaviorSubject<any>(undefined);
        stateService.currentAnnotation$ = of({ id: 'annotation-group-A' } as any);
        stateService.currentAnnotationLinkedQty$ = quantitySubject.asObservable();

        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const updateCountSpy = spyOn(coreTakeoffFacade, 'updateTakeoffCount');

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        fixture.detectChanges();

        quantitySubject.next({ countedCount: 1 });
        quantitySubject.next({});
        expect(updateCountSpy).toHaveBeenCalledTimes(3);
        expect(updateCountSpy).toHaveBeenCalledWith(null);
        expect(updateCountSpy).toHaveBeenCalledWith(1);
        expect(updateCountSpy).toHaveBeenCalledWith(null);
      });

      it('should update the takeoff count when a count annotation is drawn', () => {
        const quantitySubject = new BehaviorSubject<any>({ countedCount: 0 });

        stateService.currentAnnotation$ = of({ id: 'annotation-group-A' } as any);
        stateService.currentAnnotationLinkedQty$ = quantitySubject.asObservable();

        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const updateCountSpy = spyOn(coreTakeoffFacade, 'updateTakeoffCount');

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        fixture.detectChanges();

        quantitySubject.next({ countedCount: 1 });
        quantitySubject.next({ countedCount: 2 });

        expect(updateCountSpy).toHaveBeenCalledWith(1);
        expect(updateCountSpy).toHaveBeenCalledWith(2);
      });

      it('should re-subscribe to annotation quantities when annotations are re-initialized', () => {
        const annotationsSubject = new BehaviorSubject<any>({ id: 'annotation-group-A' });
        const quantitySubject = new BehaviorSubject<any>(undefined);

        stateService.currentAnnotation$ = annotationsSubject.asObservable();
        stateService.currentAnnotationLinkedQty$ = quantitySubject.asObservable();

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        fixture.detectChanges();

        annotationsSubject.next({ id: 'annotation-group-B' });

        expect(quantitySubject.observers.length).toEqual(2);
      });
    });

    describe('Length Annotation Drawn', () => {
      it('should set annotation length quantities if there exists or are set to null', () => {
        const quantitySubject = new BehaviorSubject<any>(undefined);

        stateService.currentAnnotation$ = of({ id: 'annotation-group-A' } as any);
        stateService.currentAnnotationLinkedQty$ = quantitySubject.asObservable();

        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const updateLengthSpy = spyOn(coreTakeoffFacade, 'updateTakeoffLength');

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        fixture.detectChanges();

        quantitySubject.next({ countedLength: 1 });
        quantitySubject.next({});
        expect(updateLengthSpy).toHaveBeenCalledTimes(3);
        expect(updateLengthSpy).toHaveBeenCalledWith(null);
        expect(updateLengthSpy).toHaveBeenCalledWith(1);
        expect(updateLengthSpy).toHaveBeenCalledWith(null);
      });

      it('should update the takeoff length when a length annotation is drawn', () => {
        const quantitySubject = new BehaviorSubject<any>({ countedLength: 0 });

        stateService.currentAnnotation$ = of({ id: 'annotation-group-A' } as any);
        stateService.currentAnnotationLinkedQty$ = quantitySubject.asObservable();

        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const updateLengthSpy = spyOn(coreTakeoffFacade, 'updateTakeoffLength');

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        fixture.detectChanges();

        quantitySubject.next({ countedLength: 1 });
        quantitySubject.next({ countedLength: 2 });

        expect(updateLengthSpy).toHaveBeenCalledWith(1);
        expect(updateLengthSpy).toHaveBeenCalledWith(2);
      });

      it('should re-subscribe to annotation quantities when annotations are re-initialized', () => {
        const annotationsSubject = new BehaviorSubject<any>({ id: 'annotation-group-A' });
        const quantitySubject = new BehaviorSubject<any>(undefined);

        stateService.currentAnnotation$ = annotationsSubject.asObservable();
        stateService.currentAnnotationLinkedQty$ = quantitySubject.asObservable();

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        fixture.detectChanges();

        annotationsSubject.next({ id: 'annotation-group-B' });

        expect(quantitySubject.observers.length).toEqual(2);
      });
    });
  });

  describe('showAssembliesTakeoff$', () => {
    it('should return true if the assemblies takeoff flag is enabled and the selected estimate is not of type HVAC ', () => {
      stateService.isAssembliesTakeoffEnabled$ = of(true);
      stateService.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const results = [];
      component.showAssembliesTakeoff$.subscribe((result) => {
        results.push(result);
      });

      fixture.componentInstance.ngOnInit();
      expect(results[0]).toBe(true);
    });
  });

  describe('showEstimateAssembliesTakeoff$', () => {
    [null, undefined].forEach((testCase) => {
      it('should not emit when selectedEstimate is not set', () => {
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimate$ = of(testCase);

        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const emits = [];
        component.showEstimateAssembliesTakeoff$.subscribe((result) => emits.push(result));

        expect(emits.length).toEqual(0);
      });
    });

    [
      { isAssembliesTakeoffEnabled: false, featureDevEditAssemblyAfterTO: false },
      { isAssembliesTakeoffEnabled: false, featureDevEditAssemblyAfterTO: true },
      { isAssembliesTakeoffEnabled: true, featureDevEditAssemblyAfterTO: false },
    ].forEach((testCase) => {
      it('should emit false when the conditions for showing EstimateAssembliesTakeoff are not met', () => {
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimate$ = of({} as Estimate);
        stateService.isAssembliesTakeoffEnabled$ = of(testCase.isAssembliesTakeoffEnabled);
        stateService.featureDevEditAssemblyAfterTO$ = of(testCase.featureDevEditAssemblyAfterTO);

        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const emits = [];
        component.showEstimateAssembliesTakeoff$.subscribe((result) => emits.push(result));

        expect(emits.length).toEqual(1);
        expect(emits[0]).toBeFalsy();
      });
    });

    it('should emit true when the conditions for showing EstimateAssembliesTakeoff are met', () => {
      const testSelectedEstimate = { id: '1' } as Estimate;
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimate$ = of(testSelectedEstimate);
      stateService.isAssembliesTakeoffEnabled$ = of(true);
      stateService.featureSaveEditedAssembly$ = of(true);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const emits = [];
      component.showEstimateAssembliesTakeoff$.subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toBeTruthy();
    });
  });

  it('updateLineItemAnnotationGroup should call updateLineItemAnnotationGroup on the graphicalTakeoffFacade', () => {
    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const mockEventData = { annotationGroup: {} as AnnotationGroup, countedCount: 3, countedLength: 5 };
    const mepDrawingsCanvasBase = fixture.debugElement
      .query(By.directive(MainGraphicalTakeoffComponent))
      .injector.get(MainGraphicalTakeoffComponent);
    mepDrawingsCanvasBase.canvasLineItemAnnotationsUpdated.emit(mockEventData);

    expect(graphicalTakeoffFacade.updateLineItemAnnotationGroup).toHaveBeenCalledWith(
      mockEventData.annotationGroup,
      mockEventData.countedCount,
      mockEventData.countedLength
    );
  });

  it('should set activeDrawing', () => {
    const drawing: Drawing = <any>{
      id: 'id',
      isDigitalDrawing: false,
      name: 'name',
    };
    stateService.selectedDrawing$ = of(drawing);

    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.activeDrawing).toEqual(drawing);
  });

  it('should set selectedLineItem', () => {
    const selectedLineItem: EstimateLineItem = <any>{
      estimateId: 'estimateId',
    };
    stateService.selectedLineItem$ = of(selectedLineItem);

    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.estimateLineItem).toEqual(selectedLineItem);
  });

  describe('Refresh audit trail', () => {
    it('should refresh audit trail when scale was updated successfully', () => {
      const updatedSubject = new BehaviorSubject(false);
      graphicalTakeoffFacade.updateScaleSuccess$ = updatedSubject.asObservable();
      stateService.isAnnotationGroupUpdated$ = of(false);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.takeoffBottomPanel.auditTrail = <any>{
        refreshAuditTrail() {},
      };
      const refreshAuditTrailSpy = spyOn(component.takeoffBottomPanel.auditTrail, 'refreshAuditTrail');
      fixture.componentInstance.ngOnInit();
      component.activeBottomPanel = TakeoffBottomPanelType.AuditTrail;
      updatedSubject.next(true);

      expect(refreshAuditTrailSpy).toHaveBeenCalled();
    });

    it('should refresh audit trail when annotation group was updated', () => {
      graphicalTakeoffFacade.updateScaleSuccess$ = of(false);
      const updatedSubject = new BehaviorSubject(false);
      stateService.isAnnotationGroupUpdated$ = updatedSubject.asObservable();

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.takeoffBottomPanel.auditTrail = <any>{
        refreshAuditTrail() {},
      };
      const refreshAuditTrailSpy = spyOn(component.takeoffBottomPanel.auditTrail, 'refreshAuditTrail');
      fixture.componentInstance.ngOnInit();
      component.activeBottomPanel = TakeoffBottomPanelType.AuditTrail;
      updatedSubject.next(true);

      expect(refreshAuditTrailSpy).toHaveBeenCalled();
    });

    it('should refresh audit trail when annotation group was deleted', () => {
      const deletedSubject = new BehaviorSubject(false);
      stateService.isAnnotationGroupDeleted$ = deletedSubject.asObservable();

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.activeBottomPanel = TakeoffBottomPanelType.AuditTrail;
      component.takeoffBottomPanel.auditTrail = <any>{
        refreshAuditTrail() {},
      };
      const refreshAuditTrailSpy = spyOn(component.takeoffBottomPanel.auditTrail, 'refreshAuditTrail');
      fixture.detectChanges();
      deletedSubject.next(true);

      expect(refreshAuditTrailSpy).toHaveBeenCalled();
    });

    it('should not refresh audit trail when scale was not updated successfully', () => {
      graphicalTakeoffFacade.updateScaleSuccess$ = of(false);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.activeBottomPanel = TakeoffBottomPanelType.AuditTrail;
      component.takeoffBottomPanel.auditTrail = <any>{
        refreshAuditTrail() {},
      };
      const refreshAuditTrailSpy = spyOn(component.takeoffBottomPanel.auditTrail, 'refreshAuditTrail');
      fixture.componentInstance.ngOnInit();

      expect(refreshAuditTrailSpy).not.toHaveBeenCalled();
    });

    it('should not refresh audit trail when annotation group was not updated', () => {
      stateService.isAnnotationGroupUpdated$ = of(false);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.activeBottomPanel = TakeoffBottomPanelType.AuditTrail;
      component.takeoffBottomPanel.auditTrail = <any>{
        refreshAuditTrail() {},
      };
      const refreshAuditTrailSpy = spyOn(component.takeoffBottomPanel.auditTrail, 'refreshAuditTrail');
      fixture.componentInstance.ngOnInit();

      expect(refreshAuditTrailSpy).not.toHaveBeenCalled();
    });

    it('should not refresh audit trail when scale was updated and if selected tab is not AuditTrail', () => {
      const updatedSubject = new BehaviorSubject(false);
      graphicalTakeoffFacade.updateScaleSuccess$ = updatedSubject.asObservable();
      stateService.isAnnotationGroupUpdated$ = of(false);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.takeoffBottomPanel.auditTrail = <any>{
        refreshAuditTrail() {},
      };
      const refreshAuditTrailSpy = spyOn(component.takeoffBottomPanel.auditTrail, 'refreshAuditTrail');
      fixture.componentInstance.ngOnInit();
      component.activeBottomPanel = TakeoffBottomPanelType.Library;
      updatedSubject.next(true);

      expect(refreshAuditTrailSpy).not.toHaveBeenCalled();
    });

    it('should not refresh audit trail when annotation group was updated and if selected tab is not AuditTrail', () => {
      graphicalTakeoffFacade.updateScaleSuccess$ = of(false);
      const updatedSubject = new BehaviorSubject(false);
      stateService.isAnnotationGroupUpdated$ = updatedSubject.asObservable();

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.takeoffBottomPanel.auditTrail = <any>{
        refreshAuditTrail() {},
      };
      const refreshAuditTrailSpy = spyOn(component.takeoffBottomPanel.auditTrail, 'refreshAuditTrail');
      fixture.componentInstance.ngOnInit();
      component.activeBottomPanel = TakeoffBottomPanelType.CustomItem;

      updatedSubject.next(true);

      expect(refreshAuditTrailSpy).not.toHaveBeenCalled();
    });

    it('should not refresh audit trail when annotations were not deleted successfully', () => {
      stateService.isAnnotationGroupDeleted$ = of(false);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.activeBottomPanel = TakeoffBottomPanelType.AuditTrail;
      component.takeoffBottomPanel.auditTrail = <any>{
        refreshAuditTrail() {},
      };
      const refreshAuditTrailSpy = spyOn(component.takeoffBottomPanel.auditTrail, 'refreshAuditTrail');
      fixture.detectChanges();

      expect(refreshAuditTrailSpy).not.toHaveBeenCalled();
    });

    it('should not refresh audit trail when scale was deleted and if selected tab is not AuditTrail', () => {
      stateService.isAnnotationGroupDeleted$ = of(true);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.activeBottomPanel = TakeoffBottomPanelType.Library;
      component.takeoffBottomPanel.auditTrail = <any>{
        refreshAuditTrail() {},
      };
      const refreshAuditTrailSpy = spyOn(component.takeoffBottomPanel.auditTrail, 'refreshAuditTrail');
      fixture.detectChanges();

      expect(refreshAuditTrailSpy).not.toHaveBeenCalled();
    });
  });

  describe('onActiveToolbarItemChange', () => {
    it('should cancel current takeoff on active toolbar item change', fakeAsync(() => {
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.detectChanges();

      const takeoffToolbar = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      takeoffToolbar.activeToolbarItemChange.emit();
      fixture.detectChanges();
      tick();

      expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
    }));
  });

  describe('onCanvasCallback', () => {
    describe('on saveLinkedAnnotationGroupsCallBack', () => {
      it('happy', () => {
        // ARRANGE
        const linkedGroupToSave1 = {
          id: 'linked-group-to-save-id-1',
          estimateLineItemId: 'takeoff-to-save-id-1',
        } as AnnotationGroup;
        const linkedGroupToDelete1 = {
          id: 'linked-group-to-delete-id-1',
          estimateLineItemId: 'takeoff-to-delete-id-1',
        } as AnnotationGroup;
        const linkedGroupToSave2 = {
          id: 'linked-group-to-save-id-2',
          estimateLineItemId: 'takeoff-to-save-id-2',
        } as AnnotationGroup;
        const linkedGroupToDelete2 = {
          id: 'linked-group-to-delete-id-2',
          estimateLineItemId: 'takeoff-to-delete-id-2',
        } as AnnotationGroup;
        const unlinkedGroupToSave = {
          id: 'unlinked-group-to-save-id-1',
          estimateLineItemId: undefined,
        } as AnnotationGroup;
        const unlinkedGroupToDelete = {
          id: 'unlinked-group-to-delete-id-1',
          estimateLineItemId: undefined,
        } as AnnotationGroup;

        (annotationQuantityProcessor.getGroupQuantities as jasmine.Spy).and.callFake(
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
        spyOn(stateService, 'startDeleteTakeoff');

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
        component.selectedEstimateId = 'estimate-id';
        component.onCanvasCallback({
          name: CANVAS_CALLBACK_NAME.saveLinkedAnnotationGroupsCallBack,
          data,
        });

        // ASSERT
        expect(graphicalTakeoffFacade.updateLineItemAnnotationGroup).toHaveBeenCalledTimes(2);
        expect(graphicalTakeoffFacade.updateLineItemAnnotationGroup).toHaveBeenCalledWith(
          linkedGroupToSave1,
          1001,
          1002
        );
        expect(graphicalTakeoffFacade.updateLineItemAnnotationGroup).toHaveBeenCalledWith(
          linkedGroupToSave2,
          2001,
          2002
        );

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

  describe('deleteTakeoff', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should delete takeoff when row deleted from audit trail', () => {
      const takeoffBottomPanelComponent = fixture.debugElement
        .query(By.directive(TakeoffBottomPanelComponent))
        .injector.get(TakeoffBottomPanelComponent);
      takeoffBottomPanelComponent.removeRowFromAuditTrail.emit({ id: '1', itemDescription: 'Item Description' });

      expect(graphicalTakeoffFacade.deleteTakeoff).toHaveBeenCalledWith('1', 'Item Description');
    });

    it('should delete line items by annotation group when main item with annotation is deleted from audit trail', () => {
      stateService.featureAutomaticFittings$ = of(true);
      const expectedAnnotationGroups = [
        {
          id: 'test-group-id',
          estimateLineItemId: '1',
          annotations: [
            {
              id: 'annotation-1',
              multiDrawingLink: {
                linkGroupId: 'PENDING',
              },
              takeoffId: '1',
            },
            {
              id: 'annotation-2',
              multiDrawingLink: {
                linkGroupId: 'PENDING',
              },
              takeoffId: '2',
            },
          ],
        } as AnnotationGroup,
      ];
      stateService.annotationGroups$ = of(expectedAnnotationGroups);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const takeoffBottomPanelComponent = fixture.debugElement
        .query(By.directive(TakeoffBottomPanelComponent))
        .injector.get(TakeoffBottomPanelComponent);
      takeoffBottomPanelComponent.removeRowFromAuditTrail.emit({ id: '1', itemDescription: 'Item Description' });

      expect(graphicalTakeoffFacade.deleteLineItemsByAnnotationGroup).toHaveBeenCalledWith(['1', '2'], '1');
    });

    it('should delete takeoff when a sub item with annotation is deleted from audit trail', () => {
      stateService.featureAutomaticFittings$ = of(true);
      const expectedAnnotationGroups = [
        {
          id: 'test-group-id',
          estimateLineItemId: '1',
          annotations: [
            {
              id: 'annotation-1',
              multiDrawingLink: {
                linkGroupId: 'PENDING',
              },
              takeoffId: '1',
            },
            {
              id: 'annotation-2',
              multiDrawingLink: {
                linkGroupId: 'PENDING',
              },
              takeoffId: '2',
            },
          ],
        } as AnnotationGroup,
      ];
      stateService.annotationGroups$ = of(expectedAnnotationGroups);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const takeoffBottomPanelComponent = fixture.debugElement
        .query(By.directive(TakeoffBottomPanelComponent))
        .injector.get(TakeoffBottomPanelComponent);
      takeoffBottomPanelComponent.removeRowFromAuditTrail.emit({ id: '2', itemDescription: 'Item Description' });

      expect(graphicalTakeoffFacade.deleteTakeoff).toHaveBeenCalledWith('2', 'Item Description');
    });

    it('should not delete takeoff when item with null id is selected from audit trail', () => {
      stateService.featureAutomaticFittings$ = of(true);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const takeoffBottomPanelComponent = fixture.debugElement
        .query(By.directive(TakeoffBottomPanelComponent))
        .injector.get(TakeoffBottomPanelComponent);
      takeoffBottomPanelComponent.removeRowFromAuditTrail.emit({});

      expect(graphicalTakeoffFacade.deleteTakeoff).not.toHaveBeenCalled();
    });
  });

  describe('closeAndDisableBottomPanel', () => {
    let takeoffToolbarComponent: TakeoffToolbarComponent;
    let splitComponent: SplitComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.isBottomPanelOpen = false;
      takeoffToolbarComponent = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      splitComponent = fixture.debugElement.query(By.directive(SplitComponent)).injector.get(SplitComponent);
    });
    it('should close the bottom panel and set isSplitDisabled to true if the split area and split component are truthy ', () => {
      takeoffToolbarComponent.searchClicked.emit();
      fixture.detectChanges();
      component.isSplitDisabled = false;

      component.closeAndDisableBottomPanel();

      expect(component.isSplitDisabled).toEqual(true);
    });

    it('should not set isSplitDisabled if the split area is falsy', () => {
      takeoffToolbarComponent.searchClicked.emit();
      fixture.detectChanges();
      component.splitArea = undefined;
      component.isSplitDisabled = false;

      component.closeAndDisableBottomPanel();

      expect(component.isSplitDisabled).toEqual(false);
      expect(component.splitComponent).toBeTruthy();
    });

    it('should not set isSplitDisabled if the split component is falsy', () => {
      takeoffToolbarComponent.searchClicked.emit();
      fixture.detectChanges();
      component.splitComponent = undefined;
      component.isSplitDisabled = false;

      component.closeAndDisableBottomPanel();

      expect(component.isSplitDisabled).toEqual(false);
      expect(component.splitArea).toBeTruthy();
    });
  });

  describe('setActiveBottomPanel', () => {
    let takeoffToolbarComponent: TakeoffToolbarComponent;
    let splitComponent: SplitComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.isBottomPanelOpen = false;
      takeoffToolbarComponent = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      splitComponent = fixture.debugElement.query(By.directive(SplitComponent)).injector.get(SplitComponent);
    });

    it('should show library takeoff on bottom panel when libary tab option clicked', () => {
      takeoffToolbarComponent.searchClicked.emit();
      fixture.detectChanges();

      const takeoffBottomPanelComponent = fixture.debugElement
        .query(By.directive(TakeoffBottomPanelComponent))
        .injector.get(TakeoffBottomPanelComponent);
      expect(takeoffBottomPanelComponent.isPanelOpen).toBeTruthy();
      expect(takeoffBottomPanelComponent.activePanel).toEqual(TakeoffBottomPanelType.Library);
      expect(splitComponent.unit).toBe('percent');
      expect(component.splitArea.first.size).toEqual(component.defaultCanvasSplit);
      expect(component.splitArea.last.size).toEqual(component.defaultBottomPanelSplit);
      expect(component.isSplitDisabled).toBeFalsy();
    });

    it('should show favorites takeoff on bottom panel when favorites tab option clicked', () => {
      takeoffToolbarComponent.favoritesTakeoffClicked.emit();
      fixture.detectChanges();

      const takeoffBottomPanelComponent = fixture.debugElement
        .query(By.directive(TakeoffBottomPanelComponent))
        .injector.get(TakeoffBottomPanelComponent);
      expect(takeoffBottomPanelComponent.isPanelOpen).toBeTruthy();
      expect(takeoffBottomPanelComponent.activePanel).toEqual(TakeoffBottomPanelType.Favorites);
      expect(splitComponent.unit).toBe('percent');
      expect(component.splitArea.first.size).toEqual(component.defaultCanvasSplit);
      expect(component.splitArea.last.size).toEqual(component.defaultBottomPanelSplit);
      expect(component.isSplitDisabled).toBeFalsy();
    });

    it('should show custom items on bottom panel when custom item tab option clicked', () => {
      takeoffToolbarComponent.addCustomItemClicked.emit();
      fixture.detectChanges();

      const takeoffBottomPanelComponent = fixture.debugElement
        .query(By.directive(TakeoffBottomPanelComponent))
        .injector.get(TakeoffBottomPanelComponent);
      expect(takeoffBottomPanelComponent.isPanelOpen).toBeTruthy();
      expect(takeoffBottomPanelComponent.activePanel).toEqual(TakeoffBottomPanelType.CustomItem);
      expect(splitComponent.unit).toBe('percent');
      expect(component.splitArea.first.size).toEqual(component.defaultCanvasSplit);
      expect(component.splitArea.last.size).toEqual(component.defaultBottomPanelSplit);
      expect(component.isSplitDisabled).toBeFalsy();
    });

    it('should show edtimate assemblies on bottom panel when custom item tab option clicked', () => {
      takeoffToolbarComponent.estimateAssembliesTakeoffClicked.emit();
      fixture.detectChanges();

      const takeoffBottomPanelComponent = fixture.debugElement
        .query(By.directive(TakeoffBottomPanelComponent))
        .injector.get(TakeoffBottomPanelComponent);
      expect(takeoffBottomPanelComponent.isPanelOpen).toBeTruthy();
      expect(takeoffBottomPanelComponent.activePanel).toEqual(TakeoffBottomPanelType.EstimateAssemblies);
      expect(splitComponent.unit).toBe('percent');
      expect(component.splitArea.first.size).toEqual(component.defaultCanvasSplit);
      expect(component.splitArea.last.size).toEqual(component.defaultBottomPanelSplit);
      expect(component.isSplitDisabled).toBeFalsy();
    });

    it('should show HVAC takeoff component on bottom panel when Ductwork tab is clicked', () => {
      takeoffToolbarComponent.hvacTakeoffClicked.emit();
      fixture.detectChanges();

      const takeoffBottomPanelComponent = fixture.debugElement
        .query(By.directive(TakeoffBottomPanelComponent))
        .injector.get(TakeoffBottomPanelComponent);
      expect(takeoffBottomPanelComponent.isPanelOpen).toBeTruthy();
      expect(takeoffBottomPanelComponent.activePanel).toEqual(TakeoffBottomPanelType.HVAC);
      expect(splitComponent.unit).toBe('percent');
      expect(component.splitArea.first.size).toEqual(component.defaultCanvasSplit);
      expect(component.splitArea.last.size).toEqual(component.defaultBottomPanelSplit);
      expect(component.isSplitDisabled).toBeFalsy();
    });

    it('should show assembly takeoff component on bottom panel when Assemblies tab is clicked', () => {
      takeoffToolbarComponent.assembliesTakeoffClicked.emit();
      fixture.detectChanges();

      const takeoffBottomPanelComponent = fixture.debugElement
        .query(By.directive(TakeoffBottomPanelComponent))
        .injector.get(TakeoffBottomPanelComponent);
      expect(takeoffBottomPanelComponent.isPanelOpen).toBeTruthy();
      expect(takeoffBottomPanelComponent.activePanel).toEqual(TakeoffBottomPanelType.Assemblies);
      expect(splitComponent.unit).toBe('percent');
      expect(component.splitArea.first.size).toEqual(component.defaultCanvasSplit);
      expect(component.splitArea.last.size).toEqual(component.defaultBottomPanelSplit);
      expect(component.isSplitDisabled).toBeFalsy();
    });

    it('should close bottom panel when same tab option clicked', () => {
      component.isBottomPanelOpen = true;
      component.activeBottomPanel = TakeoffBottomPanelType.AuditTrail;
      fixture.detectChanges();

      takeoffToolbarComponent.auditTrailClicked.emit();
      fixture.detectChanges();

      const takeoffBottomPanelComponent = fixture.debugElement
        .query(By.directive(TakeoffBottomPanelComponent))
        .injector.get(TakeoffBottomPanelComponent);
      expect(takeoffBottomPanelComponent.isPanelOpen).toBeFalsy();
      expect(takeoffBottomPanelComponent.activePanel).toBeUndefined();
      expect(splitComponent.unit).toBe('pixel');
      expect(component.splitArea.last.size).toEqual(component.defaultCollapsedBottomPanelSplitPixel);
      expect(component.isSplitDisabled).toBeTruthy();
    });

    it('should keep the bottom panel open and set the active bottom panel if panel is open and panel is not equal to the active bottom panel', () => {
      component.isBottomPanelOpen = true;
      component.activeBottomPanel = TakeoffBottomPanelType.CustomItem;
      fixture.detectChanges();

      takeoffToolbarComponent.auditTrailClicked.emit();
      fixture.detectChanges();

      const takeoffBottomPanelComponent = fixture.debugElement
        .query(By.directive(TakeoffBottomPanelComponent))
        .injector.get(TakeoffBottomPanelComponent);

      expect(takeoffBottomPanelComponent.isPanelOpen).toBe(true);
      expect(takeoffBottomPanelComponent.activePanel).toEqual(TakeoffBottomPanelType.AuditTrail);
    });

    it('should set the activeBottomPanel with AuditTrail when calling openAndEnableBottomPanel', () => {
      component = fixture.componentInstance;
      component.activeBottomPanel = TakeoffBottomPanelType.AuditTrail;
      fixture.detectChanges();

      component.openAndEnableBottomPanel();

      expect(component.isBottomPanelOpen).toBe(true);
      expect(component.activeToolbarItem).toEqual(ToolbarOptions.AuditTrail);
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
      spyOn(localStorageService, 'get').and.returnValue(50);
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
      const localStorageSpy = spyOn(localStorageService, 'set');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.onDragEnd({ sizes: [35, 65] });
      expect(localStorageSpy).toHaveBeenCalledOnceWith(`graphical-takeoff-slider-user-state-${userId}`, 65);
    });
  });

  describe('onScaleChanged', () => {
    let drawingCanvasBaseComponent: MainGraphicalTakeoffComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      drawingCanvasBaseComponent = fixture.debugElement
        .query(By.directive(MainGraphicalTakeoffComponent))
        .injector.get(MainGraphicalTakeoffComponent);
    });

    it('should update estimate line items when canvas scale change', () => {
      drawingCanvasBaseComponent.scaleChanged.emit({ activeDrawing: { id: '1' }, scaleMultiplier: 2 });

      expect(graphicalTakeoffFacade.updateScale).toHaveBeenCalledWith('1', 2);
    });

    it('should not update estimate line items when canvas scale change with scale multiplier is 1', () => {
      drawingCanvasBaseComponent.scaleChanged.emit({ scaleMultiplier: 1 });

      expect(graphicalTakeoffFacade.updateScale).not.toHaveBeenCalled();
    });

    it('should not update estimate line items when canvas scale change with scale multiplier is infinity', () => {
      drawingCanvasBaseComponent.scaleChanged.emit({ scaleMultiplier: Infinity });

      expect(graphicalTakeoffFacade.updateScale).not.toHaveBeenCalled();
    });
  });

  describe('Auto Rename Panel', () => {
    it('should close the bottom panel when the auto rename panel is open', () => {
      stateService.isAutoRenameSnapshotPanelOpen$ = of(true);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      spyOn(component, 'closeAndDisableBottomPanel');
      fixture.detectChanges();

      expect(component.closeAndDisableBottomPanel).toHaveBeenCalledTimes(1);
    });

    it('should open the bottom panel when auto rename panel is closed', () => {
      stateService.isAutoRenameSnapshotPanelOpen$ = of(false);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      spyOn(component, 'openAndEnableBottomPanel');
      fixture.detectChanges();

      expect(component.openAndEnableBottomPanel).toHaveBeenCalledTimes(1);
    });
  });

  describe('onActivateDrawingCompareMode()', () => {
    it('should activate drawing compare mode, configure the drawings to use, hide the nav sidebar, and show the loading spinner', () => {
      const navigationFacade = TestBed.inject(NavigationFacade);
      spyOn(navigationFacade, 'setIsSidebarShown');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      const drawings = <any>{ originalDrawing: { id: 'abc123' }, revisedDrawing: { id: 'def456' } };
      spyOn(component, 'onToggleSpinner');

      component.onActivateDrawingCompareMode(drawings);

      expect(component.isDrawingCompareMode).toBe(true);
      expect(component.drawingCompareConfig).toEqual(drawings);
      expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(false);
      expect(component.onToggleSpinner).toHaveBeenCalledWith(true);
    });
  });

  describe('onDeactivateDrawingCompareMode()', () => {
    it('should always set drawing compare mode to false, reset the drawings to use, show the nav sidebar, and hide the loading spinner', () => {
      const navigationFacade = TestBed.inject(NavigationFacade);
      spyOn(navigationFacade, 'setIsSidebarShown');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      spyOn(component, 'onToggleSpinner');

      component.onDeactivateDrawingCompareMode(null);

      expect(component.isDrawingCompareMode).toBe(false);
      expect(component.drawingCompareConfig).toBeFalsy();
      expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(true);
      expect(component.onToggleSpinner).toHaveBeenCalledWith(false);
    });

    it('should show a success message and hide the bottom panel if drawing compare is complete', () => {
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isBottomPanelOpen = true;

      component.onDeactivateDrawingCompareMode({ success: true, message: 'woohoo!' });

      expect(toastService.success).toHaveBeenCalledWith('woohoo!', null, 5000);
      expect(component.isBottomPanelOpen).toBe(false);
    });

    it('should show an error toast message and hide the bottom panel if drawing compare fails', () => {
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isBottomPanelOpen = true;

      component.onDeactivateDrawingCompareMode({ success: false, message: 'failed!' });

      expect(toastService.error).toHaveBeenCalledWith('failed!', null, 5000);
      expect(component.isBottomPanelOpen).toBe(false);
    });

    it('should not show a success message or hide the bottom panel if drawing compare is (cancelled)', () => {
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      spyOn(component, 'onToggleSpinner');
      component.isBottomPanelOpen = true;

      component.onDeactivateDrawingCompareMode(null);

      expect(toastService.success).not.toHaveBeenCalled();
      expect(component.isBottomPanelOpen).toBe(true);
      expect(component.onToggleSpinner).toHaveBeenCalledWith(false);
    });
  });

  it('should set isAutomaticFittings from StateService', () => {
    stateService.featureAutomaticFittings$ = of(false);

    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isAutomaticFittings).toEqual(false);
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
    const eventMock = <any>{
      id: '123456',
    };
    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.onSelectItemIdFromAuditTrail(eventMock);

    fixture.detectChanges();

    const results = [];
    component.selectedItemIdFromAuditTrail$.subscribe((result) => {
      results.push(result);
    });

    expect(results[0]).toBe(eventMock);
  });

  it('updateLineItemAnnotationGroup should call deleteLineItemsByAnnotations on the graphicalTakeoffFacade when there are objects to delete', () => {
    stateService.featureAutomaticFittings$ = of(true);

    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    fixture.detectChanges();

    const mockEventData = {
      annotationGroup: {} as AnnotationGroup,
      countedCount: 3,
      countedLength: 5,
      idsToDelete: ['123', '789'],
    };
    const mepDrawingsCanvasBase = fixture.debugElement
      .query(By.directive(MainGraphicalTakeoffComponent))
      .injector.get(MainGraphicalTakeoffComponent);

    fixture.detectChanges();
    mepDrawingsCanvasBase.canvasLineItemAnnotationsUpdated.emit(mockEventData);

    const annotationDetails = {
      annotationGroup: {} as AnnotationGroup,
      countedCount: 3,
      countedLength: 5,
    };

    expect(graphicalTakeoffFacade.deleteLineItemsByAnnotations).toHaveBeenCalledWith(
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

  it('should call startDeleteTakeoff and start the spinner on onCanvasAnnotationsDeleted', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const expectedEstimateId = 'est_id1';
    stateService.selectedEstimateId$ = of(expectedEstimateId);
    const startDeleteTakeoffSpy = spyOn(stateService, 'startDeleteTakeoff');

    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const component = fixture.componentInstance;
    const onToggleSpinnerSpy = spyOn(component, 'onToggleSpinner').and.callThrough();
    fixture.detectChanges();

    const expectedItemId = 'eli_id1';
    const expectedAnnotationGroupIdToDelete = 'aG_id1';
    component.onCanvasAnnotationsDeleted({
      itemId: expectedItemId,
      itemDescription: null,
      takeoffIdsToDelete: [expectedItemId],
      annotationGroupIdToDelete: expectedAnnotationGroupIdToDelete,
    });

    expect(startDeleteTakeoffSpy).toHaveBeenCalledOnceWith({
      estimateLineItemId: expectedItemId,
      estimateId: expectedEstimateId,
      annotationGroupId: expectedAnnotationGroupIdToDelete,
    });
    expect(onToggleSpinnerSpy).toHaveBeenCalledOnceWith(true);
  });

  it('should call createTakeoffHubConnection with the selectedEstimateId and userId', () => {
    const selectedEstimateId = 'estimate112';
    const userId = 'userId1';
    stateService.selectedEstimateId$ = of(selectedEstimateId);
    stateService.userId$ = of(userId);

    const createTakeoffHubConnectionSpy = spyOn(stateService, 'createTakeoffHubConnection');

    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    fixture.detectChanges();

    expect(createTakeoffHubConnectionSpy).toHaveBeenCalledOnceWith(selectedEstimateId, userId);
  });

  describe('onDestroy', () => {
    it('should call disconnectTakeoffHub with the selectedEstimateId and userId', () => {
      const selectedEstimateId = 'estimate112';
      const userId = 'userId1';
      stateService.selectedEstimateId$ = of(selectedEstimateId);
      stateService.userId$ = of(userId);
      const disconnectTakeoffHubSpy = spyOn(stateService, 'disconnectTakeoffHub');

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.ngOnDestroy();

      expect(disconnectTakeoffHubSpy).toHaveBeenCalledOnceWith(selectedEstimateId, userId);
    });
  });

  describe('onLinkChange()', () => {
    [true, false].forEach((isOpen) => {
      it('should set a new value for selectedLineItemId', () => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const linkSnackBarDetailsMock = <any>{
          isOpen: isOpen,
          lineItem: {
            id: '1235678',
          },
          isAnnotationDetailsPanelVisible: false,
        };

        component.onLinkChange(linkSnackBarDetailsMock);

        expect(component.selectedLineItemId).toEqual(linkSnackBarDetailsMock.lineItem.id);
      });
    });

    [
      {
        lineItem: <EstimateLineItem>{ isAssembly: true, assemblyType: AssemblyType.Count, id: 'lineItemId1' },
      },
      {
        lineItem: <EstimateLineItem>{ measureType: ItemMeasureType.Count, id: 'lineItemId1' },
      },
    ].forEach((testCase) => {
      it('should setNextTakeoff on onLinkChange if the snackbar is open with the count measureType', () => {
        const manualCountTakeoffExpected: CanvasCommand = {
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

        const isOpen = true;
        const isAnnotationDetailsPanelVisible = false;
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        component.onLinkChange({ isOpen, lineItem: testCase.lineItem, isAnnotationDetailsPanelVisible });

        const expectedNextTakeoff: NextTakeoff = {
          takeoffId: testCase.lineItem.id,
          command: manualCountTakeoffExpected,
          isLinkToEstimatingStep: true,
          canDraw: false,
        };

        expect(activeCanvasService.setNextTakeoff).toHaveBeenCalledTimes(1);
        expect(activeCanvasService.setNextTakeoff).toHaveBeenCalledWith(expectedNextTakeoff);
      });
    });

    [
      {
        lineItem: <EstimateLineItem>{
          isAssembly: true,
          itemDescription: 'description',
          assemblyType: AssemblyType.Count,
          id: 'lineItemId1',
        },
      },
      {
        lineItem: <EstimateLineItem>{
          itemDescription: 'description',
          measureType: ItemMeasureType.Count,
          id: 'lineItemId1',
        },
      },
    ].forEach((testCase) => {
      it('should call showDrawingSnackbarInPrimaryDrawingWindow from graphicalTakeoffFacade when canvas is detached if the snackbar is open with the count measureType', () => {
        const manualCountTakeoffExpected: CanvasCommand = {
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

        const isOpen = true;
        const isAnnotationDetailsPanelVisible = false;
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        component.isCanvasVisible = false;
        fixture.detectChanges();

        component.onLinkChange({ isOpen, lineItem: testCase.lineItem, isAnnotationDetailsPanelVisible });

        expect(graphicalTakeoffFacade.showDrawingSnackbarInPrimaryDrawingWindow).toHaveBeenCalledTimes(1);
        expect(graphicalTakeoffFacade.showDrawingSnackbarInPrimaryDrawingWindow).toHaveBeenCalledWith(
          testCase.lineItem.id,
          testCase.lineItem.itemDescription,
          manualCountTakeoffExpected
        );
      });
    });

    [
      {
        lineItem: <EstimateLineItem>{ isAssembly: true, assemblyType: AssemblyType.Length },
      },
      {
        lineItem: <EstimateLineItem>{ isAssembly: true, assemblyType: AssemblyType.LengthAndCount },
      },
      {
        lineItem: <EstimateLineItem>{ measureType: ItemMeasureType.Length },
      },
    ].forEach((testCase) => {
      it('should setNextTakeoff on onLinkChange if the snackbar is open with the length measureType', () => {
        const lengthTakeoffExpected: CanvasCommand = {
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

        const isOpen = true;
        const isAnnotationDetailsPanelVisible = false;
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        component.onLinkChange({ isOpen, lineItem: testCase.lineItem, isAnnotationDetailsPanelVisible });

        const expectedNextTakeoff: NextTakeoff = {
          takeoffId: testCase.lineItem.id,
          command: lengthTakeoffExpected,
          isLinkToEstimatingStep: true,
          canDraw: false,
        };

        expect(activeCanvasService.setNextTakeoff).toHaveBeenCalledTimes(1);
        expect(activeCanvasService.setNextTakeoff).toHaveBeenCalledWith(expectedNextTakeoff);
      });
    });

    [
      {
        lineItem: <EstimateLineItem>{
          isAssembly: true,
          itemDescription: 'description',
          assemblyType: AssemblyType.Length,
        },
      },
      {
        lineItem: <EstimateLineItem>{
          isAssembly: true,
          itemDescription: 'description',
          assemblyType: AssemblyType.LengthAndCount,
        },
      },
      {
        lineItem: <EstimateLineItem>{ itemDescription: 'description', measureType: ItemMeasureType.Length },
      },
    ].forEach((testCase) => {
      it('should call showDrawingSnackbarInPrimaryDrawingWindow from graphicalTakeoffFacade when canvas is detached if the snackbar is open with the length measureType', () => {
        const lengthTakeoffExpected: CanvasCommand = {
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

        const isOpen = true;
        const isAnnotationDetailsPanelVisible = false;
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        component.isCanvasVisible = false;
        fixture.detectChanges();

        component.onLinkChange({ isOpen, lineItem: testCase.lineItem, isAnnotationDetailsPanelVisible });

        expect(graphicalTakeoffFacade.showDrawingSnackbarInPrimaryDrawingWindow).toHaveBeenCalledTimes(1);

        expect(graphicalTakeoffFacade.showDrawingSnackbarInPrimaryDrawingWindow).toHaveBeenCalledWith(
          testCase.lineItem.id,
          testCase.lineItem.itemDescription,
          lengthTakeoffExpected
        );
      });
    });

    it('should call clearNextTakeoff if the snackbar is NOT open', () => {
      const lineItem: EstimateLineItem = <any>{
        estimateId: 'estimateId',
        id: 'lineItemId',
      };
      const isOpen = false;
      const isAnnotationDetailsPanelVisible = false;
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.onLinkChange({ isOpen, lineItem, isAnnotationDetailsPanelVisible });

      expect(activeCanvasService.clearNextTakeoff).toHaveBeenCalledTimes(1);
    });
  });

  describe('selectedAnnotationGroup$ subscribe in ngOnInit', () => {
    it('should set value for selectedAnnotationGroup', () => {
      const selectedAnnotationGroup = <any>{
        id: 'annotationGroupId',
        estimateId: 'estimateId',
      };
      stateService.selectedAnnotationGroup$ = of(selectedAnnotationGroup);
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.selectedAnnotationGroup).toBe(selectedAnnotationGroup);
    });
  });

  describe('onAnnotationLinkBtnClicked', () => {
    it('should show the spinner when link button is clicked', () => {
      const selectedAnnotationGroup = <any>{
        id: 'annotationGroupId',
        estimateId: 'estimateId',
      };
      stateService.selectedAnnotationGroup$ = of(selectedAnnotationGroup);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;

      component.selectedLineItemId = 'estimateLineItemId';
      fixture.detectChanges();
      const onToggleSpinnerSpy = spyOn(component, 'onToggleSpinner').and.callThrough();

      component.onAnnotationLinkBtnClicked();
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toEqual(true);
      expect(spinner.mepSpinnerSize).toEqual('large');
      expect(spinner.mepSpinnerPosition).toEqual('centre');
      expect(onToggleSpinnerSpy).toHaveBeenCalledOnceWith(true);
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
        const onToggleSpinnerSpy = spyOn(component, 'onToggleSpinner').and.callThrough();

        fixture.detectChanges();

        const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
        expect(spinner.mepSpinner).toEqual(false);
        expect(onToggleSpinnerSpy).toHaveBeenCalledOnceWith(false);
      });
    });

    it('should call linkLineItemAnnotation with correct count and length quantities when link button is clicked', () => {
      let groupQuantities: Quantities = <any>{
        countedCount: 3,
        countedLength: 3.5,
      };
      const annotationQuantityProcessor = TestBed.inject(AnnotationQuantityProcessor);
      (annotationQuantityProcessor.getGroupQuantities as jasmine.Spy).and.returnValue(groupQuantities);
      const selectedAnnotationGroup = <any>{
        id: 'annotationGroupId',
        estimateId: 'estimateId',
      };
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.selectedLineItemId = 'estimateLineItemId';
      component.itemDescription = 'itemDescription';
      stateService.selectedAnnotationGroup$ = of(selectedAnnotationGroup);
      const linkLineItemAnnotationSpy = spyOn(stateService, 'linkLineItemAnnotation');

      fixture.detectChanges();
      component.onAnnotationLinkBtnClicked();

      expect(linkLineItemAnnotationSpy).toHaveBeenCalledOnceWith({
        estimateLineItemId: 'estimateLineItemId',
        annotationGroupId: selectedAnnotationGroup.id,
        estimateId: selectedAnnotationGroup.estimateId,
        count: groupQuantities.countedCount,
        length: groupQuantities.countedLength,
        itemDescription: 'itemDescription',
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
    it('should disable the link button if there is no annotation selected', () => {
      stateService.selectedAnnotationGroup$ = of(null);

      drawingCanvasSnackbarService.annotationLinkConfig = <any>{
        id: SnackbarNames.AnnotationLink,
      };
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.isDrawingCompareMode = false;
      fixture.detectChanges();
      const mepSnackbar = fixture.debugElement.query(By.directive(SnackbarComponent)).injector.get(SnackbarComponent);

      expect(mepSnackbar.isOkBtnDisabled).toEqual(true);
    });

    it('should enable the link button if there is an annotation selected', () => {
      const annotationGroup: AnnotationGroup = <any>{ id: 'id1' };

      stateService.selectedAnnotationGroup$ = of(annotationGroup);

      drawingCanvasSnackbarService.annotationLinkConfig = <any>{
        id: SnackbarNames.AnnotationLink,
      };
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.isDrawingCompareMode = false;
      fixture.detectChanges();
      const mepSnackbar = fixture.debugElement.query(By.directive(SnackbarComponent)).injector.get(SnackbarComponent);

      expect(mepSnackbar.isOkBtnDisabled).toEqual(false);
    });

    it('should be visible if annotationLinkConfig is not null', () => {
      drawingCanvasSnackbarService.annotationLinkConfig = <any>{
        id: SnackbarNames.AnnotationLink,
      };

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.isDrawingCompareMode = false;
      fixture.detectChanges();
      const mepSnackbar = fixture.debugElement.query(By.directive(SnackbarComponent));

      expect(mepSnackbar).not.toBeNull();
    });

    it('should not be visible if annotationLinkConfig is null', () => {
      drawingCanvasSnackbarService.annotationLinkConfig = null;
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.isDrawingCompareMode = false;
      const mepSnackbar = fixture.debugElement.query(By.directive(SnackbarComponent));
      fixture.detectChanges();

      expect(mepSnackbar).toBeNull();
    });
  });

  it('should stop the spinner when isDeleteTakeoffSuccessfully$ is true', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const stateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'deleteErrorInformation$').and.returnValue(of(undefined));
    spyOnProperty(stateService, 'isDeleteTakeoffSuccessfully$').and.returnValue(of(true));

    const component = fixture.componentInstance;
    const onToggleSpinnerSpy = spyOn(component, 'onToggleSpinner').and.callThrough();

    fixture.detectChanges();

    const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
    expect(spinner.mepSpinner).toEqual(false);
    expect(onToggleSpinnerSpy).toHaveBeenCalledOnceWith(false);
  });

  it('should load the custom items when isDeleteTakeoffSuccessfully$ is true', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const stateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'deleteErrorInformation$').and.returnValue(of(undefined));
    spyOnProperty(stateService, 'isDeleteTakeoffSuccessfully$').and.returnValue(of(true));

    const loadCustomItemsSpy = spyOn(customItemsTakeoffFacade, 'loadCustomItems');

    fixture.detectChanges();

    expect(loadCustomItemsSpy).toHaveBeenCalledTimes(1);
  });

  it('should not stop the spinner when isDeleteTakeoffSuccessfully$ is false', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const stateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'deleteErrorInformation$').and.returnValue(of(undefined));
    spyOnProperty(stateService, 'isDeleteTakeoffSuccessfully$').and.returnValue(of(false));

    const component = fixture.componentInstance;
    const onToggleSpinnerSpy = spyOn(component, 'onToggleSpinner').and.callThrough();

    fixture.detectChanges();

    expect(onToggleSpinnerSpy).not.toHaveBeenCalled();
  });

  it('should not load the custom items when isDeleteTakeoffSuccessfully$ is false', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const stateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'deleteErrorInformation$').and.returnValue(of(undefined));
    spyOnProperty(stateService, 'isDeleteTakeoffSuccessfully$').and.returnValue(of(false));

    const loadCustomItemsSpy = spyOn(customItemsTakeoffFacade, 'loadCustomItems');

    fixture.detectChanges();

    expect(loadCustomItemsSpy).not.toHaveBeenCalled();
  });

  it('should stop the spinner when deleteErrorInformation$ is defined', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const stateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'isDeleteTakeoffSuccessfully$').and.returnValue(of(undefined));
    spyOnProperty(stateService, 'deleteErrorInformation$').and.returnValue(of({ errorMessage: 'error on delete' }));

    const component = fixture.componentInstance;
    const onToggleSpinnerSpy = spyOn(component, 'onToggleSpinner').and.callThrough();

    fixture.detectChanges();

    const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
    expect(spinner.mepSpinner).toEqual(false);
    expect(onToggleSpinnerSpy).toHaveBeenCalledOnceWith(false);
  });

  it('should load the custom items when deleteErrorInformation$ is defined', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const stateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'isDeleteTakeoffSuccessfully$').and.returnValue(of(undefined));
    spyOnProperty(stateService, 'deleteErrorInformation$').and.returnValue(of({ errorMessage: 'error on delete' }));

    const loadCustomItemsSpy = spyOn(customItemsTakeoffFacade, 'loadCustomItems');

    fixture.detectChanges();

    expect(loadCustomItemsSpy).toHaveBeenCalled();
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
      spyOnProperty(stateService, 'isDeleteTakeoffSuccessfully$').and.returnValue(of(undefined));
      spyOnProperty(stateService, 'deleteErrorInformation$').and.returnValue(of(item.deleteErrorInformation));

      const component = fixture.componentInstance;
      const onToggleSpinnerSpy = spyOn(component, 'onToggleSpinner').and.callThrough();

      fixture.detectChanges();

      expect(onToggleSpinnerSpy).not.toHaveBeenCalled();
    });
  });

  [
    { deleteErrorInformation: { errorMessage: null } },
    { deleteErrorInformation: { errorMessage: undefined } },
    { deleteErrorInformation: undefined },
    { deleteErrorInformation: null },
    { deleteErrorInformation: { errorMessage: undefined } },
  ].forEach((item) => {
    it(`should not load the custom items when deleteErrorInformation$ is undefined`, () => {
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'isDeleteTakeoffSuccessfully$').and.returnValue(of(undefined));
      spyOnProperty(stateService, 'deleteErrorInformation$').and.returnValue(of(item.deleteErrorInformation));

      const loadCustomItemsSpy = spyOn(customItemsTakeoffFacade, 'loadCustomItems');

      fixture.detectChanges();

      expect(loadCustomItemsSpy).not.toHaveBeenCalled();
    });
  });

  describe('setDetailWhenIsLinkToEstimateStep()', () => {
    it('should not show annotation link snackbar when takeoff is not progress', () => {
      activeCanvasService.nextTakeoff$ = of(null);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledOnceWith(false);
    });

    it('should not show annotation link snackbar when takeoff is progress, but linking is not progress', () => {
      activeCanvasService.nextTakeoff$ = of({
        takeoffId: 'takeoffId',
        isLinkToEstimatingStep: false,
      } as NextTakeoff);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledOnceWith(false);
    });

    it('should show annotation link snackbar when linking is in progress', () => {
      activeCanvasService.nextTakeoff$ = of({
        takeoffId: 'takeoffId',
        isLinkToEstimatingStep: true,
      } as NextTakeoff);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledOnceWith(true);
    });

    it('should set disableBottomPanel$ and isCanvasToolbarDisabled with true when nextTakeoff is defined', () => {
      activeCanvasService.nextTakeoff$ = of({
        takeoffId: 'takeoffId',
      } as NextTakeoff);

      createComponent();

      const results = [];
      component.disableBottomPanel$.subscribe((result) => {
        results.push(result);
      });

      expect(component.isCanvasToolbarDisabled).toBe(true);
      expect(component.isAnnotationDetailsPanelOpen).toBe(false);
      expect(results[0]).toBe(true);
    });

    it('should set disableBottomPanel$ and isAnnotationDetailsPanelOpen with false when nextTakeoff is undefined', () => {
      activeCanvasService.nextTakeoff$ = of(null);

      createComponent();

      const results = [];
      component.disableBottomPanel$.subscribe((result) => {
        results.push(result);
      });

      expect(component.isCanvasToolbarDisabled).toBe(false);
      expect(component.isAnnotationDetailsPanelOpen).toBe(true);
      expect(results[0]).toBe(false);
    });
  });

  describe('closeAndOpenBottomPanelDuringReviewOnDrawing()', () => {
    it('should close and disable bottom panel when review is in progress', () => {
      const inReviewOnDrawing$ = new BehaviorSubject(false);
      autocountFacade.inReviewOnDrawing$ = inReviewOnDrawing$;

      createComponent();
      inReviewOnDrawing$.next(true);

      const results = [];
      component.disableBottomPanel$.subscribe((result) => {
        results.push(result);
      });
      expect(results[0]).toBe(true);
      expect(component.isBottomPanelOpen).toBe(false);
    });

    it('should open and enable bottom panel when review is no longer progress', () => {
      const inReviewOnDrawing$ = new BehaviorSubject(true);
      autocountFacade.inReviewOnDrawing$ = inReviewOnDrawing$;

      createComponent();
      inReviewOnDrawing$.next(false);

      const results = [];
      component.disableBottomPanel$.subscribe((result) => {
        results.push(result);
      });
      expect(results[0]).toBe(false);
      expect(component.isBottomPanelOpen).toBe(true);
    });
  });

  it('should call loadCustomItems when the replacement is successful', () => {
    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const spy = spyOn(customItemsTakeoffFacade, 'loadCustomItems');

    component.onReplacementSuccess();

    expect(spy).toHaveBeenCalledOnceWith();
  });

  describe('routing', () => {
    it('should set activeBottomPanel with AuditTrail when navigating to the route with the path: /estimate-takeoff/audit-trail ', () => {
      router = TestBed.inject(Router);
      spyOnProperty(router, 'events').and.returnValue(routerEventsSubject.asObservable());

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const onTakeOffToolbarAuditTrailSpy = spyOn(component, 'onTakeOffToolbarAuditTrail');

      const navigationStartEvent = new NavigationStart(1, '/estimate-takeoff/audit-trail');
      routerEventsSubject.next(navigationStartEvent);
      expect(component.activeToolbarItem).toBe(ToolbarOptions.AuditTrail);
      expect(onTakeOffToolbarAuditTrailSpy).toHaveBeenCalledTimes(1);
    });

    it('should not set activeBottomPanel with AuditTrail if activeToolbarItem is already set as AuditTrail', () => {
      router = TestBed.inject(Router);
      spyOnProperty(router, 'events').and.returnValue(routerEventsSubject.asObservable());

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.activeToolbarItem = ToolbarOptions.AuditTrail;
      fixture.detectChanges();

      const onTakeOffToolbarAuditTrailSpy = spyOn(component, 'onTakeOffToolbarAuditTrail');
      const navigationStartEvent = new NavigationStart(1, '/estimate-takeoff/audit-trail');
      routerEventsSubject.next(navigationStartEvent);

      expect(onTakeOffToolbarAuditTrailSpy).toHaveBeenCalledTimes(0);
    });
  });

  describe('automatic fittings preview', () => {
    it('should set automaticFittingsEnabled to true and clear solutions from state when the automatic fittings process is enabled from the toggle, item is not assembly and the measure type is length when takeoff started', () => {
      stateService.featureAutomaticFittings$ = of(true);
      stateService.featureDevAutomaticFittingsPreview$ = of(true);
      stateService.currentAnnotation$ = of(<any>{});

      const automaticFittingsToggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
      automaticFittingsToggleFacade.isFittingGenerationEnabled$ = of(true);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      takeoffSubject.next(<any>{ id: '1', measureType: ItemMeasureType.Length, catalog: Catalog.TopazComponent });

      expect(component.automaticFittingsEnabled).toEqual(true);
    });

    it('should set automaticFittingsEnabled to true and clear solutions from state when the automatic fittings process is enabled, item is not assembly and measure type changes to length', () => {
      stateService.featureAutomaticFittings$ = of(true);
      stateService.featureDevAutomaticFittingsPreview$ = of(true);
      stateService.currentAnnotation$ = of(<any>{});

      const automaticFittingsToggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
      automaticFittingsToggleFacade.isFittingGenerationEnabled$ = of(true);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      takeoffSubject.next(<any>{ id: '1', measureType: ItemMeasureType.Count, catalog: Catalog.TopazComponent });
      measureTypeChangedSubject.next({ measureType: ItemMeasureType.Length });

      expect(component.automaticFittingsEnabled).toEqual(true);
    });

    it('should set automaticFittingsEnabled to false and unsubscribe AF events when the automatic fittings process is disabled from the toggle', () => {
      stateService.featureAutomaticFittings$ = of(true);
      stateService.featureDevAutomaticFittingsPreview$ = of(true);
      stateService.currentAnnotation$ = of(<any>{});

      const automaticFittingsToggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
      automaticFittingsToggleFacade.isFittingGenerationEnabled$ = of(false);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      const unsubscribeAutomaticFittingsSpy = spyOn(component.unsubscribeAutomaticFittings$, 'next');

      fixture.detectChanges();

      takeoffSubject.next(<any>{ id: '1', catalog: Catalog.TopazComponent });

      expect(component.automaticFittingsEnabled).toEqual(false);
      expect(unsubscribeAutomaticFittingsSpy).toHaveBeenCalledTimes(2);
    });

    it('should set automaticFittingsEnabled to false and unsubscribe AF events when the automatic fittings process is disabled on changing measure type to count', () => {
      stateService.featureAutomaticFittings$ = of(true);
      stateService.featureDevAutomaticFittingsPreview$ = of(true);
      stateService.currentAnnotation$ = of(<any>{});

      const automaticFittingsToggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
      automaticFittingsToggleFacade.isFittingGenerationEnabled$ = of(true);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      const unsubscribeAutomaticFittingsSpy = spyOn(component.unsubscribeAutomaticFittings$, 'next');

      fixture.detectChanges();

      takeoffSubject.next(<any>{ id: '1', measureType: ItemMeasureType.Length, catalog: Catalog.TopazComponent });
      measureTypeChangedSubject.next({ measureType: ItemMeasureType.Count });

      expect(component.automaticFittingsEnabled).toEqual(false);
      expect(unsubscribeAutomaticFittingsSpy).toHaveBeenCalledTimes(2);
    });

    [Catalog.Assemblies, Catalog.AssemblyLibrary].forEach((assembly) => {
      it('should set automaticFittingsEnabled to false when the takeoff item is an assembly', () => {
        stateService.featureAutomaticFittings$ = of(true);
        stateService.featureDevAutomaticFittingsPreview$ = of(true);
        stateService.currentAnnotation$ = of(<any>{});

        const automaticFittingsToggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
        automaticFittingsToggleFacade.isFittingGenerationEnabled$ = of(false);

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        const unsubscribeAutomaticFittingsSpy = spyOn(component.unsubscribeAutomaticFittings$, 'next');

        fixture.detectChanges();

        takeoffSubject.next(<any>{ id: '1', measureType: ItemMeasureType.Length, catalog: assembly });

        expect(component.automaticFittingsEnabled).toEqual(false);
        expect(unsubscribeAutomaticFittingsSpy).toHaveBeenCalledTimes(2);
      });

      [
        [ItemMeasureType.Count, ItemMeasureType.Length],
        [ItemMeasureType.Length, ItemMeasureType.Count],
      ].forEach(([actualMeasureType, nextMeasureType]) => {
        it(`should set automaticFittingsEnabled to false and clear solutions from state when the automatic fittings process is enabled, item is assembly and measure type changes to ${nextMeasureType}`, () => {
          stateService.featureAutomaticFittings$ = of(true);
          stateService.featureDevAutomaticFittingsPreview$ = of(true);
          stateService.currentAnnotation$ = of(<any>{});

          const automaticFittingsToggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
          automaticFittingsToggleFacade.isFittingGenerationEnabled$ = of(true);

          const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
          const component = fixture.componentInstance;
          fixture.detectChanges();

          takeoffSubject.next(<any>{ id: '1', measureType: actualMeasureType, catalog: assembly });
          measureTypeChangedSubject.next({ measureType: nextMeasureType });

          expect(component.automaticFittingsEnabled).toEqual(false);
        });
      });
    });

    describe('drawing a line segment', () => {
      [
        {
          previous: <any>{
            id: '3',
            description: 'description',
            annotations: [],
          },
          current: <any>{
            id: '3',
            description: 'description',
            annotations: [
              <any>{ id: '11', connectionIds: [<any>{ lineId: '12' }] },
              <any>{ id: '12', counted: true },
              <any>{ id: '13', connectionIds: [<any>{ lineId: '12' }, <any>{ lineId: '14' }], counted: true },
            ],
          },
        },
        {
          previous: <any>{
            id: '2',
            description: 'description',
            annotations: [
              <any>{ id: '11', connectionIds: [<any>{ lineId: '12' }] },
              <any>{ id: '12', counted: true },
              <any>{ id: '13', connectionIds: [<any>{ lineId: '12' }, <any>{ lineId: '14' }], counted: true },
            ],
          },
          current: <any>{
            id: '2',
            description: 'description',
            annotations: [
              <any>{ id: '11', connectionIds: [<any>{ lineId: '12' }] },
              <any>{ id: '12', counted: true },
              <any>{ id: '13', connectionIds: [<any>{ lineId: '12' }, <any>{ lineId: '14' }], counted: true },
              <any>{ id: '14', counted: true },
              <any>{ id: '15', connectionIds: [<any>{ lineId: '14' }, <any>{ lineId: '16' }], counted: true },
            ],
          },
        },
      ].forEach((testCase) => {
        it('should call addConnector with the last circle and line drawn when the automatic fittings process is enabled and both are counted elements', () => {
          const currentAnnotationSubject = new Subject<AnnotationGroup<Annotation>>();

          stateService.featureAutomaticFittings$ = of(true);
          stateService.featureDevAutomaticFittingsPreview$ = of(true);
          stateService.currentAnnotation$ = currentAnnotationSubject.asObservable();

          const automaticFittingsToggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
          automaticFittingsToggleFacade.isFittingGenerationEnabled$ = of(true);

          const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
          const addConnectorSpy = spyOn(automaticFittingsFacade, 'addConnector');

          const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
          fixture.componentInstance;
          fixture.detectChanges();

          takeoffSubject.next(<any>{ id: '1', measureType: ItemMeasureType.Length, catalog: Catalog.TopazComponent });

          currentAnnotationSubject.next(testCase.previous);

          const length = testCase.current.annotations.length;
          const expectedCircle = testCase.current.annotations[length - 1];
          const expectedLine = testCase.current.annotations[length - 2];
          currentAnnotationSubject.next(testCase.current);

          expect(addConnectorSpy).toHaveBeenCalledOnceWith(expectedCircle, expectedLine, {
            id: testCase.current.id,
            description: testCase.current.description,
          });
        });
      });

      [
        {
          previous: <any>{
            id: '3',
            description: 'description',
            annotations: [],
          },
          current: <any>{
            id: '3',
            description: 'description',
            annotations: [
              <any>{ id: '11', connectionIds: [<any>{ lineId: '12' }] },
              <any>{ id: '12' },
              <any>{ id: '13', connectionIds: [<any>{ lineId: '12' }, <any>{ lineId: '14' }], counted: true },
            ],
          },
        },
        {
          previous: <any>{
            id: '2',
            description: 'description',
            annotations: [
              <any>{ id: '11', connectionIds: [<any>{ lineId: '12' }] },
              <any>{ id: '12' },
              <any>{ id: '13', connectionIds: [<any>{ lineId: '12' }, <any>{ lineId: '14' }], counted: true },
            ],
          },
          current: <any>{
            id: '2',
            description: 'description',
            annotations: [
              <any>{ id: '11', connectionIds: [<any>{ lineId: '12' }] },
              <any>{ id: '12' },
              <any>{ id: '13', connectionIds: [<any>{ lineId: '12' }, <any>{ lineId: '14' }], counted: true },
              <any>{ id: '14', counted: true },
              <any>{ id: '15', connectionIds: [<any>{ lineId: '14' }, <any>{ lineId: '16' }] },
            ],
          },
        },
      ].forEach((testCase) => {
        it('should not call addConnector when the automatic fittings process is enabled and one of the drawn elements is not counted', () => {
          const currentAnnotationSubject = new Subject<AnnotationGroup<Annotation>>();

          stateService.featureAutomaticFittings$ = of(true);
          stateService.featureDevAutomaticFittingsPreview$ = of(true);
          stateService.currentAnnotation$ = currentAnnotationSubject.asObservable();

          const automaticFittingsToggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
          automaticFittingsToggleFacade.isFittingGenerationEnabled$ = of(true);

          const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
          const addConnectorSpy = spyOn(automaticFittingsFacade, 'addConnector');

          const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
          fixture.componentInstance;
          fixture.detectChanges();

          takeoffSubject.next(<any>{ id: '1', measureType: ItemMeasureType.Length, catalog: Catalog.TopazComponent });

          currentAnnotationSubject.next(testCase.previous);
          currentAnnotationSubject.next(testCase.current);

          expect(addConnectorSpy).not.toHaveBeenCalled();
        });
      });
    });

    describe('undo of a line segment', () => {
      [
        {
          previous: <any>{
            id: '3',
            description: 'description',
            annotations: [
              <any>{ id: '11', connectionIds: [<any>{ lineId: '12' }] },
              <any>{ id: '12', counted: true },
              <any>{ id: '13', connectionIds: [<any>{ lineId: '12' }, <any>{ lineId: '14' }], counted: true },
            ],
          },
          current: <any>{
            id: '3',
            description: 'description',
            annotations: [],
          },
        },
        {
          previous: <any>{
            id: '2',
            description: 'description',
            annotations: [
              <any>{ id: '11', connectionIds: [<any>{ lineId: '12' }] },
              <any>{ id: '12', counted: true },
              <any>{ id: '13', connectionIds: [<any>{ lineId: '12' }, <any>{ lineId: '14' }], counted: true },
              <any>{ id: '14', counted: true },
              <any>{ id: '15', connectionIds: [<any>{ lineId: '14' }, <any>{ lineId: '16' }], counted: true },
            ],
          },
          current: <any>{
            id: '2',
            description: 'description',
            annotations: [
              <any>{ id: '11', connectionIds: [<any>{ lineId: '12' }] },
              <any>{ id: '12', counted: true },
              <any>{ id: '13', connectionIds: [<any>{ lineId: '12' }, <any>{ lineId: '14' }], counted: true },
            ],
          },
        },
      ].forEach((testCase) => {
        it('should call removeLastConnector on undo of a line segment when the automatic fittings process is enabled and undone elements are counted', () => {
          const currentAnnotationSubject = new Subject<AnnotationGroup<Annotation>>();

          stateService.featureAutomaticFittings$ = of(true);
          stateService.featureDevAutomaticFittingsPreview$ = of(true);
          stateService.currentAnnotation$ = currentAnnotationSubject.asObservable();

          const automaticFittingsToggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
          automaticFittingsToggleFacade.isFittingGenerationEnabled$ = of(true);

          const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
          const removeLastConnectorSpy = spyOn(automaticFittingsFacade, 'removeLastConnector');

          const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
          fixture.componentInstance;
          fixture.detectChanges();

          takeoffSubject.next(<any>{ id: '1', measureType: ItemMeasureType.Length, catalog: Catalog.TopazComponent });

          currentAnnotationSubject.next(testCase.previous);
          currentAnnotationSubject.next(testCase.current);

          expect(removeLastConnectorSpy).toHaveBeenCalledTimes(1);
        });
      });

      [
        {
          previous: <any>{
            id: '3',
            description: 'description',
            annotations: [
              <any>{ id: '11', connectionIds: [<any>{ lineId: '12' }] },
              <any>{ id: '12', counted: true },
              <any>{ id: '13', connectionIds: [<any>{ lineId: '12' }, <any>{ lineId: '14' }] },
            ],
          },
          current: <any>{
            id: '3',
            description: 'description',
            annotations: [],
          },
        },
        {
          previous: <any>{
            id: '2',
            description: 'description',
            annotations: [
              <any>{ id: '11', connectionIds: [<any>{ lineId: '12' }] },
              <any>{ id: '12' },
              <any>{ id: '13', connectionIds: [<any>{ lineId: '12' }, <any>{ lineId: '14' }], counted: true },
            ],
          },
          current: <any>{
            id: '2',
            description: 'description',
            annotations: [],
          },
        },
      ].forEach((testCase) => {
        it('should not call removeLastConnector when the automatic fittings process is enabled but one of the undone elements is not counted', () => {
          const currentAnnotationSubject = new Subject<AnnotationGroup<Annotation>>();

          stateService.featureAutomaticFittings$ = of(true);
          stateService.featureDevAutomaticFittingsPreview$ = of(true);
          stateService.currentAnnotation$ = currentAnnotationSubject.asObservable();

          const automaticFittingsToggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
          automaticFittingsToggleFacade.isFittingGenerationEnabled$ = of(true);

          const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
          const removeLastConnectorSpy = spyOn(automaticFittingsFacade, 'removeLastConnector');

          const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
          fixture.componentInstance;
          fixture.detectChanges();

          takeoffSubject.next(<any>{ id: '1', measureType: ItemMeasureType.Length, catalog: Catalog.TopazComponent });

          currentAnnotationSubject.next(testCase.previous);
          currentAnnotationSubject.next(testCase.current);

          expect(removeLastConnectorSpy).not.toHaveBeenCalled();
        });
      });

      [
        {
          previous: <any>{
            id: '3',
            description: 'description',
            annotations: [<any>{ id: '11', connectionIds: [<any>{ lineId: '12' }] }],
          },
          current: <any>{
            id: '3',
            description: 'description',
            annotations: [],
          },
        },
        {
          previous: <any>{
            id: '2',
            description: 'description',
            annotations: [],
          },
          current: <any>{
            id: '2',
            description: 'description',
            annotations: [],
          },
        },
      ].forEach((testCase) => {
        it('should not call removeLastConnector when the automatic fittings process is enabled but one of the undone elements is undefined', () => {
          const currentAnnotationSubject = new Subject<AnnotationGroup<Annotation>>();

          stateService.featureAutomaticFittings$ = of(true);
          stateService.featureDevAutomaticFittingsPreview$ = of(true);
          stateService.currentAnnotation$ = currentAnnotationSubject.asObservable();

          const automaticFittingsToggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
          automaticFittingsToggleFacade.isFittingGenerationEnabled$ = of(true);

          const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
          const removeLastConnectorSpy = spyOn(automaticFittingsFacade, 'removeLastConnector');

          const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
          fixture.componentInstance;
          fixture.detectChanges();

          takeoffSubject.next(<any>{ id: '1', measureType: ItemMeasureType.Length, catalog: Catalog.TopazComponent });

          currentAnnotationSubject.next(testCase.previous);
          currentAnnotationSubject.next(testCase.current);

          expect(removeLastConnectorSpy).not.toHaveBeenCalled();
        });
      });
    });

    it('should unsubscribe AF events when takeoffFinished$ emits and automaticFittingsEnabled is true', () => {
      stateService.featureAutomaticFittings$ = of(true);
      stateService.featureDevAutomaticFittingsPreview$ = of(true);
      stateService.currentAnnotation$ = of(<any>{});

      const automaticFittingsToggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
      automaticFittingsToggleFacade.isFittingGenerationEnabled$ = of(true);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      const unsubscribeAutomaticFittingsSpy = spyOn(component.unsubscribeAutomaticFittings$, 'next');
      fixture.detectChanges();

      takeoffSubject.next(<any>{ id: '1', measureType: ItemMeasureType.Length, catalog: Catalog.TopazComponent });
      expect(component.automaticFittingsEnabled).toEqual(true);

      takeoffFinishedSubject.next();
      expect(unsubscribeAutomaticFittingsSpy).toHaveBeenCalledTimes(2);
    });

    it('should clear solutions from state when the quantity is cleared, the automatic fittings process is enabled and solutions are generated', () => {
      stateService.featureAutomaticFittings$ = of(true);
      stateService.featureDevAutomaticFittingsPreview$ = of(true);
      stateService.currentAnnotation$ = of(<any>{});

      const automaticFittingsToggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
      automaticFittingsToggleFacade.isFittingGenerationEnabled$ = of(true);

      const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
      const clearSolutionsFromStateSpy = spyOn(automaticFittingsFacade, 'clearSolutionsFromState');

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.automaticFittingsEnabled = true;
      takeoffQtyClearedSubject.next();

      expect(clearSolutionsFromStateSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('isCanvasDetached$', () => {
    it('should hide canvas if canvas is detachable and is detached', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isCanvasVisible = true;
      fixture.detectChanges();

      isCanvasDetachableSubject.next(true);
      isCanvasDetachedSubject.next(true);

      expect(component.isCanvasVisible).toBe(false);
    });

    it('should restore canvas if canvas is detachable and is NOT detached', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isCanvasVisible = false;
      fixture.detectChanges();

      isCanvasDetachableSubject.next(true);
      isCanvasDetachedSubject.next(false);

      expect(component.isCanvasVisible).toBe(true);
    });

    [true, false].forEach((isCanvasDetach) => {
      it('should not change the visibility of canvas if canvas is NOT detachable', () => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        isCanvasDetachableSubject.next(false);
        isCanvasDetachedSubject.next(isCanvasDetach);

        expect(component.isCanvasVisible).toBe(true);
      });
    });
  });

  it('should not show split area if isCanvasVisible is false', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    fixture.componentInstance.isCanvasVisible = false;
    fixture.detectChanges();

    const takeoffCanvasSplitArea = fixture.debugElement.query(By.css('#takeoffCanvasSplitArea'));

    expect(takeoffCanvasSplitArea).toBeNull();
  });

  it('should show split area if isCanvasVisible is true', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    fixture.componentInstance.isCanvasVisible = true;
    fixture.detectChanges();

    const takeoffCanvasSplitArea = fixture.debugElement.query(By.css('#takeoffCanvasSplitArea'));

    expect(takeoffCanvasSplitArea).toBeDefined();
  });

  describe('updateDescriptionsByTakeoffIds', () => {
    [
      {
        isLineItemReplacedStatus: false,
        selectedLineItem: <EstimateLineItem>{
          itemDescription: 'description',
        },
        selectItemFromAuditTrailEmit: <any>{
          id: 'selectId',
        },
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

        const updateDescriptionsByTakeoffIdsSpy = spyOn(stateService, 'updateDescriptionsByTakeoffIds');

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

      const updateDescriptionsByTakeoffIdsSpy = spyOn(stateService, 'updateDescriptionsByTakeoffIds');

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const selectItemFromAuditTrailMock = 'selectedAuditTrailItemId';
      component.onSelectItemIdFromAuditTrail(selectItemFromAuditTrailMock);
      fixture.detectChanges();

      expect(updateDescriptionsByTakeoffIdsSpy).toHaveBeenCalledOnceWith(expectedPayload);
    });
  });
});
