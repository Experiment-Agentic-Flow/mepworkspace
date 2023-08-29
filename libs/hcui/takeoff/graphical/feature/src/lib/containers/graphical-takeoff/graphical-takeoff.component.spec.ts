import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AssemblyType, DiscriminatorIndustry, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import {
  CANVAS_CALLBACK_NAME,
  CANVAS_OBJECT_GROUP_TYPE,
  CanvasCommand,
  COMMAND,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import {
  ActiveCanvasService,
  CanvasManager,
  NextTakeoff,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  SnackbarNames,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationQuantityProcessor,
  Quantities,
} from '@hcworkspace/shared/estimating/annotations/util';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import {
  CompareDrawingsComponent,
  DrawingCanvasSnackbarService,
  MainGraphicalTakeoffComponent,
  ToolsProvider,
} from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { SnackbarComponent } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffCommittedEventArgs,
} from '@hcworkspace/takeoff/estimate/feature';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { GraphicalTakeoffFacade, StateService } from '@hcworkspace/takeoff/graphical/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { TakeoffBottomPanelComponent } from '../../components/takeoff-bottom-panel/takeoff-bottom-panel.component';
import { TakeoffBottomPanelType } from '../../models/takeoff-bottom-panel-type.model';
import { GraphicalTakeoffComponent } from './graphical-takeoff.component';
import { KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { NavigationStart, Router, RouterEvent } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { TakeoffReplaceItemComponent } from 'libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-audit-trail-item-replace/takeoff-audit-trail-item-replace.component';
import { AutomaticFittingsFacade, AutomaticFittingsToggleFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';

describe('GraphicalTakeoffComponent', () => {
  let component: GraphicalTakeoffComponent;
  let fixture: ComponentFixture<GraphicalTakeoffComponent>;
  let router: Router;
  let customItemsTakeoffFacade: CustomItemsTakeoffFacade;

  const takeoffSubject = new Subject<ActiveTakeoff>();
  const measureTypeChangedSubject = new Subject<{ measureType: ItemMeasureType }>();
  const takeoffFinishedSubject = new Subject<void>();
  const takeoffQtyClearedSubject = new Subject<void>();
  const routerEventsSubject = new Subject<any>();

  beforeEach(async () => {
    const navigationFacadeStub = MockService(NavigationFacade);
    const localStorageServiceStub = MockService(LocalStorageService);
    const toastServiceStub = MockService(ToastService);
    const coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      activeTakeoff$: takeoffSubject.asObservable(),
      takeoffStarted$: takeoffSubject.asObservable(),
      measureTypeChanged$: measureTypeChangedSubject.asObservable(),
      takeoffQuantityCleared$: takeoffQtyClearedSubject.asObservable(),
      takeoffFinished$: takeoffFinishedSubject.asObservable(),
    });

    const stateServiceStub = MockService(StateService, {
      selectedEstimate$: of(<any>{ industry: undefined }),
      currentAnnotation$: of(<any>{ id: '12345' }),
      isAnnotationGroupUpdated$: of(false),
      featureAutomaticFittings$: of(false),
      isAnnotationGroupDeleted$: of(false),
      currentLineItemQuantity$: EMPTY,
      selectedDrawing$: of(<any>{}),
      selectedEstimateId$: of('1234'),
      isAssembliesTakeoffEnabled$: of(false),
      currentAnnotationQuantities$: of(<any>{}),
      annotationGroups$: of(<any>[]),
      isAutoFittingsToggled$: of(false),
      selectedLineItem$: EMPTY,
      userId$: of('12343'),
      userName$: of('test user'),
      hvacIndustryEnabled$: of(false),
      featureDevBreadcrumbs$: of(false),
      featureDevRefactorTakeoff$: of(false),
      featureDevRefactorAssemblyTakeoff$: of(false),
      featureDevRefactorCustomTakeoff$: of(false),
      isDeleteTakeoffSagaEnabled$: of(false),
      featureLinkUnlinkAnnotation$: of(false),
      isLinkedSuccessfully$: of(false),
      isAutoRenameSnapshotPanelOpen$: EMPTY,
      selectedAnnotationGroup$: of(<any>{}),
      linkErrorInformation$: of(),
      cancelCurrentTakeoff: () => {},
      clearSelectedLineItem: () => {},
      createAnnotationGroup: () => {},
      resetCurrentTakeoff: () => {},
      updateSelectedLineItemQuantity: () => {},
      updateSelectedAssemblyQuantities: () => {},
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
      featureDevAutomaticFittingsPreview$: of(false)
    });

    const graphicalTakeoffFacadeStub = MockService(GraphicalTakeoffFacade, {
      saveAnnotationsSuccess$: of(false),
      updateScaleSuccess$: of(false),
      deleteTakeoff: () => {},
      saveAnnotations: () => {},
      updateAnnotationGroup: () => {},
      updateScale: () => {},
      updateLineItemAnnotationGroup: () => {},
      deleteLineItemsByAnnotations: () => {},
    });

    const drawingSnackbarServiceStub = MockService(DrawingCanvasSnackbarService, {
      toggleAnnotationLink: () => {},
    });

    const annotationQuantityProcessorStub = MockService(AnnotationQuantityProcessor, {
      getGroupQuantities() {
        return <Quantities>{};
      },
    });

    const canvasManagerStub = MockService(CanvasManager, {
      disableAllTakeoffSelection() {},
      disableAnnotationGroupSelection() {},
      resetAllAnnotationsSelectionBehavior() {},
    });

    const annotationObjectInfoStub = MockService(AnnotationObjectInfo, {
      canGroupBeLinkedWithEstimating() {
        return false;
      },
    });

    const activeCanvasServiceStub = MockService(ActiveCanvasService, {
      clearNextTakeoff() {},
      nextTakeoff$: of(null),
      setNextTakeoff() {},
    });

    const toolsProviderStub = <any>{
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
    };

    customItemsTakeoffFacade = MockService(CustomItemsTakeoffFacade);

    const automaticFittingsFacadeStub = MockService(AutomaticFittingsFacade, {
      clearSolutionsFromState() {},
      addConnector() {},
      removeLastConnector() {}
    });

    const automaticFittingsToggleFacadeStub = MockService(AutomaticFittingsToggleFacade, {
      isFittingGenerationEnabled$: of(false)
    });

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, RouterTestingModule],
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
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: GraphicalTakeoffFacade, useValue: graphicalTakeoffFacadeStub },
        { provide: NavigationFacade, useValue: navigationFacadeStub },
        { provide: ToastService, useValue: toastServiceStub },
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
        { provide: LocalStorageService, useValue: localStorageServiceStub },
        { provide: DrawingCanvasSnackbarService, useValue: drawingSnackbarServiceStub },
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantityProcessorStub },
        { provide: CanvasManager, useValue: canvasManagerStub },
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfoStub },
        { provide: ActiveCanvasService, useValue: activeCanvasServiceStub },
        { provide: ToolsProvider, useValue: toolsProviderStub },
        { provide: CustomItemsTakeoffFacade, useValue: customItemsTakeoffFacade },
        { provide: AutomaticFittingsFacade, useValue: automaticFittingsFacadeStub },
        { provide: AutomaticFittingsToggleFacade, useValue: automaticFittingsToggleFacadeStub },
      ],
    }).compileComponents();
  });

  it('should create component', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('showHvacTakeoff$', () => {
    it('should return true if the hvac industry enabled flag is set true and the selected estimate is of type HVAC ', () => {
      const stateService = TestBed.inject(StateService);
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

  describe('Takeoff / Annotations Orchestration', () => {
    describe('measureTypeChanged$', () => {
      it('should reset takeoff and create a new annotation group', fakeAsync(() => {
        const stateService = TestBed.inject(StateService);
        stateService.featureDevRefactorTakeoff$ = of(true);

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;

        spyOn(stateService, 'resetCurrentTakeoff');
        spyOn(stateService, 'createAnnotationGroup');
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

        expect(stateService.resetCurrentTakeoff).toHaveBeenCalled();
        expect(stateService.createAnnotationGroup).toHaveBeenCalled();
      }));
    });

    describe('takeoffQuantityCleared$', () => {
      it('should reset takeoff and create a new annotation group', fakeAsync(() => {
        const stateService = TestBed.inject(StateService);
        stateService.featureDevRefactorTakeoff$ = of(true);

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        spyOn(stateService, 'resetCurrentTakeoff');
        spyOn(stateService, 'createAnnotationGroup');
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

        expect(stateService.resetCurrentTakeoff).toHaveBeenCalled();
        expect(stateService.createAnnotationGroup).toHaveBeenCalled();
      }));
    });

    describe('takeoffStarted$', () => {
      it('for digital drawing - should close the bottom panel, reset takeoff, create a new annotation group', fakeAsync(() => {
        const stateService = TestBed.inject(StateService);
        stateService.featureDevRefactorTakeoff$ = of(true);
        stateService.userId$ = of('user123');
        stateService.userName$ = of('Test user');

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        stateService.selectedEstimateId$ = of('EST_123');
        spyOn(stateService, 'resetCurrentTakeoff');
        spyOn(stateService, 'createAnnotationGroup');
        spyOn(component, 'closeBottomPanel');
        component.activeDrawing = {
          id: 'Draw1',
          isDigitalDrawing: true,
        };

        fixture.detectChanges();

        takeoffSubject.next(<any>{
          id: '12345',
          measureType: ItemMeasureType.Count,
          description: 'test description',
        });

        //Create annotation group is called from a setTimeout
        tick();

        expect(component.closeBottomPanel).toHaveBeenCalled();
        expect(stateService.resetCurrentTakeoff).toHaveBeenCalled();
        expect(stateService.createAnnotationGroup).toHaveBeenCalledWith({
          drawingId: 'Draw1',
          estimateId: 'EST_123',
          measureType: ItemMeasureType.Count,
          estimateLineItemId: '12345',
          description: 'test description',
          user: {
            id: 'user123',
            name: 'Test user',
          },
        });
      }));

      it(`for non digital drawing - should close the bottom panel and reset takeoff but not create a new annotation group`, fakeAsync(() => {
        const stateService = TestBed.inject(StateService);
        stateService.featureDevRefactorTakeoff$ = of(true);

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        stateService.selectedEstimateId$ = of('EST_123');
        spyOn(stateService, 'resetCurrentTakeoff');
        spyOn(stateService, 'createAnnotationGroup');
        spyOn(component, 'closeBottomPanel');
        component.activeDrawing = {
          id: 'Draw1',
          isDigitalDrawing: false,
        };
        fixture.detectChanges();

        takeoffSubject.next(<any>{
          id: '12345',
          measureType: ItemMeasureType.Count,
        });

        //Create annotation group is called from a setTimeout
        tick();

        expect(component.closeBottomPanel).toHaveBeenCalled();
        expect(stateService.resetCurrentTakeoff).toHaveBeenCalled();
        expect(stateService.createAnnotationGroup).not.toHaveBeenCalled();
      }));
    });

    describe('takeoffFinished$', () => {
      it('should open the bottom panel and call the cancelCurrentTakeoff service to reset annotation state', () => {
        const stateService = TestBed.inject(StateService);
        stateService.featureDevRefactorTakeoff$ = of(true);

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;

        spyOn(stateService, 'cancelCurrentTakeoff');
        spyOn(component, 'openBottomPanel');
        fixture.detectChanges();

        takeoffFinishedSubject.next();

        expect(component.openBottomPanel).toHaveBeenCalled();
        expect(stateService.cancelCurrentTakeoff).toHaveBeenCalled();
      });
    });

    describe('Count Annotation Drawn', () => {
      it('should ignore annotation quantities until a positive value is receieved', () => {
        const quantitySubject = new BehaviorSubject<any>(undefined);

        const stateService = TestBed.inject(StateService);
        stateService.featureDevRefactorTakeoff$ = of(true);
        stateService.currentAnnotation$ = of({ id: 'annotation-group-A' } as any);
        stateService.currentAnnotationQuantities$ = quantitySubject.asObservable();

        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const updateCountSpy = spyOn(coreTakeoffFacade, 'updateTakeoffCount');

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        fixture.detectChanges();
        quantitySubject.next({ countedCount: 0 });
        quantitySubject.next({ countedCount: 1 });

        expect(updateCountSpy).toHaveBeenCalledOnceWith(1);
      });

      it('should update the takeoff count when a count annotation is drawn', () => {
        const quantitySubject = new BehaviorSubject<any>({ countedCount: 0 });

        const stateService = TestBed.inject(StateService);
        stateService.featureDevRefactorTakeoff$ = of(true);
        stateService.currentAnnotation$ = of({ id: 'annotation-group-A' } as any);
        stateService.currentAnnotationQuantities$ = quantitySubject.asObservable();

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

        const stateService = TestBed.inject(StateService);
        stateService.featureDevRefactorTakeoff$ = of(true);
        stateService.currentAnnotation$ = annotationsSubject.asObservable();
        stateService.currentAnnotationQuantities$ = quantitySubject.asObservable();

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        fixture.detectChanges();

        annotationsSubject.next({ id: 'annotation-group-B' });

        expect(quantitySubject.observers.length).toEqual(2);
      });
    });

    describe('Length Annotation Drawn', () => {
      it('should ignore annotation length quantities until a positive value is receieved', () => {
        const quantitySubject = new BehaviorSubject<any>(undefined);

        const stateService = TestBed.inject(StateService);
        stateService.featureDevRefactorTakeoff$ = of(true);
        stateService.currentAnnotation$ = of({ id: 'annotation-group-A' } as any);
        stateService.currentAnnotationQuantities$ = quantitySubject.asObservable();

        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const updateLengthSpy = spyOn(coreTakeoffFacade, 'updateTakeoffLength');

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        fixture.detectChanges();

        quantitySubject.next({ countedLength: 0 });
        quantitySubject.next({ countedLength: 1 });

        expect(updateLengthSpy).toHaveBeenCalledOnceWith(1);
      });

      it('should update the takeoff length when a length annotation is drawn', () => {
        const quantitySubject = new BehaviorSubject<any>({ countedLength: 0 });

        const stateService = TestBed.inject(StateService);
        stateService.featureDevRefactorTakeoff$ = of(true);
        stateService.currentAnnotation$ = of({ id: 'annotation-group-A' } as any);
        stateService.currentAnnotationQuantities$ = quantitySubject.asObservable();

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

        const stateService = TestBed.inject(StateService);
        stateService.featureDevRefactorTakeoff$ = of(true);
        stateService.currentAnnotation$ = annotationsSubject.asObservable();
        stateService.currentAnnotationQuantities$ = quantitySubject.asObservable();

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        fixture.detectChanges();

        annotationsSubject.next({ id: 'annotation-group-B' });

        expect(quantitySubject.observers.length).toEqual(2);
      });
    });
  });

  describe('showAssembliesTakeoff$', () => {
    it('should return true if the assemblies takeoff flag is enabled and the selected estimate is not of type HVAC ', () => {
      const stateService = TestBed.inject(StateService);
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

  it('updateLineItemAnnotationGroup should call updateLineItemAnnotationGroup on the graphicalTakeoffFacade', () => {
    const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
    const updateLineItemAnnotationGroupSpy = spyOn(graphicalTakeoffFacade, 'updateLineItemAnnotationGroup');

    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const mockEventData = { annotationGroup: {} as AnnotationGroup, countedCount: 3, countedLength: 5 };
    const mepDrawingsCanvasBase = fixture.debugElement
      .query(By.directive(MainGraphicalTakeoffComponent))
      .injector.get(MainGraphicalTakeoffComponent);
    mepDrawingsCanvasBase.canvasLineItemAnnotationsUpdated.emit(mockEventData);

    expect(updateLineItemAnnotationGroupSpy).toHaveBeenCalledWith(
      mockEventData.annotationGroup,
      mockEventData.countedCount,
      mockEventData.countedLength
    );
  });

  it('should set activeDrawing', () => {
    const stateService: StateService = TestBed.inject(StateService);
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

  [true, false].forEach((testCase) => {
    it('should set isAutoFittingsToggled', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isAutoFittingsToggled$ = of(testCase);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isAutoFittingsToggled).toEqual(testCase);
    });
  });

  it('should set selectedLineItem', () => {
    const selectedLineItem: EstimateLineItem = <any>{
      estimateId: 'estimateId',
    };
    const stateService: StateService = TestBed.inject(StateService);
    stateService.selectedLineItem$ = of(selectedLineItem);

    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.estimateLineItem).toEqual(selectedLineItem);
  });

  describe('Refresh audit trail', () => {
    it('should refresh audit trail when scale was updated successfully', () => {
      const graphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
      const updatedSubject = new BehaviorSubject(false);
      graphicalTakeoffFacade.updateScaleSuccess$ = updatedSubject.asObservable();
      const stateService = TestBed.inject(StateService);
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
      updatedSubject.next(true);

      expect(refreshAuditTrailSpy).toHaveBeenCalled();
    });

    it('should refresh audit trail when annotation group was updated', () => {
      const graphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
      graphicalTakeoffFacade.updateScaleSuccess$ = of(false);
      const stateService = TestBed.inject(StateService);
      const updatedSubject = new BehaviorSubject(false);
      stateService.isAnnotationGroupUpdated$ = updatedSubject.asObservable();

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.activeBottomPanel = TakeoffBottomPanelType.AuditTrail;
      component.takeoffBottomPanel.auditTrail = <any>{
        refreshAuditTrail() {},
      };
      const refreshAuditTrailSpy = spyOn(component.takeoffBottomPanel.auditTrail, 'refreshAuditTrail');
      fixture.componentInstance.ngOnInit();
      updatedSubject.next(true);

      expect(refreshAuditTrailSpy).toHaveBeenCalled();
    });

    it('should refresh audit trail when annotation group was deleted', () => {
      const stateService = TestBed.inject(StateService);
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
      const graphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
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
      const stateService = TestBed.inject(StateService);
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
      const graphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
      const updatedSubject = new BehaviorSubject(false);
      graphicalTakeoffFacade.updateScaleSuccess$ = updatedSubject.asObservable();
      const stateService = TestBed.inject(StateService);
      stateService.isAnnotationGroupUpdated$ = of(false);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.activeBottomPanel = TakeoffBottomPanelType.Library;
      component.takeoffBottomPanel.auditTrail = <any>{
        refreshAuditTrail() {},
      };
      const refreshAuditTrailSpy = spyOn(component.takeoffBottomPanel.auditTrail, 'refreshAuditTrail');
      fixture.componentInstance.ngOnInit();
      updatedSubject.next(true);

      expect(refreshAuditTrailSpy).not.toHaveBeenCalled();
    });

    it('should not refresh audit trail when annotation group was updated and if selected tab is not AuditTrail', () => {
      const graphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
      graphicalTakeoffFacade.updateScaleSuccess$ = of(false);
      const stateService = TestBed.inject(StateService);
      const updatedSubject = new BehaviorSubject(false);
      stateService.isAnnotationGroupUpdated$ = updatedSubject.asObservable();

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.activeBottomPanel = TakeoffBottomPanelType.CustomItem;
      component.takeoffBottomPanel.auditTrail = <any>{
        refreshAuditTrail() {},
      };
      const refreshAuditTrailSpy = spyOn(component.takeoffBottomPanel.auditTrail, 'refreshAuditTrail');
      fixture.componentInstance.ngOnInit();
      updatedSubject.next(true);

      expect(refreshAuditTrailSpy).not.toHaveBeenCalled();
    });

    it('should not refresh audit trail when annotations were not deleted successfully', () => {
      const stateService = TestBed.inject(StateService);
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
      const stateService = TestBed.inject(StateService);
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
    it('should clear selected line item on active toolbar item change', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'clearSelectedLineItem');

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.detectChanges();

      const takeoffToolbar = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      takeoffToolbar.activeToolbarItemChange.emit();
      fixture.detectChanges();
      tick();

      expect(stateService.clearSelectedLineItem).toHaveBeenCalled();
    }));

    it('should cancel current takeoff on active toolbar item change', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'cancelCurrentTakeoff');

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.detectChanges();

      const takeoffToolbar = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      takeoffToolbar.activeToolbarItemChange.emit();
      fixture.detectChanges();
      tick();

      expect(stateService.cancelCurrentTakeoff).toHaveBeenCalled();
    }));
  });

  describe('deleteTakeoff', () => {
    let graphicalTakeoffFacade: GraphicalTakeoffFacade;
    beforeEach(() => {
      graphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
      spyOn(graphicalTakeoffFacade, 'deleteTakeoff');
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

    it('should delete takeoff when related canvas deleted', () => {
      const mainGraphicalTakeoffComponent = fixture.debugElement
        .query(By.directive(MainGraphicalTakeoffComponent))
        .injector.get(MainGraphicalTakeoffComponent);
      mainGraphicalTakeoffComponent.canvasAnnotationsDeleted.emit({ itemId: '1', itemDescription: 'Item Description' });

      expect(graphicalTakeoffFacade.deleteTakeoff).toHaveBeenCalledWith('1', 'Item Description');
    });

    it('should not delete takeoff when canvas with null item id been deleted', () => {
      const mainGraphicalTakeoffComponent = fixture.debugElement
        .query(By.directive(MainGraphicalTakeoffComponent))
        .injector.get(MainGraphicalTakeoffComponent);
      mainGraphicalTakeoffComponent.canvasAnnotationsDeleted.emit({});

      expect(graphicalTakeoffFacade.deleteTakeoff).not.toHaveBeenCalled();
    });

    it('should delete line items by annotation group when related canvas deleted and automatic fittings', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureAutomaticFittings$ = of(true);

      graphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
      spyOn(graphicalTakeoffFacade, 'deleteLineItemsByAnnotationGroup');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mainGraphicalTakeoffComponent = fixture.debugElement
        .query(By.directive(MainGraphicalTakeoffComponent))
        .injector.get(MainGraphicalTakeoffComponent);
      mainGraphicalTakeoffComponent.canvasAnnotationsDeleted.emit({
        itemId: '1',
        itemDescription: 'Item Description',
        takeoffIdsToDelete: ['1', '2'],
      });

      expect(graphicalTakeoffFacade.deleteLineItemsByAnnotationGroup).toHaveBeenCalledWith(['1', '2'], '1');
    });

    it('should delete line items by annotation group when main item with annotation is deleted from audit trail', () => {
      const stateService = TestBed.inject(StateService);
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

      graphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
      spyOn(graphicalTakeoffFacade, 'deleteLineItemsByAnnotationGroup');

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
      const stateService = TestBed.inject(StateService);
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
      const stateService = TestBed.inject(StateService);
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

  describe('closeBottomPanel', () => {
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

      component.closeBottomPanel();

      expect(component.isSplitDisabled).toEqual(true);
    });

    it('should not set isSplitDisabled if the split area is falsy', () => {
      takeoffToolbarComponent.searchClicked.emit();
      fixture.detectChanges();
      component.splitArea = undefined;
      component.isSplitDisabled = false;

      component.closeBottomPanel();

      expect(component.isSplitDisabled).toEqual(false);
      expect(component.splitComponent).toBeTruthy();
    });

    it('should not set isSplitDisabled if the split component is falsy', () => {
      takeoffToolbarComponent.searchClicked.emit();
      fixture.detectChanges();
      component.splitComponent = undefined;
      component.isSplitDisabled = false;

      component.closeBottomPanel();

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

    it('should set the activeBottomPanel with AuditTrail when calling openBottomPanel', () => {
      component = fixture.componentInstance;
      component.activeBottomPanel = TakeoffBottomPanelType.AuditTrail;
      fixture.detectChanges();

      component.openBottomPanel();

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
      const stateService: StateService = TestBed.inject(StateService);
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
    let graphicalTakeoffFacade: GraphicalTakeoffFacade;
    let drawingCanvasBaseComponent: MainGraphicalTakeoffComponent;
    beforeEach(() => {
      graphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
      spyOn(graphicalTakeoffFacade, 'updateScale');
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

  //New takeoff feature component
  describe('Takeoff add item feature component', () => {
    describe('Disable Takeoff Toolbar', () => {
      it('should disable takeoff toolbar when takeoff additem slider is open', () => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const takeoffBottomPanelComponent = fixture.debugElement
          .query(By.directive(TakeoffBottomPanelComponent))
          .injector.get(TakeoffBottomPanelComponent);
        takeoffBottomPanelComponent.takeoffPanelOpenChange.emit(true);
        fixture.detectChanges();

        const takeoffToolbarComponent = fixture.debugElement
          .query(By.directive(TakeoffToolbarComponent))
          .injector.get(TakeoffToolbarComponent);
        expect(takeoffToolbarComponent.isAddTakeoffDisabled).toBeTruthy();
      });
    });

    describe('Annotation Group Id', () => {
      let currentAnnotationSubject: BehaviorSubject<AnnotationGroup>;

      beforeEach(() => {
        currentAnnotationSubject = new BehaviorSubject(<AnnotationGroup>{
          id: '1',
          annotations: [<Annotation>{ id: '1' }],
        });
        const stateService = TestBed.inject(StateService);
        stateService.currentAnnotation$ = currentAnnotationSubject.asObservable();
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
      });

      it('should set annotation group id to takeoff an item', () => {
        const takeoffBottomComponent = fixture.debugElement
          .query(By.directive(TakeoffBottomPanelComponent))
          .injector.get(TakeoffBottomPanelComponent);
        expect(takeoffBottomComponent.annotationGroupId).toEqual('1');
      });

      it('should not set annotation group id to takeoff an item when there no annotations on annotation group', () => {
        currentAnnotationSubject.next(<AnnotationGroup>{
          id: '2',
          annotations: [],
        });
        fixture.detectChanges();

        const takeoffBottomComponent = fixture.debugElement
          .query(By.directive(TakeoffBottomPanelComponent))
          .injector.get(TakeoffBottomPanelComponent);
        expect(takeoffBottomComponent.annotationGroupId).toBeUndefined();
      });
    });

    describe('Create annotation group', () => {
      let stateService: StateService;
      let drawingSubject: BehaviorSubject<Drawing>;
      let takeoffBottomComponent: TakeoffBottomPanelComponent;

      beforeEach(() => {
        drawingSubject = new BehaviorSubject(<Drawing>{ id: 'Drawing-id-1', isDigitalDrawing: true });
        stateService = TestBed.inject(StateService);
        stateService.selectedEstimateId$ = of('Estimate-id-1');
        stateService.selectedDrawing$ = drawingSubject.asObservable();
        spyOn(stateService, 'createAnnotationGroup');
        spyOn(stateService, 'resetCurrentTakeoff');
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        takeoffBottomComponent = fixture.debugElement
          .query(By.directive(TakeoffBottomPanelComponent))
          .injector.get(TakeoffBottomPanelComponent);
      });

      it('should create annotation group when add takeoff item component is ready', fakeAsync(() => {
        component.userId = 'user123';
        component.username = 'test user';
        takeoffBottomComponent.takeoffPanelComponentReady.emit({
          estimateLineItem: <EstimateLineItem>{
            id: 'Estimate-line-item-id-1',
            measureType: ItemMeasureType.Count,
            itemDescription: 'test 123',
          },
          api: {
            commit: () => {},
            cancel: () => {},
            clearItemQuantity: () => {},
            closeTakeoffPanel: () => {},
          },
        });

        tick(0);

        expect(stateService.createAnnotationGroup).toHaveBeenCalledWith({
          drawingId: 'Drawing-id-1',
          estimateId: 'Estimate-id-1',
          measureType: ItemMeasureType.Count,
          estimateLineItemId: 'Estimate-line-item-id-1',
          description: 'test 123',
          user: {
            id: 'user123',
            name: 'test user',
          },
        });
      }));

      it('should create annotation group when add takeoff item measure type changed', fakeAsync(() => {
        component.userId = 'user123';
        component.username = 'test user';
        takeoffBottomComponent.takeoffMeasureTypeChanged.emit({
          estimateLineItem: <EstimateLineItem>{ id: 'Estimate-line-item-id-1', itemDescription: 'test 123' },
          measureType: ItemMeasureType.Length,
        });

        tick();

        expect(stateService.createAnnotationGroup).toHaveBeenCalledWith({
          drawingId: 'Drawing-id-1',
          estimateId: 'Estimate-id-1',
          measureType: ItemMeasureType.Length,
          estimateLineItemId: 'Estimate-line-item-id-1',
          description: 'test 123',
          user: {
            id: 'user123',
            name: 'test user',
          },
        });
      }));

      it('should reset current annotation when add takeoff item quantity cleared', fakeAsync(() => {
        takeoffBottomComponent.takeoffQuantityCleared.emit({
          estimateLineItem: <EstimateLineItem>{ id: 'Estimate-line-item-id-1', measureType: ItemMeasureType.Length },
        });

        tick();

        expect(stateService.resetCurrentTakeoff).toHaveBeenCalled();
      }));

      it('should create annotation group when add takeoff item quantity cleared', fakeAsync(() => {
        component.userId = 'user123';
        component.username = 'test user';
        takeoffBottomComponent.takeoffQuantityCleared.emit({
          estimateLineItem: <EstimateLineItem>{
            id: 'Estimate-line-item-id-1',
            measureType: ItemMeasureType.Length,
            itemDescription: 'test description',
          },
        });

        tick();

        expect(stateService.createAnnotationGroup).toHaveBeenCalledWith({
          drawingId: 'Drawing-id-1',
          estimateId: 'Estimate-id-1',
          measureType: ItemMeasureType.Length,
          estimateLineItemId: 'Estimate-line-item-id-1',
          description: 'test description',
          user: {
            id: 'user123',
            name: 'test user',
          },
        });
      }));

      it('should not create annotation group if current drawing is not digital drawing when add takeoff item component is ready', () => {
        drawingSubject.next(<Drawing>{ id: '2', isDigitalDrawing: false });

        takeoffBottomComponent.takeoffPanelComponentReady.emit({
          estimateLineItem: <EstimateLineItem>{ id: 'Estimate-line-item-id-1', measureType: ItemMeasureType.Count },
          api: {
            commit: () => {},
            cancel: () => {},
            clearItemQuantity: () => {},
            closeTakeoffPanel: () => {},
          },
        });

        expect(stateService.createAnnotationGroup).not.toHaveBeenCalled();
      });
    });

    describe('Takeoff AddItem Cancelled', () => {
      let stateService: StateService;
      let takeoffBottomPanelComponent: TakeoffBottomPanelComponent;

      beforeEach(() => {
        stateService = TestBed.inject(StateService);
        spyOn(stateService, 'cancelCurrentTakeoff');
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        takeoffBottomPanelComponent = fixture.debugElement
          .query(By.directive(TakeoffBottomPanelComponent))
          .injector.get(TakeoffBottomPanelComponent);
      });

      it('should cancel current annotation after add takeoff item is cancalled', () => {
        takeoffBottomPanelComponent.takeoffCancelled.emit();

        expect(stateService.cancelCurrentTakeoff).toHaveBeenCalled();
      });

      it('should call cancelCurrentTakeoff when takeoffCancelled$ emits when featureDevRefactorTakeoff$ enabled', () => {
        const stateService = TestBed.inject(StateService);
        stateService.featureDevRefactorTakeoff$ = of(true);

        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        takeoffBottomPanelComponent.takeoffCancelled.emit();

        expect(stateService.cancelCurrentTakeoff).toHaveBeenCalled();
      });

      it('should open bottom panel after add takeoff item is cancalled', () => {
        takeoffBottomPanelComponent.takeoffCancelled.emit();
        fixture.detectChanges();

        const bottomPanel = fixture.debugElement
          .query(By.directive(TakeoffBottomPanelComponent))
          .injector.get(TakeoffBottomPanelComponent);
        expect(bottomPanel.isPanelOpen).toBeTruthy();
      });

      it('should set libray as active tab after add takeoff item is cancalled', () => {
        component.activeBottomPanel = TakeoffBottomPanelType.Library;

        takeoffBottomPanelComponent.takeoffCancelled.emit();
        fixture.detectChanges();

        const takeoffToolbarComponent = fixture.debugElement
          .query(By.directive(TakeoffToolbarComponent))
          .injector.get(TakeoffToolbarComponent);
        expect(takeoffToolbarComponent.activeToolbarItem).toEqual(ToolbarOptions.Search);
      });

      it('should set favorites as active tab after add favorites item is cancalled', () => {
        component.activeBottomPanel = TakeoffBottomPanelType.Favorites;

        takeoffBottomPanelComponent.takeoffCancelled.emit();
        fixture.detectChanges();

        const takeoffToolbarComponent = fixture.debugElement
          .query(By.directive(TakeoffToolbarComponent))
          .injector.get(TakeoffToolbarComponent);
        expect(takeoffToolbarComponent.activeToolbarItem).toEqual(ToolbarOptions.Favorites);
      });

      it('should set custom item as active tab after add custom item is cancalled', () => {
        component.activeBottomPanel = TakeoffBottomPanelType.CustomItem;

        takeoffBottomPanelComponent.takeoffCancelled.emit();
        fixture.detectChanges();

        const takeoffToolbarComponent = fixture.debugElement
          .query(By.directive(TakeoffToolbarComponent))
          .injector.get(TakeoffToolbarComponent);
        expect(takeoffToolbarComponent.activeToolbarItem).toEqual(ToolbarOptions.CustomItem);
      });
    });

    describe('Takeoff canvas commit', () => {
      it('should commit takeoff add item when click commit button in drawing canvas', fakeAsync(() => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const takeoffAddItemComponentReadyEventArgs = <TakeoffAddItemComponentReadyEventArgs>{
          estimateLineItem: <EstimateLineItem>{ id: '1' },
          api: {
            commit: jasmine.createSpy('commit'),
            cancel: () => {},
            clearItemQuantity: () => {},
            closeTakeoffPanel: () => {},
          },
        };
        const takeoffBottomPanelComponent = fixture.debugElement
          .query(By.directive(TakeoffBottomPanelComponent))
          .injector.get(TakeoffBottomPanelComponent);

        takeoffBottomPanelComponent.takeoffPanelComponentReady.emit(takeoffAddItemComponentReadyEventArgs);
        tick(0);

        const drawingCanvasBaseComponent = fixture.debugElement
          .query(By.directive(MainGraphicalTakeoffComponent))
          .injector.get(MainGraphicalTakeoffComponent);
        drawingCanvasBaseComponent.canvasCallback.emit({ name: CANVAS_CALLBACK_NAME.endRunCallBack, data: {} });

        expect(takeoffAddItemComponentReadyEventArgs.api.commit).toHaveBeenCalled();
      }));

      it('should call commitTakeoff on the coreTakeoffFacade when using the new takeoff panel', fakeAsync(() => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        component.isNewTakeoffInProgress = true;
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        spyOn(coreTakeoffFacade, 'commitTakeoff');

        fixture.detectChanges();

        const takeoffAddItemComponentReadyEventArgs = <TakeoffAddItemComponentReadyEventArgs>{
          estimateLineItem: <EstimateLineItem>{ id: '1' },
          api: {
            commit: jasmine.createSpy('commit'),
            cancel: () => {},
            clearItemQuantity: () => {},
            closeTakeoffPanel: () => {},
          },
        };
        const takeoffBottomPanelComponent = fixture.debugElement
          .query(By.directive(TakeoffBottomPanelComponent))
          .injector.get(TakeoffBottomPanelComponent);

        takeoffBottomPanelComponent.takeoffPanelComponentReady.emit(takeoffAddItemComponentReadyEventArgs);
        tick(0);

        const drawingCanvasBaseComponent = fixture.debugElement
          .query(By.directive(MainGraphicalTakeoffComponent))
          .injector.get(MainGraphicalTakeoffComponent);
        drawingCanvasBaseComponent.canvasCallback.emit({ name: CANVAS_CALLBACK_NAME.endRunCallBack, data: {} });

        expect(takeoffAddItemComponentReadyEventArgs.api.commit).not.toHaveBeenCalled();
        expect(coreTakeoffFacade.commitTakeoff).toHaveBeenCalled();
      }));
    });

    describe('Canvas quantity change', () => {
      let canvasQuantityChangeSubject: BehaviorSubject<number>;
      let canvasAssemblyQuantitiesChangeSubject: BehaviorSubject<any>;
      let takeoffAddItemComponentReadyEventArgs: TakeoffAddItemComponentReadyEventArgs;

      beforeEach(() => {
        canvasQuantityChangeSubject = new BehaviorSubject(undefined);
        canvasAssemblyQuantitiesChangeSubject = new BehaviorSubject(undefined);

        const stateService = TestBed.inject(StateService);
        stateService.currentLineItemQuantity$ = canvasQuantityChangeSubject.asObservable();
        stateService.currentAnnotationQuantities$ = canvasAssemblyQuantitiesChangeSubject.asObservable();
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const takeoffBottomPanelComponent = fixture.debugElement
          .query(By.directive(TakeoffBottomPanelComponent))
          .injector.get(TakeoffBottomPanelComponent);
        takeoffBottomPanelComponent.takeoffPanelOpenChange.emit(true);
      });

      it('should update canvas quantity on selected line item and make quantity field readonly', fakeAsync(() => {
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'updateSelectedLineItemQuantity');
        spyOn(component, 'setQuantityFieldAsReadOnly');
        takeoffAddItemComponentReadyEventArgs = {
          estimateLineItem: <EstimateLineItem>{ id: '1' },
          api: {
            commit: () => {},
            cancel: () => {},
            clearItemQuantity: () => {},
            closeTakeoffPanel: () => {},
          },
        };
        const takeoffBottomPanelComponent = fixture.debugElement
          .query(By.directive(TakeoffBottomPanelComponent))
          .injector.get(TakeoffBottomPanelComponent);
        takeoffBottomPanelComponent.takeoffPanelComponentReady.emit(takeoffAddItemComponentReadyEventArgs);
        tick(0);

        canvasQuantityChangeSubject.next(22.5);

        expect(stateService.updateSelectedLineItemQuantity).toHaveBeenCalledWith(22.5);
        expect(component.setQuantityFieldAsReadOnly).toHaveBeenCalledWith(true);
      }));

      [
        {
          countedLength: 0,
          countedCount: 0,
          expected: {
            countedLength: undefined,
            countedCount: undefined,
          },
        },
        {
          countedLength: 0,
          countedCount: 7,
          expected: {
            countedLength: undefined,
            countedCount: 7,
          },
        },
        {
          countedLength: 6,
          countedCount: 0,
          expected: {
            countedLength: 6,
            countedCount: undefined,
          },
        },
        {
          countedLength: 6,
          countedCount: 7,
          expected: {
            countedLength: 6,
            countedCount: 7,
          },
        },
      ].forEach((testcase) => {
        it('should update assembly canvas quantity on selected line item when the item isAssembly', fakeAsync(() => {
          const stateService = TestBed.inject(StateService);
          spyOn(stateService, 'updateSelectedAssemblyQuantities');
          takeoffAddItemComponentReadyEventArgs = {
            estimateLineItem: <EstimateLineItem>{ id: '1', isAssembly: true },
            api: {
              commit: () => {},
              cancel: () => {},
              clearItemQuantity: () => {},
              closeTakeoffPanel: () => {},
            },
          };
          const takeoffBottomPanelComponent = fixture.debugElement
            .query(By.directive(TakeoffBottomPanelComponent))
            .injector.get(TakeoffBottomPanelComponent);
          takeoffBottomPanelComponent.takeoffPanelComponentReady.emit(takeoffAddItemComponentReadyEventArgs);
          tick(0);

          canvasAssemblyQuantitiesChangeSubject.next(testcase);

          expect(stateService.updateSelectedAssemblyQuantities).toHaveBeenCalledWith(
            testcase.countedLength,
            testcase.countedCount
          );
        }));
      });

      it('should update canvas quantity on selected line item using component edit quantity and make quantity field readonly', fakeAsync(() => {
        spyOn(component, 'setQuantityFieldAsReadOnly');
        takeoffAddItemComponentReadyEventArgs = {
          estimateLineItem: <EstimateLineItem>{ id: '1' },
          api: {
            commit: () => {},
            cancel: () => {},
            clearItemQuantity: () => {},
            setQuantity: jasmine.createSpy('setQuantity'),
            closeTakeoffPanel: () => {},
          },
        };
        const takeoffBottomPanelComponent = fixture.debugElement
          .query(By.directive(TakeoffBottomPanelComponent))
          .injector.get(TakeoffBottomPanelComponent);
        takeoffBottomPanelComponent.takeoffPanelComponentReady.emit(takeoffAddItemComponentReadyEventArgs);
        tick(0);

        canvasQuantityChangeSubject.next(22.5);

        expect(takeoffAddItemComponentReadyEventArgs.api.setQuantity).toHaveBeenCalledWith(22.5);
        expect(component.setQuantityFieldAsReadOnly).toHaveBeenCalledWith(true);
      }));

      it('updateSelectedAssemblyQuantities should not be called when quantity is undefined', fakeAsync(() => {
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'updateSelectedAssemblyQuantities');
        takeoffAddItemComponentReadyEventArgs = {
          estimateLineItem: <EstimateLineItem>{ id: '1', isAssembly: true },
          api: {
            commit: () => {},
            cancel: () => {},
            clearItemQuantity: () => {},
            closeTakeoffPanel: () => {},
          },
        };
        const takeoffBottomPanelComponent = fixture.debugElement
          .query(By.directive(TakeoffBottomPanelComponent))
          .injector.get(TakeoffBottomPanelComponent);
        takeoffBottomPanelComponent.takeoffPanelComponentReady.emit(takeoffAddItemComponentReadyEventArgs);
        tick(0);

        canvasAssemblyQuantitiesChangeSubject.next(undefined);

        expect(stateService.updateSelectedAssemblyQuantities).not.toHaveBeenCalled();
      }));
    });

    describe('Save Annotations Success', () => {
      let saveAnnotationsSuccessSubject: BehaviorSubject<boolean>;

      beforeEach(() => {
        saveAnnotationsSuccessSubject = new BehaviorSubject(false);
        const graphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
        graphicalTakeoffFacade.saveAnnotationsSuccess$ = saveAnnotationsSuccessSubject.asObservable();
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        component.isBottomPanelOpen = false;
        fixture.detectChanges();
      });

      it('should cancel current annotation after save annotations success', () => {
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'cancelCurrentTakeoff');

        saveAnnotationsSuccessSubject.next(true);

        expect(stateService.cancelCurrentTakeoff).toHaveBeenCalled();
      });

      it('should open bottom panel after annotations success', () => {
        saveAnnotationsSuccessSubject.next(true);
        fixture.detectChanges();

        const takeoffBottomPanelComponent = fixture.debugElement
          .query(By.directive(TakeoffBottomPanelComponent))
          .injector.get(TakeoffBottomPanelComponent);
        const splitComponent = fixture.debugElement.query(By.directive(SplitComponent)).injector.get(SplitComponent);
        expect(takeoffBottomPanelComponent.isPanelOpen).toBeTruthy();
        expect(splitComponent.unit).toBe('percent');
        expect(component.splitArea.first.size).toEqual(component.defaultCanvasSplit);
        expect(component.splitArea.last.size).toEqual(component.defaultBottomPanelSplit);
        expect(component.isSplitDisabled).toBeFalsy();
      });
    });

    describe('Drawing Canvas LineItemId', () => {
      it('should assign canvas line item id while takeoff item', fakeAsync(() => {
        const takeoffAddItemComponentReadyEventArgs = {
          estimateLineItem: <EstimateLineItem>{ id: '1' },
          api: {
            commit: () => {},
            cancel: () => {},
            clearItemQuantity: () => {},
            closeTakeoffPanel: () => {},
          },
        };
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const takeoffBottomPanelComponent = fixture.debugElement
          .query(By.directive(TakeoffBottomPanelComponent))
          .injector.get(TakeoffBottomPanelComponent);
        takeoffBottomPanelComponent.takeoffPanelComponentReady.emit(takeoffAddItemComponentReadyEventArgs);
        tick(0);
        fixture.detectChanges();

        const drawingCanvasBaseComponent = fixture.debugElement
          .query(By.directive(MainGraphicalTakeoffComponent))
          .injector.get(MainGraphicalTakeoffComponent);
        expect(drawingCanvasBaseComponent.selectedItemId).toEqual('1');
      }));
    });

    describe('Canvas cancel run', () => {
      let canvasPanel: MainGraphicalTakeoffComponent;
      beforeEach(() => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        canvasPanel = fixture.debugElement
          .query(By.directive(MainGraphicalTakeoffComponent))
          .injector.get(MainGraphicalTakeoffComponent);
      });

      it('should close the takeoff panel on canvas cancel', fakeAsync(() => {
        const takeoffAddItemComponentReadyEventArgs: TakeoffAddItemComponentReadyEventArgs = {
          estimateLineItem: <EstimateLineItem>{ id: '1' },
          api: {
            commit: () => {},
            cancel: () => {},
            clearItemQuantity: () => {},
            closeTakeoffPanel: jasmine.createSpy('closeTakeoffPanel'),
          },
        };
        const takeoffBottomPanelComponent = fixture.debugElement
          .query(By.directive(TakeoffBottomPanelComponent))
          .injector.get(TakeoffBottomPanelComponent);
        takeoffBottomPanelComponent.takeoffPanelComponentReady.emit(takeoffAddItemComponentReadyEventArgs);
        tick();

        canvasPanel.canvasCallback.emit({ name: CANVAS_CALLBACK_NAME.cancelRunCallBack, data: { isExternal: false } });

        expect(takeoffAddItemComponentReadyEventArgs.api.closeTakeoffPanel).toHaveBeenCalled();
      }));

      it('should cancel takeOff when the user has selected "Cancel" via the conext menu or "Undo" and no more segments exist', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        spyOn(coreTakeoffFacade, 'cancelTakeoff');
        const takeoffAddItemComponentReadyEventArgs: TakeoffAddItemComponentReadyEventArgs = {
          estimateLineItem: <EstimateLineItem>{ id: '1' },
          api: {
            commit: () => {},
            cancel: () => {},
            clearItemQuantity: () => {},
            closeTakeoffPanel: jasmine.createSpy('closeTakeoffPanel'),
          },
        };
        component.isNewTakeoffInProgress = true;

        canvasPanel.canvasCallback.emit({ name: CANVAS_CALLBACK_NAME.cancelRunCallBack, data: { isExternal: false } });

        expect(takeoffAddItemComponentReadyEventArgs.api.closeTakeoffPanel).not.toHaveBeenCalled();
        expect(coreTakeoffFacade.cancelTakeoff).toHaveBeenCalled();
      });

      it('should cancel takeOff when the user has pressed the Escape key and the active run has segments', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        spyOn(coreTakeoffFacade, 'cancelTakeoff');
        const takeoffAddItemComponentReadyEventArgs: TakeoffAddItemComponentReadyEventArgs = {
          estimateLineItem: <EstimateLineItem>{ id: '1' },
          api: {
            commit: () => {},
            cancel: () => {},
            clearItemQuantity: () => {},
            closeTakeoffPanel: jasmine.createSpy('closeTakeoffPanel'),
          },
        };
        component.isNewTakeoffInProgress = true;

        canvasPanel.canvasCallback.emit({
          name: CANVAS_CALLBACK_NAME.cancelRunCallBack,
          data: { isExternal: undefined, groupId: 'group-id' },
        });

        expect(takeoffAddItemComponentReadyEventArgs.api.closeTakeoffPanel).not.toHaveBeenCalled();
        expect(coreTakeoffFacade.cancelTakeoff).toHaveBeenCalled();
      });
    });

    describe('Takeoff item open change', () => {
      it('should clear current selected line item when takeoff item open status is false', fakeAsync(() => {
        const takeoffAddItemComponentReadyEventArgs = {
          estimateLineItem: <EstimateLineItem>{ id: '1' },
          api: {
            commit: () => {},
            cancel: () => {},
            clearItemQuantity: () => {},
            closeTakeoffPanel: () => {},
          },
        };
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        let takeoffBottomPanelComponent = fixture.debugElement
          .query(By.directive(TakeoffBottomPanelComponent))
          .injector.get(TakeoffBottomPanelComponent);
        takeoffBottomPanelComponent.takeoffPanelComponentReady.emit(takeoffAddItemComponentReadyEventArgs);
        tick(0);
        fixture.detectChanges();

        takeoffBottomPanelComponent = fixture.debugElement
          .query(By.directive(TakeoffBottomPanelComponent))
          .injector.get(TakeoffBottomPanelComponent);
        takeoffBottomPanelComponent.takeoffPanelOpenChange.emit(false);
        fixture.detectChanges();

        const mainGraphicalTakeoffComponent = fixture.debugElement
          .query(By.directive(MainGraphicalTakeoffComponent))
          .injector.get(MainGraphicalTakeoffComponent);
        expect(mainGraphicalTakeoffComponent.selectedItemId).toBeUndefined();
      }));
    });
  });

  describe('Auto Rename Panel', () => {
    it('should call closeBottomPanel and set isBottomPanelOpen$ with true when the auto rename panel is open', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isAutoRenameSnapshotPanelOpen$ = of(true);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      spyOn(component, 'closeBottomPanel');
      fixture.detectChanges();

      const results = [];
      component.isBottomPanelOpen$.subscribe((result) => {
        results.push(result);
      });

      expect(component.closeBottomPanel).toHaveBeenCalledTimes(1);
      expect(results[0]).toBe(true);
    });

    it('should call openBottomPanel and set isBottomPanelOpen$ with false when auto rename panel is closed', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isAutoRenameSnapshotPanelOpen$ = of(false);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      spyOn(component, 'openBottomPanel');
      fixture.detectChanges();

      const results = [];
      component.isBottomPanelOpen$.subscribe((result) => {
        results.push(result);
      });

      expect(component.openBottomPanel).toHaveBeenCalledTimes(1);
      expect(results[0]).toBe(false);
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

  describe('setQuantityFieldAsReadOnly', () => {
    it('should set quantity field to readonly', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.setQuantityFieldAsReadOnly(true);
      expect(component.isQuantityReadOnly).toBeTruthy();
    });
    it('should set quantity field to NOT readonly', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.setQuantityFieldAsReadOnly(false);
      expect(component.isQuantityReadOnly).toBeFalsy();
    });
  });

  describe('onTakeoffCancelled', () => {
    it('should set quantity field to NOT readonly', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      spyOn(component, 'setQuantityFieldAsReadOnly');

      component.onTakeoffCancelled();

      expect(component.setQuantityFieldAsReadOnly).toHaveBeenCalledWith(false);
    });
  });

  describe('onTakeoffCommitted', () => {
    it('should set quantity field to NOT readonly', () => {
      let takeoffCommittedEventArgs: TakeoffCommittedEventArgs = {
        shouldSaveAnnotation: false,
      };
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      spyOn(component, 'setQuantityFieldAsReadOnly');

      component.onTakeoffCommitted(takeoffCommittedEventArgs);

      expect(component.setQuantityFieldAsReadOnly).toHaveBeenCalledWith(false);
    });

    it('should call saveAnnotations if shouldSaveAnnotation is true', () => {
      const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
      spyOn(graphicalTakeoffFacade, 'saveAnnotations');
      let takeoffCommittedEventArgs: TakeoffCommittedEventArgs = {
        shouldSaveAnnotation: true,
      };
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const takeoffBottomComponent = fixture.debugElement
        .query(By.directive(TakeoffBottomPanelComponent))
        .injector.get(TakeoffBottomPanelComponent);
      takeoffBottomComponent.takeoffCommitted.emit(takeoffCommittedEventArgs);

      expect(graphicalTakeoffFacade.saveAnnotations).toHaveBeenCalledTimes(1);
    });

    it('should NOT call saveAnnotations if shouldSaveAnnotation is false', () => {
      const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
      spyOn(graphicalTakeoffFacade, 'saveAnnotations');
      let takeoffCommittedEventArgs: TakeoffCommittedEventArgs = {
        shouldSaveAnnotation: false,
      };
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const takeoffBottomComponent = fixture.debugElement
        .query(By.directive(TakeoffBottomPanelComponent))
        .injector.get(TakeoffBottomPanelComponent);
      takeoffBottomComponent.takeoffCommitted.emit(takeoffCommittedEventArgs);

      expect(graphicalTakeoffFacade.saveAnnotations).not.toHaveBeenCalled();
    });
  });

  describe('onTakeoffQuantityCleared', () => {
    it('should set quantity field to NOT readonly', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      const event = <any>{ estimateLineItem: { itemId: '1' } };
      spyOn(component, 'setQuantityFieldAsReadOnly');

      component.onTakeoffQuantityCleared(event);

      expect(component.setQuantityFieldAsReadOnly).toHaveBeenCalledWith(false);
    });
  });

  it('should set isAutomaticFittings from StateService', () => {
    const stateService: StateService = TestBed.inject(StateService);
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

  describe('onCancelCurrentTakeoff', () => {
    it('should cancel the current takeoff', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      const stateService = TestBed.inject(StateService);

      spyOn(stateService, 'clearSelectedLineItem');
      spyOn(component, 'onTakeoffCancelled');

      component.onCancelCurrentTakeoff();

      expect(component.onTakeoffCancelled).toHaveBeenCalled();
      expect(stateService.clearSelectedLineItem).toHaveBeenCalled();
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
    const stateService = TestBed.inject(StateService);
    stateService.featureAutomaticFittings$ = of(true);
    const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
    const deleteLineItemsByAnnotationsSpy = spyOn(graphicalTakeoffFacade, 'deleteLineItemsByAnnotations');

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

    expect(deleteLineItemsByAnnotationsSpy).toHaveBeenCalledWith(mockEventData.idsToDelete, annotationDetails);
  });

  it('should set annotationGroups from StateService', () => {
    const stateService: StateService = TestBed.inject(StateService);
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
    const stateService: StateService = TestBed.inject(StateService);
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

  [true, false].forEach((testcase) => {
    it('should set featureDevBreadcrumbs$ with stateService.featureDevBreadcrumbs$', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureDevBreadcrumbs$ = of(testcase);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(subject.featureDevBreadcrumbs).toEqual(testcase);
    });
  });

  [true, false].forEach((flagValue) => {
    it('should set isDeleteTakeoffSagaEnabled with the value of isDeleteTakeoffSagaEnabled$ from state', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isDeleteTakeoffSagaEnabled$ = of(flagValue);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isDeleteTakeoffSagaEnabled).toEqual(flagValue);
    });
  });

  it('should call startDeleteTakeoff and start the spinner when isDeleteTakeoffSagaEnabled is true on onCanvasAnnotationsDeleted', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isDeleteTakeoffSagaEnabled$ = of(true);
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
    const stateService: StateService = TestBed.inject(StateService);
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
      const stateService: StateService = TestBed.inject(StateService);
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
      { selectedAnnotationGroup: null, canGroupBeLinkedWithEstimating: false },
      { selectedAnnotationGroup: null, canGroupBeLinkedWithEstimating: true },
      { selectedAnnotationGroup: { id: 'id1', annotations: [{ id: 'id2' }] }, canGroupBeLinkedWithEstimating: false },
    ].forEach((testCase) => {
      it('should NOT call selectObjectsByGroupId if the snackbar is open, theere is no annotation selected or the selected annotation group does not have the same type as the selected line item', () => {
        const lineItem: EstimateLineItem = <any>{ id: 'id', measureType: ItemMeasureType.Count };

        const stateService = TestBed.inject(StateService);
        stateService.selectedAnnotationGroup$ = of(<AnnotationGroup>testCase.selectedAnnotationGroup);

        const annotationObjectInfo = TestBed.inject(AnnotationObjectInfo);
        spyOn(annotationObjectInfo, 'canGroupBeLinkedWithEstimating').and.returnValue(
          testCase.canGroupBeLinkedWithEstimating
        );

        const canvasManager = TestBed.inject(CanvasManager);
        spyOn(canvasManager, 'selectObjectsByGroupId');

        const isOpen = true;
        const isAnnotationDetailsPanelVisible = false;
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        component.onLinkChange({ isOpen, lineItem, isAnnotationDetailsPanelVisible });

        expect(canvasManager.selectObjectsByGroupId).not.toHaveBeenCalled();
      });
    });

    it('should call selectObjectsByGroupId if the snackbar is open and the selected annotation group has the same type as the selected line item', () => {
      const lineItem: EstimateLineItem = <any>{ id: 'id', measureType: ItemMeasureType.Count };
      const selectedAnnotationGroup = <AnnotationGroup>{
        id: 'id1',
        annotations: [{ id: 'id2', groupType: 'pointGroup' }],
      };
      const stateService = TestBed.inject(StateService);
      stateService.selectedAnnotationGroup$ = of(selectedAnnotationGroup);

      const annotationObjectInfo = TestBed.inject(AnnotationObjectInfo);
      spyOn(annotationObjectInfo, 'canGroupBeLinkedWithEstimating').and.returnValue(true);

      const canvasManager = TestBed.inject(CanvasManager);
      spyOn(canvasManager, 'selectObjectsByGroupId');

      const isOpen = true;
      const isAnnotationDetailsPanelVisible = false;
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.onLinkChange({ isOpen, lineItem, isAnnotationDetailsPanelVisible });

      expect(canvasManager.selectObjectsByGroupId).toHaveBeenCalledOnceWith(selectedAnnotationGroup.id, false);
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
        const activeCanvasService = TestBed.inject(ActiveCanvasService);
        spyOn(activeCanvasService, 'setNextTakeoff');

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
        const activeCanvasService = TestBed.inject(ActiveCanvasService);
        spyOn(activeCanvasService, 'setNextTakeoff');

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

    it('should call clearNextTakeoff if the snackbar is NOT open', () => {
      const activeCanvasService = TestBed.inject(ActiveCanvasService);
      spyOn(activeCanvasService, 'clearNextTakeoff');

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
      const stateService: StateService = TestBed.inject(StateService);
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
      const stateService = TestBed.inject(StateService);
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
        isLinkedSuccessfully: true,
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
      it('should stop the spinner when featureLinkUnlinkAnnotation$ and isLinkedSuccessfully$ or linkErrorInformation$', () => {
        const stateService = TestBed.inject(StateService);
        stateService.featureLinkUnlinkAnnotation$ = of(true);
        stateService.isLinkedSuccessfully$ = of(testCase.isLinkedSuccessfully);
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
      spyOn(annotationQuantityProcessor, 'getGroupQuantities').and.returnValue(groupQuantities);
      const selectedAnnotationGroup = <any>{
        id: 'annotationGroupId',
        estimateId: 'estimateId',
      };
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.selectedLineItemId = 'estimateLineItemId';
      const stateService = TestBed.inject(StateService);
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
      });
    });
  });

  describe('onAnnotationLinkCancelled', () => {
    it('should call toggleAnnotationLink with false', () => {
      const drawingSnackBarService = TestBed.inject(DrawingCanvasSnackbarService);
      spyOn(drawingSnackBarService, 'toggleAnnotationLink');

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.onAnnotationLinkCancelled();

      expect(drawingSnackBarService.toggleAnnotationLink).toHaveBeenCalledWith(false);
    });

    it('should make all annotations selectable', () => {
      const canvasManage = TestBed.inject(CanvasManager);
      const resetAllAnnotationsSelectionBehaviorSpy = spyOn(canvasManage, 'resetAllAnnotationsSelectionBehavior');

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onAnnotationLinkCancelled();

      expect(resetAllAnnotationsSelectionBehaviorSpy).toHaveBeenCalledTimes(1);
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
      const stateService = TestBed.inject(StateService);
      stateService.selectedAnnotationGroup$ = of(null);

      const drawingSnackBarService = TestBed.inject(DrawingCanvasSnackbarService);
      drawingSnackBarService.annotationLinkConfig = <any>{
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
      const stateService = TestBed.inject(StateService);
      stateService.selectedAnnotationGroup$ = of(annotationGroup);

      const drawingSnackBarService = TestBed.inject(DrawingCanvasSnackbarService);
      drawingSnackBarService.annotationLinkConfig = <any>{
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
      const drawingSnackBarService = TestBed.inject(DrawingCanvasSnackbarService);
      drawingSnackBarService.annotationLinkConfig = <any>{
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
      const drawingSnackBarService = TestBed.inject(DrawingCanvasSnackbarService);
      drawingSnackBarService.annotationLinkConfig = null;
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.isDrawingCompareMode = false;
      const mepSnackbar = fixture.debugElement.query(By.directive(SnackbarComponent));
      fixture.detectChanges();

      expect(mepSnackbar).toBeNull();
    });
  });

  it('should stop the spinner when isDeleteTakeoffSagaEnabled$ and isDeleteTakeoffSuccessfully$ are true', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const stateService = TestBed.inject(StateService);
    stateService.isDeleteTakeoffSagaEnabled$ = of(true);
    spyOnProperty(stateService, 'deleteErrorInformation$').and.returnValue(of(undefined));
    spyOnProperty(stateService, 'isDeleteTakeoffSuccessfully$').and.returnValue(of(true));

    const component = fixture.componentInstance;
    const onToggleSpinnerSpy = spyOn(component, 'onToggleSpinner').and.callThrough();

    fixture.detectChanges();

    const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
    expect(spinner.mepSpinner).toEqual(false);
    expect(onToggleSpinnerSpy).toHaveBeenCalledOnceWith(false);
  });

  [
    { isDeleteTakeoffSagaEnabled: false, isDeleteTakeoffSuccessfully: true },
    { isDeleteTakeoffSagaEnabled: true, isDeleteTakeoffSuccessfully: false },
    { isDeleteTakeoffSagaEnabled: false, isDeleteTakeoffSuccessfully: false },
  ].forEach((item) => {
    it('should not stop the spinner when isDeleteTakeoffSagaEnabled$ or isDeleteTakeoffSuccessfully$ are false', () => {
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const stateService = TestBed.inject(StateService);
      stateService.isDeleteTakeoffSagaEnabled$ = of(item.isDeleteTakeoffSagaEnabled);
      spyOnProperty(stateService, 'deleteErrorInformation$').and.returnValue(of(undefined));
      spyOnProperty(stateService, 'isDeleteTakeoffSuccessfully$').and.returnValue(of(item.isDeleteTakeoffSuccessfully));

      const component = fixture.componentInstance;
      const onToggleSpinnerSpy = spyOn(component, 'onToggleSpinner').and.callThrough();

      fixture.detectChanges();

      expect(onToggleSpinnerSpy).not.toHaveBeenCalled();
    });
  });

  it('should stop the spinner when isDeleteTakeoffSagaEnabled$ is true and deleteErrorInformation$ is defined', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const stateService = TestBed.inject(StateService);
    stateService.isDeleteTakeoffSagaEnabled$ = of(true);
    spyOnProperty(stateService, 'isDeleteTakeoffSuccessfully$').and.returnValue(of(undefined));
    spyOnProperty(stateService, 'deleteErrorInformation$').and.returnValue(of({ errorMessage: 'error on delete' }));

    const component = fixture.componentInstance;
    const onToggleSpinnerSpy = spyOn(component, 'onToggleSpinner').and.callThrough();

    fixture.detectChanges();

    const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
    expect(spinner.mepSpinner).toEqual(false);
    expect(onToggleSpinnerSpy).toHaveBeenCalledOnceWith(false);
  });

  [
    { isDeleteTakeoffSagaEnabled: true, deleteErrorInformation: { errorMessage: null } },
    { isDeleteTakeoffSagaEnabled: true, deleteErrorInformation: { errorMessage: undefined } },
    { isDeleteTakeoffSagaEnabled: true, deleteErrorInformation: undefined },
    { isDeleteTakeoffSagaEnabled: true, deleteErrorInformation: null },
    { isDeleteTakeoffSagaEnabled: false, deleteErrorInformation: { errorMessage: undefined } },
  ].forEach((item) => {
    it(`should not call refreshGrid and stop the spinner when isDeleteTakeoffSagaEnabled$ is ${item.isDeleteTakeoffSagaEnabled} and deleteErrorInformation$ is undefined`, () => {
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const stateService = TestBed.inject(StateService);
      stateService.isDeleteTakeoffSagaEnabled$ = of(item.isDeleteTakeoffSagaEnabled);
      spyOnProperty(stateService, 'isDeleteTakeoffSuccessfully$').and.returnValue(of(undefined));
      spyOnProperty(stateService, 'deleteErrorInformation$').and.returnValue(of(item.deleteErrorInformation));

      const component = fixture.componentInstance;
      const onToggleSpinnerSpy = spyOn(component, 'onToggleSpinner').and.callThrough();

      fixture.detectChanges();

      expect(onToggleSpinnerSpy).not.toHaveBeenCalled();
    });
  });

  it('should not call refreshGrid and stop the spinner when isDeleteTakeoffSagaEnabled$ is false and deleteErrorInformation$ is defined', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const stateService = TestBed.inject(StateService);
    stateService.isDeleteTakeoffSagaEnabled$ = of(false);
    spyOnProperty(stateService, 'isDeleteTakeoffSuccessfully$').and.returnValue(of(undefined));
    spyOnProperty(stateService, 'deleteErrorInformation$').and.returnValue(of({ errorMessage: 'error on delete' }));

    const component = fixture.componentInstance;
    const onToggleSpinnerSpy = spyOn(component, 'onToggleSpinner').and.callThrough();

    fixture.detectChanges();

    expect(onToggleSpinnerSpy).not.toHaveBeenCalled();
  });

  describe('setDetailWhenIsLinkToEstimateStep()', () => {
    it('should call toggleAnnotationLink with false when nextTakeoff is undefined', () => {
      const activeCanvasService = TestBed.inject(ActiveCanvasService);
      activeCanvasService.nextTakeoff$ = of(null);

      const drawingSnackBarService = TestBed.inject(DrawingCanvasSnackbarService);
      spyOn(drawingSnackBarService, 'toggleAnnotationLink');

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(drawingSnackBarService.toggleAnnotationLink).toHaveBeenCalledOnceWith(false);
    });

    it('should call toggleAnnotationLink with true when nextTakeoff is defined', () => {
      const nextTakeoff: NextTakeoff = <any>{
        takeoffId: 'takeoffId',
      };

      const activeCanvasService = TestBed.inject(ActiveCanvasService);
      activeCanvasService.nextTakeoff$ = of(nextTakeoff);

      const drawingSnackBarService = TestBed.inject(DrawingCanvasSnackbarService);
      spyOn(drawingSnackBarService, 'toggleAnnotationLink');

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(drawingSnackBarService.toggleAnnotationLink).toHaveBeenCalledOnceWith(true);
    });

    it('should set isBottomPanelOpen$ and isCanvasToolbarDisabled with true when nextTakeoff is defined', () => {
      const nextTakeoff: NextTakeoff = <any>{
        takeoffId: 'takeoffId',
      };

      const activeCanvasService = TestBed.inject(ActiveCanvasService);
      activeCanvasService.nextTakeoff$ = of(nextTakeoff);

      const drawingSnackBarService = TestBed.inject(DrawingCanvasSnackbarService);
      spyOn(drawingSnackBarService, 'toggleAnnotationLink');

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const results = [];
      component.isBottomPanelOpen$.subscribe((result) => {
        results.push(result);
      });

      expect(component.isCanvasToolbarDisabled).toBe(true);
      expect(component.isAnnotationDetailsPanelOpen).toBe(false);
      expect(results[0]).toBe(true);
    });

    it('should set isBottomPanelOpen$ and isAnnotationDetailsPanelOpen with false when nextTakeoff is undefined', () => {
      const activeCanvasService = TestBed.inject(ActiveCanvasService);
      activeCanvasService.nextTakeoff$ = of(null);

      const drawingSnackBarService = TestBed.inject(DrawingCanvasSnackbarService);
      spyOn(drawingSnackBarService, 'toggleAnnotationLink');

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const results = [];
      component.isBottomPanelOpen$.subscribe((result) => {
        results.push(result);
      });

      expect(component.isCanvasToolbarDisabled).toBe(false);
      expect(component.isAnnotationDetailsPanelOpen).toBe(true);
      expect(results[0]).toBe(false);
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
    it('should set automaticFittingsEnabled to true and clear solutions from state when the automatic fittings process is enabled from the toggle and the measure type is length when takeoff started', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureDevRefactorTakeoff$ = of(true);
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

      takeoffSubject.next(<any>{ id: '1', measureType: ItemMeasureType.Length});

      expect(component.automaticFittingsEnabled).toEqual(true);
      expect(clearSolutionsFromStateSpy).toHaveBeenCalledTimes(1);
    });

    it('should set automaticFittingsEnabled to true and clear solutions from state when the automatic fittings process is enabled and measure type changes to length', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureDevRefactorTakeoff$ = of(true);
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

      takeoffSubject.next(<any>{ id: '1', measureType: ItemMeasureType.Count});
      measureTypeChangedSubject.next({ measureType: ItemMeasureType.Length });

      expect(component.automaticFittingsEnabled).toEqual(true);
      expect(clearSolutionsFromStateSpy).toHaveBeenCalledTimes(1);
    });

    it('should set automaticFittingsEnabled to false and unsubscribe AF events when the automatic fittings process is disabled from the toggle', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureDevRefactorTakeoff$ = of(true);
      stateService.featureAutomaticFittings$ = of(true);
      stateService.featureDevAutomaticFittingsPreview$ = of(true);
      stateService.currentAnnotation$ = of(<any>{});

      const automaticFittingsToggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
      automaticFittingsToggleFacade.isFittingGenerationEnabled$ = of(false);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.measureTypeChanged$ = new BehaviorSubject({ measureType: ItemMeasureType.Length });
      const unsubscribeAutomaticFittingsSpy = spyOn(component.unsubscribeAutomaticFittings$, 'next');

      fixture.detectChanges();

      expect(component.automaticFittingsEnabled).toEqual(false);
      expect(unsubscribeAutomaticFittingsSpy).toHaveBeenCalledTimes(1);
    });

    it('should set automaticFittingsEnabled to false and unsubscribe AF events when the automatic fittings process is disabled on changing measure type to count', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureDevRefactorTakeoff$ = of(true);
      stateService.featureAutomaticFittings$ = of(true);
      stateService.featureDevAutomaticFittingsPreview$ = of(true);
      stateService.currentAnnotation$ = of(<any>{});

      const automaticFittingsToggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
      automaticFittingsToggleFacade.isFittingGenerationEnabled$ = of(true);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.measureTypeChanged$ = new BehaviorSubject({ measureType: ItemMeasureType.Length });
      const unsubscribeAutomaticFittingsSpy = spyOn(component.unsubscribeAutomaticFittings$, 'next');

      fixture.detectChanges();
      measureTypeChangedSubject.next({ measureType: ItemMeasureType.Count });

      expect(component.automaticFittingsEnabled).toEqual(false);
      expect(unsubscribeAutomaticFittingsSpy).toHaveBeenCalledTimes(1);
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
          const stateService = TestBed.inject(StateService);
          stateService.featureDevRefactorTakeoff$ = of(true);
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

          takeoffSubject.next(<any>{ id: '1', measureType: ItemMeasureType.Length });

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
          const stateService = TestBed.inject(StateService);
          stateService.featureDevRefactorTakeoff$ = of(true);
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

          takeoffSubject.next(<any>{ id: '1', measureType: ItemMeasureType.Length });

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
          const stateService = TestBed.inject(StateService);
          stateService.featureDevRefactorTakeoff$ = of(true);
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

          takeoffSubject.next(<any>{ id: '1', measureType: ItemMeasureType.Length });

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
          const stateService = TestBed.inject(StateService);
          stateService.featureDevRefactorTakeoff$ = of(true);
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

          takeoffSubject.next(<any>{ id: '1', measureType: ItemMeasureType.Length });

          currentAnnotationSubject.next(testCase.previous);
          currentAnnotationSubject.next(testCase.current);

          expect(removeLastConnectorSpy).not.toHaveBeenCalled();
        });
      });
    });

    it('should unsubscribe AF events when takeoffFinished$ emits and automaticFittingsEnabled is true', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureDevRefactorTakeoff$ = of(true);
      stateService.featureAutomaticFittings$ = of(true);
      stateService.featureDevAutomaticFittingsPreview$ = of(true);
      stateService.currentAnnotation$ = of(<any>{});

      const automaticFittingsToggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
      automaticFittingsToggleFacade.isFittingGenerationEnabled$ = of(true);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.measureTypeChanged$ = new BehaviorSubject({ measureType: ItemMeasureType.Length });
      const unsubscribeAutomaticFittingsSpy = spyOn(component.unsubscribeAutomaticFittings$, 'next');
      fixture.detectChanges();

      expect(component.automaticFittingsEnabled).toEqual(true);

      takeoffFinishedSubject.next();
      expect(unsubscribeAutomaticFittingsSpy).toHaveBeenCalledTimes(1);
    });
  });
});
