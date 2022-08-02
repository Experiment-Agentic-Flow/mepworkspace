import { Component, Directive, EventEmitter, Input, Output } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Scale, ScaleType } from '@hcworkspace/data-models/estimate-models';
import { DxPopupTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import {
  ActionType,
  Annotation,
  AnnotationFilterChangeEvent,
  AnnotationFilterState,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  CrudOperation,
} from '@hcworkspace/shared/annotations/model';
import { AnnotationObjectInfo, AnnotationsConstants, AnnotationSerializer } from '@hcworkspace/shared/annotations/util';
import {
  AutocountRepeatSearchComponent,
  AutoCountSearchPopupComponent,
  AutoCountSearchResultComponent,
  AutoCountSidePanelComponent,
} from '@hcworkspace/shared/estimating/autocount/feature';
import {
  Count,
  PatternSearchArea,
  ResultsToDraw,
  SearchResult,
  SecondarySearchArea,
  SelectedMatch,
} from '@hcworkspace/shared/estimating/autocount/model';
import {
  CanvasComponent,
  HoverPanelComponent,
  ToolsProvider,
  ToolsService,
  StateService as CanvasStateService,
} from '@hcworkspace/shared/canvas-framework/feature';
import {
  CanvasCommand,
  CANVAS_CALLBACK_NAME,
  CANVAS_CALLBACK_TYPE,
  COMMAND,
  LinkType,
  MultiPageRunInfo,
  TOOL_CATEGORY,
} from '@hcworkspace/shared/canvas-framework/model';
import {
  ActiveCanvasService,
  CanvasManager,
  DeletePreventedCallbackData,
  NextTakeoff,
  SaveWorkspaceCallbackData,
  TOOLS,
} from '@hcworkspace/shared/canvas-framework/util';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { LayerNode } from '@hcworkspace/shared/layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/styles/data-access';
import { MepInfographicComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { NotifyDetachedWindowService } from '../../services/notify-detached-window.service';
import { MultiWindowModule } from 'ngx-multi-window';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { DxPopupComponent } from 'devextreme-angular';
import { Guid } from 'guid-typescript';
import { hot } from 'jasmine-marbles';
import { using } from 'jasmine-test-cases';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, ReplaySubject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AdderElevationPaneComponent } from '../../components/adder-elevation-pane/adder-elevation-pane.component';
import { CalibrateDrawingPaneComponent } from '../../components/calibrate-drawing-pane/calibrate-drawing-pane.component';
import { CanvasToolbarComponent } from '../../components/canvas-toolbar/canvas-toolbar.component';
import { CompareDrawingsListComponent } from '../../components/compare-drawings-list/compare-drawings-list.component';
import { CompareDrawingsToolbarComponent } from '../../components/compare-drawings-toolbar/compare-drawings-toolbar.component';
import { CreateWorkspacePopupComponent } from '../../components/create-workspace-popup/create-workspace-popup.component';
import { DrawingViewToolbarComponent } from '../../components/drawing-view-toolbar/drawing-view-toolbar.component';
import { LinkTakeoffComponent } from '../../components/link-takeoff/link-takeoff.component';
import { ScaleChangeNotificationPopUpComponent } from '../../components/scale-change-notification-pop-up/scale-change-notification-pop-up.component';
import { DrawingFiltersService } from '../../services/drawing-filters.service';
import { LinkedViewService } from '../../services/linked-view.service';
import { ScalesService } from '../../services/scales.service';
import { DrawingsCanvasBaseComponent } from './drawings-canvas-base.component';
import { CanvasAlertComponent } from '../../components/canvas-alert/canvas-alert.component';
import { DrawingCanvasSnackbarService } from '../../services/drawing-canvas-snackbar-service';
import { CanvasCallbackHandler, NotifyHandlerOptions } from '../../services/canvas-callback.handler';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

describe('DrawingsCanvasBaseComponent', () => {
  let component: DrawingsCanvasBaseComponent;
  let fixture: ComponentFixture<DrawingsCanvasBaseComponent>;
  let stateService: StateService;
  let canvasStateService: CanvasStateService;
  let annotationsFacade: AnnotationsFacade;
  let drawingsFacade: DrawingsFacade;
  let scalesService: ScalesService;
  let toolsProvider: ToolsProvider;
  let toolsService: ToolsService;
  let activeCanvasService: ActiveCanvasService;
  let canvasCallbackHandler: CanvasCallbackHandler;
  let canvasManager: CanvasManager;
  let estimatesFacade: EstimatesFacade;
  let toastService: ToastService;
  let stylesFacade: StylesFacade;
  let linkedViewService: LinkedViewService;
  let notifyDetachedWindowService: NotifyDetachedWindowService;
  let drawingFiltersService: DrawingFiltersService;
  let drawingCanvasSnackbarService: DrawingCanvasSnackbarService;

  @Directive({ selector: '[dxTemplate]' })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  @Component({ selector: 'mep-drawing-tab', template: '' })
  class MockDrawingTabComponent {
    @Input() selectedDrawing: any;
    @Input() drawingsAndScales: [];
    @Input() isDisabled;
    @Input() isMultiPageRunPanelOpen;
    public openDrawingSelector() {}
    public closeDrawingSelector() {}
  }

  let annotationSerializer: AnnotationSerializer;
  let annotationObjectInfo: AnnotationObjectInfo;
  @Component({ selector: 'mep-annotation-properties', template: '' })
  class MockAnnotationPropertiesComponent {
    @Input() isOpen;
    @Input() panelHeight: any;
    @Input() panelTopPosition: any;
    @Input() showBusy;
    @Input() showPointText;
    @Input() showAddersElevation;
    @Input() isIsometric;
    @Output() isOpenChange: EventEmitter<boolean> = new EventEmitter<boolean>();
    @Output() annotationPropertiesCancelled: EventEmitter<any> = new EventEmitter<any>();
  }

  @Component({ selector: 'mep-quantity-popup', template: '' })
  class MockQuantityPopupComponent {
    @Input() showQuantityPopup;

    @Output() onQuantitySubmitted: EventEmitter<boolean> = new EventEmitter<boolean>();
    @Output() onQuantityCanceled: EventEmitter<any> = new EventEmitter<any>();
  }

  @Component({ selector: 'mep-debug-tool-panel', template: '' })
  class MockDebugToolsPanelComponent {
    @Input() isDebugToolsPanelOpen;
  }

  beforeEach(async () => {
    annotationSerializer = MockService(AnnotationSerializer);
    spyOn(annotationSerializer, 'ungroup').and.returnValue([]);
    spyOn(annotationSerializer, 'groupObjects');

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOn(annotationObjectInfo, 'getCountableAnnotationsForGroups');

    toolsService = MockService(ToolsService);

    stateService = <any>{
      featureFlagData$: of(),
      selectedEstimateId$: of(),
      activeDrawingScale$: of(),
      currentDrawingScale$: of(),
      enableNewScales$: of(false),
      enableAddersElevation$: of(true),
      userId$: of(),
      allViews$: of(),
      enableDetachedWindows$: of(true),
      allDrawings$: of([
        {
          id: 'mockDrawingId1',
          name: 'MockSVGDrawing',
          order: 1,
          isDigitalDrawing: true,
        },
        {
          id: 'mockDrawingId3',
          name: 'MockSVGDrawing3',
          order: 3,
          isDigitalDrawing: true,
        },
        {
          id: 'mockDrawingId2',
          name: 'MockSVGDrawing2',
          order: 2,
          isDigitalDrawing: true,
        },
        {
          id: 'mockDrawingId4',
          name: 'MockSVGDrawing4',
          order: 3,
          isDigitalDrawing: true,
        },
      ]),
      allScales$: of([]),
      allLayers$: of([]),
      allNewScales$: of([]),
      allCalibratedScales$: of([]),
      selectedDrawing$: of({
        id: 'mockDrawingId1',
        name: 'MockSVGDrawing',
        scale: {
          id: 'scale1',
          name: "1' = 10 feet",
          screenLength: 1.0,
          scaleType: 'Engineering',
          screenUoM: {
            id: '5786b056abcf3357ba547080',
            name: 'Inches',
            abbreviation: 'In',
            isMetric: false,
          },
          drawingLength: 10.0,
          drawingUoM: {
            id: '57868145abcf3357ba547073',
            name: 'Feet',
            abbreviation: 'ft',
            isMetric: false,
          },
          order: 200,
        },
        imagePath: 'mock-image-path',
        pngPath: 'mock-png-path',
      }),
      editDrawingScale() {},
      selectDrawing() {},
      createAnnotationGroup(payload: any) {},
      loadAnnotationsForDrawing(drawingId: string) {},
      loadAllScales() {},
      canDeleteLinkedAnnotations() {},
      setSelectedStyle(style) {},
      setScaleOnDrawing: jasmine.createSpy('setScaleOnDrawing'),
      saveCalibratedDrawingScale: jasmine.createSpy('saveCalibratedDrawingScale'),
      featureAnnotationProperties$: of(false),
      featureLayers$: of(false),
      featureStyles$: of(false),
      styles$: of(),
      selectedOrDefaultStyle$: of({}),
      canvasSettings$: of({
        verticalLength: 'Adder',
        adderValue: 15,
      }),
      selectedSearchId$: of(),
      setSelectedSearchId: jasmine.createSpy('setSelectedSearchId'),
      updateSelectedMatches: jasmine.createSpy('updateSelectedMatches'),
      updateCounts: jasmine.createSpy('updateCounts'),
      isCountedUpdated$: of(),
      activeDrawingSearches$: of([]),
      keyboardShortcuts$: of(),
    };

    canvasStateService = <any>{
      selectNextDrawing() {},
      selectPreviousDrawing() {},
    };

    scalesService = <any>{
      scales$: of([]),
      selectedScale$: of({
        id: 'scale1',
        name: "1' = 10 feet",
        screenLength: 1.0,
        scaleType: 'Engineering',
        screenUoM: {
          id: '5786b056abcf3357ba547080',
          name: 'Inches',
          abbreviation: 'In',
          isMetric: false,
        },
        drawingLength: 10.0,
        drawingUoM: {
          id: '57868145abcf3357ba547073',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false,
        },
        order: 200,
      }),
    };

    activeCanvasService = MockService(ActiveCanvasService);
    spyOnAllFunctions(activeCanvasService);
    activeCanvasService.activeTool$ = new BehaviorSubject('');
    activeCanvasService.reviewOnDrawingInProgress$ = of(false);
    activeCanvasService.nextTakeoff$ = EMPTY;
    activeCanvasService.isCanvasDisabled$ = of(false);
    activeCanvasService.multiPageRunInprogress$ = of(false);
    activeCanvasService.currentMultiPageRunInfo$ = of();

    linkedViewService = MockService(LinkedViewService);
    spyOn(linkedViewService, 'getTemporaryLinksForDrawing').and.returnValue([]);
    linkedViewService.linkingInProgress$ = of(false);

    canvasCallbackHandler = MockService(CanvasCallbackHandler);
    spyOnAllFunctions(canvasCallbackHandler);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);
    canvasManager.loadedDrawingUrl$ = of();

    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);
    annotationsFacade.selectedCircleAnnotations$ = of([]);
    annotationsFacade.selectedAnnotationsAdderElevation$ = of();
    annotationsFacade.annotationGroups$ = of([]);
    annotationsFacade.takeoffActive$ = of();
    annotationsFacade.currentAnnotation$ = of();
    annotationsFacade.isCanvasRefreshEnabled$ = of();
    annotationsFacade.activeCanvasCommand$ = of();
    annotationsFacade.isAnnotationScaleUpdated$ = of();

    drawingsFacade = MockService(DrawingsFacade);
    drawingsFacade.allDrawings$ = of([
      { id: '1', name: 'drawingId', scale: { id: 'test123' }, scaleId: null, isDigitalDrawing: true } as any,
    ]);

    drawingsFacade.isLoadDrawingsWithAnnotationsSuccess$ = of();

    estimatesFacade = MockService(EstimatesFacade);
    estimatesFacade.selectedSubJob$ = of();

    toastService = MockService(ToastService);
    spyOnAllFunctions(toastService);

    stylesFacade = MockService(StylesFacade);
    stylesFacade.toggleCreateStyleDialog = () => {};

    drawingFiltersService = MockService(DrawingFiltersService);
    spyOnAllFunctions(drawingFiltersService);

    drawingCanvasSnackbarService = MockService(DrawingCanvasSnackbarService);
    spyOnAllFunctions(drawingCanvasSnackbarService);

    notifyDetachedWindowService = MockService(NotifyDetachedWindowService);

    await TestBed.configureTestingModule({
      declarations: [
        DrawingsCanvasBaseComponent,
        MockComponent(CanvasComponent),
        MockDrawingTabComponent,
        MockComponent(CanvasToolbarComponent),
        MockAnnotationPropertiesComponent,
        MockQuantityPopupComponent,
        MockDebugToolsPanelComponent,
        DxPopupTestDoubleComponent,
        DxTemplateStubDirective,
        MockComponent(CreateWorkspacePopupComponent),
        MockComponent(CalibrateDrawingPaneComponent),
        MockComponent(DrawingViewToolbarComponent),
        MockComponent(SliderPanelComponent),
        MockComponent(AutoCountSidePanelComponent),
        MockComponent(AutoCountSearchPopupComponent),
        MockComponent(AdderElevationPaneComponent),
        MockComponent(CanvasAlertComponent),
        MockComponent(LinkTakeoffComponent),
        MockComponent(AutoCountSearchResultComponent),
        MockComponent(AutocountRepeatSearchComponent),
        MockComponent(CompareDrawingsListComponent),
        MockComponent(CompareDrawingsToolbarComponent),
        MockComponent(HoverPanelComponent),
        MockComponent(ScaleChangeNotificationPopUpComponent),
        MockComponent(MepInfographicComponent),
      ],
      imports: [TranslocoTestingModule, MultiWindowModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AnnotationSerializer, useFactory: () => annotationSerializer },
        { provide: ToolsService, useFactory: () => toolsService },
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: StateService, useFactory: () => stateService },
        { provide: CanvasCallbackHandler, useFactory: () => canvasCallbackHandler },
        { provide: CanvasStateService, useFactory: () => canvasStateService },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
        { provide: ScalesService, useFactory: () => scalesService },
        { provide: ActiveCanvasService, useFactory: () => activeCanvasService },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: AnnotationObjectInfo, useFactory: () => annotationObjectInfo },
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: ToastService, useFactory: () => toastService },
        { provide: StylesFacade, useFactory: () => stylesFacade },
        { provide: LinkedViewService, useFactory: () => linkedViewService },
        { provide: NotifyDetachedWindowService, useValue: notifyDetachedWindowService },
        { provide: DrawingFiltersService, useValue: drawingFiltersService },
        { provide: DrawingCanvasSnackbarService, useValue: drawingCanvasSnackbarService },
      ],
    }).compileComponents();

    toolsProvider = TestBed.inject(ToolsProvider);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('resetAnnotations', () => {
    it('should reset annotations for the drawing if there is an active drawing on init', () => {
      stateService.selectedDrawing$ = of({ id: '1234', isDigitalDrawing: true } as Drawing);

      component.ngOnInit();

      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('1234');
      expect(annotationsFacade.toggleCanvasRefresh).toHaveBeenCalledWith(true);
    });

    it('should reset and refresh annotations if drawing id changed', () => {
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({ id: 'drawingId-1' } as Drawing);
      stateService.selectedDrawing$ = selectedDrawingSubject;

      component.ngOnInit();
      (annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).calls.reset();
      (annotationsFacade.toggleCanvasRefresh as jasmine.Spy).calls.reset();

      selectedDrawingSubject.next({ id: 'drawingId-2' } as Drawing);
      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('drawingId-2');
      expect(annotationsFacade.toggleCanvasRefresh).toHaveBeenCalledWith(true);
    });

    it('should reset annotations if drawing scale changed', () => {
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({
        id: 'drawingId-1',
        scale: { id: 'scale-1' },
      } as Drawing);
      stateService.selectedDrawing$ = selectedDrawingSubject;

      component.ngOnInit();
      (annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).calls.reset();
      (annotationsFacade.toggleCanvasRefresh as jasmine.Spy).calls.reset();

      selectedDrawingSubject.next({ id: 'drawingId-1', scale: { id: 'scale-2' } } as Drawing);
      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('drawingId-1');
      expect(annotationsFacade.toggleCanvasRefresh).toHaveBeenCalledWith(false);
    });

    it('should reset annotations if drawing scaleId changed', () => {
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({ id: 'drawingId-1', scaleId: 'scale-1' } as Drawing);
      stateService.selectedDrawing$ = selectedDrawingSubject;

      component.ngOnInit();
      (annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).calls.reset();
      (annotationsFacade.toggleCanvasRefresh as jasmine.Spy).calls.reset();

      selectedDrawingSubject.next({ id: 'drawingId-1', scaleId: 'scale-2' } as Drawing);
      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('drawingId-1');
      expect(annotationsFacade.toggleCanvasRefresh).toHaveBeenCalledWith(false);
    });

    it('should not reset annotations if legend changed but drawing id or scale did not change', () => {
      const scale = { id: 'scale-1' };
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({ id: 'drawingId-1', scale } as Drawing);
      stateService.selectedDrawing$ = selectedDrawingSubject;

      component.ngOnInit();
      (annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).calls.reset();
      (annotationsFacade.toggleCanvasRefresh as jasmine.Spy).calls.reset();

      selectedDrawingSubject.next({ id: 'drawingId-1', scale, legend: { active: true } } as Drawing);
      expect(annotationsFacade.loadAnnotationsForDrawing).not.toHaveBeenCalled();
      expect(annotationsFacade.toggleCanvasRefresh).not.toHaveBeenCalled();
    });

    it('should not cancel run when drawing is changed and multi-page run is in progress', () => {
      spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo', 'get').and.returnValue({} as MultiPageRunInfo);
      spyOnProperty(activeCanvasService, 'isMultiPageRunInprogress', 'get').and.returnValue(true);
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({ id: 'drawingId-1' } as Drawing);
      stateService.selectedDrawing$ = selectedDrawingSubject;

      component.ngOnInit();
      (annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).calls.reset();
      (annotationsFacade.toggleCanvasRefresh as jasmine.Spy).calls.reset();
      (canvasManager.cancelRun as jasmine.Spy).calls.reset();

      selectedDrawingSubject.next({ id: 'drawingId-2' } as Drawing);
      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('drawingId-2');
      expect(annotationsFacade.toggleCanvasRefresh).toHaveBeenCalledWith(true);

      expect(canvasManager.cancelRun).not.toHaveBeenCalled();
    });
  });

  it('should call notifyDetachedWindows() from  notifyDetachedWindowService', () => {
    stateService.enableDetachedWindows$ = of(true);
    component.notityDetachedWindow$ = of(true);

    spyOn(notifyDetachedWindowService, 'notifyDetachedWindows').and.returnValue();
    component.ngOnInit();

    expect(notifyDetachedWindowService.notifyDetachedWindows).toHaveBeenCalled();
  });

  it('activeDrawing$ should be stateService.selectedDrawing$', () => {
    // must be defined for use in template
    expect(component.activeDrawing$).toBe(stateService.selectedDrawing$);
  });

  it('activeDrawing$ should be activeCanvasService.isCanvasDisabled$', () => {
    // must be defined for use in template
    expect(component.isCanvasDisabled$).toBe(activeCanvasService.isCanvasDisabled$);
  });

  it('scales$ should be scaleService.scales$', () => {
    const groups = <any>[{ id: 'gid0' }, { id: 'gid1' }];
    annotationsFacade.annotationGroups$ = of(groups);
    scalesService.scales$ = of(<any>[
      { id: 'test', scaleType: ScaleType.NoScale },
      { id: 'test-1', scaleType: 'calibrated' },
    ]);
    component.isMultiPageRunInProgress$ = of(false);
    component.getScalesData();
    fixture.detectChanges();
    component.scales$.subscribe((scales) => {
      expect(scales.length).toEqual(1);
    });
  });

  it('should not filter scales$ when activedrawing is undefined', () => {
    stateService.selectedDrawing$ = of(undefined);
    const groups = <any>[{ id: 'gid0' }, { id: 'gid1' }];
    annotationsFacade.annotationGroups$ = of(groups);
    scalesService.scales$ = of(<any>[{ id: 'test-1', scaleType: ScaleType.Calibrated }]);
    component.isMultiPageRunInProgress$ = of(false);
    component.getScalesData();
    fixture.detectChanges();
    component.scales$.subscribe((scales) => {
      expect(scales.length).toEqual(1);
    });
  });

  it('should filter scales$ when multiPageRunInprogress is true', () => {
    const groups = <any>[{ id: 'gid0' }, { id: 'gid1' }];
    annotationsFacade.annotationGroups$ = of(groups);
    scalesService.scales$ = of(<any>[
      { id: 'test', scaleType: ScaleType.NoScale },
      { id: 'test-1', scaleType: 'calibrated' },
    ]);
    component.isMultiPageRunInProgress$ = of(true);
    component.getScalesData();
    fixture.detectChanges();
    component.scales$.subscribe((scales) => {
      expect(scales.length).toEqual(1);
    });
  });

  it('should call showPointText$', () => {
    const groups = <any>[{ id: 'test' }];
    annotationsFacade.selectedCircleAnnotations$ = of(groups);

    fixture.detectChanges();
    component.showPointText$.subscribe((data) => {
      expect(data).toBeFalsy();
    });
  });

  describe('canvasSettings$', () => {
    it('should set the mode for the adder-elevation pane', () => {
      component.adderElevationMode = '';
      stateService.canvasSettings$ = of(<any>{
        verticalLength: 'Elevation',
        adderValue: null,
      });

      component.ngOnInit();

      expect(component.adderElevationMode).toEqual('Elevation');
    });

    it('should set adder value using the user\'s canvas settings adder value if in "Adder" mode', () => {
      component.adderElevationMode = 'Elevation';
      stateService.canvasSettings$ = of(<any>{
        verticalLength: 'Adder',
        adderValue: 15,
      });

      component.ngOnInit();

      expect(component.canvasSettingsAdderValue).toBe(15);
      expect(component.adderOrElevationValue).toBe(15);
      expect(component.adderCanvasValue).toBe(15);
    });

    it('should not set adder value using the user\'s canvas settings adder value if not in "Adder" mode', () => {
      component.adderElevationMode = '';
      stateService.canvasSettings$ = of(<any>{
        verticalLength: 'Elevation',
        adderValue: 999,
      });
      component.canvasSettingsAdderValue = 15;
      component.adderOrElevationValue = 15;
      component.adderCanvasValue = 15;

      component.ngOnInit();

      expect(component.canvasSettingsAdderValue).toBe(15);
      expect(component.adderOrElevationValue).toBe(15);
      expect(component.adderCanvasValue).toBe(15);
    });
  });

  describe('linked view service linkingInProgress$', () => {
    it('should display the linked view next snackbar if linkingInProgress$ is true', () => {
      linkedViewService.linkingInProgress$ = of(true);

      component.startSubscriptions();

      expect(drawingCanvasSnackbarService.toggleLinkedViewNext).toHaveBeenCalledWith(true);
    });

    it('should NOT display the linked view next snackbar if linkingInProgress$ is false', () => {
      linkedViewService.linkingInProgress$ = of(false);

      component.startSubscriptions();

      expect(drawingCanvasSnackbarService.toggleLinkedViewNext).toHaveBeenCalledWith(false);
    });
  });

  describe('onLinkedViewNextBtnClicked', () => {
    it('Should resume the linked view process ', () => {
      component.onLinkedViewNextBtnClicked();

      expect(canvasManager.resumeActiveTool).toHaveBeenCalled();
    });
  });

  describe('onLinkedViewCancelled', () => {
    it('Should cancel run and reset any current linked views in progress ', () => {
      spyOn(linkedViewService, 'resetTemporaryLinkedViews');

      component.onLinkedViewCancelled();

      expect(canvasManager.cancelRun).toHaveBeenCalledWith(null);
      expect(linkedViewService.resetTemporaryLinkedViews).toHaveBeenCalled();
    });

    it('should hide the linked view next snackbar', () => {
      component.onLinkedViewCancelled();

      expect(drawingCanvasSnackbarService.toggleLinkedViewNext).toHaveBeenCalledWith(false);
    });
  });

  describe('created with defaults', () => {
    it('onDrawingSearchChanged() should update the observable containing the search text', () => {
      const expected = 'search123';
      component.onDrawingSearchChanged(expected);
      component.drawingSearchText$.subscribe((searchText) => {
        expect(searchText).toEqual(expected);
      });
    });

    it('should add old scale to drawing when its having ScaleId', () => {
      stateService.allScales$ = of(<any>[{ id: '123', scale: null, drawingUoM: {} }]);
      const fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.drawings$ = of(<any>[{ scaleId: '123', scale: null }]);
      const emits = [];
      component.drawingAndScale$.subscribe((combined) => {
        emits.push(combined);
      });
      expect(emits.length).toEqual(1);
    });

    it('should return drawing when its having scale and scaleId ', () => {
      stateService.allScales$ = of(<any>[{ id: '123', drawingUoM: {} }]);
      stateService.allDrawings$ = of(<any>[{ name: 'drawing1', scale: { id: 'test1' }, scaleId: 'test1' }]);
      const fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.drawings$ = of(<any>[{ name: 'drawing1', scale: { id: 'test1' }, scaleId: 'test1' }]);
      const emits = [];
      component.drawingAndScale$.subscribe((combined) => {
        emits.push(combined);
      });
      expect(emits[0]).toEqual([{ name: 'drawing1', scale: { id: 'test1' }, scaleId: 'test1' }]);
    });

    it('should not break if allDrawings$ emits null', () => {
      stateService.allDrawings$ = of(null);

      // Now create component
      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component).toBeTruthy();
    });

    it('should set the selected estimate id on ngOnInit', () => {
      stateService.selectedEstimateId$ = of('Estimate123');
      component.selectedEstimateId = null;
      component.ngOnInit();
      fixture.detectChanges();
      expect(component.selectedEstimateId).toEqual('Estimate123');
    });

    describe('activeCanvasService.activeTool$', () => {
      it('should set the activeTool to the active canvas service activetool$', () => {
        activeCanvasService.activeTool$.next('testTool');

        expect(component.activeTool).toEqual('testTool');
      });

      it('should close the adder-elevation panel and disable adder mode when activeTool is not connectedLine', () => {
        spyOn(component, 'toggleAdderMode');
        spyOn(component, 'toggleAdderElevationPane');

        activeCanvasService.activeTool$.next('testTool');

        expect(component.toggleAdderMode).toHaveBeenCalledWith(false);
        expect(component.toggleAdderElevationPane).toHaveBeenCalledWith(false);
      });

      it('should not close the adder-elevation panel nor disable adder mode when activeTool is connectedLine', () => {
        spyOn(component, 'toggleAdderMode');
        spyOn(component, 'toggleAdderElevationPane');

        activeCanvasService.activeTool$.next('connectedLine');

        expect(component.toggleAdderMode).not.toHaveBeenCalled();
        expect(component.toggleAdderElevationPane).not.toHaveBeenCalled();
      });

      it('should show the AutoCount draw snackbar if the active tool is AutoCount for new search', () => {
        spyOnProperty(activeCanvasService, 'isSecondarySearchAreaInProgress', 'get').and.returnValue(false);

        activeCanvasService.activeTool$.next(TOOLS.autoCount);

        expect(drawingCanvasSnackbarService.toggleAutoCountDraw).toHaveBeenCalledWith(true);
      });

      it('should show the AutoCount draw secondary snackbar if the active tool is AutoCount for secondary search', () => {
        spyOnProperty(activeCanvasService, 'isSecondarySearchAreaInProgress', 'get').and.returnValue(true);

        activeCanvasService.activeTool$.next(TOOLS.autoCount);

        expect(drawingCanvasSnackbarService.toggleAutoCountDrawSecondary).toHaveBeenCalledWith(true);
      });

      it('should hide the AutoCount snackbars if the active tool is not AutoCount', () => {
        activeCanvasService.activeTool$.next('connectedLine');

        expect(drawingCanvasSnackbarService.toggleAutoCountDraw).toHaveBeenCalledWith(false);
        expect(drawingCanvasSnackbarService.toggleAutoCountDrawSecondary).toHaveBeenCalledWith(false);
        expect(drawingCanvasSnackbarService.toggleAutoCountReview).toHaveBeenCalledWith(false);
      });

      it('should hide the auto count search result if the active tool is AutoCount', (done) => {
        component.isAutoCountSearchResultVisibleSubject.next(true);
        activeCanvasService.activeTool$.next(TOOLS.autoCount);

        component.isAutoCountSearchPatternVisible$.subscribe((value) => {
          expect(value).toEqual(false);
          done();
        });
      });

      it('should hide the AutoCountPanel dialog if AutoCount tool is activated again', () => {
        component.isAutoCountPanelOpen = true;
        activeCanvasService.activeTool$.next(TOOLS.autoCount);

        expect(component.isAutoCountPanelOpen).toEqual(false);
      });
    });

    it('should set the currentScale when currentDrawingScale$ emits a value on ngOnInit', () => {
      stateService.currentDrawingScale$ = of(<any>{ id: 'test-scale-1' });
      component.currentScale = null;
      component.ngOnInit();
      fixture.detectChanges();
      expect(component.currentScale).toEqual({ id: 'test-scale-1' });
    });

    it('isMetric is true if the scales$ unit of measure is metric', () => {
      component.isMetric = false;
      stateService.allScales$ = of([{ drawingUoM: { isMetric: true } }] as Scale[]);

      component.ngOnInit();

      expect(component.isMetric).toBeTruthy();
    });

    it('isMetric is false if the scales$ unit of measure is not metric', () => {
      component.isMetric = false;
      stateService.allScales$ = of([{ drawingUoM: { isMetric: false } }] as Scale[]);

      component.ngOnInit();

      expect(component.isMetric).toBeFalsy();
    });

    it('isMetric is false if the scales$ does not have a 0th element', () => {
      component.isMetric = false;
      stateService.allScales$ = of([]);

      component.ngOnInit();

      expect(component.isMetric).toBeFalsy();
    });
  });

  describe('list of drawings in dropdown', () => {
    it('should contain all drawings if search text is empty string', () => {
      stateService.allDrawings$ = of([
        { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
        { id: 'id2', name: 'abc', order: 2, isDigitalDrawing: true },
        { id: 'id3', name: 'def', order: 3, isDigitalDrawing: true },
      ] as Drawing[]);

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.drawingSearchText.next('');
      fixture.detectChanges();

      component.drawings$.subscribe((drawings) => {
        expect(drawings.length).toEqual(3);
      });
    });

    it('should contain only the drawings that match the search text', () => {
      stateService.allDrawings$ = of([
        { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
        { id: 'id2', name: 'abc', order: 2, isDigitalDrawing: true },
        { id: 'id3', name: 'def', order: 3, isDigitalDrawing: true },
      ] as Drawing[]);

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.drawingSearchText.next('aBc');
      fixture.detectChanges();

      component.drawings$.subscribe((drawings) => {
        expect(drawings.length).toEqual(2);
        expect(drawings.some((d) => d.name === 'abc')).toEqual(true);
        expect(drawings.some((d) => d.name === 'def')).toEqual(false);
      });
    });

    it('should place the "No drawing" drawing at the head of the list', () => {
      stateService.allDrawings$ = of([
        { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
        { id: 'id2', name: 'abc', order: 2, isDigitalDrawing: true },
        { id: 'noDrawingId', name: 'No drawing', order: 1000000, isDigitalDrawing: true },
      ] as Drawing[]);

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.drawingSearchText.next('');
      fixture.detectChanges();

      component.drawings$.subscribe((drawings) => {
        expect(drawings[0].name).toEqual('No drawing');
        expect(drawings[0].id).toEqual('noDrawingId');
      });
    });
  });

  describe('setCanRotate', () => {
    [
      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: false,
        isActiveTakeoff: false,
        activeDrawingMatrix: null,
        expectedResult: true,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: false,
        isActiveTakeoff: false,
        activeDrawingMatrix: null,
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: true,
        isActiveTakeoff: false,
        activeDrawingMatrix: null,
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: true,
        isActiveTakeoff: true,
        activeDrawingMatrix: null,
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: false,
        isActiveTakeoff: false,
        activeDrawingMatrix: {},
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: true,
        isActiveTakeoff: false,
        activeDrawingMatrix: {},
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: false,
        isActiveTakeoff: true,
        activeDrawingMatrix: {},
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: true,
        isActiveTakeoff: true,
        activeDrawingMatrix: {},
        expectedResult: false,
      },

      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: true,
        isActiveTakeoff: false,
        activeDrawingMatrix: null,
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: true,
        isActiveTakeoff: true,
        activeDrawingMatrix: null,
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: true,
        isActiveTakeoff: false,
        activeDrawingMatrix: {},
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: true,
        isActiveTakeoff: true,
        activeDrawingMatrix: {},
        expectedResult: false,
      },

      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: false,
        isActiveTakeoff: true,
        activeDrawingMatrix: null,
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: false,
        isActiveTakeoff: true,
        activeDrawingMatrix: {},
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: false,
        isActiveTakeoff: false,
        activeDrawingMatrix: {},
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: false,
        isActiveTakeoff: true,
        activeDrawingMatrix: null,
        expectedResult: false,
      },
    ].forEach((testCase) => {
      it(`should set canRotate to ${testCase.expectedResult} if hasVisibleAnnotations is ${
        testCase.hasVisibleAnnotations
      }
          and annotationFiltersInUse is ${testCase.annotationFiltersInUse}
          and isActiveTakeoff is ${testCase.isActiveTakeoff}
          and the active Drawing ${testCase.activeDrawingMatrix ? 'has ' : 'doesnt have'} a transform matrix`, () => {
        component.canRotate = !testCase.expectedResult;
        spyOnProperty(component, 'hasVisibleAnnotations', 'get').and.returnValue(testCase.hasVisibleAnnotations);
        component.annotationFiltersInUse = testCase.annotationFiltersInUse;
        component.isActiveTakeoff = testCase.isActiveTakeoff;
        component.activeDrawing = <any>{ transformMatrix: testCase.activeDrawingMatrix };

        component.setCanRotate();

        expect(component.canRotate).toBe(testCase.expectedResult);
      });
    });
  });

  describe('isActiveTakeoff$', () => {
    it('should set isActiveTakeoff to true if takeoffActive$ emits true and call setCanRotate', fakeAsync(() => {
      annotationsFacade.takeoffActive$ = of(true);

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.isActiveTakeoff = false;
      const setCanRotateSpy = spyOn(component, 'setCanRotate');

      fixture.detectChanges();
      flush();

      expect(component.isActiveTakeoff).toBe(true);
      expect(setCanRotateSpy).toHaveBeenCalled();
    }));

    it('should set isActiveTakeoff to false if takeoffActive$ emits false', fakeAsync(() => {
      annotationsFacade.takeoffActive$ = of(false);

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.isActiveTakeoff = true;

      fixture.detectChanges();
      flush();

      expect(component.isActiveTakeoff).toBe(false);
    }));
  });

  describe('isScaleSet', () => {
    it('should not set isScaleSet to true if activeDrawingScale$ has no data', () => {
      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isScaleSet).toBe(false);
    });

    it('should not set isScaleSet to true if activeDrawingScale$ has falsy data', () => {
      stateService.activeDrawingScale$ = of(null);

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isScaleSet).toBe(false);
    });

    it('should set isScaleSet to false if scaleId equals not set', () => {
      stateService.selectedDrawing$ = of(<any>{ scaleId: 'Not Set' });

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isScaleSet).toBe(false);
    });
  });

  describe('canvas toolbar', () => {
    it('should stream the active canvas command on ngOnInit', () => {
      const dummyCanvasCommand = <CanvasCommand>{ id: 'test-command-id', commandArgs: {}, executeImmediately: true };
      annotationsFacade.activeCanvasCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;
      component.activeCommandId = null;

      spyOn(component, 'streamActiveCanvasCommand');

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.streamActiveCanvasCommand).toHaveBeenCalled();
    });

    it('streamActiveCanvasCommand emit should set the activeCommand on the component when executeImmediately', fakeAsync(() => {
      const dummyCanvasCommand = <CanvasCommand>{ id: 'test-command-id', commandArgs: {}, executeImmediately: true };
      component.activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;
      component.activeCommandId = null;

      component.streamActiveCanvasCommand();
      fixture.detectChanges();

      flush();

      expect(component.activeCommand).toEqual(dummyCanvasCommand);
      expect(component.activeCommandId).toEqual(dummyCanvasCommand.id);
    }));

    it('streamActiveCanvasCommand emit should NOT set the activeCommand on the component when NOT executeImmediately', fakeAsync(() => {
      const dummyCanvasCommand = <CanvasCommand>{ id: 'test-command-id', commandArgs: {}, executeImmediately: false };
      component.activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;
      component.activeCommandId = null;

      component.streamActiveCanvasCommand();
      fixture.detectChanges();

      flush();

      expect(component.activeCommand).toEqual(null);
      expect(component.activeCommandId).toEqual(null);
    }));

    it('streamActiveCanvasCommand emit should call cancelMerge if the commands category is annotations', fakeAsync(() => {
      const dummyCanvasCommand = <CanvasCommand>{
        id: 'test-command-id',
        commandArgs: {},
        executeImmediately: false,
        category: TOOL_CATEGORY.annotations,
      };
      component.activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;
      component.activeCommandId = null;

      spyOn(component, 'cancelMerge');

      component.streamActiveCanvasCommand();
      fixture.detectChanges();

      flush();

      expect(component.cancelMerge).toHaveBeenCalled();
    }));

    it('streamActiveCanvasCommand emit should NOT call cancelMerge if the commands category is not annotations', fakeAsync(() => {
      const dummyCanvasCommand = <CanvasCommand>{
        id: 'test-command-id',
        commandArgs: {},
        executeImmediately: false,
        category: TOOL_CATEGORY.views,
      };
      component.activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;
      component.activeCommandId = null;

      spyOn(component, 'cancelMerge');

      component.streamActiveCanvasCommand();
      fixture.detectChanges();

      flush();

      expect(component.cancelMerge).not.toHaveBeenCalled();
    }));

    it('streamActiveCanvasCommand emit should call cancelSplit if the commands category is annotations', fakeAsync(() => {
      const dummyCanvasCommand = <CanvasCommand>{
        id: 'test-command-id',
        commandArgs: {},
        executeImmediately: false,
        category: TOOL_CATEGORY.annotations,
      };
      component.activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;
      component.activeCommandId = null;

      spyOn(component, 'cancelSplit');

      component.streamActiveCanvasCommand();
      fixture.detectChanges();

      flush();

      expect(component.cancelSplit).toHaveBeenCalled();
    }));

    it('streamActiveCanvasCommand emit should NOT call cancelSplit if the commands category is not annotations', fakeAsync(() => {
      const dummyCanvasCommand = <CanvasCommand>{
        id: 'test-command-id',
        commandArgs: {},
        executeImmediately: false,
        category: TOOL_CATEGORY.views,
      };
      component.activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;
      component.activeCommandId = null;

      spyOn(component, 'cancelSplit');

      component.streamActiveCanvasCommand();
      fixture.detectChanges();

      flush();

      expect(component.cancelSplit).not.toHaveBeenCalled();
    }));

    it('onRotationChanged sets the current rotation', () => {
      component.currentRotation = -1;
      component.activeDrawing.rotation = 3;
      component.onRotationChangedEvent(<any>{ id: 'test-command' });
      expect(component.currentRotation).toEqual(component.activeDrawing.rotation);
    });

    describe('onToolSelected', () => {
      beforeEach(() => {
        spyOn(component, 'processCommand');
      });

      const simpleCommandNames: (keyof ToolsProvider)[] = ['actualSize', 'autoCount', 'fitToWindow', 'polar'];
      simpleCommandNames.forEach((simpleCommandName) =>
        it(`should set given ${simpleCommandName} command as active`, () => {
          component.onToolSelected(toolsProvider[simpleCommandName]);

          expect(component.processCommand).toHaveBeenCalledWith(toolsProvider[simpleCommandName]);
        })
      );

      const toolCommandNames: (keyof ToolsProvider)[] = [
        'autoCountSearchTool',
        'circle',
        'connectedLine',
        'dimensionLine',
        'dimensionLine',
        'highlighter',
        'highlighterLine',
        'pan',
        'pointGroup',
        'polygon',
        'polygonWorkspace',
        'rectangle',
        'rectangleWorkspace',
        'select',
        'stickyNote',
        'zoomIn',
        'zoomOut',
      ];
      toolCommandNames.forEach((toolCommandName) => {
        it(`should set active style if command is ${toolCommandName}`, () => {
          component.activeStyle = {
            styleId: 'test-style-id',
            fill: 'pink',
          };

          component.onToolSelected(toolsProvider[toolCommandName]);

          const command = (component.processCommand as jasmine.Spy).calls.mostRecent().args[0];
          expect(command.tool.style).toEqual({
            styleId: 'test-style-id',
            fill: 'pink',
          });
        });
      });

      it('should open the drawing compare dialog if command is canvasDrawingCompare', () => {
        spyOn(component, 'showDrawingComparePopup');
        component.onToolSelected(toolsProvider['drawingCompare']);
        expect(component.showDrawingComparePopup).toHaveBeenCalled();
      });

      it('should reset the linked view process and remove any temporary linked views on the canvas if the tool selected is linkedView', () => {
        const groups = <any>[{ id: 'gid0' }, { id: 'gid1' }];
        component.annotationFilterState = new AnnotationFilterState();
        spyOn(linkedViewService, 'resetTemporaryLinkedViews').and.callFake(() => {});
        spyOn(component, 'onAnnotationFilterChange');

        component.annotationGroups = groups;
        component.onToolSelected(toolsProvider['linkedView']);

        expect(linkedViewService.resetTemporaryLinkedViews).toHaveBeenCalled();
      });

      it('should not reset the linked view process and not remove any temporary linked views if the tool selected is not linkedView', () => {
        const groups = <any>[{ id: 'gid0' }, { id: 'gid1' }];

        spyOn(linkedViewService, 'resetTemporaryLinkedViews').and.callFake(() => {});
        spyOn(component, 'onAnnotationFilterChange');

        component.onToolSelected(toolsProvider['autoCount']);

        expect(component.onAnnotationFilterChange).not.toHaveBeenCalled();
        expect(linkedViewService.resetTemporaryLinkedViews).not.toHaveBeenCalled();
      });

      it(`should not call process command when the command has callback function`, () => {
        const dummyCanvasCommand = <CanvasCommand>{
          id: 'command-id',
          callback: () => {},
        };
        spyOn(dummyCanvasCommand, 'callback');

        component.onToolSelected(dummyCanvasCommand);

        expect(dummyCanvasCommand.callback).toHaveBeenCalledTimes(1);
        expect(component.processCommand).not.toHaveBeenCalled();
      });

      it(`should call openStyleSelector when the command is openStyleSelector`, () => {
        const dummyCanvasCommand = <CanvasCommand>{
          id: 'command-id',
          command: COMMAND.openStyleSelector,
        };
        spyOn(component.canvasToolbar, 'openStyleSelector');

        component.onToolSelected(dummyCanvasCommand);

        expect(component.canvasToolbar.openStyleSelector).toHaveBeenCalledTimes(1);
      });

      it(`should call openLayerSelector when the command is openLayerSelector`, () => {
        const dummyCanvasCommand = <CanvasCommand>{
          id: 'command-id',
          command: COMMAND.openLayerSelector,
        };
        spyOn(component.canvasToolbar, 'openLayerSelector');

        component.onToolSelected(dummyCanvasCommand);

        expect(component.canvasToolbar.openLayerSelector).toHaveBeenCalledTimes(1);
        expect(component.processCommand).not.toHaveBeenCalled();
      });
    });

    describe('processCommand', () => {
      let canvasComponent: CanvasComponent;
      beforeEach(() => {
        canvasComponent = fixture.debugElement.query(By.directive(CanvasComponent)).componentInstance;
        spyOnAllFunctions(canvasComponent);
      });

      it('should process the command using canvas component', () => {
        const command = <any>{ id: '1234', executeImmediately: true };
        component.processCommand(command);
        expect(canvasComponent.processCommand).toHaveBeenCalledWith(command);
      });

      it('should do nothing if command is null', () => {
        component.processCommand(null);
        expect(canvasComponent.processCommand).not.toHaveBeenCalled();
      });
    });

    describe('cancelSplit', () => {
      it('should call cancelSplit operation when you choose a differerent annotation tool', () => {
        const dummyCanvasCommand = <CanvasCommand>{
          id: 'test-command-id',
          commandArgs: {},
          executeImmediately: false,
          category: TOOL_CATEGORY.annotations,
        };

        spyOn(component, 'cancelSplit');
        component.onToolSelected(dummyCanvasCommand);

        expect(component.cancelSplit).toHaveBeenCalled();
      });
    });

    describe('cancelMerge', () => {
      it('should call cancelMerge operation when you choose a differerent annotation tool', () => {
        const dummyCanvasCommand = <CanvasCommand>{
          id: 'test-command-id',
          commandArgs: {},
          executeImmediately: false,
          category: TOOL_CATEGORY.annotations,
        };

        spyOn(component, 'cancelMerge');
        component.onToolSelected(dummyCanvasCommand);

        expect(component.cancelMerge).toHaveBeenCalled();
      });
    });

    it('should call setScaleOnDrawing passing the active scale associated with the drawing from state when the activeScale on the component is truthy', () => {
      stateService.activeDrawingScale$ = of(<Scale>{ id: '123' });
      component.activeScale = { id: '456' };
      const setScaleSpy = spyOn(component, 'setScaleOnCanvas');

      component.streamActiveScale();

      expect(setScaleSpy).toHaveBeenCalledWith({ id: '123' } as Scale);
    });

    it('should call setScaleOnDrawing with the default scale if state activeScale is undefined', () => {
      stateService.activeDrawingScale$ = of(undefined);
      component.activeScale = { id: '123' };
      const setScaleSpy = spyOn(component, 'setScaleOnCanvas');

      component.streamActiveScale();

      const scale: Scale = {
        id: 'defaultscale',
        name: 'en.graphicalTakeoff.drawingScale.noScaleSet',
        scaleType: ScaleType.NoScale,
        screenLength: 1,
        screenUoM: {
          id: 'defaultuom1',
          name: 'Inches',
          abbreviation: 'In',
          isMetric: false,
        },
        drawingLength: 10,
        drawingUoM: {
          id: 'defaultuom2',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false,
        },
      };
      expect(setScaleSpy).toHaveBeenCalledWith(scale);
    });

    it('should call cancelMerge when the activeDrawingScale emits', () => {
      stateService.activeDrawingScale$ = of(undefined);

      spyOn(component, 'cancelMerge');

      component.streamActiveScale();

      expect(component.cancelMerge).toHaveBeenCalled();
    });

    it('should call cancelSplit when the activeDrawingScale emits', () => {
      stateService.activeDrawingScale$ = of(undefined);

      spyOn(component, 'cancelSplit');

      component.streamActiveScale();

      expect(component.cancelSplit).toHaveBeenCalled();
    });

    it('should call setScaleOnDrawing passing the active scale associated with the drawing from state when the activeScale on the component is truthy', () => {
      component.setScaleOnCanvas(<Scale>{ id: '123' });

      expect(component.activeScale).toEqual({ id: '123' });
    });

    it('onScaleChanged() calls setScaleOnDrawing() on the state service', () => {
      component.activeDrawing = <any>{ id: 'drawing1' };
      component.onScaleChanged(<any>{ id: 'test-scale' });
      expect(stateService.setScaleOnDrawing).toHaveBeenCalled();
    });

    it('should call cancel run command on onScaleChanged', () => {
      component.activeDrawing = <any>{ id: 'drawing1' };
      component.onScaleChanged(<any>{ id: 'test-scale' });

      expect(canvasManager.cancelRun as jasmine.Spy).toHaveBeenCalledWith(null);
    });

    it('should emit scaleChanged when isAnnotationScaleUpdated$ emits a value on ngOnInit', () => {
      const scaleChangedSpy = spyOn(component.scaleChanged, 'emit');
      component.scaleMultiplier = 2;

      annotationsFacade.isAnnotationScaleUpdated$ = of(true);
      component.ngOnInit();
      fixture.detectChanges();

      expect(scaleChangedSpy).toHaveBeenCalled();
    });

    describe('showDrawingComparePopup()', () => {
      it('should update the list of drawings with correct values for hasAnnotations', () => {
        component.selectedEstimateId = 'est1';
        drawingsFacade.isLoadDrawingsWithAnnotationsSuccess$ = of(false);
        spyOn(drawingsFacade, 'getDrawingsWithAnnotations');

        component.showDrawingComparePopup();

        expect(drawingsFacade.getDrawingsWithAnnotations).toHaveBeenCalledWith('est1');
      });

      it('should open the popup and set the list of drawings for drawing compare after fetching drawings with annotations', () => {
        drawingsFacade.isLoadDrawingsWithAnnotationsSuccess$ = of(true);
        drawingsFacade.allDrawings$ = <any>of([
          { id: 'a1', isDigitalDrawing: true },
          { id: 'b2', isDigitalDrawing: true },
          { id: 'c3', isDigitalDrawing: true },
        ]);
        component.selectedEstimateId = 'est1';
        component.activeDrawing.id = 'a1';
        component.isDrawingCompareListDialogVisible = false;
        component.drawingCompareList = [];

        component.showDrawingComparePopup();
        fixture.detectChanges();

        expect(component.isDrawingCompareListDialogVisible).toBe(true);
        expect(component.drawingCompareList.length).toBe(2);
        expect(component.drawingCompareList.find((d) => d.id === 'a1')).toBeFalsy();
      });

      it('should set the list of drawings for drawing compare to [] if allDrawings is falsy', () => {
        drawingsFacade.isLoadDrawingsWithAnnotationsSuccess$ = of(true);
        drawingsFacade.allDrawings$ = of(null);
        component.selectedEstimateId = 'est1';
        component.drawingCompareList = <any>[{ id: 'a1', isDigitalDrawing: true }];

        component.showDrawingComparePopup();
        fixture.detectChanges();

        expect(component.drawingCompareList.length).toBe(0);
      });

      it('should NOT open the popup nor set the list of drawings for drawing compare if fetching drawings with annotations fails', () => {
        drawingsFacade.isLoadDrawingsWithAnnotationsSuccess$ = of(false);
        drawingsFacade.allDrawings$ = <any>of([
          { id: 'a1', isDigitalDrawing: true },
          { id: 'b2', isDigitalDrawing: true },
          { id: 'c3', isDigitalDrawing: true },
        ]);
        component.selectedEstimateId = 'est1';
        component.activeDrawing.id = 'a1';
        component.isDrawingCompareListDialogVisible = false;
        component.drawingCompareList = [];

        component.showDrawingComparePopup();
        fixture.detectChanges();

        expect(component.isDrawingCompareListDialogVisible).toBe(false);
        expect(component.drawingCompareList.length).toBe(0);
      });
    });

    it('should enable the "Compare" button', () => {
      const expected = <any>{ id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true };
      component.onDrawingSelectedToCompare(expected);
      expect(component.revisedDrawingForCompare).toEqual(expected);
    });

    it('should close the drawing list modal and cancel the selection on clicking on cancel button ', () => {
      component.cancelDrawingCompareDialog();
      expect(component.isDrawingCompareListDialogVisible).toBeFalsy();
      expect(component.revisedDrawingForCompare).toBeFalsy();
    });

    it('should start comparison of drawings', fakeAsync(() => {
      spyOn(component, 'compareDrawings');
      component.drawingCompareList = <any>[{ id: '1', name: 'dummy' }];
      component.revisedDrawingForCompare = <any>{ id: '2', name: 'revised' };
      component.isDrawingCompareListDialogVisible = true;
      fixture.detectChanges();
      const button = fixture.debugElement.query(By.css('#compareDrawingButton'));
      button.triggerEventHandler('click', null);
      tick();
      expect(component.compareDrawings).toHaveBeenCalled();
    }));
  });

  describe('Calibration', () => {
    let canvasElement: HTMLElement;
    beforeEach(() => {
      canvasElement = document.createElement('canvas');
      spyOn(canvasElement.classList, 'add');
      spyOn(canvasElement.classList, 'remove');
      spyOn(document, 'getElementsByClassName').and.callFake(((classNames) => {
        return classNames === 'upper-canvas' ? [canvasElement] : null;
      }) as any);
    });

    describe('startCalibration()', () => {
      it('should set isCalibratePaneVisible to true', () => {
        component.isCalibratePaneVisible = false;
        component.startCalibration();
        expect(component.isCalibratePaneVisible).toBeTruthy();
      });

      it('should add css class to canvas element', () => {
        component.startCalibration();
        expect(canvasElement.classList.add).toHaveBeenCalledWith('canvas-calibrate');
      });

      it('should set pane title for drawing calibration if a workspace calibration is not pending', () => {
        component.pendingWorkspaceCalibration = null;

        component.startCalibration();
        fixture.detectChanges();

        const paneElement = fixture.debugElement.query(By.directive(CalibrateDrawingPaneComponent));
        expect(paneElement.componentInstance.titleText).toEqual('en.sharedAnnotations.drawings.calibrate.title');
      });

      it('should set pane title for workspace calibration if pending', () => {
        component.pendingWorkspaceCalibration = {} as SaveWorkspaceCallbackData;

        component.startCalibration();
        fixture.detectChanges();

        const paneElement = fixture.debugElement.query(By.directive(CalibrateDrawingPaneComponent));
        expect(paneElement.componentInstance.titleText).toEqual(
          'en.sharedAnnotations.drawings.calibrate.titleWorkspace'
        );
      });
    });

    describe('onCalibrateComplete()', () => {
      it('should do nothing if calculatedScale is not set', () => {
        component.calculatedScale = null;
        component.isCalibratePaneVisible = true;

        component.onCalibrateComplete();

        expect(component.isCalibratePaneVisible).toBeTruthy();
      });

      describe('if calculated scale is set', () => {
        beforeEach(() => {
          component.isCalibratePaneVisible = true;

          component.activeDrawing = {
            id: 'activeDrawingId',
            scaleId: 'originalScaleId',
          } as Drawing;

          component.calculatedScale = {
            drawingUoM: { isMetric: true },
            screenLength: 10,
            drawingLength: 1,
          };

          spyOn(component, 'updateAnnotationsForScaleChange');
        });

        describe('applyCalculatedScaleToPendingWorkspace()', () => {
          beforeEach(() => {
            component.pendingWorkspaceCalibration = {
              workspace: { id: 'workspace-id' },
              saveCallback: jasmine.createSpy('saveCallback'),
              cancelCallback: jasmine.createSpy('cancelCallback'),
            };

            spyOn(Guid, 'create').and.returnValue({ toString: () => 'new-guid' } as any);
          });

          it('should set a metric detail scale and save', (done) => {
            component.calculatedScale.drawingUoM.isMetric = true;

            (component.pendingWorkspaceCalibration.saveCallback as jasmine.Spy).and.callFake(() => {
              expect(component.pendingWorkspaceCalibration.workspace.detailScale).toEqual({
                drawingId: 'activeDrawingId',
                drawingLength: 1,
                drawingUoM: { isMetric: true },
                id: 'new-guid',
                name: '10.00cm = 1.00m',
                screenLength: 10,
              });
              done();
            });

            component.onCalibrateComplete();

            expect(component.pendingWorkspaceCalibration).toBeFalsy();
          });

          it('should set an imperial detail scale and save', (done) => {
            component.calculatedScale.drawingUoM.isMetric = false;

            (component.pendingWorkspaceCalibration.saveCallback as jasmine.Spy).and.callFake(() => {
              expect(component.pendingWorkspaceCalibration.workspace.detailScale).toEqual({
                drawingId: 'activeDrawingId',
                drawingLength: 1,
                drawingUoM: { isMetric: false },
                id: 'new-guid',
                name: `10.00" = 1'`,
                screenLength: 10,
              });
              done();
            });

            component.onCalibrateComplete();

            expect(component.pendingWorkspaceCalibration).toBeFalsy();
          });
        });

        describe('applyCalculatedScaleToActiveDrawing()', () => {
          beforeEach(() => {
            component.pendingWorkspaceCalibration = null;
          });

          it('should call saveCalibratedDrawingScale, setScaleOnDrawing and updateAnnotationsForScaleChange with metric scale', () => {
            component.calculatedScale.drawingUoM.isMetric = true;

            component.onCalibrateComplete();

            expect(stateService.saveCalibratedDrawingScale).toHaveBeenCalledWith(
              jasmine.objectContaining({
                name: '10.00cm = 1.00m',
              })
            );
            expect(stateService.setScaleOnDrawing).toHaveBeenCalled();
            expect(component.updateAnnotationsForScaleChange).toHaveBeenCalled();
          });

          it('should saveCalibratedDrawingScale, setScaleOnDrawing and updateAnnotationsForScaleChange with imperial scale', () => {
            component.calculatedScale.drawingUoM.isMetric = false;

            component.onCalibrateComplete();

            expect(stateService.saveCalibratedDrawingScale).toHaveBeenCalledWith(
              jasmine.objectContaining({
                name: '10.00" = 1\'',
              })
            );
            expect(stateService.setScaleOnDrawing).toHaveBeenCalled();
            expect(component.updateAnnotationsForScaleChange).toHaveBeenCalled();
          });
        });

        describe('disableCalibrateScaleMode()', () => {
          it('should remove css class from canvas element', () => {
            component.onCalibrateComplete();
            expect(canvasElement.classList.remove).toHaveBeenCalledWith('canvas-calibrate');
          });

          it('should set isCalibratePaneVisible to false', () => {
            component.onCalibrateComplete();
            expect(component.isCalibratePaneVisible).toBeFalsy();
          });

          it('should reset calculatedScale', () => {
            component.onCalibrateComplete();
            expect(component.calculatedScale).toBeFalsy();
          });
        });
      });
    });

    describe('onCalibrateInputChanged()', () => {
      it('should call setActiveCommand with knownValue', () => {
        const commandSpy = spyOn(component, 'processCommand');
        component.onCalibrateInputChanged(123);
        expect(commandSpy).toHaveBeenCalled();
      });
    });

    describe('onCalibrateCancel', () => {
      beforeEach(() => {
        component.activeDrawing = {
          id: 'activeDrawingId',
          scaleId: 'originalScaleId',
        } as Drawing;
        component.calculatedScale = {
          id: 'newScaleId',
          drawingId: 'drawingId',
          drawingUoM: {
            isMetric: true,
          },
          screenLength: 10,
          drawingLength: 1,
        };
        component.isCalibratePaneVisible = true;
        spyOn(component.canvasToolbar, 'openScaleSelector');
      });

      describe('if workspace is pending calibration', () => {
        beforeEach(() => {
          component.pendingWorkspaceCalibration = {
            workspace: { id: 'workspace-id' },
            saveCallback: jasmine.createSpy('saveCallback'),
            cancelCallback: jasmine.createSpy('cancelCallback'),
          };
        });

        it('should cancel the workspace', (done) => {
          (component.pendingWorkspaceCalibration.cancelCallback as jasmine.Spy).and.callFake(() => {
            done();
          });

          component.onCalibrateCancel();

          expect(component.pendingWorkspaceCalibration).toBeFalsy();
        });

        it('should NOT reopen the scales dropdown', fakeAsync(() => {
          component.onCalibrateCancel();
          flush();

          expect(component.canvasToolbar.openScaleSelector).not.toHaveBeenCalled();
        }));
      });

      it('if calibrating the active drawing, should reopen the scales dropdown', fakeAsync(() => {
        component.onCalibrateCancel();
        flush();

        expect(component.canvasToolbar.openScaleSelector).toHaveBeenCalled();
      }));

      describe('disableCalibrateScaleMode()', () => {
        it('should remove css class from canvas element', () => {
          component.onCalibrateCancel();
          expect(canvasElement.classList.remove).toHaveBeenCalledWith('canvas-calibrate');
        });

        it('should set isCalibratePaneVisible to false', () => {
          component.onCalibrateCancel();
          expect(component.isCalibratePaneVisible).toBeFalsy();
        });

        it('should reset calculatedScale', () => {
          component.onCalibrateCancel();
          expect(component.calculatedScale).toBeFalsy();
        });
      });
    });
  });

  describe('onNotifyUser()', () => {
    describe('presentCalibratedScaleCallBack', () => {
      it('should set calculatedScale', () => {
        const calculatedScale = 'calculatedScale';
        const event = {
          name: CANVAS_CALLBACK_NAME.presentCalibratedScaleCallBack,
          data: { calculatedScale },
        };

        component.onNotifyUser(event);

        expect(component.calculatedScale).toEqual(calculatedScale);
      });

      it('should focus calibrate pane input after 5ms', fakeAsync(() => {
        const element = { focus: jasmine.createSpy('focus') };
        spyOn(document, 'getElementById').and.callFake(((elementId) => {
          if (elementId === 'paneInput') {
            return element;
          }
          return null;
        }) as any);

        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.presentCalibratedScaleCallBack,
          data: {},
        });
        expect(element.focus).not.toHaveBeenCalled();

        tick(5);
        expect(element.focus).toHaveBeenCalled();
      }));
    });

    describe('getCurrentRunCallBack', () => {
      it('should update the count and call updateCurrentAnnotationGroup with all raw shape data', () => {
        const dummyRawShapes: Annotation[] = [<Annotation>{ type: 'circle' }, <Annotation>{ type: 'circle' }];

        const dummyEvent = {
          name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
          data: { currentRun: [...dummyRawShapes] },
        };

        component.activeCommand = <CanvasCommand>{
          commandArgs: {},
        };

        component.onNotifyUser(dummyEvent);
        fixture.detectChanges();

        expect(annotationSerializer.groupObjects).toHaveBeenCalled();
        expect(annotationsFacade.updateCurrentAnnotationGroup).toHaveBeenCalled();
      });

      it('should NOT update the count or call updateCurrentAnnotationGroup when the activeCommand is null', () => {
        const dummyRawShapes: Annotation[] = [<Annotation>{ type: 'circle' }, <Annotation>{ type: 'circle' }];

        const dummyEvent = {
          name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
          data: { currentRun: [...dummyRawShapes] },
        };

        component.activeCommand = null;
        fixture.detectChanges();
        component.onNotifyUser(dummyEvent);
        fixture.detectChanges();

        expect(annotationSerializer.groupObjects).not.toHaveBeenCalled();
        expect(annotationsFacade.updateCurrentAnnotationGroup).not.toHaveBeenCalled();
      });
    });

    describe('endRunCallBack', () => {
      it('should emit canvas callback and call toggleAdderMode(false)', () => {
        spyOn(component.canvasCallback, 'emit');
        spyOn(component, 'toggleAdderMode');
        const event = { name: CANVAS_CALLBACK_NAME.endRunCallBack, data: { takeoffId: null, groupId: 'groupId_234' } };

        component.onNotifyUser(event);
        fixture.detectChanges();

        expect(component.canvasCallback.emit).toHaveBeenCalledWith(event);
      });
    });

    describe('continueRunCallBack', () => {
      it('should emit canvas callback', () => {
        spyOn(component.canvasCallback, 'emit');
        const event = {
          name: CANVAS_CALLBACK_NAME.continueRunCallBack,
          data: { takeoffId: null, groupId: 'groupId_234' },
        };

        component.onNotifyUser(event);
        fixture.detectChanges();

        expect(component.canvasCallback.emit).toHaveBeenCalledWith(event);
      });

      it('should activate multiPageRun by invoking activateMultiPageRun()', () => {
        component.isMultiPageRunInProgress$ = of(false);
        const event = {
          name: CANVAS_CALLBACK_NAME.continueRunCallBack,
          data: { takeoffId: null, groupId: 'groupId_234' },
        };
        const activateMultiPageRunSpy = spyOn(component, 'activateMultiPageRun');

        component.onNotifyUser(event);
        fixture.detectChanges();
        expect(activateMultiPageRunSpy).toHaveBeenCalled();
      });
    });

    describe('runContinuedSuccessfullyCallBack', () => {
      it('should emit canvas callback', () => {
        spyOn(component.canvasCallback, 'emit');
        const event = {
          name: CANVAS_CALLBACK_NAME.runContinuedSuccessfullyCallBack,
          data: { takeoffId: null, groupId: 'groupId_234' },
        };

        component.onNotifyUser(event);
        fixture.detectChanges();

        expect(component.canvasCallback.emit).toHaveBeenCalledWith(event);
      });

      it('should clear multi page run info', () => {
        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.runContinuedSuccessfullyCallBack,
          data: { takeoffId: null, groupId: 'groupId_234' },
        });

        expect(activeCanvasService.clearMultiPageRunInfo).toHaveBeenCalled();
      });
    });

    describe('cancelRunCallBack', () => {
      it('should emit canvas callback and call toggleAdderMode(false)', () => {
        spyOn(component.canvasCallback, 'emit');
        spyOn(component, 'toggleAdderMode');
        const event = { name: CANVAS_CALLBACK_NAME.cancelRunCallBack, data: {} };

        component.onNotifyUser(event);
        fixture.detectChanges();

        expect(component.canvasCallback.emit).toHaveBeenCalledWith(event);
      });
    });

    describe('other callbacks', () => {
      [CANVAS_CALLBACK_NAME.deleteAnnotationCallBack, CANVAS_CALLBACK_NAME.deletePreventedCallBack].forEach(
        (callbackName) => {
          it(`should use canvasCallbackHandler if callback name is ${callbackName}`, () => {
            const event = { name: callbackName, data: { foo: 'bar' } };

            component.onNotifyUser(event);

            expect(canvasCallbackHandler.handleNotifyCallback).toHaveBeenCalledWith(event, jasmine.any(Object));
            const options = (canvasCallbackHandler.handleNotifyCallback as jasmine.Spy).calls.mostRecent()
              .args[1] as NotifyHandlerOptions;
            expect(options).toBeDefined();
          });
        }
      );

      describe('cannotDeleteMultiDrawingLinkCallback', () => {
        it('should show warning toast', () => {
          component.onNotifyUser({});
          const options = (canvasCallbackHandler.handleNotifyCallback as jasmine.Spy).calls.mostRecent()
            .args[1] as NotifyHandlerOptions;
          options.cannotDeleteMultiDrawingLinkCallback();

          expect(toastService.warning).toHaveBeenCalledWith('en.sharedAnnotations.multiPageRun.toast.deleteWarning');
        });
      });

      describe('deleteLinkedAnnotationGroupCallback', () => {
        it('should set takeoffIdToDelete to the takeoffId of the object passed in and set isDeleteTakeoffDialogVisible to true', () => {
          spyOn(stateService, 'canDeleteLinkedAnnotations').and.returnValue(true as any);
          component.takeoffIdToDelete = null;
          component.isDeleteTakeoffDialogVisible = false;

          component.onNotifyUser({});
          const options = (canvasCallbackHandler.handleNotifyCallback as jasmine.Spy).calls.mostRecent()
            .args[1] as NotifyHandlerOptions;
          options.deleteLinkedAnnotationGroupCallback({ takeoffId: '123456', groupId: 'test-groupId' });

          expect(component.takeoffIdToDelete).toBe('123456');
          expect(component.isDeleteTakeoffDialogVisible).toBe(true);
        });

        it('should show warning toast when linked annotations cannot be deleted ', () => {
          spyOn(stateService, 'canDeleteLinkedAnnotations').and.returnValue(false as any);
          component.isDeleteTakeoffDialogVisible = false;

          component.onNotifyUser({});
          const options = (canvasCallbackHandler.handleNotifyCallback as jasmine.Spy).calls.mostRecent()
            .args[1] as NotifyHandlerOptions;
          options.deleteLinkedAnnotationGroupCallback({ takeoffId: '123456', groupId: 'test-groupId' });

          expect(component.isDeleteTakeoffDialogVisible).toBe(false);
          expect(toastService.warning).toHaveBeenCalledWith('en.cannotDeleteTakeoffToast');
        });

        it('should set takeoffIdsToDelete with all takeoffId from annotation group of the object passed in and set isDeleteTakeoffDialogVisible to true', () => {
          const groups = <any>[{ id: '676', annotations: [{ takeoffId: '123' }, { takeoffId: '456' }] }];
          spyOn(stateService, 'canDeleteLinkedAnnotations').and.returnValue(true as any);
          component.annotationGroups = groups;
          component.takeoffIdToDelete = null;
          component.takeoffIdsToDelete = [];
          component.isDeleteTakeoffDialogVisible = false;

          component.onNotifyUser({});
          const options = (canvasCallbackHandler.handleNotifyCallback as jasmine.Spy).calls.mostRecent()
            .args[1] as NotifyHandlerOptions;
          options.deleteLinkedAnnotationGroupCallback({ takeoffId: '123', groupId: '676' });

          expect(component.takeoffIdToDelete).toBe('123');
          expect(component.takeoffIdsToDelete).toEqual(['123', '456']);
          expect(component.isDeleteTakeoffDialogVisible).toBe(true);
        });
      });
    });

    describe('objectsSelectedCallBack', () => {
      it('should set isAnnotationPropertiesOpen to true', () => {
        const event = {
          name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
          data: {
            targetObject: { groupId: 'id-123', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup },
            takeoffId: '123456',
          },
        };

        component.onNotifyUser(event);

        component.isAnnotationPropertiesOpen$.subscribe((value) => {
          expect(value).toEqual(true);
        });
      });

      ['legend', 'linkedView'].forEach((groupType) => {
        it(`should set isAnnotationPropertiesOpen to false for ${groupType} group`, () => {
          const event = {
            name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
            data: {
              targetObject: { groupId: groupType + 'Id', groupType: AnnotationsConstants.GROUP_TYPE[groupType] },
            },
          };

          component.onNotifyUser(event);

          component.isAnnotationPropertiesOpen$.subscribe((value) => {
            expect(value).toEqual(false);
          });
        });
      });

      it('should set the selectedAnnotationGroup to the target objects groupId if exists', () => {
        const event = {
          name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
          data: {
            targetObject: { groupId: 'id-123', id: 'id_5678', _objects: [{ id: '1245' }] },
            takeoffId: '123456',
            group: [
              {
                groupId: '12345',
              },
            ],
          },
        };
        component.onNotifyUser(event);

        expect(annotationsFacade.setSelectedAnnotationGroup).toHaveBeenCalledWith('id-123');
        expect(annotationsFacade.setSelectedAnnotationIds).toHaveBeenCalledWith(['1245', 'id_5678']);
        component.isAnnotationPropertiesOpen$.subscribe((value) => {
          expect(value).toEqual(true);
        });
      });

      it('should set the selectedAnnotationGroup to the group objects first annotations groupId if targetObject is falsy and group has an annotation ', () => {
        const event = {
          name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
          data: {
            targetObject: {},
            takeoffId: '123456',
            group: [
              {
                groupId: 'group1',
              },
              {
                groupId: 'group2',
              },
            ],
          },
        };
        component.onNotifyUser(event);

        expect(annotationsFacade.setSelectedAnnotationGroup).toHaveBeenCalledWith('group1');
        expect(annotationsFacade.setSelectedAnnotationIds).toHaveBeenCalledWith([]);
        component.isAnnotationPropertiesOpen$.subscribe((value) => {
          expect(value).toEqual(true);
        });
      });

      it('should set the selectedAnnotationGroup to empty if the group has no objects and target object is falsy', () => {
        const event = {
          name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
          data: {
            targetObject: {},
            takeoffId: '123456',
            group: [],
          },
        };

        component.onNotifyUser(event);

        expect(annotationsFacade.setSelectedAnnotationGroup).toHaveBeenCalledWith('');
        expect(annotationsFacade.setSelectedAnnotationIds).toHaveBeenCalledWith([]);
        component.isAnnotationPropertiesOpen$.subscribe((value) => {
          expect(value).toEqual(true);
        });
      });

      it('should set the selectedAnnotationGroup to empty if data is null', () => {
        const event = {
          name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
          data: { targetObject: {} },
        };

        component.onNotifyUser(event);

        expect(annotationsFacade.setSelectedAnnotationGroup).toHaveBeenCalledWith('');
        expect(annotationsFacade.setSelectedAnnotationIds).toHaveBeenCalledWith([]);
        component.isAnnotationPropertiesOpen$.subscribe((value) => {
          expect(value).toEqual(true);
        });
      });

      it('should call setSelectedAnnotationIds on the annotations facade with selected ids', () => {
        const event = {
          name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
          data: { targetObject: { _objects: [{ id: '1' }] } },
        };
        component.onNotifyUser(event);
        expect(annotationsFacade.setSelectedAnnotationIds).toHaveBeenCalledWith(['1'] as string[]);
      });
    });

    describe('selectionClearedCallBack', () => {
      it('should clear selectedAnnotationId on selectionClearedCallBack', () => {
        const event = { name: CANVAS_CALLBACK_NAME.selectionClearedCallBack, data: { takeoffId: '123456' } };

        component.onNotifyUser(event);

        expect(annotationsFacade.clearSelectedAnnotationGroup).toHaveBeenCalled();
      });
    });
    it('should set multiple objects on onNotifyUser ', () => {
      const event = {
        name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
        data: {
          targetObject: { _objects: [{ groupId: '124', takeoffId: '123456', id: 'foo42' }] },
          takeoffId: '123456',
        },
      };
      component.onNotifyUser(event);
      fixture.detectChanges();
      expect(event.data.targetObject._objects.length).toEqual(1);
    });

    describe('addersOrElevationsModeCallback', () => {
      it(`should toggle the adder-elevation pane visibility`, () => {
        const event = { name: CANVAS_CALLBACK_NAME.addersOrElevationsModeCallback, data: null };
        const showPaneSpy = spyOn(component, 'toggleAdderElevationPane');
        component.activeTool = 'connectedLine';
        component.isAddersAndElevationsEnabled = true;
        component.showAdderElevationPane = false;

        component.onNotifyUser(event);

        expect(showPaneSpy).toHaveBeenCalledWith(true);
      });

      it('should toggle the adder mode if Adder Mode', () => {
        const adderModeSpy = spyOn(component, 'toggleAdderMode');
        component.activeTool = 'connectedLine';
        component.isAddersAndElevationsEnabled = true;
        component.adderElevationMode = 'Adder';
        component.isInAdderMode = false;

        const event = { name: CANVAS_CALLBACK_NAME.addersOrElevationsModeCallback, data: null };
        component.onNotifyUser(event);

        expect(adderModeSpy).toHaveBeenCalledWith(true);
      });

      it('should set adder mode to false if in Elevation Mode', () => {
        const adderModeSpy = spyOn(component, 'toggleAdderMode');
        component.activeTool = 'connectedLine';
        component.isAddersAndElevationsEnabled = true;
        component.adderElevationMode = 'Elevation';

        const event = { name: CANVAS_CALLBACK_NAME.addersOrElevationsModeCallback, data: null };
        component.onNotifyUser(event);

        expect(adderModeSpy).toHaveBeenCalledWith(false);
      });
    });

    describe('activateMergeModeCallback', () => {
      it('should call onMergeModeActivated', () => {
        const event = { name: CANVAS_CALLBACK_NAME.activateMergeModeCallback };
        const activateSpy = spyOn(component, 'onMergeModeActivated');

        component.onNotifyUser(event);

        expect(activateSpy).toHaveBeenCalled();
      });
    });

    describe('activateSplitModeCallback', () => {
      it('should call onSplitModeActivated', () => {
        const event = { name: CANVAS_CALLBACK_NAME.activateSplitModeCallback };
        const activateSpy = spyOn(component, 'onSplitModeActivated');

        component.onNotifyUser(event);

        expect(activateSpy).toHaveBeenCalled();
      });
    });

    describe('linkedViewPointPlaced Callback', () => {
      it(`should convert the annotations in the linkData to an annotation group and create a transform matrix from the absolutePanX,
        absolutePanY and zoomValue in the viewdata and call linkAdded on the linkedViewService`, () => {
        spyOn(linkedViewService, 'linkAdded');
        component.annotationGroups = [];
        component.activeDrawing = <any>{ id: 'draw_123' };
        const event = {
          name: CANVAS_CALLBACK_NAME.linkedViewPointPlaced,
          data: {
            linkData: [{ id: 123456, groupId: 'group_123', groupType: 'linkedView' }],
            viewData: { zoomValue: 123, absolutePanX: 456, absolutePanY: 789 },
          },
        };

        component.onNotifyUser(event);

        expect(linkedViewService.linkAdded).toHaveBeenCalledWith(
          jasmine.objectContaining({ drawingId: 'draw_123', id: 'group_123' }),
          { a: 123, b: 0, c: 0, d: 123, tx: 456, ty: 789 }
        );
      });
    });

    describe('toggleAutoCountResults', () => {
      it('should toggle isAnnotationPropertiesOpen on toggleAutoCountResults', () => {
        const event = { name: CANVAS_CALLBACK_NAME.toggleAutoCountResultsCallback };
        component.isAutoCountPanelOpen = false;

        component.onNotifyUser(event);
        expect(component.isAutoCountPanelOpen).toBeTruthy();

        component.onNotifyUser(event);
        expect(component.isAutoCountPanelOpen).toBeFalsy();
      });
    });

    describe('toggleDebugTools', () => {
      it('should toggle isDebugToolsPanelOpen on toggleDebugTools', fakeAsync(() => {
        const event = { name: CANVAS_CALLBACK_NAME.toggleDebugToolsCallback };
        component.isDebugToolsPanelOpen = false;

        component.onNotifyUser(event);
        flush();

        expect(component.isDebugToolsPanelOpen).toBeTruthy();
      }));
    });

    describe('patternSearchAreaCallBack', () => {
      it('should init autocount search popup for the active drawing', () => {
        component.activeDrawing = {
          pngPath: 'test-url',
          rotation: 90,
        } as Drawing;
        const area: PatternSearchArea = {
          patternHeight: 5,
          patternWidth: 6,
          patternX: 7,
          patternY: 8,
        };
        const popup: AutoCountSearchPopupComponent = fixture.debugElement.query(
          By.directive(AutoCountSearchPopupComponent)
        ).componentInstance;
        spyOn(popup, 'init');

        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.patternSearchAreaCallBack,
          data: { ...area },
        });

        expect(popup.init).toHaveBeenCalledWith('test-url', { ...area }, 90);
      });

      it('should display autocount search popup for the active drawing', (done) => {
        const area: PatternSearchArea = {
          patternHeight: 5,
          patternWidth: 6,
          patternX: 7,
          patternY: 8,
        };

        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.patternSearchAreaCallBack,
          data: { ...area },
        });

        component.isAutoCountSearchPatternVisible$.subscribe((value) => {
          expect(value).toEqual(true);
          done();
        });
      });
    });

    describe('filterAnnotationByTakeoffIds Callback', () => {
      it('should set filterTakeoffIds in DrawingFiltersService and filter annotations', () => {
        const onAnnotationFilterChangeSpy = spyOn(component, 'onAnnotationFilterChange');

        const filterTakeoffIds = ['takeoffId1', 'takeoffId2'];
        const event = {
          name: CANVAS_CALLBACK_NAME.filterAnnotationByTakeoffIds,
          type: CANVAS_CALLBACK_TYPE.notify,
          data: { filterTakeoffIds },
        };

        component.onNotifyUser(event);

        expect(drawingFiltersService.setOrClearFilterTakeoffIds).toHaveBeenCalledWith(filterTakeoffIds);
        expect(onAnnotationFilterChangeSpy).toHaveBeenCalledWith({ state: component.annotationFilterState });
      });
    });

    describe('drawingLoadedCallback', () => {
      it('should activate connected line tool if multi page run is in progress and drawing is different and scale is set', () => {
        component.activeDrawing = <any>{ id: 'drawing-id-2', scale: { id: '1222' }, scaleId: '1222' };

        spyOn(component, 'processCommand');
        spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo', 'get').and.returnValue(<any>{
          revisionId: 'drawing-id-1',
        });
        spyOnProperty(activeCanvasService, 'isMultiPageRunInprogress', 'get').and.returnValue(true);

        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.drawingLoadedCallback,
        });

        expect(component.processCommand).toHaveBeenCalledWith(toolsProvider.connectedLine);
      });

      it('should not dispatch connectedLine tool for multi page run if drawing scale is not set', () => {
        component.activeDrawing = <any>{ id: 'drawing-id' };

        spyOn(component, 'processCommand');
        spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo', 'get').and.returnValue(<any>{
          revisionId: 'drawing-id',
        });
        spyOnProperty(activeCanvasService, 'isMultiPageRunInprogress', 'get').and.returnValue(true);

        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.drawingLoadedCallback,
        });

        expect(component.processCommand).not.toHaveBeenCalled();
      });
    });
  });

  describe('handleKeyUp', () => {
    [
      { keyCode: 'test', activeTool: 'connectedLine', addersEnabled: true },
      { keyCode: 'Space', activeTool: 'test', addersEnabled: true },
      { keyCode: 'Space', activeTool: 'connectedLine', addersEnabled: false },
    ].forEach(({ keyCode, activeTool, addersEnabled }) => {
      it(`should do nothing when key is ${keyCode}, activeTool is ${activeTool}, and addersEnabled is ${addersEnabled}`, () => {
        const adderModeSpy = spyOn(component, 'toggleAdderMode');
        const showPaneSpy = spyOn(component, 'toggleAdderElevationPane');
        component.activeTool = activeTool;
        component.isAddersAndElevationsEnabled = addersEnabled;

        window.dispatchEvent(new KeyboardEvent('keyup', { code: keyCode, cancelable: true }));

        expect(adderModeSpy).not.toHaveBeenCalled();
        expect(showPaneSpy).not.toHaveBeenCalled();
      });
    });

    it(`should toggle the adder-elevation pane visibility`, () => {
      const showPaneSpy = spyOn(component, 'toggleAdderElevationPane');
      component.activeTool = 'connectedLine';
      component.isAddersAndElevationsEnabled = true;
      component.showAdderElevationPane = false;

      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', cancelable: true }));

      expect(showPaneSpy).toHaveBeenCalledWith(true);
    });

    it('should toggle the adder mode if Adder Mode', () => {
      const adderModeSpy = spyOn(component, 'toggleAdderMode');
      component.activeTool = 'connectedLine';
      component.isAddersAndElevationsEnabled = true;
      component.adderElevationMode = 'Adder';
      component.isInAdderMode = false;

      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', cancelable: true }));

      expect(adderModeSpy).toHaveBeenCalledWith(true);
    });

    it('should set adder mode to false if in Elevation Mode', () => {
      const adderModeSpy = spyOn(component, 'toggleAdderMode');
      component.activeTool = 'connectedLine';
      component.isAddersAndElevationsEnabled = true;
      component.adderElevationMode = 'Elevation';

      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', cancelable: true }));

      expect(adderModeSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('toggleAdderMode', () => {
    it('should set isInAdderMode to the input value', () => {
      component.isInAdderMode = false;

      component.toggleAdderMode(true);
      expect(component.isInAdderMode).toEqual(true);

      component.toggleAdderMode(true);
      expect(component.isInAdderMode).toEqual(true);

      component.toggleAdderMode(false);
      expect(component.isInAdderMode).toEqual(false);
    });
  });

  describe('toggleAdderElevationPane', () => {
    it('should set showAdderElevationPane to the input value', () => {
      component.showAdderElevationPane = false;

      component.toggleAdderElevationPane(true);
      expect(component.showAdderElevationPane).toEqual(true);

      component.toggleAdderElevationPane(false);
      expect(component.showAdderElevationPane).toEqual(false);
    });
  });

  describe('setElevation', () => {
    it('should call setActiveCommand with specified parameters', () => {
      const expectedValue = <CanvasCommand>{
        id: 'test-command-id',
        commandArgs: {},
        executeImmediately: false,
        category: TOOL_CATEGORY.annotations,
      };

      const elevation = 10;
      const toolSpy = spyOn(toolsService, 'buildSimpleCommand').and.returnValue(expectedValue as CanvasCommand);
      const setSpy = spyOn(component, 'processCommand');

      component.setElevation(elevation);

      expect(toolSpy).toHaveBeenCalledWith(COMMAND.setElevation, elevation);
      expect(setSpy).toHaveBeenCalledWith(expectedValue as CanvasCommand);
    });
  });

  describe('onDataChanged()', () => {
    it('should call canvasCallbackHandler.handleDataCallback', () => {
      const data = {
        objects: [],
        groupCount: { countedLength: 456.25 },
        options: { runEnded: false, isNew: false },
      };
      const fakeEvent = {
        action: 'save',
        data,
      };

      component.onDataChanged(fakeEvent);
      expect(canvasCallbackHandler.handleDataCallback).toHaveBeenCalledWith(fakeEvent, jasmine.any(Object));
      const options = (canvasCallbackHandler.handleDataCallback as jasmine.Spy).calls.mostRecent()
        .args[1] as NotifyHandlerOptions;
      expect(options).toBeDefined();
    });
  });

  describe('onDataChanged_old()', () => {
    beforeEach(() => {
      spyOn(component.canvasCallback, 'emit');
      spyOn(component.canvasLineItemAnnotationsUpdated, 'emit');
    });

    // it('should do nothing if invalid event action', () => {
    //   const fakeEvent = { action: null };

    //   component.onDataChanged(fakeEvent);

    //   expect(annotationSerializer.groupObjects).not.toHaveBeenCalled();
    //   expect(component.canvasLineItemAnnotationsUpdated.emit).not.toHaveBeenCalled();
    //   expect(annotationsFacade.saveNonTakeoffAnnotations).not.toHaveBeenCalled();
    // });

    describe('on "save" action', () => {
      // it('should do nothing if there are no annotation objects passed in', () => {
      //   (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
      //     annotations: [],
      //   });

      //   component.annotationGroups = <any>[{ estimateLineItemId: 'takeoffId' }];
      //   const data = {
      //     objects: [],
      //     groupCount: { countedLength: 456.25 },
      //     options: { runEnded: false, isNew: false },
      //   };
      //   const fakeEvent = {
      //     action: 'save',
      //     data,
      //   };
      //   component.onDataChanged(fakeEvent);

      //   expect(annotationSerializer.groupObjects).not.toHaveBeenCalled();
      //   expect(annotationsFacade.saveNonTakeoffAnnotations).not.toHaveBeenCalled();
      // });

      describe('if annotations are unlinked', () => {
        let takeoffId: string;

        beforeEach(() => {
          takeoffId = null;
        });

        it(`should use a new annotation group when creating non-takeoff annotations`, () => {
          const mockObject = <any>{ groupType: 'shapeName', groupId: 'a1', id: 'foo42', takeoffId, multiPageId: null };
          const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }];
          const fakeEvent = {
            action: 'save',
            data: { objects: mockCanvasObjects, options: { runEnded: false, isNew: false } },
          };
          (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
            annotations: mockCanvasObjects,
          });
          component.selectedEstimateId = 'b2';
          component.activeDrawing = <any>{ id: 'c3' };
          component.activeCommandId = null;
          component.annotationGroups = [];

          component.onDataChanged(fakeEvent);

          expect(annotationsFacade.saveNonTakeoffAnnotations).toHaveBeenCalledWith({
            id: 'a1',
            drawingId: 'c3',
            estimateId: 'b2',
            estimateLineItemId: null,
            annotations: mockCanvasObjects,
            multiPageId: null,
            subJobId: undefined,
            totalIsoLength: null,
          });
          expect(annotationSerializer.groupObjects).toHaveBeenCalledWith(mockCanvasObjects);
        });

        it(`should use existing annotation group when editing non-takeoff annotations`, () => {
          const mockObject = <any>{ groupType: 'shapeName', groupId: 'a1', id: 'foo42', takeoffId };
          const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }];
          const fakeEvent = {
            action: 'save',
            data: { objects: mockCanvasObjects, options: { runEnded: false, isNew: false } },
          };
          (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
            annotations: mockCanvasObjects,
          });
          component.selectedEstimateId = 'b2';
          component.activeDrawing = <any>{ id: 'c3' };
          component.activeCommandId = null;
          const existingGroup = {
            id: 'a1',
            drawingId: 'c8',
            estimateId: 'b9',
            measureType: null,
            estimateLineItemId: null,
            annotations: [],
            user: { id: 'asdf1', name: 'pirithous' },
          };
          component.annotationGroups = [existingGroup, { ...existingGroup, id: 'a0' }];

          component.onDataChanged(fakeEvent);

          expect(annotationsFacade.saveNonTakeoffAnnotations).toHaveBeenCalledWith({
            ...existingGroup,
            annotations: mockCanvasObjects,
          });
          expect(annotationSerializer.groupObjects).toHaveBeenCalledWith(mockCanvasObjects);
        });
      });

      describe('if annotations are linked', () => {
        let takeoffId: string;

        beforeEach(() => {
          takeoffId = 'test-takeoff-id';
        });

        it('should NOT save as non-takeoff', () => {
          const mockObject = { groupType: 'shapeName', groupId: 'a1', id: 'foo42', takeoffId } as any;
          const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }];
          const fakeEvent = {
            action: 'save',
            data: { objects: mockCanvasObjects, options: { runEnded: true, isNew: false }, groupCount: {} },
          };
          (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
            annotations: mockCanvasObjects,
          });
          component.annotationGroups = [{ id: '1' } as any];

          component.onDataChanged(fakeEvent);

          expect(annotationsFacade.saveNonTakeoffAnnotations).not.toHaveBeenCalled();
        });

        it('should append takeoffId to actual takeoff filters', () => {
          const linkedAnnotation = { takeoffId };
          (annotationSerializer.groupObjects as jasmine.Spy).and.returnValue({
            annotations: [
              { id: '1', takeoffId },
              { id: '2', takeoffId },
              { id: '3', takeoffId },
            ],
          });
          const eventData = {
            action: 'save',
            data: { objects: [linkedAnnotation], options: { runEnded: true, isNew: true } },
          };

          component.annotationGroups = [{ estimateLineItemId: takeoffId } as AnnotationGroup];

          component.onDataChanged(eventData);

          expect(drawingFiltersService.appendTakeoffIdsToFilter).toHaveBeenCalledWith([takeoffId]);
        });

        it('should emit endRun (instead of canvasAnnotationsUpdated) if run ended and is new', () => {
          (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
            annotations: <any>[
              { id: '1', takeoffId },
              { id: '2', takeoffId },
              { id: '3', takeoffId },
            ],
          });
          component.annotationGroups = <any>[{ estimateLineItemId: takeoffId }];
          const fakeEvent = {
            action: 'save',
            data: {
              objects: [
                { id: '1', takeoffId },
                { id: '2', takeoffId },
                { id: '3', takeoffId },
              ],
              groupCount: { countedLength: 456.25 },
              options: { runEnded: true, isNew: true },
            },
          };
          component.onDataChanged(fakeEvent);

          const expectedGroup = {
            estimateLineItemId: 'test-takeoff-id',
            annotations: fakeEvent.data.objects,
          };

          expect(component.canvasCallback.emit).toHaveBeenCalledWith({
            name: CANVAS_CALLBACK_NAME.endRunCallBack,
            data: expectedGroup,
          });
        });

        it('should emit canvasLineItemAnnotationsUpdated if the takeoff id corresponds to an ELI id in annotationGroups', () => {
          (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
            annotations: <any>[
              { id: '1', takeoffId },
              { id: '2', takeoffId },
              { id: '3', takeoffId },
            ],
          });

          component.annotationGroups = <any>[{ estimateLineItemId: takeoffId }];

          const fakeEvent = {
            action: 'save',
            data: {
              objects: [
                { id: '1', takeoffId },
                { id: '2', takeoffId },
                { id: '3', takeoffId },
              ],
              groupCount: { countedCount: 123.45, countedLength: 456.25 },
              options: { runEnded: true, isNew: false },
            },
          };

          component.onDataChanged(fakeEvent);

          expect(component.canvasLineItemAnnotationsUpdated.emit).toHaveBeenCalledWith({
            annotationGroup: {
              estimateLineItemId: takeoffId,
              annotations: [
                { id: '1', takeoffId },
                { id: '2', takeoffId },
                { id: '3', takeoffId },
              ],
            },
            countedCount: 123.45,
            countedLength: 456.25,
          });
        });

        it('should emit canvasLineItemAnnotationsUpdated with idsToDelete if the takeoff id corresponds to an ELI id in annotationGroups and there are takeoffIdsToDelete', () => {
          (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
            annotations: <any>[
              { id: '1', takeoffId },
              { id: '2', takeoffId },
              { id: '3', takeoffId },
            ],
          });

          component.annotationGroups = <any>[{ estimateLineItemId: takeoffId }];

          const fakeEvent = {
            action: 'save',
            data: {
              objects: [
                { id: '1', takeoffId },
                { id: '2', takeoffId },
                { id: '3', takeoffId },
              ],
              groupCount: { countedCount: 123.45, countedLength: 456.25 },
              options: { runEnded: true, isNew: false },
              takeoffIdsToDelete: ['id1', 'id2', 'test-takeoff-id'],
            },
          };

          component.onDataChanged(fakeEvent);

          expect(component.canvasLineItemAnnotationsUpdated.emit).toHaveBeenCalledWith({
            annotationGroup: {
              estimateLineItemId: takeoffId,
              annotations: [
                { id: '1', takeoffId },
                { id: '2', takeoffId },
                { id: '3', takeoffId },
              ],
            },
            countedCount: 123.45,
            countedLength: 456.25,
            idsToDelete: ['id1', 'id2'],
          });
        });

        it('should emit endRun (instead of canvasLineItemAnnotationsUpdated) if run ended and is new', () => {
          (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
            annotations: <any>[
              { id: '1', takeoffId },
              { id: '2', takeoffId },
              { id: '3', takeoffId },
            ],
          });
          component.annotationGroups = <any>[{ estimateLineItemId: takeoffId }];
          const fakeEvent = {
            action: 'save',
            data: {
              objects: [
                { id: '1', takeoffId },
                { id: '2', takeoffId },
                { id: '3', takeoffId },
              ],
              groupCount: { countedCount: 123.45, countedLength: 456.25 },
              options: { runEnded: true, isNew: true },
            },
          };

          component.onDataChanged(fakeEvent);

          const expectedGroup = {
            estimateLineItemId: 'test-takeoff-id',
            annotations: fakeEvent.data.objects,
          };

          expect(component.canvasCallback.emit).toHaveBeenCalledWith({
            name: CANVAS_CALLBACK_NAME.endRunCallBack,
            data: expectedGroup,
          });
          expect(component.canvasLineItemAnnotationsUpdated.emit).not.toHaveBeenCalled();
        });

        it('should retain estimateLineItemId for a new linked group', () => {
          const groupId = 'test-group-id';
          (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
            annotations: [
              { id: '1', takeoffId, groupId },
              { id: '2', takeoffId, groupId },
              { id: '3', takeoffId, groupId },
            ] as Annotation[],
          });
          component.annotationGroups = <any>[{ id: 'not' + groupId, estimateLineItemId: 'not' + takeoffId }];

          component.onDataChanged({
            action: 'save',
            data: {
              objects: [
                { id: '1', takeoffId, groupId },
                { id: '2', takeoffId, groupId },
                { id: '3', takeoffId, groupId },
              ],
              groupCount: { countedLength: 456.25 },
              options: { runEnded: true, isNew: true },
            },
          });

          expect(component.canvasCallback.emit).toHaveBeenCalled();
          const canvasCallbackData = (component.canvasCallback.emit as jasmine.Spy).calls.mostRecent().args[0];
          expect(canvasCallbackData.name).toBe(CANVAS_CALLBACK_NAME.endRunCallBack);
          expect(canvasCallbackData.data.estimateLineItemId).toBe(takeoffId);
        });
      });

      describe('should call clearSelectedAnnotationIds ', () => {
        const takeoffId = null;

        it(`should call clearSelectedAnnotationIds if annotation type is connectedLine && pointgroup `, () => {
          const mockObject = <any>{ groupType: 'pointGroup', groupId: 'a1', id: 'foo42', takeoffId };
          const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }];
          const fakeEvent = {
            action: 'save',
            data: { objects: mockCanvasObjects, options: { runEnded: false, isNew: false } },
          };
          component.annotationGroups = <any>[{ id: '1' }];

          component.onDataChanged(fakeEvent);

          expect(annotationsFacade.clearSelectedAnnotationIds).toHaveBeenCalled();
        });
      });

      describe('if annotation type is connectedLine and isIsometric', () => {
        const takeoffId = null;

        it(`should call toggleQuantityPopup and set isIsoQuantityHandled to false`, () => {
          const mockObject = <any>{ groupType: 'connectedLine', groupId: 'a1', id: 'foo42', takeoffId };
          const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }];
          const fakeEvent = {
            action: 'save',
            data: { objects: mockCanvasObjects, options: { runEnded: false, isNew: true } },
          };
          component.isIsoQuantityHandled = true;
          const spyToggleQuantityPopup = spyOn<any>(component, 'toggleQuantityPopup').and.callThrough();
          component.isIsometric = true;
          component.annotationGroups = <any>[{ id: '1' }];
          component.onDataChanged(fakeEvent);

          expect(spyToggleQuantityPopup).toHaveBeenCalledWith(true);
          expect(component.isIsoQuantityHandled).toBeFalsy();
        });
      });

      describe('if annotation type is circle and isIsometric', () => {
        const takeoffId = null;
        it(`should not call toggleQuantityPopup`, () => {
          const mockObject = <any>{ groupType: 'circle', groupId: 'a1', id: 'foo42', takeoffId };
          const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }];
          const fakeEvent = {
            action: 'save',
            data: { objects: mockCanvasObjects, options: { runEnded: false, isNew: true } },
          };

          const spyToggleQuantityPopup = spyOn<any>(component, 'toggleQuantityPopup');
          component.isIsometric = true;
          component.annotationGroups = <any>[{ id: '1' }];
          component.onDataChanged(fakeEvent);

          expect(spyToggleQuantityPopup).not.toHaveBeenCalled();
        });
      });
    });
    describe('on "saveGroups" action', () => {
      let takeoffId: string;

      beforeEach(() => {
        takeoffId = null;
      });

      it(`should emit CANVAS_CALLBACK_NAME.saveAnnotationGroupsCallBack passing an array containing a new unlinked annotation group and an
          updated linked annotation group when splitting linked annotations`, () => {
        const mockObject = <any>{ groupType: 'pointGroup', groupId: 'a1', id: 'test1' };
        const mockCanvasObjects = [mockObject, { ...mockObject, id: 'annotation1', takeoffId: '12346' }];
        const mockObject2 = <any>{ groupType: 'pointGroup', groupId: 'a2', id: 'test2' };
        const mockCanvasObjects2 = [mockObject2, { ...mockObject2, id: 'annotation1' }];

        const commandObject1 = {
          objects: mockCanvasObjects,
          options: { runEnded: false, isNew: false, actionType: ActionType.split },
        };
        const commandObject2 = {
          objects: mockCanvasObjects2,
          options: { runEnded: false, isNew: false, actionType: ActionType.split },
        };

        const fakeEvent = {
          action: 'saveGroups',
          data: {
            objects: [
              { command: commandObject1, crudOperation: 'save' },
              { command: commandObject2, crudOperation: 'save' },
            ],
            options: { actionType: ActionType.split },
          },
        };

        (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
          annotations: mockCanvasObjects,
          multiPageId: null,
        });
        component.selectedEstimateId = 'b2';
        component.activeDrawing = <any>{ id: 'c3' };
        component.activeCommandId = null;

        const existingGroup = {
          id: 'a1',
          drawingId: 'c8',
          estimateId: 'b9',
          measureType: null,
          estimateLineItemId: null,
          annotations: [],
          user: { id: 'asdf1', name: 'pirithous' },
        };
        component.annotationGroups = [existingGroup, { ...existingGroup, id: 'a0' }];

        component.onDataChanged(fakeEvent);
        const saveObject1 = {
          annotationGroup: { ...existingGroup, annotations: mockCanvasObjects, multiPageId: null },
          crudOperation: 'save',
          actionType: 'split',
        };
        const saveObject2 = {
          annotationGroup: {
            id: 'a2',
            drawingId: 'c3',
            estimateId: 'b2',
            estimateLineItemId: undefined,
            annotations: mockCanvasObjects,
            multiPageId: undefined,
            subJobId: undefined,
            totalIsoLength: null,
          },
          crudOperation: 'save',
          actionType: 'split',
        };

        const event = {
          name: CANVAS_CALLBACK_NAME.saveAnnotationGroupsCallBack,
          data: [saveObject1 as any, saveObject2 as any],
        };

        expect(component.canvasCallback.emit).toHaveBeenCalledWith(event);
        expect(annotationsFacade.saveAnnotationGroups).not.toHaveBeenCalled();
        expect(annotationsFacade.splitSaveAnnotationGroups).not.toHaveBeenCalled();
        expect(annotationsFacade.mergeSaveAnnotationGroups).not.toHaveBeenCalled();
      });

      it('should append takeoffIds to actual takeoff filters', () => {
        takeoffId = 'test-takeoffId';

        const commandObject = {
          objects: [{ takeoffId }],
          options: { runEnded: false, isNew: false, actionType: ActionType.split },
        };

        (annotationSerializer.groupObjects as jasmine.Spy).and.returnValue({
          annotations: [{ id: '1', takeoffId, groupType: 'pointGroup' }],
        });

        const eventData = {
          action: 'saveGroups',
          data: {
            objects: [{ command: commandObject, crudOperation: 'save' }],
            options: { actionType: ActionType.split },
          },
        };

        component.annotationGroups = [{ estimateLineItemId: takeoffId } as AnnotationGroup];

        component.onDataChanged(eventData);

        expect(drawingFiltersService.appendTakeoffIdsToFilter).toHaveBeenCalledWith([takeoffId]);
      });

      it(`should use existing annotation group when editing non-takeoff annotations`, () => {
        const mockObject = <any>{ groupType: 'shapeName', groupId: 'a1', id: 'foo42', takeoffId };
        const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }];
        const commandObject = {
          objects: mockCanvasObjects,
          options: { runEnded: false, isNew: false, actionType: ActionType.split },
        };

        const fakeEvent = {
          action: 'saveGroups',
          data: {
            objects: [{ command: commandObject, crudOperation: 'save' }],
            options: { actionType: 'split' },
          },
        };

        (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
          annotations: mockCanvasObjects,
        });
        component.selectedEstimateId = 'b2';
        component.activeDrawing = <any>{ id: 'c3' };
        component.activeCommandId = null;
        const existingGroup = {
          id: 'a1',
          drawingId: 'c8',
          estimateId: 'b9',
          measureType: null,
          estimateLineItemId: null,
          annotations: [],
          user: { id: 'asdf1', name: 'pirithous' },
        };
        component.annotationGroups = [existingGroup, { ...existingGroup, id: 'a0' }];

        component.onDataChanged(fakeEvent);

        expect(annotationsFacade.splitSaveAnnotationGroups).toHaveBeenCalledWith([
          {
            annotationGroup: { ...existingGroup, annotations: mockCanvasObjects },
            crudOperation: CrudOperation.save,
            actionType: ActionType.split,
          },
        ]);
        expect(annotationSerializer.groupObjects).toHaveBeenCalledWith(mockCanvasObjects);
      });

      it(`should call splitSaveAnnotationGroups on the facade passing in an array containing a new annotation group and an updated annotation group when splitting unlinked annotations`, () => {
        const mockObject = <any>{ groupType: 'shapeName', groupId: 'a1', id: 'test1', takeoffId };
        const mockCanvasObjects = [mockObject, { ...mockObject, id: 'annotation1' }];
        const mockObject2 = <any>{ groupType: 'shapeName', groupId: 'a2', id: 'test2', takeoffId };
        const mockCanvasObjects2 = [mockObject2, { ...mockObject2, id: 'annotation1' }];

        const commandObject1 = {
          objects: mockCanvasObjects,
          options: { runEnded: false, isNew: false, actionType: ActionType.split },
        };
        const commandObject2 = {
          objects: mockCanvasObjects2,
          options: { runEnded: false, isNew: false, actionType: ActionType.split },
        };

        const fakeEvent = {
          action: 'saveGroups',
          data: {
            objects: [
              { command: commandObject1, crudOperation: 'save' },
              { command: commandObject2, crudOperation: 'save' },
            ],
            options: { actionType: ActionType.split },
          },
        };

        const command = {
          objects: mockCanvasObjects,
          options: { runEnded: false, isNew: false, actionType: ActionType.split },
        };
        (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
          annotations: mockCanvasObjects,
          multiPageId: null,
        });
        component.selectedEstimateId = 'b2';
        component.activeDrawing = <any>{ id: 'c3' };
        component.activeCommandId = null;

        const existingGroup = {
          id: 'a1',
          drawingId: 'c8',
          estimateId: 'b9',
          estimateLineItemId: null,
          annotations: [],
          user: { id: 'asdf1', name: 'pirithous' },
        };
        component.annotationGroups = [existingGroup, { ...existingGroup, id: 'a0' }];

        component.onDataChanged(fakeEvent);
        const saveObject1 = {
          annotationGroup: { ...existingGroup, annotations: mockCanvasObjects, multiPageId: null },
          crudOperation: 'save',
          actionType: 'split',
        };
        const saveObject2 = {
          annotationGroup: {
            id: 'a2',
            drawingId: 'c3',
            estimateId: 'b2',
            estimateLineItemId: null,
            annotations: mockCanvasObjects,
            multiPageId: undefined,
            subJobId: undefined,
            totalIsoLength: null,
          },
          crudOperation: 'save',
          actionType: 'split',
        };

        expect(annotationsFacade.splitSaveAnnotationGroups).toHaveBeenCalledWith([
          saveObject1,
          saveObject2,
        ] as AnnotationGroupSaveObject[]);
      });

      it(`should call mergeSaveAnnotationGroups on the facade passing in an array containing an updated annotation group and an annotation group that is to be deleted when merging unlinked annotations`, () => {
        const mockObject = <any>{ groupType: 'shapeName', groupId: 'a1', id: 'test1', takeoffId };
        const mockCanvasObjects = [
          mockObject,
          {
            ...mockObject,
            id: 'annotation1',
            isIsometric: true,
            length: 100,
            rawShape: JSON.stringify({ totalIsoLength: 90 }),
          },
        ];
        const mockObject2 = <any>{ groupType: 'shapeName', groupId: 'a2', id: 'test2', takeoffId };
        const mockCanvasObjects2 = [
          mockObject2,
          {
            ...mockObject2,
            id: 'annotation1',
            isIsometric: true,
            length: 100,
            rawShape: JSON.stringify({ totalIsoLength: 90 }),
          },
        ];

        const commandObject1 = {
          objects: mockCanvasObjects,
          options: { runEnded: false, isNew: false, actionType: ActionType.merge },
        };
        const commandObject2 = {
          objects: mockCanvasObjects2,
          options: { runEnded: false, isNew: false, actionType: ActionType.merge },
        };

        const fakeEvent = {
          action: 'saveGroups',
          data: {
            objects: [
              { command: commandObject1, crudOperation: 'save' },
              { command: commandObject2, crudOperation: 'delete' },
            ],
            options: { actionType: ActionType.merge },
          },
        };

        (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
          annotations: mockCanvasObjects,
          multiPageId: null,
        });
        component.selectedEstimateId = 'b2';
        component.activeDrawing = <any>{ id: 'c3' };
        component.activeCommandId = null;

        const existingGroup = {
          id: 'a1',
          drawingId: 'c8',
          estimateId: 'b9',
          estimateLineItemId: null,
          annotations: [],
          user: { id: 'asdf1', name: 'pirithous' },
        };
        component.annotationGroups = [existingGroup, { ...existingGroup, id: 'a0' }];

        component.onDataChanged(fakeEvent);
        const saveObject1 = {
          annotationGroup: { ...existingGroup, annotations: mockCanvasObjects, multiPageId: null },
          crudOperation: 'save',
          actionType: 'merge',
        };
        const saveObject2 = {
          annotationGroup: {
            id: 'a2',
            drawingId: 'c3',
            estimateId: 'b2',
            estimateLineItemId: null,
            annotations: mockCanvasObjects,
            multiPageId: undefined,
            subJobId: undefined,
            totalIsoLength: 90,
          },
          crudOperation: 'delete',
          actionType: 'merge',
        };

        expect(annotationsFacade.mergeSaveAnnotationGroups).toHaveBeenCalledWith([
          saveObject1,
          saveObject2,
        ] as AnnotationGroupSaveObject[]);
      });

      it(`should call deleteLinkedViewAnnotations on the facade passing in an array containing the groups to delete when actionType is linkedViewDelete `, () => {
        const fakeEvent = {
          action: 'saveGroups',
          data: {
            objects: [
              { annotationGroup: { id: '123' }, crudOperation: 'delete' },
              { annotationGroup: { id: '456' }, crudOperation: 'delete' },
            ],
            options: { actionType: ActionType.linkedViewDelete },
          },
        };

        component.onDataChanged(fakeEvent);

        expect(annotationsFacade.deleteLinkedViewAnnotations).toHaveBeenCalledWith([
          { annotationGroup: { id: '123' }, crudOperation: 'delete' },
          { annotationGroup: { id: '456' }, crudOperation: 'delete' },
        ] as AnnotationGroupSaveObject[]);
      });

      it(`should NOT call saveAnnotationGroups on the facade, when command objects is empty`, () => {
        const commandObject = { objects: [], options: { runEnded: false, isNew: false, actionType: ActionType.split } };
        const fakeEvent = {
          action: 'saveGroups',
          data: {
            objects: [{ command: commandObject, crudOperation: 'save' }],
            options: { actionType: 'split' },
          },
        };

        component.selectedEstimateId = 'b2';
        component.activeDrawing = <any>{ id: 'c3' };
        component.activeCommandId = null;
        component.annotationGroups = [];

        component.onDataChanged(fakeEvent);

        expect(annotationsFacade.saveAnnotationGroups).not.toHaveBeenCalled();
        expect(annotationsFacade.splitSaveAnnotationGroups).not.toHaveBeenCalled();
        expect(annotationsFacade.mergeSaveAnnotationGroups).not.toHaveBeenCalled();
      });
    });
  });

  describe('onCanvasInputRequiredEvent()', () => {
    describe('on "createWorkspaceCallback"', () => {
      it('should display create workspace popup', () => {
        fixture.detectChanges();
        const popup: CreateWorkspacePopupComponent = fixture.debugElement.query(
          By.directive(CreateWorkspacePopupComponent)
        ).componentInstance;

        spyOn(popup, 'display');
        component.onCanvasInputRequiredEvent({
          name: CANVAS_CALLBACK_NAME.createWorkspaceCallback,
          type: CANVAS_CALLBACK_TYPE.input,
          data: { workspace: { id: 'workspaceId' } },
        });

        expect(popup.display).toHaveBeenCalledWith({ workspace: { id: 'workspaceId' } } as SaveWorkspaceCallbackData);
      });
    });

    describe('on "calibrateWorkspaceCallback"', () => {
      it('should start workspace calibration', () => {
        spyOn(component, 'startCalibration');

        const data = { workspace: { id: 'workspaceId' } } as SaveWorkspaceCallbackData;
        component.onCanvasInputRequiredEvent({
          name: CANVAS_CALLBACK_NAME.calibrateWorkspaceCallback,
          type: CANVAS_CALLBACK_TYPE.input,
          data,
        });

        expect(component.pendingWorkspaceCalibration).toBe(data);
        expect(component.startCalibration).toHaveBeenCalled();
      });
    });
  });

  describe('isCanvasRefreshEnabled$ subscribe in ngOnInit', () => {
    it('should set value for canvasRefreshEnabled when alive is true', () => {
      annotationsFacade.isCanvasRefreshEnabled$ = of(true);
      component.alive = true;

      component.ngOnInit();

      expect(component.canvasRefreshEnabled).toBe(true);
    });

    it('should not set value for canvasRefreshEnabled when alive is false', () => {
      annotationsFacade.isCanvasRefreshEnabled$ = of(true);
      component.canvasRefreshEnabled = false;
      component.alive = false;

      component.ngOnInit();

      expect(component.canvasRefreshEnabled).toBe(false);
    });
  });

  describe('allLayers$ subscribe in ngOnInit', () => {
    it('should set value for layers when alive is true', () => {
      const layers = new Object() as LayerNode[];
      stateService.allLayers$ = of(layers);
      component.alive = true;

      component.ngOnInit();

      expect(component.layers).toBe(layers);
    });

    it('should not set value for layers when alive is false', () => {
      const layers = new Object() as LayerNode[];
      stateService.allLayers$ = of(layers);
      component.alive = false;

      component.ngOnInit();

      expect(component.layers.length).toBe(0);
    });

    it('should call updateAnnotationFilterCategories when alive is true', () => {
      const layers = new Object() as LayerNode[];
      stateService.allLayers$ = of(layers);
      const updateSpy = spyOn(component, 'updateAnnotationFilterCategories');
      component.alive = true;

      component.ngOnInit();

      expect(updateSpy).toHaveBeenCalled();
    });

    it('should not call updateAnnotationFilterCategories when alive is false', () => {
      const layers = new Object() as LayerNode[];
      stateService.allLayers$ = of(layers);
      const updateSpy = spyOn(component, 'updateAnnotationFilterCategories');
      component.alive = false;

      component.ngOnInit();

      expect(updateSpy).not.toHaveBeenCalled();
    });
  });

  describe('annotationGroups$ subscribe in ngOnInit', () => {
    it(`should set value for annotationGroups and filter by drawing id is the same as the selected drawing,
    update the annotation filter categories, and run filtering on the annotation groups and hideAllSnackbars`, () => {
      stateService.selectedDrawing$ = of(<any>{ id: '123' });
      const groups = <any>[
        { id: 'gid0', drawingId: '123' },
        { id: 'gid1', drawingId: '123' },
        { id: 'gid2', drawingId: '567' },
      ];
      annotationsFacade.annotationGroups$ = of(groups);
      estimatesFacade.selectedSubJob$ = of(undefined);
      const updateSpy = spyOn(component, 'updateAnnotationFilterCategories');
      const changeSpy = spyOn(component, 'onAnnotationFilterChange');
      spyOn<any>(component, 'getDifferenceBetweenOldAndNewAnnotationsByPosition').and.returnValue(groups);
      component.annotationFilterState = new AnnotationFilterState();

      component.ngOnInit();

      expect(component.annotationGroups).toEqual(<any>[
        { id: 'gid0', drawingId: '123' },
        { id: 'gid1', drawingId: '123' },
      ]);
      expect(updateSpy).toHaveBeenCalled();
      expect(changeSpy).toHaveBeenCalledWith({ state: component.annotationFilterState });
      expect(drawingCanvasSnackbarService.hideAllSnackbars).toHaveBeenCalled();
    });

    it('should set default annotation filter state if a drawing change occurred', () => {
      spyOn(component, 'updateAnnotationFilterCategories');
      spyOn(component, 'onAnnotationFilterChange');
      stateService.selectedDrawing$ = of({ id: 'changedId' } as Drawing);
      const setSpy = spyOn(component, 'setDefaultAnnotationFilterState');
      annotationsFacade.annotationGroups$ = of(<any>[]);

      estimatesFacade.selectedSubJob$ = of(undefined);
      // startSubscriptions() is called from ngOnInit, but that has its own call to setDefaultAnnotationFilterState
      component.startSubscriptions();

      expect(setSpy).toHaveBeenCalled();
    });

    it('should NOT set default annotation filter state if there has been no drawing change', () => {
      spyOn(component, 'updateAnnotationFilterCategories');
      spyOn(component, 'onAnnotationFilterChange');
      component.drawingChanged = false;
      const setSpy = spyOn(component, 'setDefaultAnnotationFilterState');
      annotationsFacade.annotationGroups$ = of(<any>[]);

      // startSubscriptions() is called from ngOnInit, but that has its own call to setDefaultAnnotationFilterState
      component.startSubscriptions();

      expect(setSpy).not.toHaveBeenCalled();
    });

    it('should filter annotation Groups based on selected sub job Id and active drawing id', () => {
      estimatesFacade.selectedSubJob$ = of({ id: '1', name: 'subJob 1' });
      spyOn(component, 'updateAnnotationFilterCategories');
      spyOn(component, 'onAnnotationFilterChange');

      component.drawingChanged = false;
      const setSpy = spyOn(component, 'setDefaultAnnotationFilterState');
      const groups = <any>[
        { id: 'gid0', subJobId: '1', drawingId: 'mockDrawingId1' },
        { id: 'gid1', drawingId: "'mockDrawingId1" },
      ];
      annotationsFacade.annotationGroups$ = of(groups);

      component.startSubscriptions();

      expect(setSpy).not.toHaveBeenCalled();
      expect(component.annotationGroups.length).toEqual(1);
    });
  });

  describe('delete button clicked', () => {
    it('should call deleteTakeoff with the estimateLineItemId when delete is clicked', fakeAsync(() => {
      component.takeoffIdToDelete = '123456';
      component.isDeleteTakeoffDialogVisible = true;
      fixture.detectChanges();
      const buttonElement = fixture.debugElement.query(By.css('#buttonDeleteAnnotations'));

      spyOn(component.canvasAnnotationsDeleted, 'emit');

      buttonElement.triggerEventHandler('click', null);
      flush();

      expect(component.canvasAnnotationsDeleted.emit).toHaveBeenCalled();
    }));
  });

  describe('hideDeleteTakeoffDialog', () => {
    it('should set isDeleteTakeoffDialogVisible to false', () => {
      component.isDeleteTakeoffDialogVisible = true;
      component.hideDeleteTakeoffDialog();
      expect(component.isDeleteTakeoffDialogVisible).toBe(false);
    });

    it('should reset the takeoff id to delete', () => {
      component.takeoffIdToDelete = 'test-takeoff-id';
      component.hideDeleteTakeoffDialog();
      expect(component.takeoffIdToDelete).toBeFalsy();
    });
  });

  describe('deleteTakeoff()', () => {
    it('should emit canvasAnnotationsDeleted with takeoff id to delete', () => {
      component.takeoffIdToDelete = '123';
      spyOn(component.canvasAnnotationsDeleted, 'emit');

      component.deleteTakeoff();
      fixture.detectChanges();

      expect(component.canvasAnnotationsDeleted.emit).toHaveBeenCalledWith({
        itemId: '123',
        itemDescription: null,
      });
    });

    it('should reset the takeoff id to delete and takeoff ids to delete', () => {
      component.takeoffIdToDelete = '123';
      component.takeoffIdsToDelete = ['123', '456'];

      component.deleteTakeoff();
      expect(component.takeoffIdToDelete).toBeFalsy();
      expect(component.takeoffIdsToDelete).toEqual([]);
    });

    it('should emit canvasAnnotationsDeleted with itemId and takeoffIdsToDelete to delete', () => {
      component.takeoffIdToDelete = '123';
      component.takeoffIdsToDelete = ['123', '456'];
      spyOn(component.canvasAnnotationsDeleted, 'emit');

      component.deleteTakeoff();
      fixture.detectChanges();

      expect(component.canvasAnnotationsDeleted.emit).toHaveBeenCalledWith({
        itemId: '123',
        itemDescription: null,
        takeoffIdsToDelete: ['123', '456'],
      });
    });
  });

  it('toggleCanvasRefresh() should invoke toggleCanvasRefresh(true) of annotationsFacade', () => {
    fixture.detectChanges();
    component.toggleCanvasRefresh();
    expect(annotationsFacade.toggleCanvasRefresh).toHaveBeenCalledWith(true);
  });

  describe('onFilterSelected', () => {
    it(`should set isFilterAndViewsPanelOpen to the value of the event arg
    and set the panel title to annotation filters and set showViews to False
    and set showFilters to true`, () => {
      component.showViews = true;
      component.showFilters = false;
      component.isFilterAndViewsPanelOpen = true;
      component.filterAndViewsPanelTitleText = '';

      component.onFilterSelected(false);

      expect(component.isFilterAndViewsPanelOpen).toBe(false);
      expect(component.showViews).toBe(false);
      expect(component.showFilters).toBe(true);
      expect(component.filterAndViewsPanelTitleText).toBe('en.sharedAnnotations.filters.annotationFilters');
    });
  });

  describe('onViewsSelected', () => {
    it(`should set isFilterAndViewsPanelOpen to the value of the event arg
    and set the panel title to views and set showFilters to False
    and set showViews to true`, () => {
      component.showViews = false;
      component.showFilters = true;
      component.isFilterAndViewsPanelOpen = false;
      component.filterAndViewsPanelTitleText = '';

      component.onViewsSelected(true);

      expect(component.isFilterAndViewsPanelOpen).toBe(true);
      expect(component.showViews).toBe(true);
      expect(component.showFilters).toBe(false);
      expect(component.filterAndViewsPanelTitleText).toBe('en.sharedAnnotations.views.views');
    });
  });

  describe('onFilterAndViewsPanelClose', () => {
    it(`should call onFilterAndViewsPanelClose and set isFilterAndViewsPanelOpen to false and
    deselect both the view and filters icon on the drawing toolbar when close it pressed on the slider panel`, () => {
      const deselectSpy = spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
      component.isFilterAndViewsPanelOpen = true;

      component.onFilterAndViewsPanelClose();

      expect(deselectSpy).toHaveBeenCalled();
      expect(component.isFilterAndViewsPanelOpen).toBe(false);
    });
  });

  describe('slider open', () => {
    it('should include the class filter-panel-open if isSliderOpened is true', () => {
      component.isFilterAndViewsPanelOpen = true;

      fixture.detectChanges();

      const sidePanel = fixture.debugElement.query(By.css('#sidePanelToolbar'));

      expect(sidePanel.classes['filter-panel-open']).toEqual(true);
    });

    it('should not include the class filter-panel-open if isSliderOpened is false', () => {
      component.isFilterAndViewsPanelOpen = false;

      fixture.detectChanges();

      const sidePanel = fixture.debugElement.query(By.css('#sidePanelToolbar'));

      expect(sidePanel.classes['filter-panel-open']).toBeUndefined();
    });
  });

  describe('onSelectedDrawingChanged', () => {
    it('should call resetPreviousScale() when onSelectedDrawingChanged() is triggered', fakeAsync(() => {
      const selectedDrawing = {
        id: 'mockDrawingId1',
        name: 'MockSVGDrawing',
        scale: {
          id: 'Not Set',
        },
        scaleId: null,
      };
      spyOn(stateService, 'selectDrawing');
      spyOn(stateService, 'loadAllScales');

      spyOn(component.canvasToolbar, 'openScaleSelector');

      component.onSelectedDrawingChanged(selectedDrawing);
      flush();

      expect(stateService.selectDrawing).toHaveBeenCalled();
      expect(stateService.loadAllScales).toHaveBeenCalled();
      expect(component.canvasToolbar.openScaleSelector).toHaveBeenCalled();
    }));

    it('should set isScaleSet  to true when it having scale value in  onSelectedDrawingChanged() ', fakeAsync(() => {
      const selectedDrawing = {
        id: 'mockDrawingId1',
        name: 'MockSVGDrawing',
        scale: {
          id: '1222',
        },
        scaleId: '1222',
      };
      component.onSelectedDrawingChanged(selectedDrawing);
      flush();
      expect(component.isScaleSet).toBeTruthy();
    }));

    it('should set adder value using the user\'s canvas adder value if in "Adder" mode', () => {
      const selectedDrawing = {};
      component.adderElevationMode = 'Adder';
      component.canvasSettingsAdderValue = 42;

      component.onSelectedDrawingChanged(selectedDrawing);

      expect(component.adderCanvasValue).toEqual(42);
      expect(component.adderOrElevationValue).toEqual(42);
    });

    it('should not set adder value using the user\'s canvas adder value if not in "Adder" mode', () => {
      const selectedDrawing = {};
      component.adderElevationMode = 'Elevation';
      component.canvasSettingsAdderValue = 0;
      component.adderCanvasValue = 22;
      component.adderOrElevationValue = 22;

      component.onSelectedDrawingChanged(selectedDrawing);

      expect(component.adderCanvasValue).toEqual(22);
      expect(component.adderOrElevationValue).toEqual(22);
    });

    it('should call cancel run command, cancel split and cancel merge', () => {
      const selectedDrawing = {};

      spyOn(component, 'cancelMerge');
      spyOn(component, 'cancelSplit');
      component.onSelectedDrawingChanged(selectedDrawing);

      expect(canvasManager.cancelRun as jasmine.Spy).toHaveBeenCalledWith(null);
      expect(component.cancelMerge).toHaveBeenCalled();
      expect(component.cancelSplit).toHaveBeenCalled();
    });

    it('should not cancel run if a linkedView run is in progress', () => {
      spyOn(linkedViewService, 'isLinkingInProgress').and.returnValue(true);
      (canvasManager.cancelRun as jasmine.Spy).calls.reset();

      component.onSelectedDrawingChanged({});

      expect(canvasManager.cancelRun).not.toHaveBeenCalled();
    });

    it('should dispatch cancelRun when drawing is changed and MultiPageRunInProgress is not active', () => {
      const selectedDrawing = <any>{ id: 'drawing-id', scale: { id: 'test-1' } };

      spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo', 'get').and.returnValue(<any>{
        revisionId: 'some-id',
      });
      spyOnProperty(activeCanvasService, 'isMultiPageRunInprogress', 'get').and.returnValue(false);

      spyOn(component, 'processCommand');

      fixture.detectChanges();
      component.onSelectedDrawingChanged(selectedDrawing);

      expect(canvasManager.cancelRun).toHaveBeenCalled();
    });

    it('should isMultiPageRunDrawingChanged true when drawing changed', () => {
      component.isMultiPageRunDrawingChanged = false;
      component.alive = true;
      activeCanvasService.currentMultiPageRunInfo$ = of(<any>{ revisionId: 'some-id' });
      const selectedDrawingSubject = new BehaviorSubject(<any>{ id: 'some-id' });
      stateService.selectedDrawing$ = selectedDrawingSubject.asObservable();

      fixture.detectChanges();
      component.ngOnInit();

      selectedDrawingSubject.next(<any>{ id: 'new-drawing-id' });

      expect(component.isMultiPageRunDrawingChanged).toBeTruthy();
    });

    it('should isMultiPageRunDrawingChanged false when drawing changed and it is same as previous', () => {
      component.isMultiPageRunDrawingChanged = true;
      component.alive = true;
      activeCanvasService.currentMultiPageRunInfo$ = of(<any>{ revisionId: 'drawing-id' });
      stateService.selectedDrawing$ = of(<any>{ id: 'drawing-id' });

      fixture.detectChanges();
      component.ngOnInit();

      expect(component.isMultiPageRunDrawingChanged).toBeFalsy();
    });

    // I have added the following two tests under onSelectedDrawingChanged as they are directly related to this action but are being
    // statisfied in an indirect way. The current approach is to onSelection set the active drawing state, listen to active drawing state change
    // and fire the canvas drawing changed event.
    describe('canvasDrawingChanged', () => {
      it('should emit details of the drawing when the canvas drawing has been changed', () => {
        const activeDrawingState = new ReplaySubject<Drawing>(1);
        stateService.selectedDrawing$ = activeDrawingState.asObservable();
        const emits = [];
        component.canvasDrawingChanged.subscribe((d) => emits.push(d));

        component.ngOnInit();

        activeDrawingState.next({ id: 'drawing-id', isDigitalDrawing: true, name: 'drawing-name' } as Drawing);

        expect(emits.length).toEqual(1);
        expect(emits[0]).toEqual(
          jasmine.objectContaining({ drawingId: 'drawing-id', isDigitalDrawing: true, drawingName: 'drawing-name' })
        );
      });

      // This test is to ignore activeDrawing firing null. This cannot happen internally but due to the event being tied to external state
      // change we are getting temporarily receiving null values. That underlying issue needs to be addressed but will require re-thinking of how we load drawings.
      it('should not emit the canvas drawing has changed when the selected drawing is not defined', () => {
        const activeDrawingState = new ReplaySubject<Drawing>(1);
        stateService.selectedDrawing$ = activeDrawingState.asObservable();

        component.ngOnInit();
        fixture.detectChanges();

        const emits = [];
        component.canvasDrawingChanged.subscribe((d) => emits.push(d));
        fixture.detectChanges();

        activeDrawingState.next(null);

        expect(emits.length).toEqual(0);
      });
    });

    describe('drawing changed', () => {
      it('should reset adderOrElevationValue to null if in Elevation mode', () => {
        const activeDrawingState = new ReplaySubject<Drawing>(1);
        stateService.selectedDrawing$ = activeDrawingState.asObservable();

        component.ngOnInit();
        fixture.detectChanges();
        component.adderOrElevationValue = 200;
        component.adderElevationMode = 'Elevation';

        //fixture.detectChanges();

        activeDrawingState.next({ id: 'drawing-id', isDigitalDrawing: true, name: 'drawing-name' } as Drawing);

        expect(component.adderOrElevationValue).toEqual(null);
      });
    });

    describe('annotationProperties', () => {
      describe('isAnnotationPanelEnabled$', () => {
        [true, false].forEach((value) =>
          it(`should provide value (${value}) based on feature flag`, () => {
            stateService.featureAnnotationProperties$ = hot('a', { a: value });

            component.ngOnInit();
            fixture.detectChanges();

            expect(component.isAnnotationPanelEnabled$).toBeObservable(hot('a', { a: value }));
          })
        );
      });

      describe('onAnnotationPropertiesCancelled', () => {
        it(`should set isAnnotationPropertiesOpen false value on onAnnotationPropertiesCancelled()`, () => {
          component.onAnnotationPropertiesCancelled();
          fixture.detectChanges();
          expect(component.isAnnotationPropertiesOpen$).toBeObservable(hot('a', { a: false }));
        });
      });
    });

    describe('onAutoCountPanelCancelled', () => {
      it('should set isAutoCountPanelOpen to false on panel cancelled', () => {
        component.onAutoCountPanelCancelled();
        expect(component.isAutoCountPanelOpen).toBeFalsy();
      });
    });

    describe('activateAutoCountTool', () => {
      it('should call setActiveCommand with the Auto Count tool', () => {
        const setActiveCommandSpy = spyOn(component, 'processCommand');
        const autoCountSearchTool = toolsProvider.autoCountSearchTool;

        component.activateAutoCountTool();

        expect(setActiveCommandSpy).toHaveBeenCalledWith(autoCountSearchTool);
      });

      it('should set secondarySearchArea property on auto count tool', () => {
        const setActiveCommandSpy = spyOn(component, 'processCommand');
        const autoCountSearchTool = toolsProvider.autoCountSearchTool;

        const secondarySearchArea: SecondarySearchArea = {
          centerX: 10,
          centerY: 12,
          searchId: 'searchId',
          width: 100,
          height: 200,
          orientation: 0,
        };

        component.activateAutoCountTool(secondarySearchArea);
        autoCountSearchTool.tool.secondarySearchArea = secondarySearchArea;

        expect(setActiveCommandSpy).toHaveBeenCalledWith(autoCountSearchTool);
      });

      it('should remove review annotations if review on drawing is in progress', () => {
        const searchId = '_searchId_';
        spyOnProperty(activeCanvasService, 'isReviewOnDrawingInProgress', 'get').and.returnValue(true);
        stateService.selectedSearchId$ = of(searchId);

        component.ngOnInit();
        fixture.detectChanges();

        component.activateAutoCountTool();

        expect(canvasManager.removeReviewAnnotations as jasmine.Spy).toHaveBeenCalledWith(searchId);
      });
    });

    describe('onAutoCountSnackbarCancelled', () => {
      it('should call setActiveCommand with resetActiveTool', () => {
        const setActiveCommandSpy = spyOn(component, 'processCommand');
        const expectedValue = <CanvasCommand>{
          id: 'test-command-id',
          commandArgs: {},
          executeImmediately: false,
          category: TOOL_CATEGORY.annotations,
        };
        const toolSpy = spyOn(toolsService, 'buildSimpleCommand').and.returnValue(expectedValue as any);

        component.onAutoCountSnackbarCancelled();

        expect(toolSpy).toHaveBeenCalledWith(COMMAND.resetActiveTool, null);
        expect(setActiveCommandSpy).toHaveBeenCalledWith(expectedValue as CanvasCommand);
      });

      it('should show AutocountPanel when no review on drawing in progress', () => {
        component.isAutoCountPanelOpen = false;
        spyOnProperty(activeCanvasService, 'isReviewOnDrawingInProgress', 'get').and.returnValue(false);

        component.onAutoCountSnackbarCancelled();

        expect(component.isAutoCountPanelOpen).toEqual(true);
      });

      it('should remove review annotations if review on drawing is in progress', () => {
        const searchId = '_searchId_';
        spyOnProperty(activeCanvasService, 'isReviewOnDrawingInProgress', 'get').and.returnValue(true);

        stateService.selectedSearchId$ = of(searchId);

        component.ngOnInit();
        fixture.detectChanges();

        component.onAutoCountSnackbarCancelled();

        expect(canvasManager.removeReviewAnnotations as jasmine.Spy).toHaveBeenCalledWith(searchId);
      });

      it('should make AutoCountSearchResult dialog visible if review on drawing is in progress', (done) => {
        component.isAutoCountSearchResultVisibleSubject.next(false);
        spyOnProperty(activeCanvasService, 'isReviewOnDrawingInProgress', 'get').and.returnValue(true);

        component.onAutoCountSnackbarCancelled();

        component.isAutoCountSearchResultVisible$.subscribe((value) => {
          expect(value).toEqual(true);
          done();
        });
      });

      it('should make AutoCountSearchResult dialog visible if define secondary search area is in progress', (done) => {
        component.isAutoCountSearchResultVisibleSubject.next(false);
        spyOnProperty(activeCanvasService, 'isSecondarySearchAreaInProgress', 'get').and.returnValue(true);

        component.onAutoCountSnackbarCancelled();

        component.isAutoCountSearchResultVisible$.subscribe((value) => {
          expect(value).toEqual(true);
          done();
        });
      });
    });

    describe('checkFiltersInUse', () => {
      [
        { userChecked: true, layerChecked: true, othersChecked: true, hasVisibleAnnotations: true, expected: false },
        { userChecked: true, layerChecked: true, othersChecked: false, hasVisibleAnnotations: true, expected: true },
        { userChecked: false, layerChecked: true, othersChecked: true, hasVisibleAnnotations: true, expected: true },
        { userChecked: false, layerChecked: true, othersChecked: false, hasVisibleAnnotations: true, expected: true },
        { userChecked: false, layerChecked: true, othersChecked: false, hasVisibleAnnotations: false, expected: false },
        { userChecked: false, layerChecked: true, othersChecked: false, hasVisibleAnnotations: false, expected: false },
        { userChecked: true, layerChecked: false, othersChecked: false, hasVisibleAnnotations: true, expected: true },
        { userChecked: false, layerChecked: false, othersChecked: true, hasVisibleAnnotations: true, expected: true },
        { userChecked: false, layerChecked: false, othersChecked: false, hasVisibleAnnotations: true, expected: true },
        {
          userChecked: false,
          layerChecked: false,
          othersChecked: false,
          hasVisibleAnnotations: false,
          expected: false,
        },
      ].forEach(({ userChecked, layerChecked, othersChecked, hasVisibleAnnotations, expected }) => {
        it(`should return ${expected} if user checked is ${userChecked}, layer checked is ${layerChecked}, other options are ${othersChecked}, and drawing has Visible Annotations is ${hasVisibleAnnotations}`, () => {
          component.annotationFilterState = {
            users: { abc123: userChecked },
            layers: { def456: layerChecked },
            showNonTakeoff: othersChecked,
            showUnlinked: othersChecked,
            showLinked: othersChecked,
          };
          spyOnProperty(component, 'hasVisibleAnnotations', 'get').and.returnValue(hasVisibleAnnotations);

          const result = component.checkFiltersInUse();

          expect(result).toBe(expected);
        });
      });
    });

    describe('setDefaultAnnotationFilterState', () => {
      it('should set filter state to a new object with default values', () => {
        const expected = new AnnotationFilterState();
        component.annotationUsers = null;

        component.setDefaultAnnotationFilterState();

        expect(component.annotationFilterState).toEqual(expected);
      });

      it('should populate and enable the filter state users if there are known annotation users', () => {
        component.annotationUsers = [
          { id: 'a1', name: 'foo' },
          { id: 'b2', name: 'bar' },
        ];
        const expected = { a1: true, b2: true };

        component.setDefaultAnnotationFilterState();

        expect(component.annotationFilterState.users).toEqual(expected);
      });

      it('should NOT populate the filter state users if there are no known annotation users', () => {
        component.annotationUsers = [];

        component.setDefaultAnnotationFilterState();

        expect(component.annotationFilterState.users).toEqual({});
      });

      it('should populate and enable the filter state layers if there are known annotation layers', () => {
        component.annotationLayers = [
          { id: 'a1', nodeName: 'foo' },
          { id: 'b2', nodeName: 'bar' },
        ] as any;
        const expected = { a1: true, b2: true };

        component.setDefaultAnnotationFilterState();

        expect(component.annotationFilterState.layers).toEqual(expected);
      });

      it('should NOT populate the filter state layers if there are no known annotation layers', () => {
        component.annotationLayers = [];

        component.setDefaultAnnotationFilterState();

        expect(component.annotationFilterState.layers).toEqual({});
      });

      it('should NOT populate the filter state layers if there are undefined annotation layers', () => {
        component.annotationLayers = [undefined];

        component.setDefaultAnnotationFilterState();

        expect(component.annotationFilterState.layers).toEqual({});
      });

      it('should set value to indicate filters are not in use', () => {
        component.annotationUsers = null;

        component.setDefaultAnnotationFilterState();

        expect(component.annotationFiltersInUse).toBe(false);
      });
    });

    describe('onAnnotationFilterChange', () => {
      it('should call to filter annotations and set active annotations based on the filtered annotation groups and cancel and merges in progress and set if the rotate tools are enabled', () => {
        const mockObject = <any>{ groupType: 'shapeName', groupId: 'a1', id: 'foo42', takeoffId: 'abc123' };
        const mockObject2 = { ...mockObject, id: 'foo43' };
        const mockCanvasObjects = [mockObject, mockObject2];

        const mockAnnotationGroups = [
          { id: '1', annotations: [mockObject], user: { id: 'a1', name: 'asdf' } },
          { id: '2', annotations: [mockObject2], user: { id: 'b2', name: 'qwerty' } },
        ] as AnnotationGroup[];

        const filterChangeEvent = <any>{ state: 'state', category: 'category' };
        annotationSerializer.ungroup = jasmine.createSpy('ungroup').and.returnValues([mockObject], [mockObject2]);
        const filterSpy = spyOn(component, 'doAnnotationFiltering').and.returnValue(mockAnnotationGroups);
        const checkSpy = spyOn(component, 'checkFiltersInUse').and.returnValue(false);
        const canRotateSpy = spyOn(component, 'setCanRotate').and.returnValue();
        spyOn(component, 'cancelMerge');
        spyOn(component, 'cancelSplit');
        component.drawingChanged = true;

        component.onAnnotationFilterChange(filterChangeEvent);

        expect(filterSpy).toHaveBeenCalledWith(filterChangeEvent);
        expect(checkSpy).toHaveBeenCalled();
        expect(component.activeAnnotations).toEqual({ objects: mockCanvasObjects });
        expect(component.drawingChanged).toBe(false);
        expect(component.annotationFiltersInUse).toBe(false);
        expect(component.cancelMerge).toHaveBeenCalled();
        expect(component.cancelSplit).toHaveBeenCalled();
        expect(canRotateSpy).toHaveBeenCalled();
      });

      it('should set activeAnnotations with data from drawingAnnotations$ on onAnnotationFilterChange', () => {
        const group = [{ id: 'gid0' }, { id: 'gid1' }] as AnnotationGroup[];
        spyOn(component, 'doAnnotationFiltering').and.returnValue(group);

        let i = 0;
        (annotationSerializer.ungroup as jasmine.Spy).and.callFake((group) => {
          // pretend that any given group has 2 annotations to deserialize
          return [
            { groupId: group.id, id: `${i++}` },
            { groupId: group.id, id: `${i++}` },
          ];
        });

        component.onAnnotationFilterChange(null);
        fixture.detectChanges();

        expect(component.activeAnnotations).toEqual({
          objects: [
            { groupId: 'gid0', id: '0' },
            { groupId: 'gid0', id: '1' },
            { groupId: 'gid1', id: '2' },
            { groupId: 'gid1', id: '3' },
          ],
        });
      });

      it('should filter annotations by takeoffIds', () => {
        (drawingFiltersService.getFilterTakeoffIds as jasmine.Spy).and.returnValue(['takeoffId1', 'takeoffId2']);

        (annotationSerializer.ungroup as jasmine.Spy).and.callFake((group) => group.annotations);
        component.annotationGroups = [
          { id: 'id1', estimateLineItemId: 'takeoffId1', annotations: [{ takeoffId: 'takeoffId1' }] },
          { id: 'id2', estimateLineItemId: null, annotations: [{ takeoffId: undefined }] },
          { id: 'id3', estimateLineItemId: 'takeoffId2', annotations: [{ takeoffId: 'takeoffId2' }] },
          { id: 'id4', estimateLineItemId: 'takeoffId3', annotations: [{ takeoffId: 'takeoffId3' }] },
        ] as AnnotationGroup[];

        const expected = [
          { takeoffId: 'takeoffId1' },
          { takeoffId: undefined },
          { takeoffId: 'takeoffId2' },
        ] as Annotation[];

        component.onAnnotationFilterChange({} as AnnotationFilterChangeEvent);
        expect(component.activeAnnotations).toEqual({ objects: expected });
      });
    });

    describe('updateAnnotationFilterCategories', () => {
      it('should use the current list of annotation groups to populate the list of annotation users', () => {
        component.annotationGroups = [
          { id: '1', user: { id: 'a1', name: 'Stan' }, annotations: [{ hidden: false }] },
          { id: '2', user: { id: 'a1', name: 'Stan' }, annotations: [{ hidden: false }] },
          { id: '3', user: { id: 'b2', name: 'Cartman' }, annotations: [{ hidden: false }] },
          { id: '4', user: { id: 'b2', name: 'Cartman' }, annotations: [{ hidden: false }] },
          { id: '5', annotations: [{ hidden: false }] },
          { id: '6', annotations: [{ hidden: true }] },
          { id: '7', user: { id: 'b2', name: 'Cartman' }, annotations: [{ hidden: true }] },
          { id: '8', user: { id: 'c1', name: 'Test_User' }, annotations: [{ hidden: true }] },
        ] as AnnotationGroup[];

        const expected = [
          { id: 'a1', name: 'Stan' },
          { id: 'b2', name: 'Cartman' },
          { id: 'Unknown', name: '' },
        ];

        component.updateAnnotationFilterCategories();

        expect(component.annotationUsers).toEqual(expected);
      });

      it('should update the annotation filter state users with new users enabled, but preserve any existing state values', () => {
        component.annotationGroups = [
          { id: '3', user: { id: 'b2', name: 'Cartman' }, annotations: [{ hidden: false }] },
          { id: '5', annotations: [{ hidden: false }] },
          { id: '7', user: { id: 'c3', name: 'Kyle' }, annotations: [{ hidden: false }] }, // new user
          { id: '8', user: { id: 'd4', name: 'Kenny' }, annotations: [{ hidden: false }] }, // new user
        ] as AnnotationGroup[];

        component.annotationFilterState = new AnnotationFilterState();
        component.annotationFilterState.users = {
          b2: true,
          Unknown: false,
        };

        const expected = {
          b2: true,
          Unknown: false,
          c3: true,
          d4: true,
        };

        component.updateAnnotationFilterCategories();

        expect(component.annotationFilterState.users).toEqual(expected);
      });

      it('should use the current list of annotation groups to populate the list of annotation layers', () => {
        component.annotationGroups = [
          { id: '1', annotations: [{ layerId: 'a1', hidden: false }] },
          { id: '2', annotations: [{ layerId: 'a1', hidden: false }] },
          { id: '3', annotations: [{ layerId: 'b2', hidden: false }] },
          { id: '4', annotations: [{ layerId: 'b2', hidden: false }] },
          { id: '5', annotations: [{ hidden: false }] },
          { id: '6', annotations: [{ hidden: true }] },
          { id: '7', annotations: [{ layerId: 'b2', hidden: true }] },
          { id: '8', annotations: [{ layerId: 'c3', hidden: true }] },
        ] as AnnotationGroup[];

        component.layers = [{ id: 'a1' }, { id: 'b2' }, { id: 'default' }] as any;

        const expected = [{ id: 'a1' }, { id: 'b2' }, { id: 'default' }] as any;

        component.updateAnnotationFilterCategories();

        expect(component.annotationLayers).toEqual(expected);
      });

      it('should update the annotation filter state users with new users enabled, but preserve any existing state values', () => {
        component.annotationGroups = [
          { id: '3', annotations: [{ layerId: 'b2', hidden: false }] },
          { id: '5', annotations: [{ hidden: false }] },
          { id: '7', annotations: [{ layerId: 'c3', hidden: false }] }, // new layer
          { id: '8', annotations: [{ layerId: 'd4', hidden: false }] }, // new layer
        ] as AnnotationGroup[];

        component.annotationFilterState = new AnnotationFilterState();
        component.annotationFilterState.layers = {
          b2: true,
          default: false,
        };

        const expected = {
          b2: true,
          default: false,
          c3: true,
          d4: true,
        };

        component.updateAnnotationFilterCategories();

        expect(component.annotationFilterState.layers).toEqual(expected);
      });

      it('should do nothing if annotation groups is falsy', () => {
        component.annotationGroups = null;
        component.annotationUsers = <any>[{}];
        component.annotationFilterState.users = <any>{};

        component.updateAnnotationFilterCategories();

        expect(component.annotationUsers).toEqual(<any>[{}]);
        expect(component.annotationFilterState.users).toEqual(<any>{});
      });
    });

    describe('doAnnotationFiltering', () => {
      let state: AnnotationFilterState;

      beforeEach(() => {
        component.annotationGroups = [
          {
            id: '1',
            user: { id: 'a1', name: 'Binky' },
            annotations: [{ groupType: 'connectedLine', takeoffId: 'test', layerId: 'x1' }],
          },
          {
            id: '2',
            user: { id: 'b2', name: 'Pinky' },
            annotations: [{ groupType: 'connectedLine', takeoffId: 'test', layerId: 'y2' }],
          },
          {
            id: '3',
            user: { id: 'c3', name: 'Inky' },
            annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }],
          },
          { id: '4', annotations: [{ groupType: 'connectedLine', takeoffId: 'test', layerId: 'z3' }] }, // Unknown user
        ] as AnnotationGroup[];
        state = {
          users: { a1: true, b2: true, c3: true, Unknown: true },
          layers: { x1: true, y2: true, z3: true, default: true },
          showNonTakeoff: true,
          showUnlinked: true,
          showLinked: true,
        };
      });

      it('should show all annotations when all users are selected in the filter options', () => {
        const event = { state: state } as AnnotationFilterChangeEvent;

        const result = component.doAnnotationFiltering(event);

        expect(result.length).toBe(4);
        expect(result[3].id).toBe('4');
      });

      it('should filter out annotations for users that are deselected in the filter options', () => {
        state.users['b2'] = false;
        const event = { state: state } as AnnotationFilterChangeEvent;

        const result = component.doAnnotationFiltering(event);

        expect(result.length).toBe(3);
        expect(result.some((g) => g?.user?.name === 'Pinky')).toBe(false);
      });

      it('should filter out annotations for "Unknown" users that are deselected in the filter options', () => {
        state.users['Unknown'] = false;
        const event = { state: state } as AnnotationFilterChangeEvent;

        const result = component.doAnnotationFiltering(event);

        expect(result.length).toBe(3);
        expect(result.some((g) => !g.user)).toBe(false);
      });

      it('should filter out all annotations when all users are deselected in the filter options', () => {
        Object.keys(state.users).forEach((k) => (state.users[k] = false));
        const event = { state: state } as AnnotationFilterChangeEvent;

        const result = component.doAnnotationFiltering(event);

        expect(result.length).toBe(0);
      });

      it('should show all annotations when all layers are selected in the filter options', () => {
        const event = { state: state } as AnnotationFilterChangeEvent;

        const result = component.doAnnotationFiltering(event);

        expect(result.length).toBe(4);
        expect(result[3].id).toBe('4');
      });

      it('should filter out annotations for layers that are deselected in the filter options', () => {
        state.layers['y2'] = false;
        const event = { state: state } as AnnotationFilterChangeEvent;

        const result = component.doAnnotationFiltering(event);

        expect(result.length).toBe(3);
        expect(result.some((g) => g.annotations[0].layerId === 'y2')).toBe(false);
      });

      it('should filter out annotations for "default" layers that are deselected in the filter options', () => {
        state.layers['default'] = false;
        const event = { state: state } as AnnotationFilterChangeEvent;

        const result = component.doAnnotationFiltering(event);

        expect(result.length).toBe(3);
        expect(result.some((g) => !g.annotations[0].layerId)).toBe(false);
      });

      it('should filter out all annotations when all layers are deselected in the filter options', () => {
        Object.keys(state.layers).forEach((k) => (state.layers[k] = false));
        const event = { state: state } as AnnotationFilterChangeEvent;

        const result = component.doAnnotationFiltering(event);

        expect(result.length).toBe(0);
      });

      it('should filter out NonTakeoff annotations if filterChangeEvent state has showNonTakeoff as false', () => {
        component.annotationGroups = [
          { id: '1', annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }] },
          { id: '2', annotations: [{ groupType: 'rectangle' }] },
        ] as AnnotationGroup[];
        state.showNonTakeoff = false;
        const event = { state: state } as AnnotationFilterChangeEvent;

        const result = component.doAnnotationFiltering(event);

        expect(result.length).toBe(1);
        expect(result[0].id).toBe('1');
      });

      it('should filter out Workspace annotations if filterChangeEvent state has showNonTakeoff as false', () => {
        component.annotationGroups = [
          { id: '1', annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }] },
          { id: '2', annotations: [{ groupType: 'rectangleWorkspace' }] },
        ] as AnnotationGroup[];
        state.showNonTakeoff = false;
        const event = { state: state } as AnnotationFilterChangeEvent;

        const result = component.doAnnotationFiltering(event);

        expect(result.length).toBe(1);
        expect(result[0].id).toBe('1');
      });

      it('should filter out Linked annotations if filterChangeEvent state has showLinked as false', () => {
        component.annotationGroups = [
          { id: '1', annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }] },
          { id: '2', annotations: [{ groupType: 'rectangle' }] },
        ] as AnnotationGroup[];
        state.showLinked = false;
        const event = { state: state } as AnnotationFilterChangeEvent;

        const result = component.doAnnotationFiltering(event);

        expect(result.length).toBe(1);
        expect(result[0].id).toBe('2');
      });

      it('should add linked views for the drawing once the filtering is complete', () => {
        linkedViewService.getTemporaryLinksForDrawing = jasmine
          .createSpy('getTemporaryLinksForDrawing')
          .and.returnValue([{ id: '4' }]);

        component.annotationGroups = [
          { id: '1', annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }] },
          { id: '2', annotations: [{ groupType: 'rectangle' }] },
        ] as AnnotationGroup[];
        state.showLinked = false;
        const event = { state: state } as AnnotationFilterChangeEvent;

        const result = component.doAnnotationFiltering(event);

        expect(result.length).toBe(2);
        expect(result[0].id).toBe('2');
        expect(result[1].id).toBe('4');
      });

      it('should filter out Unlinked annotations if filterChangeEvent state has showUnlinked as false', () => {
        component.annotationGroups = [
          { id: '1', annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }] },
          { id: '2', annotations: [{ groupType: 'connectedLine' }] },
        ] as AnnotationGroup[];
        state.showUnlinked = false;
        const event = { state: state } as AnnotationFilterChangeEvent;

        const result = component.doAnnotationFiltering(event);

        expect(result.length).toBe(1);
        expect(result[0].id).toBe('1');
      });

      it('should filter out Unlinked and Linked annotations if filterChangeEvent state has showUnlinked as false and showLinked as false', () => {
        component.annotationGroups = [
          { id: '1', annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }] },
          { id: '2', annotations: [{ groupType: 'connectedLine' }] },
        ] as AnnotationGroup[];
        state.showUnlinked = false;
        state.showLinked = false;
        const event = { state: state } as AnnotationFilterChangeEvent;

        const result = component.doAnnotationFiltering(event);

        expect(result.length).toBe(0);
      });

      it('should not show Unlinked annotations if creating user is filtered but Unlinked annotations are not', () => {
        component.annotationGroups = [
          {
            id: '1',
            annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }],
            user: { name: 'dayminustwo', id: 'Ereyesterday' },
          },
          { id: '2', annotations: [{ groupType: 'connectedLine' }], user: { name: 'dayplustwo', id: 'Overmorrow' } },
        ] as AnnotationGroup[];
        state = {
          users: { Overmorrow: false, Ereyesterday: true },
          layers: { default: true },
          showNonTakeoff: true,
          showUnlinked: true,
          showLinked: true,
        };

        const event = { state: state } as AnnotationFilterChangeEvent;

        const result = component.doAnnotationFiltering(event);

        expect(result.length).toBe(1);
        expect(result[0].id).toBe('1');
      });
    });

    describe('onAdderOrElevationValueSubmitted', () => {
      it('should always set the adder-elevation form value', () => {
        component.adderOrElevationValue = 0;

        component.onAdderOrElevationValueSubmitted(10.25);

        expect(component.adderOrElevationValue).toEqual(10.25);
      });

      it('should set adder value for the canvas if in "Adder" mode', () => {
        const setElevationSpy = spyOn(component, 'setElevation');
        component.adderElevationMode = 'Adder';
        component.adderCanvasValue = 0;

        component.onAdderOrElevationValueSubmitted(10.25);

        expect(component.adderCanvasValue).toBe(10.25);
        expect(setElevationSpy).not.toHaveBeenCalled();
      });

      it('should call to set elevation value if in "Elevation" mode', () => {
        const setElevationSpy = spyOn(component, 'setElevation');
        component.adderElevationMode = 'Elevation';
        component.adderCanvasValue = 42;

        component.onAdderOrElevationValueSubmitted(10.25);

        expect(setElevationSpy).toHaveBeenCalledWith(10.25);
        expect(component.adderCanvasValue).toBe(42);
      });
    });
  });

  describe('AutoCountSearchResult', () => {
    describe('onCloseAutoCountSearchResult', () => {
      it('should close search result dialog', (done) => {
        component.isAutoCountSearchResultVisibleSubject.next(true);

        component.onCloseAutoCountSearchResult();

        component.isAutoCountSearchResultVisible$.subscribe((value) => {
          expect(value).toEqual(false);
          done();
        });
      });
    });

    describe('onShowAutoCountSearchResult', () => {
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
        matches: [],
        rotations: [],
        styleId: '_styleId_',
        subSearches: [],
        totalCounted: 0,
      };

      it('should open search result dialog', (done) => {
        component.isAutoCountSearchResultVisibleSubject.next(false);

        spyOn(component.autoCountSearchResultComponent, 'init');

        component.onShowAutoCountSearchResult({ searchId: searchResult.searchId });

        component.isAutoCountSearchResultVisible$.subscribe((value) => {
          expect(value).toEqual(true);
          done();
        });
      });

      it('should initialize search result dialog', () => {
        spyOn(component.autoCountSearchResultComponent, 'init');
        component.activeDrawing.rotation = 90;

        component.onShowAutoCountSearchResult({ searchId: searchResult.searchId, subSearchId: 'subSearchId' });

        expect(component.autoCountSearchResultComponent.init).toHaveBeenCalledWith(
          searchResult.searchId,
          'subSearchId',
          90
        );
      });

      it('should remove review annotations if review on drawing is in progress', () => {
        const previousSearchId = '_previousSearchId_';

        spyOn(component.autoCountSearchResultComponent, 'init');
        spyOnProperty(activeCanvasService, 'isReviewOnDrawingInProgress', 'get').and.returnValue(true);

        stateService.selectedSearchId$ = of(previousSearchId);

        component.ngOnInit();
        fixture.detectChanges();

        component.onShowAutoCountSearchResult(searchResult);

        expect(canvasManager.removeReviewAnnotations as jasmine.Spy).toHaveBeenCalledWith(previousSearchId);
      });

      it('should reset active tool if not review on drawing is in progress', () => {
        spyOn(component.autoCountSearchResultComponent, 'init');
        spyOnProperty(activeCanvasService, 'isReviewOnDrawingInProgress', 'get').and.returnValue(false);
        const toolSpy = spyOn(toolsService, 'buildSimpleCommand');

        component.onShowAutoCountSearchResult(searchResult);

        expect(toolSpy).toHaveBeenCalledWith(COMMAND.resetActiveTool, null);
      });

      it('should setSelectedSearchId as subSearchId when it is defined', () => {
        const subSearchId = '_subSearchId_';

        component.onShowAutoCountSearchResult({ searchId: searchResult.searchId, subSearchId });

        expect(stateService.setSelectedSearchId).toHaveBeenCalledWith(subSearchId);
      });
    });
  });

  describe('onCloseAutoCountSearchPattern', () => {
    it('if NOT given a parent search id, should close create popup and NOT open results popup', (done) => {
      component.isAutoCountSearchPatternVisibleSubject.next(true);
      component.isAutoCountSearchResultVisibleSubject.next(false);

      component.onCloseAutoCountSearchPattern(undefined);

      component.isAutoCountSearchPatternVisible$.subscribe((createValue) => {
        expect(createValue).toEqual(false);
        component.isAutoCountSearchResultVisible$.subscribe((resultsValue) => {
          expect(stateService.setSelectedSearchId).not.toHaveBeenCalled();
          expect(resultsValue).toEqual(false);
          done();
        });
      });
    });

    it('if given a parent search id, should close create popup and open results popup', (done) => {
      component.isAutoCountSearchPatternVisibleSubject.next(true);
      component.isAutoCountSearchResultVisibleSubject.next(false);

      component.onCloseAutoCountSearchPattern('parent-search-id');

      component.isAutoCountSearchPatternVisible$.subscribe((createValue) => {
        expect(createValue).toEqual(false);
        component.isAutoCountSearchResultVisible$.subscribe((resultsValue) => {
          expect(stateService.setSelectedSearchId).toHaveBeenCalledWith('parent-search-id');
          expect(resultsValue).toEqual(true);
          done();
        });
      });
    });
  });

  describe('onEditPrimarySearch', () => {
    const matches = [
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
        selected: true,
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
        selected: true,
        imgDataURL: '',
      },
    ];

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
      matches: matches,
      rotations: [],
      styleId: '_styleId_',
      subSearches: [],
      totalCounted: 0,
    };

    const groups = [
      {
        id: '1',
        annotations: [{ id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 100, top: 100 }],
      },
      {
        id: '2',
        annotations: [{ id: '12', groupType: AnnotationsConstants.GROUP_TYPE.searchResults, left: 200, top: 200 }],
      },
    ] as AnnotationGroup[];
    beforeEach(() => {
      component.activeDrawing.pngPath = '_imagePath_';
      component.activeDrawing.rotation = 90;
      canvasManager.loadedDrawingUrl$ = of('_imagePath_');
      stateService.isCountedUpdated$ = of(false);
      annotationsFacade.annotationGroups$ = of(groups);
      stateService.activeDrawingSearches$ = of([searchResult]);
      stateService.selectedSearchId$ = of('_searchId_');
      spyOn(component.autoCountSearchPopupComponent, 'init');
    });

    it('should hide autocount search result dialog', (done) => {
      component.isAutoCountSearchResultVisibleSubject.next(true);

      component.ngOnInit();
      fixture.detectChanges();
      component.onEditPrimarySearch();

      component.isAutoCountSearchResultVisible$.subscribe((value) => {
        expect(value).toEqual(false);
        done();
      });
    });

    it('should show autocount search pattern dialog', (done) => {
      component.isAutoCountSearchPatternVisibleSubject.next(false);

      component.ngOnInit();
      fixture.detectChanges();
      component.onEditPrimarySearch();

      component.isAutoCountSearchPatternVisible$.subscribe((value) => {
        expect(value).toEqual(true);
        done();
      });
    });

    it('should initialize autocount search pattern dialog', () => {
      component.ngOnInit();
      fixture.detectChanges();
      component.onEditPrimarySearch();

      const area: PatternSearchArea = {
        patternHeight: matches[1].height,
        patternWidth: matches[1].width,
        patternX: matches[1].centerX,
        patternY: matches[1].centerY,
      };
      expect(component.autoCountSearchPopupComponent.init).toHaveBeenCalledWith('_imagePath_', area, 90, searchResult);
    });
  });

  describe('onContentReady', () => {
    const parameters = [
      { input: 'autoCountSearchResultPopup', result: '0 16px' },
      { input: 'autoCountRepeatSearchPopup', result: '0 16px' },
      { input: 'autoCountSearchPatternPopup', result: '0' },
    ];
    parameters.forEach((parameter) => {
      it(`should set padding for dx-popup with id="${parameter.input}"`, () => {
        fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const popup = fixture.debugElement.query(By.css('#' + parameter.input)).componentInstance as DxPopupComponent;
        const contentElement = { style: { padding: undefined } };
        const args = {
          component: { _$content: [{ style: {} }], content: () => contentElement },
          element: { id: parameter.input },
        };

        popup.onContentReady.emit(args);

        expect(contentElement.style.padding).toEqual(parameter.result);
      });
    });
  });

  describe('onReviewOnDrawing', () => {
    let resultsToDraw: ResultsToDraw;
    beforeEach(() => {
      const matches = [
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
          selected: true,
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
          selected: true,
          imgDataURL: '',
        },
      ];

      resultsToDraw = {
        searchId: '_searchId_',
        matches: matches,
      };
    });

    it('should hide auto count search result dialog', (done) => {
      component.isAutoCountSearchResultVisibleSubject.next(true);
      component.onReviewOnDrawing(resultsToDraw);

      component.isAutoCountSearchResultVisible$.subscribe((value) => {
        expect(value).toEqual(false);
        done();
      });
    });

    it('should call drawReviewResults command', () => {
      const toolSpy = spyOn(toolsService, 'buildSimpleCommand');

      component.onReviewOnDrawing(resultsToDraw);

      expect(toolSpy).toHaveBeenCalledWith(COMMAND.drawReviewResults, resultsToDraw);
    });

    it('should call drawSearchResults command', () => {
      const toolSpy = spyOn(toolsService, 'buildSimpleCommand');

      component.onDrawAutoCountResults(resultsToDraw);

      expect(toolSpy).toHaveBeenCalledWith(COMMAND.drawSearchResults, resultsToDraw);
    });
  });

  describe('reviewOnDrawingInProgress$', () => {
    it('should show Autocount review snackbar when review on drawing is in progress', () => {
      component.activeTool = '_test_';
      activeCanvasService.reviewOnDrawingInProgress$ = of(true);

      component.ngOnInit();
      fixture.detectChanges();

      expect(drawingCanvasSnackbarService.toggleAutoCountReview).toHaveBeenCalledWith(true);
    });

    it('should hide AutocountPanel when review on drawing is in progress', () => {
      component.isAutoCountPanelOpen = true;
      activeCanvasService.reviewOnDrawingInProgress$ = of(true);

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.isAutoCountPanelOpen).toEqual(false);
    });
  });

  describe('isAutoCountSearchPatternVisible$', () => {
    using
      .cases([true], [false])
      .it('should show/hide AutoCountPanel when AutoCountSearchPattern change visibility', (value) => {
        component.isAutoCountPanelOpen = value;
        component.isAutoCountSearchPatternVisibleSubject.next(value);

        expect(component.isAutoCountPanelOpen).toEqual(!value);
      });
  });

  describe('isAutoCountSearchResultVisible$', () => {
    using
      .cases([true], [false])
      .it('should show/hide AutoCountPanel when AutoCountSearchResult change visibility', (value) => {
        component.isAutoCountPanelOpen = value;
        component.isAutoCountSearchResultVisibleSubject.next(value);

        expect(component.isAutoCountPanelOpen).toEqual(!value);
      });
  });

  describe('onMergeModeActivated', () => {
    it('should call toggleAnnotationMerge with true', () => {
      component.onMergeModeActivated();

      expect(drawingCanvasSnackbarService.toggleAnnotationMerge).toHaveBeenCalledWith(true);
    });
  });

  describe('cancelMerge', () => {
    it('should call toggleAnnotationMerge with false and call cancelMerge on the canvasManager', () => {
      component.onMergeModeCancelled();

      expect(canvasManager.cancelMerge).toHaveBeenCalled();
      expect(drawingCanvasSnackbarService.toggleAnnotationMerge).toHaveBeenCalledWith(false);
    });
  });

  describe('onMergeModeCancelled', () => {
    it('should call cancelMerge', () => {
      spyOn(component, 'cancelMerge');

      component.onMergeModeCancelled();

      expect(component.cancelMerge).toHaveBeenCalled();
    });
  });

  describe('onSplitModeActivated', () => {
    it('should call toggleAnnotationSplit with true', () => {
      component.onSplitModeActivated();

      expect(drawingCanvasSnackbarService.toggleAnnotationSplit).toHaveBeenCalledWith(true);
    });
  });

  describe('onSplitModeCancelled', () => {
    it('should call the cancelSplit method to cancel the split operation', () => {
      spyOn(component, 'cancelSplit');

      component.onSplitModeCancelled();

      expect(component.cancelSplit).toHaveBeenCalled();
    });
  });

  describe('cancelSplit', () => {
    it('should call toggleAnnotationSplit with false and cancel the split operation', () => {
      component.cancelSplit();

      expect(drawingCanvasSnackbarService.toggleAnnotationSplit).toHaveBeenCalledWith(false);
      expect(canvasManager.cancelSplit).toHaveBeenCalled();
    });
  });

  it('should remove review annotations when change drawing', () => {
    stateService.selectedDrawing$ = of();

    component.ngOnInit();
    fixture.detectChanges();

    expect(canvasManager.removeReviewAnnotations as jasmine.Spy).toHaveBeenCalled();
  });

  describe('onShowRepeatSearch()', () => {
    it('should display auto count repeat search dialog and reset active tool', () => {
      component.isAutoCountRepeatSearchVisible = false;

      const command: CanvasCommand = { id: 'testCommand' } as CanvasCommand;
      spyOn(toolsService, 'buildSimpleCommand').and.returnValue(command);
      const setActiveCommandSpy = spyOn(component, 'processCommand');

      component.onShowRepeatSearch();

      expect(component.isAutoCountRepeatSearchVisible).toBeTruthy();
      expect(setActiveCommandSpy).toHaveBeenCalledWith(command);
    });

    it('should hide AutoCountPanel', () => {
      component.isAutoCountPanelOpen = true;

      component.onShowRepeatSearch();

      expect(component.isAutoCountPanelOpen).toEqual(false);
    });
  });

  describe('onCloseAutoCountRepeatSearch()', () => {
    it('should hide auto count repeat search dialog', () => {
      component.isAutoCountRepeatSearchVisible = true;

      component.onCloseAutoCountRepeatSearch();

      expect(component.isAutoCountRepeatSearchVisible).toBeFalsy();
    });

    it('should show AutoCountPanel', () => {
      component.isAutoCountPanelOpen = false;

      component.onCloseAutoCountRepeatSearch();

      expect(component.isAutoCountPanelOpen).toEqual(true);
    });
  });

  describe('onQuantitySubmitted()', () => {
    it('should call onQuantitySubmitted when click on save button of quantity popup', fakeAsync(() => {
      const mockObject = <any>[
        { groupType: 'connectedLine', groupId: 'a1', id: 'foo42', takeoffId: null },
        {
          groupType: 'connectedLine',
          groupId: 'a1',
          id: 'foo42',
          takeoffId: 'test',
          rawShape: JSON.stringify({ id: '2' }),
        },
      ];
      const fakeEvent = {
        action: 'save',
        groupCount: <any>{ countedLength: 12, countedCount: 0 },
        data: { objects: mockObject, options: { runEnded: false, isNew: false } },
      };
      (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
        annotations: [],
      });

      const toggleQuantityPopupSpy = spyOn<any>(component, 'toggleQuantityPopup').and.callThrough();

      component.quantityEventData = fakeEvent.data;
      component.annotationGroups = [];
      component.onQuantitySubmitted(6);

      expect(toggleQuantityPopupSpy).toHaveBeenCalled();

      tick();
    }));
  });

  describe('onQuantityCanceled()', () => {
    it('should call cancelGroup once on repetitive calls for onQuantityCanceled', () => {
      const mockObject = <any>[
        { groupType: 'connectedLine', groupId: 'a1', id: 'foo42', takeoffId: null },
        { groupType: 'connectedLine', groupId: 'a1', id: 'foo42', takeoffId: null },
      ];
      const fakeEvent = {
        action: 'save',
        objects: mockObject,
      };
      component.quantityEventData = fakeEvent;
      component.isIsoQuantityHandled = false;
      component.onQuantityCanceled();

      expect(canvasManager.cancelGroup as jasmine.Spy).toHaveBeenCalledWith('a1', false);

      component.onQuantityCanceled();

      expect(canvasManager.cancelGroup as jasmine.Spy).toHaveBeenCalledTimes(1);
    });

    it('should not call cancelGroup after onQuantitySubmitted', fakeAsync(() => {
      const mockObject = <any>[
        { groupType: 'connectedLine', groupId: 'a1', id: 'foo42', takeoffId: null },
        {
          groupType: 'connectedLine',
          groupId: 'a1',
          id: 'foo42',
          takeoffId: 'test',
          rawShape: JSON.stringify({ id: '2' }),
        },
      ];
      const fakeEvent = {
        action: 'save',
        groupCount: <any>{ countedLength: 12, countedCount: 0 },
        data: { objects: mockObject, options: { runEnded: false, isNew: false } },
      };
      (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
        annotations: [],
      });
      component.quantityEventData = fakeEvent.data;
      component.isIsoQuantityHandled = true;
      component.annotationGroups = [];

      component.onQuantitySubmitted(6);
      component.onQuantityCanceled();
      flush();

      expect(canvasManager.cancelGroup as jasmine.Spy).not.toHaveBeenCalled();
    }));

    it('should call cancelGroup after onDataChanged', () => {
      const takeoffId = null;
      const mockObject = <any>{ groupType: 'connectedLine', groupId: 'a1', id: 'foo42', takeoffId };
      const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }];
      const fakeEvent = {
        action: 'save',
        data: { objects: mockCanvasObjects, options: { runEnded: false, isNew: true } },
      };

      component.isIsometric = true;
      component.annotationGroups = <any>[{ id: '1' }];
      component.quantityEventData = fakeEvent.data;

      component.onDataChanged(fakeEvent);
      component.onQuantityCanceled();

      expect(canvasManager.cancelGroup as jasmine.Spy).toHaveBeenCalledWith('a1', false);
    });
  });

  describe('compareDrawings()', () => {
    it('should close the drawing list modal', () => {
      component.compareDrawings();
      expect(component.isDrawingCompareListDialogVisible).toBe(false);
    });

    it('should not start drawing compare process, if scales of original and revised drawing are not equal, and should notify user about changing scale', () => {
      spyOn(component, 'startDrawingCompare');
      component.activeDrawing = <any>{ id: 'abc', scaleId: '123' };
      component.revisedDrawingForCompare = <any>{ id: 'def', scaleId: '456' };
      component.compareDrawings();

      expect(component.showScaleChangeNotificationPopUp).toBeTruthy();
      expect(component.startDrawingCompare).not.toHaveBeenCalled();
    });

    it('should emit the drawings config if original and revised drawing are selected', () => {
      spyOn(component.activateDrawingCompareMode, 'emit');
      component.activeDrawing = <any>{ id: 'abc' };
      component.revisedDrawingForCompare = <any>{ id: 'def' };
      const expected = {
        originalDrawing: component.activeDrawing,
        revisedDrawing: component.revisedDrawingForCompare,
      };

      component.compareDrawings();

      expect(component.activateDrawingCompareMode.emit).toHaveBeenCalledWith(expected);
    });

    [
      { activeDrawing: null, revisedDrawing: <any>{ id: 'def' }, expected: false },
      { activeDrawing: <any>{ id: 'abc' }, revisedDrawing: null, expected: false },
      { activeDrawing: null, revisedDrawing: null, expected: false },
    ].forEach(({ activeDrawing, revisedDrawing, expected }) => {
      it(`should NOT emit the drawings config when activeDrawing is ${JSON.stringify(
        activeDrawing
      )} and reviseDrawing is ${JSON.stringify(revisedDrawing)}`, () => {
        spyOn(component.activateDrawingCompareMode, 'emit');
        component.activeDrawing = activeDrawing;
        component.revisedDrawingForCompare = revisedDrawing;

        component.compareDrawings();

        expect(component.activateDrawingCompareMode.emit).not.toHaveBeenCalled();
      });
    });
  });

  describe('onScaleChangeNotificationOk', () => {
    it('should close the scale change notification popup', () => {
      component.onScaleChangeNotificationOk();
      expect(component.showScaleChangeNotificationPopUp).toBeFalsy();
    });

    it('should start the drawing compare process', () => {
      spyOn(component, 'startDrawingCompare');
      component.onScaleChangeNotificationOk();
      expect(component.startDrawingCompare).toHaveBeenCalled();
    });
  });

  describe('onScaleChangeNotificationCancelled', () => {
    it('should close the notification pop up', () => {
      component.onScaleChangeNotificationCancelled();

      expect(component.showScaleChangeNotificationPopUp).toBeFalsy();
    });
  });

  describe('drawingChangedCallBack', () => {
    it('should call changeDrawing with the event data', () => {
      const data = 'test';
      const changeSpy = spyOn(component, 'changeDrawing');

      component.onNotifyUser({
        name: CANVAS_CALLBACK_NAME.drawingChangedCallBack,
        data,
      });

      expect(changeSpy).toHaveBeenCalledWith(data);
    });
  });

  describe('updateAnnotationReviewCallback', () => {
    it('should updateAnnotationReviewStyle', () => {
      const target: any = {
        searchId: '_searchId_',
        className: '_className_',
        selectId: '_selectId_',
      };

      component.onNotifyUser({
        name: CANVAS_CALLBACK_NAME.updateAnnotationReviewCallback,
        data: { target },
      });

      expect(canvasManager.updateAnnotationReviewStyle as jasmine.Spy).toHaveBeenCalledWith(target);
    });

    it('should updateSelectedMatches', () => {
      const target: any = {
        searchId: 'search-Id1',
        className: 'match1',
        selected: false,
      };
      const selectedMatches: SelectedMatch[] = [
        {
          searchId: 'search-Id1',
          className: 'match1',
          selected: false,
        },
      ];
      component.onNotifyUser({
        name: CANVAS_CALLBACK_NAME.updateAnnotationReviewCallback,
        data: { target },
      });

      expect(stateService.updateSelectedMatches as jasmine.Spy).toHaveBeenCalledWith(selectedMatches);
    });
  });

  describe('updateCounted', () => {
    it('should not update counts if active drawing is not loaded', () => {
      const searchResult = {
        isDone: true,
      } as SearchResult;

      component.activeDrawing.imagePath = '_imagePath_';
      canvasManager.loadedDrawingUrl$ = of('_imagePathTest_');

      stateService.isCountedUpdated$ = of(false);
      stateService.activeDrawingSearches$ = of([searchResult]);

      component.ngOnInit();
      fixture.detectChanges();

      expect(stateService.updateCounts as jasmine.Spy).not.toHaveBeenCalled();
    });

    it('should update counts if there are difference between old and new counted annotations ', () => {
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
      component.allCountableAnnotations = oldAnnotations;

      component.activeDrawing.imagePath = '_imagePath_';
      canvasManager.loadedDrawingUrl$ = of('_imagePath_');
      stateService.isCountedUpdated$ = of(true);

      (annotationObjectInfo.getCountableAnnotationsForGroups as jasmine.Spy).and.returnValue(expected);
      const spyUpdateCounted = spyOn<any>(component, 'updateCounted');

      component.ngOnInit();
      fixture.detectChanges();

      expect(spyUpdateCounted).toHaveBeenCalledWith(expected);
    });

    it('should not update counts if no search result is done', () => {
      const searchResult = {
        isDone: false,
        url: '_url_',
      } as SearchResult;

      component.activeDrawing.pngPath = '_url';
      component.activeDrawing.imagePath = '_imagePath_';
      canvasManager.loadedDrawingUrl$ = of('_imagePath_');
      stateService.isCountedUpdated$ = of(false);
      stateService.activeDrawingSearches$ = of([searchResult]);

      component.ngOnInit();
      fixture.detectChanges();

      expect(stateService.updateCounts as jasmine.Spy).not.toHaveBeenCalled();
    });

    it('should not update counts if no search result does not belong to active drawing', () => {
      const searchResult = {
        isDone: true,
        url: '_other_url_',
      } as SearchResult;

      component.activeDrawing.pngPath = '_url';
      component.activeDrawing.imagePath = '_imagePath_';
      canvasManager.loadedDrawingUrl$ = of('_imagePath_');
      stateService.isCountedUpdated$ = of(false);
      stateService.activeDrawingSearches$ = of([searchResult]);

      component.ngOnInit();
      fixture.detectChanges();

      expect(stateService.updateCounts as jasmine.Spy).not.toHaveBeenCalled();
    });

    it('should update counts if search result is done, svg drawing is loaded and counted is not updated', () => {
      const searchResult = {
        isDone: true,
        url: '_pngPath_',
      } as SearchResult;
      const count: Count = {
        centerX: 20,
        centerY: 40,
        height: 100,
        width: 200,
      };

      component.activeDrawing.imagePath = '_imagePath_';
      component.activeDrawing.pngPath = '_pngPath_';

      (canvasManager.getExistingCounts as jasmine.Spy).and.returnValue([count]);
      canvasManager.loadedDrawingUrl$ = of('_imagePath_');

      stateService.isCountedUpdated$ = of(false);
      stateService.activeDrawingSearches$ = of([searchResult]);

      component.ngOnInit();
      fixture.detectChanges();

      expect(stateService.updateCounts as jasmine.Spy).toHaveBeenCalledWith('_pngPath_', [count]);
    });

    it('should update counts if search result is done, png drawing is loaded and counted is not updated', () => {
      const searchResult = {
        isDone: true,
        url: '_pngPath_',
      } as SearchResult;
      const count: Count = {
        centerX: 20,
        centerY: 40,
        height: 100,
        width: 200,
      };

      component.activeDrawing.imagePath = undefined;
      component.activeDrawing.pngPath = '_pngPath_';

      (canvasManager.getExistingCounts as jasmine.Spy).and.returnValue([count]);
      canvasManager.loadedDrawingUrl$ = of('_pngPath_');

      stateService.isCountedUpdated$ = of(false);
      stateService.activeDrawingSearches$ = of([searchResult]);

      component.ngOnInit();
      fixture.detectChanges();

      expect(stateService.updateCounts as jasmine.Spy).toHaveBeenCalledWith('_pngPath_', [count]);
    });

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

      component.activeDrawing.imagePath = '_imagePath_';
      canvasManager.loadedDrawingUrl$ = of('_imagePath_');
      stateService.isCountedUpdated$ = of(true);

      (annotationObjectInfo.getCountableAnnotationsForGroups as jasmine.Spy).and.returnValue(oldAnnotations);
      const spyUpdateCounted = spyOn<any>(component, 'updateCounted');

      component.ngOnInit();
      fixture.detectChanges();

      expect(spyUpdateCounted).not.toHaveBeenCalled();
    });
  });

  describe('isIsometricDrawingWithAnnotation', () => {
    using
      .cases(
        [{ isIsometric: true, result: true, options: { objects: <any>[{ id: 1 }, { id: 2 }] } }],
        [{ isIsometric: false, result: false, options: { objects: <any>[{ id: 1 }, { id: 2 }] } }],
        [{ isIsometric: true, result: false, options: { objects: null } }],
        [{ isIsometric: true, result: false, options: null }]
      )
      .it('should show/hide AutoCountPanel when AutoCountSearchResult change visibility', (value) => {
        component.activeAnnotations = value.options;
        component.isIsometric = value.isIsometric;
        expect(component.isIsometricDrawingWithAnnotation).toEqual(value.result);
      });
  });

  describe('ngOnDestroy', () => {
    it('should set alive to false and cancel any pending Merges', () => {
      component.alive = true;
      spyOn(component, 'cancelMerge');
      spyOn(component, 'cancelSplit');
      component.ngOnDestroy();

      expect(component.cancelMerge).toHaveBeenCalled();
      expect(component.cancelSplit).toHaveBeenCalled();
      expect(component.alive).toEqual(false);
    });
  });

  describe('multiPageRun', () => {
    beforeEach(() => {
      activeCanvasService.multiPageRunInprogress$ = of(false);
      activeCanvasService.currentMultiPageRunInfo$ = of();

      component.isMultiPageRunInProgress$ = of(false);
    });

    it(`should set isMultiPageRunInProgress as true when activateMultiPageRunTool() is invoked`, (done) => {
      const operationSpy = spyOn(component.drawingTab, 'openDrawingSelector');
      activeCanvasService.multiPageRunInprogress$ = of(true);
      component.isMultiPageRunInProgress$ = of(true);

      component.activateMultiPageRun({ revisionId: 'drawing-id-1' } as MultiPageRunInfo);

      component.isMultiPageRunInProgress$.subscribe((runInProgress) => {
        expect(runInProgress).toBeTruthy();
        done();
      });
      expect(activeCanvasService.setMultiPageRunInfo).toHaveBeenCalledWith({
        revisionId: 'drawing-id-1',
      } as MultiPageRunInfo);
      expect(operationSpy).toHaveBeenCalled();
    });

    it(`should display multiPageRun select snackbar when drawing has not changed`, () => {
      activeCanvasService.currentMultiPageRunInfo$ = of(<any>{
        revisionId: 'mockDrawingId1',
        scale: { id: 'test' },
        scaleId: 'test',
      });

      component.startSubscriptions();

      expect(drawingCanvasSnackbarService.toggleMultiPageRunSelect).toHaveBeenCalledWith(true);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunInProgress).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunNoScale).toHaveBeenCalledWith(false);
    });

    it(`should display multiPageRun in progress snackbar when drawing has changed to one with a set scale`, () => {
      activeCanvasService.currentMultiPageRunInfo$ = of(<any>{
        revisionId: 'drawing-id-test',
        scale: { id: 'test' },
        scaleId: 'test',
      });
      stateService.selectedDrawing$ = of(<any>{ scaleId: 'test' });

      component.startSubscriptions();

      expect(drawingCanvasSnackbarService.toggleMultiPageRunInProgress).toHaveBeenCalledWith(true);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunSelect).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunNoScale).toHaveBeenCalledWith(false);
    });

    it(`should display multiPageRun no scale snackbar when drawing has changed to one without a set scale`, () => {
      activeCanvasService.currentMultiPageRunInfo$ = of(<any>{ revisionId: 'drawing-id-test' });
      stateService.selectedDrawing$ = of(<any>{ scaleId: 'Not Set' });

      component.startSubscriptions();

      expect(drawingCanvasSnackbarService.toggleMultiPageRunNoScale).toHaveBeenCalledWith(true);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunSelect).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunInProgress).toHaveBeenCalledWith(false);
    });

    it(`should hide all multiPageRun snackbars when multi page run is not in progress`, () => {
      activeCanvasService.currentMultiPageRunInfo$ = of(null);

      component.startSubscriptions();

      expect(drawingCanvasSnackbarService.toggleMultiPageRunSelect).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunInProgress).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunNoScale).toHaveBeenCalledWith(false);
    });

    it(`onMultiPageRunCancelled should cancel run`, () => {
      component.onMultiPageRunCancelled();
      expect(canvasManager.cancelRun).toHaveBeenCalledWith(false);
    });

    it('should display hover panel and set hoverInfo when displayTooltipCallBack received with display=true and groupType is not linkedView', fakeAsync(() => {
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawingId', name: 'drawing name' }]);
      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const multiDrawingLink = {
        linkRevisionId: 'drawingId',
      };
      const data = {
        tooltipInfo: {
          display: true,
          object: { multiDrawingLink },
          coords: { x: 1, y: 1 },
        },
      };
      const event = { name: CANVAS_CALLBACK_NAME.displayTooltipCallBack, data: data };
      component.onNotifyUser(event);
      expect(component.hoverInfo).toEqual({
        multiDrawingLink: { linkRevisionId: 'drawingId', linkDrawingName: 'drawing name' },
      });
      expect(component.displayHoverPanel).toBeTruthy();
    }));

    it('should display hover panel and set hoverInfo when displayTooltipCallBack received with display=true and groupType is linkedView', fakeAsync(() => {
      drawingsFacade.allDrawings$ = of([{ id: 'drawingId', name: 'drawing name' }]) as any;

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const data = {
        tooltipInfo: {
          display: true,
          object: { groupType: 'linkedView', linkedView: { linkedViewPartnerDrawingId: 'drawingId' } },
          coords: { x: 1, y: 1 },
        },
      };
      const event = { name: CANVAS_CALLBACK_NAME.displayTooltipCallBack, data };
      component.onNotifyUser(event);
      expect(component.hoverInfo).toEqual(
        jasmine.objectContaining({
          linkedView: { linkedViewPartnerDrawingId: 'drawingId', linkDrawingName: 'drawing name' },
        })
      );
      expect(component.displayHoverPanel).toBeTruthy();
    }));

    it('should hide hover panel and clear hoverInfo when displayTooltipCallBack received with display=false', fakeAsync(() => {
      const data = { tooltipInfo: { display: false } };
      const event = { name: CANVAS_CALLBACK_NAME.displayTooltipCallBack, data: data };
      component.onNotifyUser(event);
      expect(component.hoverInfo).toBe(null);
      expect(component.displayHoverPanel).toBeFalsy();
    }));

    it('should handle change drawing', () => {
      spyOn(component, 'onSelectedDrawingChanged');
      component.changeDrawing('1');
      expect(component.onSelectedDrawingChanged).toHaveBeenCalled();
    });

    it('should handle change drawing invalid drawing id', () => {
      spyOn(component, 'onSelectedDrawingChanged');
      component.changeDrawing('invalid-id');
      expect(component.onSelectedDrawingChanged).not.toHaveBeenCalled();
    });
  });

  describe('onHoverPanelEvent', () => {
    it('should call changeDrawing with the drawingId', () => {
      const data = { linkType: LinkType.MultiDrawingLink, drawingId: '1' };
      const changeSpy = spyOn(component, 'changeDrawing');
      component.onHoverPanelEvent(data);
      expect(changeSpy).toHaveBeenCalledWith(data.drawingId);
    });
  });

  describe('hasVisibleAnnotations', () => {
    [null, undefined, false].forEach((value) => {
      it(`should return true for ${value}`, () => {
        const objects = [{ id: 1, hidden: value }];
        component.activeAnnotations = { objects };

        expect(component.hasVisibleAnnotations).toEqual(true);
      });

      it(`should return false if annoation is hidden`, () => {
        const objects = [{ id: 1, hidden: true }];
        component.activeAnnotations = { objects };

        expect(component.hasVisibleAnnotations).toEqual(false);
      });
    });
  });

  describe('next Takeoff', () => {
    it('should display linkExistingTakeoff snackbar', () => {
      activeCanvasService.nextTakeoff$ = of({
        takeoffId: 'takeoffId',
        isLinkToEstimatingStep: false,
      } as NextTakeoff);

      component.startSubscriptions();

      expect(drawingCanvasSnackbarService.toggleLinkExistingTakeoff).toHaveBeenCalledWith(true);
    });

    it('should display linkToEstimating snackbar', () => {
      activeCanvasService.nextTakeoff$ = of({
        takeoffId: 'takeoffId',
        isLinkToEstimatingStep: true,
      } as NextTakeoff);

      component.startSubscriptions();

      expect(drawingCanvasSnackbarService.toggleLinkToEstimating).toHaveBeenCalledWith(true);
    });

    it('should hide linkTakeoff snackbars when next takeoff model is undefined', () => {
      activeCanvasService.nextTakeoff$ = of(null);

      component.startSubscriptions();

      expect(drawingCanvasSnackbarService.toggleLinkExistingTakeoff).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleLinkToEstimating).toHaveBeenCalledWith(false);
    });
  });

  describe('create style modal', () => {
    it('should hide the modal on onCreateStyleCanceled', () => {
      spyOn(stylesFacade, 'toggleCreateStyleDialog');
      fixture.detectChanges();
      component.onCreateStyleCanceled();
      expect(stylesFacade.toggleCreateStyleDialog).toHaveBeenCalledWith(false);
    });
  });

  describe('onCancelCurrentTakeoff', () => {
    it('should cancel the current takeoff', () => {
      spyOn(component.cancelCurrentTakeoff, 'emit');
      component.onCancelCurrentTakeoff();
      expect(component.cancelCurrentTakeoff.emit).toHaveBeenCalled();
    });
  });

  describe('onNavigateToLinkedView', () => {
    it('should navigate to the linked view', () => {
      const link = { drawingId: 'dummy-id', viewport: { a: 321 } };
      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;

      component.onNavigateToLinkedView(link);
      fixture.detectChanges();

      expect(canvasManager.setDrawingView).toHaveBeenCalledWith(link.drawingId, link.viewport);
    });
  });

  describe('ngOnInit()', () => {
    it('should ensure all snackbars are hidden', () => {
      component.ngOnInit();

      expect(drawingCanvasSnackbarService.hideAllSnackbars).toHaveBeenCalled();
    });

    it('should call selectObjectsByTakeoffId from canvas manager on init when takeoffIdToSelect has value', () => {
      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.takeoffIdToSelect = new BehaviorSubject('3');
      fixture.detectChanges();

      expect(canvasManager.selectObjectsByTakeoffId).toHaveBeenCalledWith('3', false);
    });

    [undefined, null].forEach((takeoffId) => {
      it('should not call selectObjectsByTakeoffId from canvas manager on init when takeoffIdToSelect has no value', () => {
        fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
        component = fixture.componentInstance;
        component.takeoffIdToSelect = new BehaviorSubject(takeoffId);
        fixture.detectChanges();

        expect(canvasManager.selectObjectsByTakeoffId).not.toHaveBeenCalled();
      });
    });
  });
});
