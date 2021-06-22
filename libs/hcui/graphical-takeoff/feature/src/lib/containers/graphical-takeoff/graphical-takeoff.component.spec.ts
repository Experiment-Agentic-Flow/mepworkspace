import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { CanvasModule, ToolsService } from '@hcworkspace/canvas';
import {
  AuditTrailRecord,
  CANVAS_CALLBACK,
  CANVAS_CALLBACK_TYPE,
  CanvasCommand,
  CanvasObject,
  COMMAND,
  EstimateLineItem,
  EstimateLineItemCreationConfig,
  KEY_BINDING_ACTION,
  MEPCanvas,
  RunIncludes,
  TakeoffViewModel,
  TOOL_CATEGORY,
  TOOL_TYPE,
  WbsNode,
  TakeoffMode,
  Catalog,
} from '@hcworkspace/data-models/estimate-models';
import {
  DxContextMenuDoubleComponent,
  DxPopupTestDoubleComponent,
  DxTemplateTestDoubleDirective,
} from '@hcworkspace/devextreme-test-doubles';
import { DrawingsDataAccessConfig, DrawingsFacade, Scale } from '@hcworkspace/shared/drawings/data-access';
import { DrawingRotationComponent } from '@hcworkspace/shared/drawings/feature';
import { EstimateTakeoffConfig, RequestOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TakeoffToolbarComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { GraphicalTakeoffFacade } from '@hcworkspace/hcui/graphical-takeoff/data-access';
import { StateService } from '@hcworkspace/hcui/graphical-takeoff/feature';
import { TakeoffAddItemComponent } from '@hcworkspace/hcui/takeoff/ui';
import { LoggerConfig, LoggerService, LogsFacade } from '@hcworkspace/logger';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/annotations/data-access';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { HotkeysService } from 'angular2-hotkeys';
import DataSource from 'devextreme/data/data_source';
import { using } from 'jasmine-test-cases';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, NEVER, Observable, of, Subject, throwError, from } from 'rxjs';
import { sequenceEqual, bufferCount } from 'rxjs/operators';
import { CanvasToolbarComponent } from '@hcworkspace/shared/annotations/feature';
import { TakeoffBottomPanelComponent } from '../../components/takeoff-bottom-panel/takeoff-bottom-panel.component';
import { GraphicalTakeoffComponent } from './graphical-takeoff.component';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { CreateWorkspacePopupComponent } from '../../components/create-workspace-popup/create-workspace-popup.component';
import { AnnotationObjectInfo } from '@hcworkspace/shared/annotations/util';

describe('GraphicalTakeoffComponent', () => {
  let component: GraphicalTakeoffComponent;
  let fixture: ComponentFixture<GraphicalTakeoffComponent>;

  @Component({ selector: 'mep-drawings-canvas-base', template: '' })
  class MockDrawingsCanvasBaseComponent {
    @Input() disabledCanvasToolbar;
    @Output() selectedDrawingChanged: EventEmitter<any> = new EventEmitter<any>();
    @Output() scaleChanged: EventEmitter<any> = new EventEmitter<any>();
    @Output() rotationChangedEvent: EventEmitter<any> = new EventEmitter<any>();
    @Output() toolSelected: EventEmitter<any> = new EventEmitter<any>();
    @Output() onCanvasDrawingChanged: EventEmitter<any> = new EventEmitter<any>();
    @Output() calibrateClickedEvent: EventEmitter<any> = new EventEmitter<any>();
  }

  @Component({ selector: 'mep-takeoff-toolbar', template: '' })
  class MockTakeoffToolbarComponent {
    @Output() favoritesTakeoffClicked = new EventEmitter<any>();
    @Output() searchClicked = new EventEmitter<any>();
    @Output() addCustomItemClicked = new EventEmitter<any>();
    @Output() auditTrailClicked = new EventEmitter<any>();

    @Input() defaultActiveItem: string;

    resetActiveElement() {}
  }

  @Component({ selector: 'mep-takeoff-add-custom-item', template: '' })
  class MockTakeoffAddCustomItemComponent {
    @Output() formSubmitEvent = new EventEmitter();
    @Output() measureTypeChanged = new EventEmitter();

    @Input() isFormSubmitted$: Observable<boolean>;
    @Input() isSpinnerVisible$: Observable<boolean>;
    @Input() isSwissRegion$: Observable<boolean>;
    @Input() isEUContent$: Observable<boolean>;
    @Input() estimateIndustry$: Observable<any>;
    @Input() currencySymbol$: Observable<string>;
    @Input() featureWbs: boolean;
    @Input() wbsNodes$: Observable<any[]>;
    @Input() selectedEstimateId: string;
    @Input() panelWidth: string;
    @Input() isSliderOpen: boolean = true;
    @Input() panelHeight: string = null;
    @Input() panelTopPosition: string = null;
  }

  @Component({ selector: 'mep-slider-panel', template: '' })
  class MockSliderPanelComponent {
    @Input('isOpen') public isOpen;

    @Input('isHeaderHidden') public isHeaderHidden;
    @Input('isFooterHidden') public isFooterHidden;

    @Input('canTrapFocus') public canTrapFocus;
    @Input('direction') public slideDirection;
    @Input('panelWidth') public panelWidth;
    @Input('panelHeight') public panelHeight;
    @Input('panelTopPosition') public panelTopPosition;
    @Input('showCloseBtn') public showCloseBtn = true;

    @Input() public showMepBusy = false;
    @Input() public mepBusySize = 'small';
    @Input() public mepBusyPosition = 'centre';

    @Output() public open = new EventEmitter<boolean>();
    @Output() public close = new EventEmitter<boolean>();
  }

  const mockGraphicalTakeoffCustomItemsOverview = <any>{
    takeoffAddCustomItem: {
      itemQuantity: {
        onFormSubmit: () => {},
        cancelForm: () => {},
      },
    },
  };

  let annotationObjectInfo: AnnotationObjectInfo;

  let stateServiceStub: StateService;

  beforeEach(
    waitForAsync(() => {
      annotationObjectInfo = MockService(AnnotationObjectInfo);

      const toolsServiceStub = <any>{
        buildSimpleCommand: () => {},
        buildAddTakeoffCommand: () => {},
        buildDeleteTakeoffCommand: () => {},
        getCanvasTools: () => {
          const tools: Array<CanvasCommand> = [
            // View Tools
            {
              // Select Mode (default)
              id: '0',
              type: TOOL_TYPE.mode,
              command: COMMAND.changeMode,
              category: TOOL_CATEGORY.views,
              name: 'Select',
              tool: { name: 'select' },
              cssIcon: 'fa fa-mouse-pointer',
              svgIcon: null,
              enabled: true,
              default: true,
              active: true,
              allowAnnotations: true,
              hotkey: KEY_BINDING_ACTION.select,
              order: 0,
            },
            {
              // Pan Mode
              id: '2',
              type: TOOL_TYPE.mode,
              command: COMMAND.changeMode,
              category: TOOL_CATEGORY.modes,
              name: 'Pan',
              tool: { name: 'pan' },
              cssIcon: 'fas fa-arrows-alt',
              svgIcon: null,
              enabled: true,
              default: false,
              active: false,
              allowAnnotations: false,
              hotkey: KEY_BINDING_ACTION.pan,
              order: 2,
            },
          ];
          return tools;
        },
      };

      stateServiceStub = <any>{
        accessToken$: of(),
        activeCommand$: of(),
        activeDrawingScale$: of(),
        allScales$: of([]),
        allTakeoff$: of(),
        allTakeoffs$: of([]),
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
        auditTrail$: of([]),
        canvasMetrics$: of(),
        contentProviders$: of([{}]),
        contentViewType$: of(),
        convertingDrawings$: of([
          {
            id: 'conversionDrawingAbc123',
            name: 'Mock Conversion Drawing',
            isConverting: true,
            isDigitalDrawing: true,
          },
        ]),
        annotationGroups$: of([<any>{ id: '2343' }]),
        featureServerSideCalculations$: EMPTY,
        currentAnnotation$: of(),
        currencySymbol$: of(),
        currentLineItemQuantity$: of(),
        drawingAnnotations$: of(),
        isAddTakeoffItemSliderOpened$: of(false),
        runActive$: of(),
        runValid$: of(),
        selectedAssemblyItems$: of(),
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
        }),
        selectedEstimateId$: of(),
        selectedLineItem$: of(),
        userId$: of(),
        featureWBS$: EMPTY,
        lastUsedNode$: EMPTY,
        featureFavoriteListMgmt$: of(),
        isSwissRegion$: of(false),

        addCanvasCommand(command: CanvasCommand) {},
        addEstimateItem(estimateLineItem: EstimateLineItem, node: WbsNode) {},
        cancelCurrentTakeoff() {},
        canDeleteDrawing() {},
        clearCanvasCommand(id: string) {},
        clearSession() {},
        convertDrawing() {},
        saveAnnotations() {
          return of();
        },
        createAnnotationGroup(payload: any) {},
        createEstimateLineItem: () => {},
        deleteAnnotationGroupById: () => {},
        deleteDrawing() {},
        deleteTakeoff(deleteId: string) {},
        editDrawingScale() {},
        endNewRun(autoRun: boolean, includes?: RunIncludes) {},
        estimateItemServiceLoadItems(datasource: DataSource, accessToken: string, requestOptions: RequestOptions) {},
        getDefaultUserSettings(userId: any) {
          return { keybindings: {} };
        },
        loadAll(selectedDrawingId: any) {},
        loadAllScales() {},
        loadAnnotationsForDrawing(drawingId: string) {},
        resetCurrentTakeoff() {},
        clearSelectedLineItem: () => {},
        reloadAuditTrail() {},
        resetSelectedEstimateLineItem: () => {},
        saveCalibratedDrawingScale() {},
        saveNonTakeoffAnnotations: jasmine.createSpy('saveNonTakeoffAnnotations'),
        saveTakeoff(takeoffModel: TakeoffViewModel, counts: any) {},
        selectDrawing(drawing: any) {},
        selectDrawingScale(scaleId: string) {},
        setSelectedLineItem() {},
        updateSelectedLineItemQuantity() {},
        toggleAddTakeoffItemSlider: () => {},
        toggleCanvasRefresh() {},
        unloadTakeoff() {},
        updateAnnotationGroup(group, quantity) {},
        updateAnnotationsAndEstimateItemsForScaleChange(drawingId, scaleMultiplier) {
          return of();
        },
        updateCustomItemSpinnerSource(showSpinner: boolean) {},
        updateCustomItemSubmittedSource(shouldClearForm: boolean) {},
        updateCurrentAnnotationGroup(shapes: CanvasObject[]) {},
        updateNewRunQuantity(quantity: number, isUkLicense: boolean) {},
        updateRun(options: AuditTrailRecord, canvasMetrics: CanvasObject[], isUkLicense: boolean) {},
        updateSelectedLineItemMeasureType(measureType: string) {},
        toggleManageWbsSlider() {},
        setSelectedLineItemSize() {},
      };
      const mockEstimateTakeoffConfig = {};

      const MEPCanvasStub = {
        init: () => true,
        setViewport: () => null,
        setActiveRevisionId: () => null,
        setActiveRevisionName: () => null,
        setDrawingDPI: () => null,
        setDrawingScale: () => null,
        setPosition: () => null,
        changeMode: () => null,
        changeTool: () => null,
        drawTestShape: () => null,
        setBackgroundImage: () => null,
        loadAnnotations: () => null,
        toggleShadows: () => null,
        setPolarMode: () => null,
        hideAnnotations: () => null,
        showAnnotations: () => null,
        cancelRun: () => null,
        clearAnnotations: () => null,
        rotateDrawing: () => null,
        loadDrawing: () => null,
        endRun: () => null,
        setRunValid: () => null,
        svgExport: () => null,
      };

      const drawingFacadeStub = <any>{
        loaded$: of([]),
        loadAll() {},
        allDrawingScales$: of([]),
        activeDrawingScale$: of({}),
        selectedDrawing$: of({
          id: 'mockDrawingId1',
          name: 'MockSVGDrawing',
          src: '../../assets/testDrawings/testPlan.svg',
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
        }),
        selectedScale$: of({}),
        suggestedScale$: of({}),
        allDrawings$: of(),
        loadAllScales() {},
        deleteDrawing() {},
      };

      const mockDrawingConfig = <any>{
        drawingsConvertURI: 'test-url',
      };
      const contentSearchServiceStub = {
        options: {
          persistSearchState: false,
          actions: {
            addSearchItem: {},
          },
        },
        events: {
          get searchItemAdded$() {
            return of({
              providerKey: '',
              data: {
                id: 'id',
              },
            });
          },
        },
        addSearchProvider() {},
        addSearchProviders() {},
      };

      const mockGraphicalTakeoffFacade = <any>{
        saveAnnotationsSuccess$: of(false),
        saveAnnotationsFailure$: of(false),
        saveAnnotations() {},
        updateScale(drawingId: string, scaleMultiplierRatio: number) {},
        updateAnnotationGroup(annotationGroup: AnnotationGroup, quantity: number) {},
        deleteTakeoff(estimateLineItemId: string, itemDescription: string) {},
      };

      const mockLicenseFacade = <any>{
        featureTakeoffListMgmt$: of(true),
        featureServerSideCalculations$: of(true),
        featureFavoriteListMgmt$: of(true),
      };

      const activatedRouteStub: ActivatedRoute = <any>{
        snapshot: {
          data: {
            canvasFramework: null,
          },
        },
      };

      TestBed.configureTestingModule({
        imports: [
          TranslocoTestingModule,
          CanvasModule,
          HttpClientTestingModule,
          UiCommonModule,
          NgSelectModule,
          FormsModule,
        ],
        declarations: [
          DxPopupTestDoubleComponent,
          GraphicalTakeoffComponent,
          CanvasToolbarComponent,
          DrawingRotationComponent,
          MockDrawingsCanvasBaseComponent,
          MockComponent(TakeoffToolbarComponent),
          MockComponent(TakeoffAddItemComponent),
          MockComponent(TakeoffBottomPanelComponent),
          MockSliderPanelComponent,
          DxTemplateTestDoubleDirective,
          DxContextMenuDoubleComponent,
          DxPopupTestDoubleComponent,
          MockTakeoffAddCustomItemComponent,
          MockComponent(CreateWorkspacePopupComponent),
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: AnnotationObjectInfo, useFactory: () => annotationObjectInfo },
          { provide: ToolsService, useFactory: () => toolsServiceStub },
          { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
          { provide: StateService, useFactory: () => stateServiceStub },
          { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
          { provide: HotkeysService, useFactory: () => ({ add: () => {} }) },
          { provide: MEPCanvas, useFactory: () => MEPCanvasStub },
          { provide: DrawingsDataAccessConfig, useFactory: () => mockDrawingConfig },
          { provide: ContentSearchService, useFactory: () => contentSearchServiceStub },
          { provide: EstimateTakeoffConfig, useFactory: () => mockEstimateTakeoffConfig },
          { provide: GraphicalTakeoffFacade, useFactory: () => mockGraphicalTakeoffFacade },
          { provide: LicenseFacade, useFactory: () => mockLicenseFacade },
          { provide: LoggerService, useValue: {} },
          { provide: LoggerConfig, useValue: {} },
          { provide: LogsFacade, useValue: {} },
          { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
        ],
      }).compileComponents();
    })
  );

  describe('created with defaults', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should set annotationGroups to the groups in state', () => {
      expect(component.annotationGroups).toEqual([<any>{ id: '2343' }]);
    });

    describe('showFavoritesTakeoff$', () => { 
      [
        { hasFeature: true, isCH: false, expected: true },
        { hasFeature: true, isCH: true, expected: false },
        { hasFeature: false, isCH: true, expected: false },
        { hasFeature: false, isCH: false, expected: false }
      ]
      .forEach( ( { hasFeature, isCH, expected } ) => {
        it(`should be ${expected} when featureFavoriteListMgmt$ is ${hasFeature} and isSwissRegion$ is ${isCH}`, () => {
          const stateServiceStub = <StateService>TestBed.inject(StateService);
          stateServiceStub.featureFavoriteListMgmt$ = of(hasFeature);
          stateServiceStub.isSwissRegion$ = of(isCH);
      
          const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
          const component = fixture.componentInstance;
          fixture.detectChanges();
      
          component.showFavoritesTakeoff$.subscribe(val => expect(val).toBe(expected));
        })
      })
    });

    it('should set measureType and call updateSelectedLineItemMeasureType on the state Service when onMeasureTypeChanged is called', () => {
      const stateService = TestBed.inject(StateService);
      component.measureType = null;

      spyOn(stateService, 'updateSelectedLineItemMeasureType');
      component.onMeasureTypeChanged('test');

      expect(component.measureType).toBe('test');
      expect(stateService.updateSelectedLineItemMeasureType).toHaveBeenCalled();
    });

    it('should call onTakeOffToolbarAuditTrail on ngOnInit IF scale is set', () => {
      const onTakeOffToolbarAuditTrailSpy = spyOn(component, 'onTakeOffToolbarAuditTrail');
      component.isScaleSet = true;
      component.ngOnInit();

      expect(onTakeOffToolbarAuditTrailSpy).toHaveBeenCalled();
    });

    it('should NOT call onTakeOffToolbarAuditTrail on ngOnInit IF scale is NOT set', () => {
      const onTakeOffToolbarAuditTrailSpy = spyOn(component, 'onTakeOffToolbarAuditTrail');
      component.isScaleSet = false;
      component.ngOnInit();

      expect(onTakeOffToolbarAuditTrailSpy).not.toHaveBeenCalled();
    });

    it('should set activeBottomPanel to search on onTakeOffToolbarSearch call and set addCustomItemSliderOpen to false', () => {
      component.activeBottomPanel = null;
      component.addCustomItemSliderOpen = true;
      spyOn(component, 'initializeContentSearch');

      component.onTakeOffToolbarSearch();

      expect(component.activeBottomPanel).toBe('search');
      expect(component.addCustomItemSliderOpen).toBe(false);
      expect(component.initializeContentSearch).toHaveBeenCalled();
    });

    it('should set activeBottomPanel to favoritesTakeoff on onTakeOffToolbarFavoritesTakeoff call, set addCustomItemSliderOpen to false, and close wbs slider', () => {
      component.activeBottomPanel = null;
      component.addCustomItemSliderOpen = true;
      spyOn(component, 'toggleManageWbsSlider');
      spyOn(component, 'initializeContentSearch');

      component.onTakeOffToolbarFavoritesTakeoff();

      expect(component.activeBottomPanel).toBe('favoritesTakeoff');
      expect(component.addCustomItemSliderOpen).toBe(false);
      expect(component.toggleManageWbsSlider).toHaveBeenCalledWith(false);
      expect(component.initializeContentSearch).toHaveBeenCalled();
    });

    it(`onTakeOffToolbarAddCustomItem should do the following:
          set activeBottomPanel to addCustomItem
          call and set addCustomItemSliderOpen to true
          call toggleAddTakeoffItemSlider setting the value to false
          set customItemQuantity to 0
          set isActiveTakeoff to false`, () => {
      component.activeBottomPanel = null;
      component.addCustomItemSliderOpen = false;
      component.isActiveTakeoff = true;
      component.customItemQuantity = 56;
      const stateService = TestBed.inject(StateService);

      spyOn(stateService, 'toggleAddTakeoffItemSlider');

      component.onTakeOffToolbarAddCustomItem();

      expect(component.activeBottomPanel).toBe('addCustomItem');
      expect(component.addCustomItemSliderOpen).toBe(true);
      expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(false);
      expect(component.isActiveTakeoff).toBe(false);
      expect(component.customItemQuantity).toBe(0);
    });

    it('should set activeBottomPanel to auditTrail on onTakeOffToolbarAuditTrail call and set addCustomItemSliderOpen to false', () => {
      component.activeBottomPanel = null;
      component.addCustomItemSliderOpen = true;

      component.onTakeOffToolbarAuditTrail();

      expect(component.activeBottomPanel).toBe('auditTrail');
      expect(component.addCustomItemSliderOpen).toBe(false);
    });

    it('should set isBottomPanelOpen to true on setActiveBottomPanel call', () => {
      component.isBottomPanelOpen = false;

      component.setActiveBottomPanel('test');

      expect(component.isBottomPanelOpen).toBe(true);
    });

    it('should set isBottomPanelOpen to true and activeBottomPanel to the panel argument if the bottom panel is open and the activepanel is not the panel argument call', () => {
      component.isBottomPanelOpen = true;
      component.activeBottomPanel = 'test';
      component.setActiveBottomPanel('not test');

      expect(component.isBottomPanelOpen).toBe(true);
      expect(component.activeBottomPanel).toBe('not test');
    });

    it('should set isBottomPanelOpen to false on second onTakeOffToolbarSearch call', () => {
      component.activeBottomPanel = null;

      component.onTakeOffToolbarSearch();
      fixture.detectChanges();
      component.onTakeOffToolbarSearch();

      expect(component.isBottomPanelOpen).toBe(false);
    });

    it('should set activeBottomPanel to null on second onTakeOffToolbarSearch call', () => {
      component.activeBottomPanel = null;

      component.onTakeOffToolbarSearch();
      fixture.detectChanges();
      component.onTakeOffToolbarSearch();

      expect(component.activeBottomPanel).toBe(null);
    });

    it('should set isBottomPanelOpen to false on closeActiveBottomPanel call', () => {
      component.toolbar = <any>{
        resetActiveElement() {},
      };

      component.isBottomPanelOpen = true;

      component.closeActiveBottomPanel();

      expect(component.isBottomPanelOpen).toBe(false);
    });

    it('should call toolbar.resetActiveElement on closeActiveBottomPanel call', () => {
      component.toolbar = <any>{
        resetActiveElement() {},
      };
      const toolbarSpy = spyOn(component.toolbar, 'resetActiveElement');

      component.closeActiveBottomPanel();

      expect(toolbarSpy).toHaveBeenCalled();
    });

    it('should set the selected estimate id on ngOnInit', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('Estimate123');
      component.selectedEstimateId = null;
      component.ngOnInit();
      fixture.detectChanges();
      expect(component.selectedEstimateId).toEqual('Estimate123');
    });

    it('should set activeAnnotations with data from drawingAnnotations$ on ngOnInit', () => {
      const stateService = TestBed.inject(StateService);

      component.ngOnInit();
      fixture.detectChanges();

      stateService.drawingAnnotations$ = of([{ key1: 'value1' }]);
      component.ngOnInit();

      fixture.detectChanges();
      expect(component.activeAnnotations[0].key1).toBe('value1');
    });

    it('should set the User Id on ngOnInit', () => {
      const stateService = TestBed.inject(StateService);
      stateService.userId$ = of('booya');
      component.selectedEstimateId = null;
      component.ngOnInit();
      fixture.detectChanges();
      expect(component.userId).toEqual('booya');
    });

    it('should stream the active canvas command on ngOnInit', () => {
      const stateService = TestBed.inject(StateService);
      const dummyCanvasCommand = <CanvasCommand>{ id: 'test-command-id', commandArgs: {}, executeImmediately: true };
      stateService.activeCommand$ = of(dummyCanvasCommand);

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

    it('currentLineItemQuantity$ from state service should set the quantity field on the estimate line item and the customItemQuantity', () => {
      const stateService = TestBed.inject(StateService);
      stateService.updateSelectedLineItemQuantity = jasmine.createSpy('updateSelectedLineItemQuantity');

      component.estimateLineItem = <EstimateLineItem>{ quantity: 0 };
      component.currentLineItemQuantity$ = of(3);
      component.customItemQuantity = 0;

      component.ngOnInit();
      fixture.detectChanges();

      expect(stateService.updateSelectedLineItemQuantity).toHaveBeenCalledWith(3);
      expect(component.customItemQuantity).toBe(3);
    });

    it('currentLineItemQuantity$ from state service should set the quantity field on the new custom item object when the takeoff mode is new custom item', () => {
      component.newCustomItem = <any>{ quantity: 0 };
      component.takeoffMode = TakeoffMode.NewCustomItem;
      component.currentLineItemQuantity$ = of(3);

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.newCustomItem.quantity).toEqual(3);
    });

    it('should set the top position and height of add takeoff item slider panel', () => {
      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);

      expect(takeoffAddItemComponent.panelHeight).toEqual('calc(100% - 48px)');
      expect(takeoffAddItemComponent.panelTopPosition).toEqual('48px');
    });

    it('should call clearSession on drawingUploadFailed when http status is 401', () => {
      const stateService = TestBed.inject(StateService);
      const clearSessionSpy = spyOn(stateService, 'clearSession').and.callThrough();
      component.onDrawingUploadFailed(<any>{ httpStatus: 401 });
      fixture.detectChanges();
      expect(clearSessionSpy).toHaveBeenCalled();
    });

    it('should call convertDrawing on drawingUploadComplete', () => {
      const stateService = TestBed.inject(StateService);
      const convertDrawingSpy = spyOn(stateService, 'convertDrawing').and.callThrough();
      component.onDrawingUploadComplete(<any>{ response: { convertId: '123' }, file: { name: 'test-file' } });
      fixture.detectChanges();
      expect(convertDrawingSpy).toHaveBeenCalled();
    });

    describe('onDeleteTakeoffDialogHidden', () => {
      it('should set isDeleteTakeoffDialogVisible to false', () => {
        component.isDeleteTakeoffDialogVisible = true;
        component.onDeleteTakeoffDialogHidden();
        expect(component.isDeleteTakeoffDialogVisible).toBe(false);
      });
    });

    describe('deleteTakeoff', () => {
      it('should set isDeleteTakeoffDialogVisible to false, takeoffIdToDelete to null and to call deleteTakeOff on the graphicalTakeoffFacade if estimateLIneItem is not null', () => {
        const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
        component.isDeleteTakeoffDialogVisible = true;
        component.takeoffIdToDelete = '123456';
        spyOn(graphicalTakeoffFacade, 'deleteTakeoff');

        component.deleteTakeoff('123456', null);

        expect(component.isDeleteTakeoffDialogVisible).toBe(false);
        expect(component.takeoffIdToDelete).toBe(null);
        expect(graphicalTakeoffFacade.deleteTakeoff).toHaveBeenCalledWith('123456', null);
      });

      it('should not set isDeleteTakeoffDialogVisible to false, takeoffIdToDelete to null and not call deleteTakeOff on the stateservice if estimateLIneItem is null', () => {
        const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
        component.isDeleteTakeoffDialogVisible = true;
        component.takeoffIdToDelete = '123456';
        spyOn(graphicalTakeoffFacade, 'deleteTakeoff');

        component.deleteTakeoff(null, null);

        expect(component.isDeleteTakeoffDialogVisible).toBe(true);
        expect(component.takeoffIdToDelete).toBe('123456');
        expect(graphicalTakeoffFacade.deleteTakeoff).not.toHaveBeenCalled();
      });
    });

    describe('delete button clicked', () => {
      it('should call deleteTakeoff with the estimateLIneItemId when delete is clicked', () => {
        component.takeoffIdToDelete = '123456';
        const buttonElement = fixture.debugElement.query(By.css('#deleteTakeoffItemDialog'));

        spyOn(component, 'deleteTakeoff').and.returnValue();

        buttonElement.triggerEventHandler('click', null);
        fixture.detectChanges();

        fixture.whenStable().then(() => {
          expect(component.deleteTakeoff).toBeTruthy();
        });
      });
    });

    describe('canvas toolbar', () => {
      it('setActiveCommand should call addCanvasCommand() on the GraphicalTakeoffStateServiceInterface', () => {
        const stateService = TestBed.inject(StateService);
        const addCanvasCommandSpy = spyOn(stateService, 'addCanvasCommand');

        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;

        component.setActiveCommand(<any>{});
        expect(addCanvasCommandSpy).toHaveBeenCalled();
      });

      it('setActiveCommand should set the activeCommand if executeImmediately', () => {
        const stateService = TestBed.inject(StateService);
        const addCanvasCommandSpy = spyOn(stateService, 'addCanvasCommand');
        const command = <any>{ executeImmediately: true };

        component.setActiveCommand(command);
        expect(addCanvasCommandSpy).not.toHaveBeenCalled();
        expect(component.activeCommand).toEqual(command);
      });

      it('setActiveCommand should do anything if command is null', () => {
        const stateService = TestBed.inject(StateService);
        const addCanvasCommandSpy = spyOn(stateService, 'addCanvasCommand');
        const oldActiveCommand = <any>{ executeImmediately: true };
        component.activeCommand = oldActiveCommand;

        component.setActiveCommand(null);
        expect(addCanvasCommandSpy).not.toHaveBeenCalled();
        expect(component.activeCommand).toEqual(oldActiveCommand); //nothings changed
      });

      it('onScaleChanged() calls updateAnnotationsAndEstimateItemsForScaleChange()', () => {
        const updateAnnotationsAndEstimateItemsForScaleChangeSpy = spyOn(
          component,
          'updateAnnotationsAndEstimateItemsForScaleChange'
        );

        const mockDrawingId = '1234';
        const mockScale = <any>{ previousScale: { id: 'test-scale-1' }, newScale: { id: 'test-scale-2' } };

        component.activeDrawing = <any>{ id: mockDrawingId };
        component.onScaleChanged(mockScale);
        expect(updateAnnotationsAndEstimateItemsForScaleChangeSpy).toHaveBeenCalledWith(
          { id: 'test-scale-1' },
          { id: 'test-scale-2' },
          mockDrawingId
        );
      });

      it('onScaleChanged() when no drawing set calls updateAnnotationsAndEstimateItemsForScaleChange() with drawing id undefined', () => {
        const updateAnnotationsAndEstimateItemsForScaleChangeSpy = spyOn(
          component,
          'updateAnnotationsAndEstimateItemsForScaleChange'
        );

        const mockDrawingId = '1234';
        const mockScale = <any>{ previousScale: { id: 'test-scale-1' }, newScale: { id: 'test-scale-2' } };

        component.activeDrawing = null;
        component.onScaleChanged(mockScale);
        expect(updateAnnotationsAndEstimateItemsForScaleChangeSpy).toHaveBeenCalledWith(
          { id: 'test-scale-1' },
          { id: 'test-scale-2' },
          undefined
        );
      });

      it('updateAnnotationsAndEstimateItemsForScaleChange() calculates the scale multiplier and calls updateAnnotationsAndEstimateItemsForScaleChange() on the state service when there are active annotations', () => {
        const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
        const updateScaleSpy = spyOn(graphicalTakeoffFacade, 'updateScale');
        const mockActiveAnnotations = {
          objects: [
            {
              id: '9999',
              type: 'circle',
              version: 1,
              visible: true,
              width: 2,
              workspaceId: '',
            },
          ],
        };
        const mockDrawingId = '1234';
        const mockScale = <any>{ previousScale: { id: 'test-scale-1' }, newScale: { id: 'test-scale-2' } };

        spyOn(component, 'calculateScaleMultiplierRatio').and.returnValue(0.5);
        component.activeAnnotations = mockActiveAnnotations;
        component.activeDrawing = <any>{ id: mockDrawingId };
        component.onScaleChanged(mockScale);
        expect(updateScaleSpy).toHaveBeenCalledWith(mockDrawingId, 0.5);
      });

      it('calculateScaleMultiplierRatio should get the scale multipliers and return the ratio', () => {
        //returns '1' when getScaleMultiplier is called the first time, and returns '2' when called the second time.
        spyOn(component, 'getScaleMultiplier').and.returnValues(1, 2);
        const scaleMultiplier = component.calculateScaleMultiplierRatio({} as Scale, {} as Scale);

        //1 divided by 2 = 0.5
        expect(scaleMultiplier).toEqual(0.5);
      });

      it('getScaleMultiplier should return the scale multiplier for non-metric', () => {
        const mockScale = {
          id: 'test-scale-1',
          drawingLength: 1000,
          screenLength: 500,
        };
        const result = component.getScaleMultiplier(mockScale);

        expect(result).toEqual(1000 / 500 / 96);
      });

      it('getScaleMultiplier should return null if scale is falsy', () => {
        const result = component.getScaleMultiplier(null);

        expect(result).toEqual(null);
      });

      it('getScaleMultiplier should return the scale multiplier for metric', () => {
        const mockScale = {
          id: 'test-scale-1',
          drawingLength: 1000,
          screenLength: 500,
          drawingUoM: <any>{
            isMetric: true,
          },
        };
        const result = component.getScaleMultiplier(mockScale);

        expect(result).toEqual((1000 / 500 / 96) * 2.54);
      });

      it('onRotationChanged sets the current rotation', () => {
        component.currentRotation = -1;
        component.activeDrawing.rotation = 3;
        component.onRotationChangedEvent(3);
        expect(component.currentRotation).toEqual(component.activeDrawing.rotation);
      });
    });

    describe('onHandleOnCanvasDrawingChanged', () => {
      it('should call onHandleOnCanvasDrawingChanged when isDigitalDrawing is true', () => {
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'toggleAddTakeoffItemSlider');

        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        const canvasDrawingChanged = { drawingId: 'selectedDrawingId_1234', isScaleSet: true, isDigitalDrawing: true };
        component.onHandleOnCanvasDrawingChanged(canvasDrawingChanged);

        expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(false);
      });

      it('should call onHandleOnCanvasDrawingChanged when isDigitalDrawing is false', () => {
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'toggleAddTakeoffItemSlider');

        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        const canvasDrawingChanged = { drawingId: 'selectedDrawingId_1234', isScaleSet: true, isDigitalDrawing: false };
        component.onHandleOnCanvasDrawingChanged(canvasDrawingChanged);

        expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(false);
      });
    });

    describe('onNotifyUser', () => {
      it('should return immediately if event is null', () => {
        const clearSpy = spyOn(component, 'clearActiveCommand');
        component.onNotifyUser(null);

        expect(clearSpy).not.toHaveBeenCalled();
      });

      it('should set calculatedScale and call clearActiveCommand with the commandId if called with presentCalibratedScaleCallBack', () => {
        const calculatedScale = 'calculatedScale';
        const activeCommandId = 'activeCommandId';
        const event = {
          name: CANVAS_CALLBACK.presentCalibratedScaleCallBack,
          data: { calculatedScale: calculatedScale },
        };
        const clearSpy = spyOn(component, 'clearActiveCommand');
        component.activeCommandId = activeCommandId;

        component.onNotifyUser(event);
        fixture.detectChanges();

        expect(component.calculatedScale).toEqual(calculatedScale);
        expect(clearSpy).toHaveBeenCalledWith(activeCommandId);
      });

      it('should call clearActiveCommand with the commandId if called with calibrationCompleteCallBack', () => {
        const activeCommandId = 'activeCommandId';
        const event = { name: CANVAS_CALLBACK.calibrationCompleteCallBack };
        const clearSpy = spyOn(component, 'clearActiveCommand');
        component.activeCommandId = activeCommandId;

        component.onNotifyUser(event);
        fixture.detectChanges();

        expect(clearSpy).toHaveBeenCalledWith(activeCommandId);
      });

      it('should set calculatedScale and NOT call clearActiveCommand with the commandId if called with presentCalibratedScaleCallBack and activeCommandId is null', () => {
        const calculatedScale = 'calculatedScale';
        const activeCommandId = null;
        const event = {
          name: CANVAS_CALLBACK.presentCalibratedScaleCallBack,
          data: { calculatedScale: calculatedScale },
        };
        const clearSpy = spyOn(component, 'clearActiveCommand');
        component.activeCommandId = activeCommandId;

        component.onNotifyUser(event);
        fixture.detectChanges();

        expect(component.calculatedScale).toEqual(calculatedScale);
        expect(clearSpy).not.toHaveBeenCalled();
      });

      it('should NOT call clearActiveCommand with the commandId if called with calibrationCompleteCallBack and activeCommandId is null', () => {
        const activeCommandId = null;
        const event = { name: CANVAS_CALLBACK.calibrationCompleteCallBack };
        const clearSpy = spyOn(component, 'clearActiveCommand');
        component.activeCommandId = activeCommandId;

        component.onNotifyUser(event);
        fixture.detectChanges();

        expect(clearSpy).not.toHaveBeenCalled();
      });

      it('should update the count and call updateCurrentAnnotationGroup method on the stateService with all raw shape data', () => {
        const stateService = TestBed.inject(StateService);
        const updateCurrentAnnotationGroupSpy = spyOn(stateService, 'updateCurrentAnnotationGroup');

        const dummyRawShapes: Annotation[] = [<Annotation>{ type: 'circle' }, <Annotation>{ type: 'circle' }];

        const dummyEvent = { name: CANVAS_CALLBACK.getCurrentRunCallBack, data: { currentRun: [...dummyRawShapes] } };

        const extractRawShapeSpy = spyOn(component, 'extractRawShapes');

        component.activeCommand = <CanvasCommand>{
          commandArgs: {},
        };

        component.onNotifyUser(dummyEvent);
        fixture.detectChanges();

        expect(extractRawShapeSpy).toHaveBeenCalled();
        expect(updateCurrentAnnotationGroupSpy).toHaveBeenCalled();
      });

      it('should NOT update the count and call updateCurrentAnnotationGroup method on the stateService when the activeCommand is null', () => {
        const stateService = TestBed.inject(StateService);
        const updateCurrentAnnotationGroupSpy = spyOn(stateService, 'updateCurrentAnnotationGroup');

        const dummyRawShapes: Annotation[] = [<Annotation>{ type: 'circle' }, <Annotation>{ type: 'circle' }];

        const dummyEvent = { name: CANVAS_CALLBACK.getCurrentRunCallBack, data: { currentRun: [...dummyRawShapes] } };

        const extractRawShapeSpy = spyOn(component, 'extractRawShapes');

        component.activeCommand = null;

        component.onNotifyUser(dummyEvent);
        fixture.detectChanges();

        expect(extractRawShapeSpy).not.toHaveBeenCalled();
        expect(updateCurrentAnnotationGroupSpy).not.toHaveBeenCalled();
      });

      it('should call EndRun when called with endRunCallBack', () => {
        const stateService = TestBed.inject(StateService);
        spyOn(component, 'endRun');
        const event = { name: CANVAS_CALLBACK.endRunCallBack, data: { takeoffId: null, groupId: 'groupId_234' } };

        component.onNotifyUser(event);
        fixture.detectChanges();

        expect(component.endRun).toHaveBeenCalled();
      });
      it('should set takeoffIdToDelete to the takeoffId of the object passed in and set isDeleteTakeoffDialogVisible to true when called with deleteAnnotationCallBack', () => {
        const event = { name: CANVAS_CALLBACK.deleteAnnotationCallBack, data: { takeoffId: '123456' } };
        component.takeoffIdToDelete = null;
        component.isDeleteTakeoffDialogVisible = false;

        component.onNotifyUser(event);
        fixture.detectChanges();

        expect(component.takeoffIdToDelete).toBe('123456');
        expect(component.isDeleteTakeoffDialogVisible).toBe(true);
      });

      it('should call deleteAnnotationGroupById on the stateservice passing in the groupId if takeoffId of the object passed in is null when called with deleteAnnotationCallBack', () => {
        const stateService = TestBed.inject(StateService);
        const deleteAnnotationGroupByIdSpy = spyOn(stateService, 'deleteAnnotationGroupById');
        const event = {
          name: CANVAS_CALLBACK.deleteAnnotationCallBack,
          data: { takeoffId: null, groupId: 'groupId_234' },
        };

        component.takeoffIdToDelete = null;
        component.onNotifyUser(event);
        fixture.detectChanges();

        expect(component.takeoffIdToDelete).toBe(null);
        expect(stateService.deleteAnnotationGroupById).toHaveBeenCalledWith('groupId_234');
      });
    });

    describe('onShowing event', () => {
      it('should set the cancel property to the opposite of the showMenu input', () => {
        component.isActiveTakeoff = false;
        const eventMock = {
          cancel: false,
        };
        const dxContextMenuComponent: DxContextMenuDoubleComponent = fixture.debugElement.query(
          By.directive(DxContextMenuDoubleComponent)
        ).componentInstance;

        dxContextMenuComponent.onShowing.emit(eventMock);
        fixture.detectChanges();

        expect(eventMock.cancel).toBe(true);
      });
    });

    describe('onItemClick event', () => {
      it('should call processCommandRequest passing in the canvascommandrequest', () => {
        const eventMock = <any>{
          itemData: {
            command: COMMAND.cancelRun,
          },
        };

        const processCommandRequestSpy = spyOn(component, 'processCommandRequest');
        const dxContextMenuComponent: DxContextMenuDoubleComponent = fixture.debugElement.query(
          By.directive(DxContextMenuDoubleComponent)
        ).componentInstance;

        dxContextMenuComponent.onItemClick.emit(eventMock);
        fixture.detectChanges();

        expect(processCommandRequestSpy).toHaveBeenCalledWith(eventMock.itemData.command);
      });
    });

    describe('RemoveRowFromAuditTrail event', () => {
      it('should call deleteTakeOff passing in the estimate line item id and description', () => {
        const eventMock = <any>{
          id: '123456',
          itemDescription: 'Test description',
        };

        const deleteTakeoffSpy = spyOn(component, 'deleteTakeoff');
        const takeoffPanelComponent: TakeoffBottomPanelComponent = fixture.debugElement.query(
          By.directive(TakeoffBottomPanelComponent)
        ).componentInstance;

        takeoffPanelComponent.removeRowFromAuditTrail.emit(eventMock);
        fixture.detectChanges();

        expect(deleteTakeoffSpy).toHaveBeenCalledWith('123456', 'Test description');
      });
    });

    describe('endRun', () => {
      it('should call takeoffAddCustomItem.itemQuantity.onFormSubmit() when takeoff mode is new custom item', () => {
        component.takeoffBottomPanel.graphicalTakeoffCustomItemsOverview = mockGraphicalTakeoffCustomItemsOverview;
        const submitSpy = spyOn(
          component.takeoffBottomPanel.graphicalTakeoffCustomItemsOverview.takeoffAddCustomItem.itemQuantity,
          'onFormSubmit'
        );
        component.takeoffMode = TakeoffMode.NewCustomItem;

        component.processCommandRequest(COMMAND.endRun);

        expect(submitSpy).toHaveBeenCalled();
      });

      it('should call takeoffAddItemComponent.itemQuantity.onFormSubmit() when takeoff mode is existing custom item', () => {
        component.takeoffAddItemComponent = <any>{ itemQuantity: { onFormSubmit: () => {} } };
        const submitSpy = spyOn(component.takeoffAddItemComponent.itemQuantity, 'onFormSubmit');
        component.takeoffMode = TakeoffMode.ExistingCustomItem;

        component.processCommandRequest(COMMAND.endRun);

        expect(submitSpy).toHaveBeenCalled();
      });

      it('should call takeoffAddItemComponent.itemQuantity.onFormSubmit() when takeoff mode is content search', () => {
        component.takeoffAddItemComponent = <any>{ itemQuantity: { onFormSubmit: () => {} } };
        const submitSpy = spyOn(component.takeoffAddItemComponent.itemQuantity, 'onFormSubmit');
        component.takeoffMode = TakeoffMode.ContentSearch;

        component.processCommandRequest(COMMAND.endRun);

        expect(submitSpy).toHaveBeenCalled();
      });
    });

    describe('processCommandRequest', () => {
      it('should call this.onCancelForm() and takeoffAddCustomItem.itemQuantity.cancelForm() when command is cancelRun and takeoff mode is new custom item', () => {
        component.takeoffBottomPanel.graphicalTakeoffCustomItemsOverview = mockGraphicalTakeoffCustomItemsOverview;
        const clearItemSpy = spyOn(
          component.takeoffBottomPanel.graphicalTakeoffCustomItemsOverview.takeoffAddCustomItem.itemQuantity,
          'cancelForm'
        );
        component.takeoffMode = TakeoffMode.NewCustomItem;

        component.processCommandRequest(COMMAND.cancelRun);

        expect(clearItemSpy).toHaveBeenCalled();
      });

      using
        .cases(TakeoffMode.ExistingCustomItem, TakeoffMode.ContentSearch)
        .it(
          'should call takeoffAddItemComponent.itemQuantity.cancelForm() when command is cancelRun and takeoff mode is NOT new custom item',
          (takeoffMode) => {
            component.takeoffAddItemComponent = <any>{ itemQuantity: { cancelForm: () => {} } };
            const cancelSpy = spyOn(component.takeoffAddItemComponent.itemQuantity, 'cancelForm');
            component.takeoffMode = takeoffMode;

            component.processCommandRequest(COMMAND.cancelRun);

            expect(cancelSpy).toHaveBeenCalled();
          }
        );

      it('should call EndRun when command is endRun', () => {
        const stateService = TestBed.inject(StateService);
        spyOn(component, 'endRun');

        component.processCommandRequest(COMMAND.endRun);
        fixture.detectChanges();

        expect(component.endRun).toHaveBeenCalled();
      });
    });

    describe('clearActiveCommand', () => {
      it('should set activeCommandId and activeCommand to null', () => {
        component.activeCommandId = 'test';
        component.activeCommand = {} as CanvasCommand;

        component.clearActiveCommand(null);

        expect(component.activeCommandId).toBeNull();
        expect(component.activeCommand).toBeNull();
      });
    });

    describe('Calibration', () => {
      beforeEach(() => {
        const canvasElement = document.createElement('canvas');
        canvasElement.classList.add('upper-canvas');
        document.getElementsByClassName = jasmine.createSpy('HTML Element').and.returnValue([canvasElement]);
      });

      it('onCalibrateClicked sets isCalibratePaneVisible to true', () => {
        component.isCalibratePaneVisible = false;
        component.onCalibrateClicked(null);
        expect(component.isCalibratePaneVisible).toBeTruthy();
      });

      it('onCalibrateComplete sets isCalibratePaneVisible to false', () => {
        component.isCalibratePaneVisible = true;
        component.onCalibrateComplete();
        expect(component.isCalibratePaneVisible).toBeFalsy();
      });

      it('should call setCalibrationDisabled', () => {
        component.isCalibrationSet = false;
        component.setCalibrationDisabled();
        component.onCancelCalibrateScaleEvent();
        expect(component.isCalibrationSet).toBe(false);
      });

      it('isMetric is true if the scales$ unit of measure is metric', () => {
        component.isMetric = false;
        const scaleMock = of([{ drawingUoM: { isMetric: true } }] as Scale[]);
        component.scales$ = scaleMock;
        component.ngOnInit();
        expect(component.isMetric).toBeTruthy();
      });

      it('isMetric is false if the scales$ unit of measure is not metric', () => {
        component.isMetric = false;
        const scaleMock = of([{ drawingUoM: { isMetric: false } }] as Scale[]);
        component.scales$ = scaleMock;
        component.ngOnInit();
        expect(component.isMetric).toBeFalsy();
      });

      it('isMetric is false if the scales$ does not have a 0th element', () => {
        component.isMetric = false;
        const scaleMock = of([] as Scale[]);
        component.scales$ = scaleMock;
        component.ngOnInit();
        expect(component.isMetric).toBeFalsy();
      });

      it('isMetric is false if the scales$ is null', () => {
        component.isMetric = false;
        component.ngOnInit();
        expect(component.isMetric).toBeFalsy();
      });

      describe('canvasClickHandler', () => {
        it('should set isCalibrateCanvasClicked to true if it is false', () => {
          component.isCalibrateCanvasClicked = false;

          component.canvasClickHandler();

          expect(component.isCalibrateCanvasClicked).toBeTruthy();
        });

        it('should set isCalibrationSet to true if it is false and isCalibrateCanvasClicked is true', () => {
          component.isCalibrateCanvasClicked = true;
          component.isCalibrationSet = false;
          const inputElement = document.createElement('input');
          inputElement.id = 'paneInput';
          document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(inputElement);
          spyOn(inputElement, 'focus');

          component.canvasClickHandler();

          expect(component.isCalibrationSet).toBeTruthy();
        });

        it('should call inputElement.focus if isCalibrateCanvasClicked is true', fakeAsync(() => {
          component.isCalibrateCanvasClicked = true;
          const inputElement = document.createElement('input');
          inputElement.id = 'paneInput';
          document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(inputElement);
          const focusSpy = spyOn(inputElement, 'focus');

          component.canvasClickHandler();
          tick(5);
          fixture.detectChanges();

          expect(focusSpy).toHaveBeenCalled();
        }));
      });

      describe('onCalibrateInputChanged', () => {
        it('should set knownLength.value from the passed event', () => {
          const event = 4;
          component.knownLength.value = null;
          spyOn(component, 'onCalibrateKnownLengthChangedEvent');

          component.onCalibrateInputChanged(event);

          expect(component.knownLength.value).toEqual(4);
        });

        it('should call onCalibrateKnownLengthChangedEvent with knownLength', () => {
          const event = 4;
          component.knownLength.value = null;
          const calibrateSpy = spyOn(component, 'onCalibrateKnownLengthChangedEvent');

          component.onCalibrateInputChanged(event);

          expect(calibrateSpy).toHaveBeenCalledWith(component.knownLength);
        });
      });

      describe('onCalibrateKnownLengthChangedEvent', () => {
        it('should call setActiveCommand', () => {
          const commandSpy = spyOn(component, 'setActiveCommand');

          component.onCalibrateKnownLengthChangedEvent('test');

          expect(commandSpy).toHaveBeenCalled();
        });
      });

      describe('onCalibrateComplete', () => {
        it('should call saveCalibratedDrawingScale, editDrawingScale and updateAnnotationsAndEstimateItemsForScaleChange from stateService with metric scale', () => {
          const stateService = TestBed.inject(StateService);

          component.activeDrawing = {
            id: 'activeDrawingId',
            scaleId: 'originalScaleId',
          };

          component.calculatedScale = {
            id: 'newScaleId',
            drawingId: 'drawingId',
            drawingUoM: {
              isMetric: true,
            },
            screenLength: '10',
            drawingLength: '1',
          };

          spyOn(stateService, 'saveCalibratedDrawingScale');
          spyOn(stateService, 'editDrawingScale');
          spyOn(component, 'updateAnnotationsAndEstimateItemsForScaleChange');
          spyOn(component, 'onCancelCalibrateScaleEvent');

          component.onCalibrateComplete();

          expect(stateService.saveCalibratedDrawingScale).toHaveBeenCalledWith(
            jasmine.objectContaining({
              name: '10.00cm = 1.00m',
            })
          );
          expect(stateService.editDrawingScale).toHaveBeenCalled();
          expect(component.updateAnnotationsAndEstimateItemsForScaleChange).toHaveBeenCalled();
          expect(component.onCancelCalibrateScaleEvent).toHaveBeenCalled();
        });

        it('should call saveCalibratedDrawingScale and editDrawingScale from stateService with imperial scale', () => {
          const stateService = TestBed.inject(StateService);

          component.activeDrawing = {
            id: 'activeDrawingId',
            scaleId: 'originalScaleId',
          };

          component.calculatedScale = {
            id: 'newScaleId',
            drawingId: 'drawingId',
            drawingUoM: {
              isMetric: false,
            },
            screenLength: '10',
            drawingLength: '1',
          };

          spyOn(stateService, 'saveCalibratedDrawingScale');
          spyOn(stateService, 'editDrawingScale');
          spyOn(component, 'onCancelCalibrateScaleEvent');

          component.onCalibrateComplete();

          expect(stateService.saveCalibratedDrawingScale).toHaveBeenCalledWith(
            jasmine.objectContaining({
              name: '10.00" = 1\'',
            })
          );
          expect(stateService.editDrawingScale).toHaveBeenCalled();
          expect(component.onCancelCalibrateScaleEvent).toHaveBeenCalled();
        });

        it('isCalibratePaneVisible should be set to false', () => {
          component.isCalibratePaneVisible = true;

          component.onCalibrateComplete();

          expect(component.isCalibratePaneVisible).toBeFalsy();
        });
      });
    });

    describe('toggleCanvasRefresh()', () => {
      it('ngOnInit should call stateService.toggleCanvasRefresh() to ensure old "normal" canvas refresh behavior is enabled as a default', () => {
        const stateService = TestBed.inject(StateService);
        const enableSpy = spyOn(stateService, 'toggleCanvasRefresh');

        component.ngOnInit();

        expect(enableSpy).toHaveBeenCalled();
      });

      it('onEnableCanvasRefresh should call stateService.toggleCanvasRefresh() to (re)enable old "normal" canvas refresh behavior', () => {
        const stateService = TestBed.inject(StateService);
        const enableSpy = spyOn(stateService, 'toggleCanvasRefresh');

        component.onEnableCanvasRefresh();

        expect(enableSpy).toHaveBeenCalled();
      });
    });
  });

  describe('test defaults overwritten', () => {
    it('should set isNoDrawing to true, if selectedDrawing is not a digital drawing', () => {
      const stateService = TestBed.inject(StateService);

      const newDrawing = <any>{
        id: 'mockDrawingId2',
        name: 'No drawing',
        isDigitalDrawing: false,
      };

      stateService.selectedDrawing$ = of(newDrawing);

      // Now create component
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isNoDrawing = false;
      fixture.detectChanges();

      expect(component.isNoDrawing).toBe(false);
    });

    it('should set isNoDrawing to false, if selectedDrawing is a digital drawing', () => {
      const stateService = TestBed.inject(StateService);

      const newDrawing = <any>{
        id: 'mockDrawingId2',
        name: 'other Drawing',
        isDigitalDrawing: true,
      };

      stateService.selectedDrawing$ = of(newDrawing);

      // Now create component
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isNoDrawing = true;
      fixture.detectChanges();

      expect(component.isNoDrawing).toBe(true);
    });

    it('should NOT call clearActiveBottomPanel or set activeBottomPanel to null, when drawingsFacade emits new uploaded selectedDrawing$ with a scale set', () => {
      const stateService = TestBed.inject(StateService);

      const newDrawing = <any>{
        id: 'mockDrawingId2',
        name: 'MockSVGDrawing2',
        scaleId: 'asdfasdfasdfasdf',
        isDigitalDrawing: true,
      };

      stateService.selectedDrawing$ = of(newDrawing);

      // Now create component
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;

      component.activeBottomPanel = 'auditTrail';
      spyOn(component, 'closeActiveBottomPanel');

      fixture.detectChanges();

      expect(component.closeActiveBottomPanel).not.toHaveBeenCalled();

      expect(component.activeBottomPanel).toEqual('auditTrail');
    });

    it('should NOT call clearActiveBottomPanel or set activeBottomPanel to null, when drawingsFacade emits no drawing on selectedDrawing$', () => {
      const stateService = TestBed.inject(StateService);

      const newDrawing = <any>{
        id: 'mockDrawingId2',
        name: 'MockSVGDrawing2',
        scaleId: 'asdfasdfasdfasdf',
        isDigitalDrawing: false,
      };

      stateService.selectedDrawing$ = of(newDrawing);

      // Now create component
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;

      component.activeBottomPanel = 'auditTrail';
      spyOn(component, 'closeActiveBottomPanel');

      fixture.detectChanges();

      expect(component.closeActiveBottomPanel).not.toHaveBeenCalled();

      expect(component.activeBottomPanel).toEqual('auditTrail');
    });
  });

  describe('onselectedDrawingChanged', () => {
    it('should hide the takeoff item slider', () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'toggleAddTakeoffItemSlider');

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.onselectedDrawingChanged({ id: 'selectedDrawingId_1234' });

      expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(false);
    });
  });

  describe('isActiveTakeoff$', () => {
    it('should set isActiveTakeoff to true if currentAnnotation group has annotations', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      stateService.currentAnnotation$ = of(<any>{
        annotations: [{ id: 'test' }],
      });

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isActiveTakeoff = false;

      fixture.detectChanges();
      flush();

      expect(component.isActiveTakeoff).toBe(true);
    }));

    it('should set isActiveTakeoff to false if currentAnnotation group has no annotations', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      stateService.currentAnnotation$ = of(<any>{
        annotations: [],
      });

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isActiveTakeoff = true;

      fixture.detectChanges();
      flush();

      expect(component.isActiveTakeoff).toBe(false);
    }));

    it('should set isActiveTakeoff to false if currentAnnotation group is null', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      stateService.currentAnnotation$ = of(null);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isActiveTakeoff = true;

      fixture.detectChanges();
      flush();

      expect(component.isActiveTakeoff).toBe(false);
    }));

    it('should set isActiveTakeoff to false if currentAnnotation group annotations is null', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      stateService.currentAnnotation$ = of(<any>{
        annotations: null,
      });

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isActiveTakeoff = true;

      fixture.detectChanges();
      flush();

      expect(component.isActiveTakeoff).toBe(false);
    }));
  });

  describe('estimateLineItem form', () => {
    it('onCancelForm should call State Service and cancel current takeoff and re-open the bottom panel when takeoff mode is content search', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const stateService = TestBed.inject(StateService);

      spyOn(stateService, 'toggleAddTakeoffItemSlider');
      spyOn(stateService, 'clearSelectedLineItem');
      spyOn(stateService, 'cancelCurrentTakeoff');

      component.takeoffMode = TakeoffMode.ContentSearch;
      component.onCancelForm();
      fixture.detectChanges();

      expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalled();
      expect(stateService.clearSelectedLineItem).toHaveBeenCalled();
      expect(stateService.cancelCurrentTakeoff).toHaveBeenCalled();
      expect(component.isBottomPanelOpen).toEqual(true);
    });

    it('onCancelForm should call State Service and cancel current takeoff and emit deselectRow and set Takeoff mode back to newCustomItem when takeoff mode is existing custom item', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const stateService = TestBed.inject(StateService);

      spyOn(stateService, 'toggleAddTakeoffItemSlider');
      spyOn(stateService, 'clearSelectedLineItem');
      spyOn(stateService, 'cancelCurrentTakeoff');
      spyOn(component.shouldDeselectCustomItemRow, 'next');

      component.takeoffMode = TakeoffMode.ExistingCustomItem;
      component.onCancelForm();
      fixture.detectChanges();

      expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalled();
      expect(stateService.clearSelectedLineItem).toHaveBeenCalled();
      expect(stateService.cancelCurrentTakeoff).toHaveBeenCalled();
      expect(component.shouldDeselectCustomItemRow.next).toHaveBeenCalledWith(true);
      expect(component.takeoffMode.toString()).toBe(TakeoffMode.NewCustomItem.toString());
    });

    it('clearing the quantity field should reset the current annotation', fakeAsync(() => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'resetCurrentTakeoff');
      spyOn(stateService, 'createAnnotationGroup');

      component.activeDrawing = { id: 'test-drawing-id' };
      component.selectedEstimateId = 'test-estimate-id';
      component.estimateLineItem = <EstimateLineItem>{
        measureType: 'count',
        id: 'estimate-line-item-id',
      };

      component.handleEstimateLineItemQuantityCleared();

      fixture.detectChanges();

      const testPayload = {
        drawingId: 'test-drawing-id',
        estimateId: 'test-estimate-id',
        measureType: 'count',
        estimateLineItemId: 'estimate-line-item-id',
        systemColor: '#084A91',
      };

      flush();

      expect(stateService.resetCurrentTakeoff).toHaveBeenCalled();
      expect(stateService.createAnnotationGroup).toHaveBeenCalledWith(testPayload);
    }));

    it('clearing the quantity field should reset the current annotation when the form is not submitted or cancelled', fakeAsync(() => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'resetCurrentTakeoff');
      spyOn(stateService, 'createAnnotationGroup');

      component.activeDrawing = { id: 'test-drawing-id' };
      component.selectedEstimateId = 'test-estimate-id';
      component.estimateLineItem = <EstimateLineItem>{
        measureType: 'count',
        id: 'estimate-line-item-id',
      };
      component.formCancelled = false;
      component.formSubmitted = false;
      component.handleEstimateLineItemQuantityCleared();

      fixture.detectChanges();

      const testPayload = {
        drawingId: 'test-drawing-id',
        estimateId: 'test-estimate-id',
        measureType: 'count',
        estimateLineItemId: 'estimate-line-item-id',
        systemColor: '#084A91',
      };

      flush();

      expect(stateService.resetCurrentTakeoff).toHaveBeenCalled();
      expect(stateService.createAnnotationGroup).toHaveBeenCalledWith(testPayload);
    }));

    it('handleEstimateLineItemQuantityCleared should not reset the current annotation when the form is submitted ', fakeAsync(() => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'resetCurrentTakeoff');
      spyOn(stateService, 'createAnnotationGroup');

      component.activeDrawing = { id: 'test-drawing-id' };
      component.selectedEstimateId = 'test-estimate-id';
      component.estimateLineItem = <EstimateLineItem>{
        measureType: 'count',
        id: 'estimate-line-item-id',
      };
      component.formSubmitted = true;
      component.handleEstimateLineItemQuantityCleared();

      fixture.detectChanges();

      flush();

      expect(stateService.resetCurrentTakeoff).not.toHaveBeenCalled();
    }));

    it('selectedEstimateLineItem$ emit should dispatch an action to create annotation group when measure type is changed.', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'createAnnotationGroup');
      component.estimateLineItem = <any>{ id: 'line-item-id', measureType: 'count' };

      component.selectedEstimateLineItem$ = of(<any>{
        id: 'line-item-id',
        itemId: 'item-id',
        name: 'newItem',
        measureType: 'length',
      });

      component.ngOnInit();
      fixture.detectChanges(); // runs ngOnInit after setting up spies

      expect(stateService.createAnnotationGroup).toHaveBeenCalled();
    });

    it('selectedEstimateLineItem$ emit should dispatch an action to create annotation group', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'createAnnotationGroup');

      component.selectedEstimateLineItem$ = of(<any>{
        id: 'line-item-id',
        itemId: 'item-id',
        name: 'newItem',
        measureType: 'count',
      });
      component.estimateLineItem = <any>{ id: '', measureType: null };
      component.ngOnInit();
      fixture.detectChanges(); // runs ngOnInit after setting up spies

      expect(stateService.createAnnotationGroup).toHaveBeenCalled();
    });

    it('selectedEstimateLineItem$ emit should NOT dispatch an action to create annotation group when the id or measure type are not changed', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'createAnnotationGroup');

      component.selectedEstimateLineItem$ = of(<any>{
        id: 'line-item-id',
        itemId: 'item-id',
        name: 'newItem',
        measureType: 'count',
      });
      component.estimateLineItem = <any>{ id: 'line-item-id', measureType: 'count' };
      component.ngOnInit();
      fixture.detectChanges(); // runs ngOnInit after setting up spies

      expect(stateService.createAnnotationGroup).not.toHaveBeenCalled();
    });

    it('selectedEstimateLineItem$ emit should toggle slider if takeoff mode is ExistingCustomItem', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'toggleAddTakeoffItemSlider');

      component.takeoffMode = TakeoffMode.ExistingCustomItem;
      component.selectedEstimateLineItem$ = of(<any>{ id: 'line-item-id', itemId: 'item-id', name: 'newItem' });

      component.ngOnInit();
      fixture.detectChanges(); // runs ngOnInit after setting up spies

      expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(true);
    });

    it('should call estimateLineItemService when search service emits searchItemAdded$ event', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const contentProviders = [
        {
          providerKey: 'graphicaltakeoffitemprovider',
          getContentDetails() {
            return EMPTY;
          },
          contentSearchConfig: <any>{},
        },
      ];
      stateService.selectedEstimateId$ = of('estimate-1');
      stateService.contentProviders$ = of(<any>contentProviders);

      const contentSearchService = TestBed.inject(ContentSearchService);
      const addItemSubject = new Subject();
      spyOnProperty(contentSearchService.events, 'searchItemAdded$').and.returnValue(addItemSubject.asObservable());

      const createItemSpy = spyOn(stateService, 'createEstimateLineItem').and.callFake(() => {});

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.activeDrawing = {
        id: 'mockDrawingId1',
        name: 'MockSVGDrawing',
      };
      fixture.detectChanges();
      addItemSubject.next({ providerKey: 'graphicaltakeoffitemprovider', data: { id: '1' } });
      const mockCreationConfig: EstimateLineItemCreationConfig = {
        itemId: '1',
        estimateId: 'estimate-1',
        contentProvider: contentProviders[0],
        drawingId: 'mockDrawingId1',
        drawingName: 'MockSVGDrawing',
      };
      expect(createItemSpy).toHaveBeenCalledWith(mockCreationConfig);
    });

    it('should use the sourceId if the searchItem is a favorite when search service emits searchItemAdded$ event', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const contentProviders = [
        {
          providerKey: 'assemblies',
          getContentDetails() {
            return EMPTY;
          },
          contentSearchConfig: <any>{},
        },
      ];
      stateService.selectedEstimateId$ = of('estimate-1');
      stateService.contentProviders$ = of(<any>contentProviders);

      const contentSearchService = TestBed.inject(ContentSearchService);
      const addItemSubject = new Subject();
      spyOnProperty(contentSearchService.events, 'searchItemAdded$').and.returnValue(addItemSubject.asObservable());

      const createItemSpy = spyOn(stateService, 'createEstimateLineItem').and.callFake(() => {});

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.activeDrawing = {
        id: 'mockDrawingId1',
        name: 'MockSVGDrawing',
      };
      fixture.detectChanges();
      addItemSubject.next({
        providerKey: 'favorites',
        data: {
          id: '1',
          sourceId: 'favoriteSourceid',
          source: Catalog.Assemblies,
        },
      });
      const mockCreationConfig: EstimateLineItemCreationConfig = {
        itemId: 'favoriteSourceid',
        estimateId: 'estimate-1',
        contentProvider: contentProviders[0],
        drawingId: 'mockDrawingId1',
        drawingName: 'MockSVGDrawing',
      };
      expect(createItemSpy).toHaveBeenCalledWith(mockCreationConfig);
    });

    it('should unbusy the add takeoff panel when a line item is loaded', () => {
      const stateService = TestBed.inject(StateService);
      const selectItemSubject = new Subject<EstimateLineItem>();
      stateService.selectedLineItem$ = selectItemSubject.asObservable();

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.isAddTakeoffBusy = true;
      fixture.detectChanges();

      selectItemSubject.next(<any>{ id: 'line-item-id', itemId: 'item-id', name: 'newItem' });
      fixture.detectChanges();

      const addTakeoffPanel = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);

      expect(addTakeoffPanel.showBusy).toBeFalsy();
    });

    describe('Commit Takeoff', () => {
      it('should not commit the takeoff when it item is invalid', () => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);

        spyOn(graphicalTakeoffFacade, 'saveAnnotations');
        spyOn(component, 'isItemValid').and.returnValue(false);

        component.takeoffMode = TakeoffMode.ContentSearch;
        component.isAddTakeoffBusy = false;
        component.formSubmitted = false;
        component.commitTakeoff();

        fixture.detectChanges();

        expect(graphicalTakeoffFacade.saveAnnotations).not.toHaveBeenCalled();
        expect(component.formSubmitted).toBe(false);
        expect(component.isAddTakeoffBusy).toBe(false);
      });

      // setupSaveAnnotations
      it('should close the slider and open the bottom panel on saveAnnotationSuccess$ emit true and Takeoffmode is ContentSearch', fakeAsync(() => {
        const stateService: StateService = TestBed.inject(StateService);
        const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
        graphicalTakeoffFacade.saveAnnotationsSuccess$ = of(true);

        spyOn(stateService, 'clearSelectedLineItem');
        spyOn(stateService, 'cancelCurrentTakeoff');
        spyOn(stateService, 'toggleAddTakeoffItemSlider');
        spyOn(graphicalTakeoffFacade, 'saveAnnotations');

        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;

        spyOn(component, 'isItemValid').and.returnValue(true);

        component.takeoffMode = TakeoffMode.ContentSearch;

        fixture.detectChanges();
        flush();

        expect(stateService.clearSelectedLineItem).toHaveBeenCalled();
        expect(stateService.cancelCurrentTakeoff).toHaveBeenCalled();
        expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(false);

        expect(component.formCancelled).toBe(true);
        expect(component.isBottomPanelOpen).toBe(true);
      }));

      it('should close the slider and open the bottom panel on saveAnnotationSuccess$ emit true and Takeoffmode is Favorites', fakeAsync(() => {
        const stateService: StateService = TestBed.inject(StateService);
        const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
        graphicalTakeoffFacade.saveAnnotationsSuccess$ = of(true);

        spyOn(stateService, 'clearSelectedLineItem');
        spyOn(stateService, 'cancelCurrentTakeoff');
        spyOn(stateService, 'toggleAddTakeoffItemSlider');
        spyOn(graphicalTakeoffFacade, 'saveAnnotations');

        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;

        spyOn(component, 'isItemValid').and.returnValue(true);

        component.takeoffMode = TakeoffMode.Favorites;

        fixture.detectChanges();
        flush();

        expect(stateService.clearSelectedLineItem).toHaveBeenCalled();
        expect(stateService.cancelCurrentTakeoff).toHaveBeenCalled();
        expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(false);

        expect(component.formCancelled).toBe(true);
        expect(component.isBottomPanelOpen).toBe(true);
      }));

      it('should busy the add takeoff panel after a line item is submitted', () => {
        const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);

        spyOn(graphicalTakeoffFacade, 'saveAnnotations');

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'isItemValid').and.returnValue(true);

        component.isAddTakeoffBusy = false;
        component.takeoffMode = TakeoffMode.ContentSearch;
        fixture.detectChanges();

        component.commitTakeoff();
        fixture.detectChanges();

        const addTakeoffPanel = fixture.debugElement
          .query(By.directive(TakeoffAddItemComponent))
          .injector.get(TakeoffAddItemComponent);

        expect(addTakeoffPanel.showBusy).toBeTruthy();
      });

      // setupSaveAnnotations
      it('should unbusy the add takeoff panel when a saveAnnotationsFailure$ emits true', () => {
        const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);

        graphicalTakeoffFacade.saveAnnotationsFailure$ = of(true);

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'isItemValid').and.returnValue(true);
        component.isAddTakeoffBusy = true;
        component.takeoffMode = TakeoffMode.ContentSearch;
        fixture.detectChanges();

        const addTakeoffPanel = fixture.debugElement
          .query(By.directive(TakeoffAddItemComponent))
          .injector.get(TakeoffAddItemComponent);

        expect(addTakeoffPanel.showBusy).toBeFalsy();
      });
    });
  });

  describe('updateAnnotationsAndEstimateItemsForScaleChange', () => {
    // updateScale effect
    // it('should reload the audit trail and annotations for the drawing when the scale change is complete and the drawing has existing annotations', () => {
    //   fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    //   component = fixture.componentInstance;

    //   fixture.detectChanges();

    //   const stateService = TestBed.inject(StateService);
    //   const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);

    //   spyOn(stateService, 'loadAnnotationsForDrawing');
    //   spyOn(stateService, 'reloadAuditTrail');
    //   spyOn(graphicalTakeoffFacade, 'updateScale');
    //   spyOn(component, 'calculateScaleMultiplierRatio').and.returnValue(25);

    //   component.activeAnnotations = {
    //     objects: [{ id: "123456" }]
    //   };

    //   component.updateAnnotationsAndEstimateItemsForScaleChange("test", "test2", "123456789");

    //   expect(stateService.reloadAuditTrail).toHaveBeenCalled();
    //   expect(stateService.loadAnnotationsForDrawing).toHaveBeenCalled();
    // });

    it('should not reload the audit trail and annotations for the drawing when the scale change is complete when the drawing has no existing annotations', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;

      fixture.detectChanges();

      const stateService = TestBed.inject(StateService);
      const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);

      spyOn(stateService, 'loadAnnotationsForDrawing');
      spyOn(stateService, 'reloadAuditTrail');
      spyOn(graphicalTakeoffFacade, 'updateScale');
      spyOn(component, 'calculateScaleMultiplierRatio').and.returnValue(25);

      component.activeAnnotations = {
        objects: [],
      };

      component.updateAnnotationsAndEstimateItemsForScaleChange('test', 'test2', '123456789');

      expect(stateService.reloadAuditTrail).not.toHaveBeenCalled();
      expect(stateService.loadAnnotationsForDrawing).not.toHaveBeenCalled();
    });
  });

  it('should set wbsNodes$ with customerWbsNodes$ when featureWBS$ is true', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(true);
    stateService.lastUsedNode$ = of(null);
    stateService.customerWbsNodes$ = of(<WbsNode[]>{});

    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const emit = [];
    component.wbsNodes$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(<WbsNode[]>{});
  });

  it('should set wbsNodes$ to EMPTY when featureWBS$ is false', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(false);
    stateService.lastUsedNode$ = of(null);

    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.wbsNodes$).toBe(EMPTY);
  });

  it('should set selectedWbsNode$ with lastUsedNode$ when featureWBS is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const wbsNode: WbsNode = { nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834' };
    stateService.lastUsedNode$ = of(<WbsNode>wbsNode);
    stateService.featureWBS$ = of(true);

    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emit = [];
    component.selectedWbsNode$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(wbsNode);
  });

  it('should set selectedWbsNode$ to EMPTY when featureWBS$ is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(false);

    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.selectedWbsNode$).toBe(EMPTY);
  });

  it('should cancel the current takeoff when no buttons are active on the takeoff toolbar', () => {
    const stateService = TestBed.inject(StateService);
    spyOn(stateService, 'cancelCurrentTakeoff');
    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;

    component.handleNoToolbarButtonsActive();
    fixture.detectChanges();

    expect(stateService.cancelCurrentTakeoff).toHaveBeenCalled();
  });

  it('should call the state service when the quantity is changed', () => {
    const stateService = TestBed.inject(StateService);
    spyOn(stateService, 'updateSelectedLineItemQuantity');

    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;

    component.onEstimateLineItemQuantityChanged(2);
    fixture.detectChanges();

    expect(stateService.updateSelectedLineItemQuantity).toHaveBeenCalledWith(2);
  });

  it('getMeasureType() should return estimate item measure type or custom item measure type based on takeoff mode', () => {
    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    component.estimateLineItem = <any>{ id: 'estimate-item-id', measureType: 'count' };
    component.newCustomItem = <any>{ id: 'custom-item-id', measureType: 'length' };
    component.takeoffMode = TakeoffMode.NewCustomItem;

    const expectedMeasureType = component.getMeasureType();
    expect(expectedMeasureType).toEqual(component.newCustomItem.measureType);
  });

  describe('getItemId', () => {
    using
      .cases([TakeoffMode.ContentSearch], [TakeoffMode.ExistingCustomItem], [TakeoffMode.Favorites])
      .it('should return the estimatelineItem id', (takeoffMode: TakeoffMode) => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        component.estimateLineItem = <any>{ id: 'estimate-item-id', measureType: 'count' };
        component.newCustomItem = <any>{ id: 'custom-item-id', measureType: 'length' };
        component.takeoffMode = takeoffMode;

        const expectedMeasureType = component.getItemId();
        expect(expectedMeasureType).toEqual('estimate-item-id');
      });

    it('getItemId() should return customItem id if takeoff mode is new custom item', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.estimateLineItem = <any>{ id: 'estimate-item-id', measureType: 'count' };
      component.newCustomItem = <any>{ id: 'custom-item-id', measureType: 'length' };
      component.takeoffMode = TakeoffMode.NewCustomItem;

      const expectedMeasureType = component.getItemId();
      expect(expectedMeasureType).toEqual('custom-item-id');
    });
  });

  it('isItemValid() should return true if the item has id, itemDescription, measureType and quantity defined', () => {
    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    component.estimateLineItem = <any>{ id: 'estimate-item-id', measureType: 'count' };
    component.newCustomItem = <any>{
      id: 'custom-item-id',
      measureType: 'length',
      itemDescription: 'item name',
      quantity: 2,
    };
    component.takeoffMode = TakeoffMode.NewCustomItem;
    const result = component.isItemValid();

    expect(result).toBe(true);
  });

  it('isItemValid() should return false if the item does not have either id, itemDescription, measureType or quantity defined', () => {
    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    component.estimateLineItem = <any>{ id: 'estimate-item-id', measureType: 'count' };
    component.newCustomItem = <any>{ id: 'custom-item-id', measureType: 'length', itemDescription: 'item name' };
    component.takeoffMode = TakeoffMode.NewCustomItem;
    const result = component.isItemValid();

    expect(result).toBe(false);
  });

  it('isItemValid evaluates either newCustomItem or estimateLineItem based on the takeoff mode', () => {
    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    component.takeoffMode = TakeoffMode.ContentSearch;
    component.estimateLineItem = <any>{
      id: 'estimate-item-id',
      measureType: 'count',
      itemDescription: 'estimate-item',
    };
    component.newCustomItem = <any>{ id: 'custom-item-id', measureType: 'length', itemDescription: 'custom item name' };

    const result = component.isItemValid();

    expect(result).toBe(false);
  });

  describe('commitTakeoff', () => {
    it('should call updateCustomItemSpinnerSource on the state service when the takeoff mode is custom item', () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'updateCustomItemSpinnerSource');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      spyOn(component, 'isItemValid').and.returnValue(true);

      component.takeoffMode = TakeoffMode.NewCustomItem;

      component.commitTakeoff();

      fixture.detectChanges();

      expect(stateService.updateCustomItemSpinnerSource).toHaveBeenCalled();
    });

    //setupSaveAnnotations
    it('should call SpinnerSource and SubmittedSource on the state service when the takeoff mode is custom item and saveAnnotationSuccess$ emtis true', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
      graphicalTakeoffFacade.saveAnnotationsSuccess$ = of(true);

      spyOn(stateService, 'updateCustomItemSpinnerSource');
      spyOn(stateService, 'updateCustomItemSubmittedSource');

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.estimateLineItem = <any>{ id: null };
      component.newCustomItem = <any>{ id: 'custom-item-id' };
      component.activeDrawing = <any>{ id: 'drawing-id' };
      component.takeoffMode = TakeoffMode.NewCustomItem;

      fixture.detectChanges();

      flush();

      expect(stateService.updateCustomItemSpinnerSource).toHaveBeenCalledTimes(1);
      expect(stateService.updateCustomItemSubmittedSource).toHaveBeenCalledWith(true);
    }));

    //setupSaveAnnotations
    it('should clear line item, cancel takeoff, and toggle slider when the takeoff mode is existing custom item and set takeoff mode back to new custom item and saveAnnotationSuccess$ emits true', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);

      spyOn(stateService, 'clearSelectedLineItem');
      spyOn(stateService, 'cancelCurrentTakeoff');
      spyOn(stateService, 'toggleAddTakeoffItemSlider');

      graphicalTakeoffFacade.saveAnnotationsSuccess$ = of(true);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.estimateLineItem = <any>{ id: null };
      component.newCustomItem = <any>{ id: 'custom-item-id' };
      component.activeDrawing = <any>{ id: 'drawing-id' };
      component.takeoffMode = TakeoffMode.ExistingCustomItem;
      spyOn(component, 'isItemValid').and.returnValue(true);

      component.commitTakeoff();

      fixture.detectChanges();

      flush();

      expect(stateService.clearSelectedLineItem).toHaveBeenCalled();
      expect(stateService.cancelCurrentTakeoff).toHaveBeenCalled();
      expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(false);
      expect(component.takeoffMode.toString()).toBe(TakeoffMode.NewCustomItem.toString());
    }));
  });

  describe('Show add item slider', () => {
    it('should set add item slider open status as true when select the item from search results', () => {
      const stateService = TestBed.inject(StateService);
      const contentSearchService = TestBed.inject(ContentSearchService);
      const addItemSubject = new Subject();

      stateService.selectedEstimateId$ = of('Estimate_Id');
      stateService.contentProviders$ = of(<any>[{ providerKey: 'key-1' }, { providerKey: 'key-2' }]);
      spyOnProperty(contentSearchService.events, 'searchItemAdded$').and.returnValue(addItemSubject.asObservable());
      spyOn(stateService, 'toggleAddTakeoffItemSlider');

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.detectChanges();

      addItemSubject.next({ providerKey: 'key-2', data: { id: 'id-2' } });
      fixture.detectChanges();

      expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(true);
    });

    it('should show slider when select the item from search results', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isAddTakeoffItemSliderOpened$ = of(true);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.detectChanges();

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      expect(takeoffAddItemComponent.isSliderOpened).toEqual(true);
    });
  });

  describe('Add item slider busy spinner', () => {
    it('should show busy spinner still get details of selected search result', () => {
      const stateService = TestBed.inject(StateService);
      const contentSearchService = TestBed.inject(ContentSearchService);
      const addItemSubject = new Subject();

      stateService.selectedEstimateId$ = of('Estimate_Id');
      stateService.contentProviders$ = of(<any>[{ providerKey: 'key-1' }, { providerKey: 'key-2' }]);
      spyOnProperty(contentSearchService.events, 'searchItemAdded$').and.returnValue(addItemSubject.asObservable());

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.detectChanges();

      addItemSubject.next({ providerKey: 'key-2', data: { id: 'id-2' } });
      fixture.detectChanges();

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      expect(takeoffAddItemComponent.showBusy).toEqual(true);
    });

    it('should not show busy spinner after getting details of selected search result', () => {
      const stateService = TestBed.inject(StateService);
      const selectedEstimateSubject = new Subject<EstimateLineItem>();
      stateService.selectedLineItem$ = selectedEstimateSubject.asObservable();
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.isAddTakeoffBusy = true;
      fixture.detectChanges();

      selectedEstimateSubject.next(<any>{ id: 'line-item-id', itemId: 'itemId-1' });
      fixture.detectChanges();

      const addTakeoffPanel = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);

      expect(addTakeoffPanel.showBusy).toBeFalsy();
    });
  });

  describe('onDataChanged()', () => {
    it('should do nothing if invalid event action', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      const fakeEvent = { action: null };

      component.onDataChanged(fakeEvent);

      expect(stateServiceStub.saveNonTakeoffAnnotations).not.toHaveBeenCalled();
    });

    describe('on "save" action', () => {
      describe('if annotation is non-takeoff', () => {
        beforeEach(() => {
          annotationObjectInfo.isTakeoffType = () => false;
        });

        it(`should save the annotation's group as non-takeoff annotations`, () => {
          const mockObject = <any>{ groupType: 'shapeName', groupId: 'a1', id: 'foo42' };
          const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }];
          const fakeEvent = {
            action: 'save',
            data: { objects: mockCanvasObjects, options: { runEnded: false, isNew: false } },
          };
          fixture = TestBed.createComponent(GraphicalTakeoffComponent);
          component = fixture.componentInstance;
          const extractSpy = spyOn(component, 'extractRawShapes').and.returnValue(mockCanvasObjects);

          component.selectedEstimateId = 'b2';
          component.activeDrawing = <any>{ id: 'c3' };
          component.activeCommandId = null;

          const expectedAnnotationGroup = <any>{
            id: 'a1',
            drawingId: 'c3',
            estimateId: 'b2',
            measureType: null,
            estimateLineItemId: null,
            annotations: mockCanvasObjects,
          };

          component.onDataChanged(fakeEvent);

          expect(stateServiceStub.saveNonTakeoffAnnotations).toHaveBeenCalledWith(expectedAnnotationGroup);
          expect(extractSpy).toHaveBeenCalledWith(mockCanvasObjects, false);
        });
      });

      describe('if annotation is takeoff', () => {
        beforeEach(() => {
          annotationObjectInfo.isTakeoffType = () => true;
        });

        it('should NOT save as non-takeoff', () => {
          const mockObject = <any>{ groupType: 'shapeName', groupId: 'a1', id: 'foo42' };
          const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }];
          const fakeEvent = {
            action: 'save',
            data: { objects: mockCanvasObjects, options: { runEnded: true, isNew: false } },
          };
          fixture = TestBed.createComponent(GraphicalTakeoffComponent);
          component = fixture.componentInstance;
          const extractSpy = spyOn(component, 'extractRawShapes').and.returnValue(mockCanvasObjects);

          component.onDataChanged(fakeEvent);

          expect(stateServiceStub.saveNonTakeoffAnnotations).not.toHaveBeenCalled();
          expect(extractSpy).not.toHaveBeenCalled();
        });

        it('should call updateAnnotationGroup if runEnded is false and isNew is false', () => {
          const mockObject = <any>{ groupType: 'connected-line', groupId: 'a1', id: 'foo42' };
          const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }];
          const fakeEvent = {
            action: 'save',
            data: { objects: mockCanvasObjects, options: { runEnded: false, isNew: false } },
          };
          fixture = TestBed.createComponent(GraphicalTakeoffComponent);
          component = fixture.componentInstance;
          spyOn(component, 'updateAnnotationGroup');

          component.onDataChanged(fakeEvent);

          expect(component.updateAnnotationGroup).toHaveBeenCalledWith({
            objects: mockCanvasObjects,
            options: { runEnded: false, isNew: false },
          });
        });
      });
    });
  });

  describe('onCanvasInputRequiredEvent', () => {
    describe('on "createWorkspaceCallback"', () => {
      it('should display create workspace popup', () => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const popup: CreateWorkspacePopupComponent = fixture.debugElement.query(
          By.directive(CreateWorkspacePopupComponent)
        ).componentInstance;

        spyOn(popup, 'display');
        component.onCanvasInputRequiredEvent({
          name: CANVAS_CALLBACK.createWorkspaceCallback,
          type: CANVAS_CALLBACK_TYPE.input,
          data: { workspace: { id: 'workspaceId' } },
        });

        expect(popup.display).toHaveBeenCalledWith({ workspace: { id: 'workspaceId' } });
      });
    });
  });

  describe('extractRawShapes()', () => {
    it('should return an array of parsed raw shape objects with the takeoff id set', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.estimateLineItem = <any>{ id: 'e1' };

      const mockObject = <any>{
        id: 'a1',
        rawShape:
          '{"str":"str", "num":-42.42, "bit":false, "obj":{"key":"val"}, "groupType":"rectangle", "groupId":"g1"}',
      };
      const mockCanvasObjects = [mockObject, { ...mockObject, id: 'a2' }, { ...mockObject, id: 'a3' }];

      const result = <any>component.extractRawShapes(mockCanvasObjects, true);

      expect(result[0].str).toEqual('str');
      expect(result[0].bit).toEqual(false);
      expect(result[0].obj.key).toEqual('val');
      expect(result[0].groupType).toEqual('rectangle');
      expect(result[0].groupId).toEqual('g1');
      expect(result[0].takeoffId).toEqual('e1');
      expect(result.length).toEqual(3);
    });

    it('should not call getItemId if this is an update', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      spyOn(component, 'getItemId');
      component.estimateLineItem = <any>{ id: 'e1' };
      const mockObject = <any>{
        id: 'a1',
        rawShape:
          '{"str":"str", "num":-42.42, "bit":false, "obj":{"key":"val"}, "groupType":"rectangle", "groupId":"g1","takeoffId":"takeoff_123"}',
      };
      const mockCanvasObjects = [mockObject, { ...mockObject, id: 'a2' }, { ...mockObject, id: 'a3' }];

      const result = <any>component.extractRawShapes(mockCanvasObjects, true, true);

      expect(result[0].takeoffId).toEqual('takeoff_123');
      expect(component.getItemId).not.toHaveBeenCalled();
    });

    it('should call getItemId if this is not an update', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      spyOn(component, 'getItemId');
      component.estimateLineItem = <any>{ id: 'e1' };
      const mockObject = <any>{
        id: 'a1',
        rawShape:
          '{"str":"str", "num":-42.42, "bit":false, "obj":{"key":"val"}, "groupType":"rectangle", "groupId":"g1","takeoffId":"takeoff_123"}',
      };
      const mockCanvasObjects = [mockObject, { ...mockObject, id: 'a2' }, { ...mockObject, id: 'a3' }];

      const result = <any>component.extractRawShapes(mockCanvasObjects, true, false);

      expect(component.getItemId).toHaveBeenCalled();
    });

    it('should return an array of parsed raw shape objects with the takeoff id NOT set', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.estimateLineItem = <any>{ id: 'e1' };
      const mockObject = <any>{
        id: 'a1',
        rawShape:
          '{"str":"str", "num":-42.42, "bit":false, "obj":{"key":"val"}, "groupType":"rectangle", "groupId":"g1"}',
      };
      const mockCanvasObjects = [mockObject, { ...mockObject, id: 'a2' }, { ...mockObject, id: 'a3' }];

      const result = <any>component.extractRawShapes(mockCanvasObjects, false);

      expect(result[0].takeoffId).toBeFalsy();
    });
  });

  describe('custom item', () => {
    it('should create an empty annotation group when the custom item is changed', () => {
      const mockCustomItem = { itemDescription: 'Item 1', measureType: 'count' };
      const stateService = TestBed.inject(StateService);
      const createAnnotationGroupSpy = spyOn(stateService, 'createAnnotationGroup');

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      const onMeasureTypeChangedSpy = spyOn(component, 'onMeasureTypeChanged');

      component.selectedEstimateId = 'estimate-id';
      component.activeDrawing = { id: 'drawing-id' };
      component.newCustomItem = <any>{ id: 'custom-item-id' };

      component.handleCustomItemChanged(mockCustomItem);

      fixture.detectChanges();

      expect(component.newCustomItem.itemDescription).toEqual(mockCustomItem.itemDescription);
      expect(component.newCustomItem.measureType).toEqual(mockCustomItem.measureType);

      expect(onMeasureTypeChangedSpy).toHaveBeenCalledWith('count');

      expect(createAnnotationGroupSpy).toHaveBeenCalledWith({
        drawingId: 'drawing-id',
        estimateId: 'estimate-id',
        measureType: 'count',
        estimateLineItemId: 'custom-item-id',
        systemColor: '#084A91',
      });
    });

    it('should not update the measure type when the custom item measure type hasnt changed', () => {
      const mockCustomItem = { itemDescription: 'Item 1', measureType: 'count' };

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      const onMeasureTypeChangedSpy = spyOn(component, 'onMeasureTypeChanged');

      component.selectedEstimateId = 'estimate-id';
      component.activeDrawing = { id: 'drawing-id' };
      component.newCustomItem = <any>{ id: 'custom-item-id', measureType: 'count' };

      component.handleCustomItemChanged(mockCustomItem);

      fixture.detectChanges();

      expect(onMeasureTypeChangedSpy).not.toHaveBeenCalled();
    });

    it('should clear the quantity when the quantity is cleared in the custom item form', () => {
      const mockCustomItem = { id: 'custom-item-id', itemDescription: 'Item 1', measureType: 'count' };
      const quantityClearedSpy = spyOn(component, 'handleEstimateLineItemQuantityCleared');

      component.handleCustomItemQuantityCleared(mockCustomItem);

      fixture.detectChanges();

      expect(quantityClearedSpy).toHaveBeenCalled();
    });

    it('should update the estimate item in the state when the form is updated.', () => {
      const stateService = TestBed.inject(StateService);
      const setSelectedEstimateLineItemSpy = spyOn(stateService, 'setSelectedLineItem');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;

      const mockEstimateLineItem = <any>{
        id: null,
        itemDescription: 'Item',
        quantity: 1,
        measureType: 'count',
      };

      component.activeDrawing = <any>{ id: 'mockDrawingId1', name: 'MockSVGDrawing' };
      component.newCustomItem = <any>{ id: 'new-item-id' };
      component.handleCustomItemFormUpdated(mockEstimateLineItem);

      fixture.detectChanges();
      const expectedItem = {
        ...mockEstimateLineItem,
        id: component.newCustomItem.id,
        drawingId: component.activeDrawing.id,
        drawingName: component.activeDrawing.name,
      };
      expect(setSelectedEstimateLineItemSpy).toHaveBeenCalledWith(expectedItem);
    });

    describe('handleCustomItemFormSubmitted', () => {
      it('should submit the custom item form', () => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;

        const mockEstimateLineItem = <any>{
          id: 'estimate-item-id',
          itemDescription: 'Item',
          quantity: 1,
          measureType: 'count',
        };

        component.newCustomItem = <any>{ id: 'estimate-item-id', measureType: 'count' };
        const commitTakeoffSpy = spyOn(component, 'commitTakeoff');
        component.newCustomItem = <any>{};

        component.handleCustomItemFormSubmitted({ estimateItem: mockEstimateLineItem, node: <any>{} });
        fixture.detectChanges();

        expect(commitTakeoffSpy).toHaveBeenCalled();
      });

      it('should save the line item using the custom items properties', () => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;

        spyOn(component, 'commitTakeoff');
        const addEstimateItemSpy = spyOn(component.stateService, 'addEstimateItem');
        const mockEstimateLineItem = <any>{
          id: '',
          itemDescription: 'Item',
          quantity: 1,
          measureType: '',
        };

        const updatedLineItem = <any>{
          id: 'estimate-item-id-custom',
          itemDescription: 'Item',
          quantity: 1,
          measureType: 'count',
          drawingId: 'draw-1',
          drawingName: 'test drawing',
        };

        component.activeDrawing = <any>{ id: 'draw-1', name: 'test drawing' };
        component.newCustomItem = <any>{ id: 'estimate-item-id-custom', measureType: 'count' };

        component.handleCustomItemFormSubmitted({ estimateItem: mockEstimateLineItem, node: <any>{} });
        fixture.detectChanges();

        expect(addEstimateItemSpy).toHaveBeenCalledWith(updatedLineItem, {});
      });
    });

    it('handleCustomItemSelected should set takeoffMode to ExistingCustomItem if input is truthy and call state service', () => {
      const stateService = TestBed.inject(StateService);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      spyOn(stateService, 'setSelectedLineItem');

      expect(component.takeoffMode).toEqual(TakeoffMode.ContentSearch);

      component.handleCustomItemSelected(<any>{ id: 'exists' });

      expect(stateService.setSelectedLineItem).toHaveBeenCalled();
      expect(component.takeoffMode).toEqual(TakeoffMode.ExistingCustomItem);
    });

    it('handleCustomItemSelected should set takeoffMode to NewCustomItem if input is falsy and call state service', () => {
      const stateService = TestBed.inject(StateService);

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      spyOn(stateService, 'setSelectedLineItem');
      component.newCustomItem = <any>{};
      expect(component.takeoffMode).toEqual(TakeoffMode.ContentSearch);

      component.handleCustomItemSelected(null);

      expect(stateService.setSelectedLineItem).toHaveBeenCalled();
      expect(component.takeoffMode).toEqual(TakeoffMode.NewCustomItem);
    });

    it('should submit the estimate line item assembly form', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const mockEstimateLineItem = <any>{
        id: 'estimate-item-id',
        itemDescription: 'Item',
        quantity: 1,
        measureType: 'count',
        isAssembly: true,
        children: [<any>{ itemDescription: 'child item', drawingName: 'drawing' }],
      };
      const mockWbsNode = <any>{
        id: 'nodeId',
        nodeName: 'wbsNode',
      };

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const commitTakeoffSpy = spyOn(component, 'commitTakeoff');
      const addEstimateItemSpy = spyOn(stateService, 'addEstimateItem');

      component.handleEstimateLineItemFormSubmitted({ estimateItem: mockEstimateLineItem, node: mockWbsNode });

      expect(commitTakeoffSpy).toHaveBeenCalled();
      expect(addEstimateItemSpy).toHaveBeenCalledWith(mockEstimateLineItem, mockWbsNode);
    });
  });

  describe('updateAnnotationGroup', () => {
    it('should call updateAnnotationGroup on the state service if there are annotations passed in and the takeoff id corresponds to an estimatelineitem in the anntationGroups collection', () => {
      const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);

      const updateSpy = spyOn(graphicalTakeoffFacade, 'updateAnnotationGroup');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;

      spyOn(component, 'extractRawShapes').and.returnValue(<any>[
        { id: '1', takeoffId: 'est1234' },
        { id: '2', takeoffId: 'est1234' },
        { id: '3', takeoffId: 'est1234' },
      ]);

      component.annotationGroups = <any>[{ estimateLineItemId: 'est1234' }];
      const data = {
        objects: [
          { id: '1', takeoffId: 'est1234' },
          { id: '2', takeoffId: 'est1234' },
          { id: '3', takeoffId: 'est1234' },
        ],
        groupCount: { countedLength: 456.25 },
      };

      const expectedResult = {
        estimateLineItemId: 'est1234',
        annotations: [
          { id: '1', takeoffId: 'est1234' },
          { id: '2', takeoffId: 'est1234' },
          { id: '3', takeoffId: 'est1234' },
        ],
      };

      component.updateAnnotationGroup(data);

      expect(updateSpy).toHaveBeenCalledWith(expectedResult, 456.25);
    });

    it('should not call updateAnnotationGroup on the state service if there are no annotations passed in ', () => {
      const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);

      const updateSpy = spyOn(graphicalTakeoffFacade, 'updateAnnotationGroup');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;

      spyOn(component, 'extractRawShapes').and.returnValue(<any>[
        { id: '1', takeoffId: 'est1234' },
        { id: '2', takeoffId: 'est1234' },
        { id: '3', takeoffId: 'est1234' },
      ]);

      component.annotationGroups = <any>[{ estimateLineItemId: 'est1234' }];
      const data = {
        objects: [],
        groupCount: { countedLength: 456.25 },
      };

      component.updateAnnotationGroup(data);

      expect(updateSpy).not.toHaveBeenCalled();
    });

    it('should call updateAnnotationGroup on the state service if there are annotations passed in but the takeoff id doesnt correspond to an estimatelineitem in the anntationGroups collection', () => {
      const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);

      const updateSpy = spyOn(graphicalTakeoffFacade, 'updateAnnotationGroup');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;

      spyOn(component, 'extractRawShapes').and.returnValue(<any>[
        { id: '1', takeoffId: 'est1234' },
        { id: '2', takeoffId: 'est1234' },
        { id: '3', takeoffId: 'est1234' },
      ]);

      component.annotationGroups = <any>[{ estimateLineItemId: 'est_notvalid' }];
      const data = {
        objects: [
          { id: '1', takeoffId: 'est1234' },
          { id: '2', takeoffId: 'est1234' },
          { id: '3', takeoffId: 'est1234' },
        ],
        groupCount: { countedLength: 456.25 },
      };

      component.updateAnnotationGroup(data);

      expect(updateSpy).not.toHaveBeenCalled();
    });

    it('should set the quantity to the countedCount if the CountedLength is 0', () => {
      const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);

      const updateSpy = spyOn(graphicalTakeoffFacade, 'updateAnnotationGroup');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;

      spyOn(component, 'extractRawShapes').and.returnValue(<any>[
        { id: '1', takeoffId: 'est1234' },
        { id: '2', takeoffId: 'est1234' },
        { id: '3', takeoffId: 'est1234' },
      ]);

      component.annotationGroups = <any>[{ estimateLineItemId: 'est1234' }];
      const data = {
        objects: [
          { id: '1', takeoffId: 'est1234' },
          { id: '2', takeoffId: 'est1234' },
          { id: '3', takeoffId: 'est1234' },
        ],
        groupCount: {
          countedLength: 0,
          countedCount: 8,
        },
      };

      const expectedResult = {
        estimateLineItemId: 'est1234',
        annotations: [
          { id: '1', takeoffId: 'est1234' },
          { id: '2', takeoffId: 'est1234' },
          { id: '3', takeoffId: 'est1234' },
        ],
      };

      component.updateAnnotationGroup(data);

      expect(updateSpy).toHaveBeenCalledWith(expectedResult, 8);
    });
  });

  describe('toggleManageWbsSlider', () => {
    it('should call toggleManageWbsSlider with false on onTakeOffToolbarSearch', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const toggleManageWbsSliderSpy = spyOn(stateService, 'toggleManageWbsSlider');

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onTakeOffToolbarSearch();

      expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(false);
    });

    it('should call toggleManageWbsSlider with false on onTakeOffToolbarAddCustomItem', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const toggleManageWbsSliderSpy = spyOn(stateService, 'toggleManageWbsSlider');

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onTakeOffToolbarAddCustomItem();

      expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(false);
    });

    it('should call toggleManageWbsSlider with false on onTakeOffToolbarAuditTrail', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const toggleManageWbsSliderSpy = spyOn(stateService, 'toggleManageWbsSlider');

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onTakeOffToolbarAuditTrail();

      expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(false);
    });

    it('should call toggleManageWbsSlider with false on closeActiveBottomPanel', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const toggleManageWbsSliderSpy = spyOn(stateService, 'toggleManageWbsSlider');

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.closeActiveBottomPanel();

      expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(false);
    });

    it('should call toggleManageWbsSlider with false on ngOnDestroy', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const toggleManageWbsSliderSpy = spyOn(stateService, 'toggleManageWbsSlider');

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.ngOnDestroy();

      expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(false);
    });

    using.cases([true, false]).it('should open or hide the manage wbs slider', (isOpened: boolean) => {
      const stateService: StateService = TestBed.inject(StateService);
      const toggleManageWbsSliderSpy = spyOn(stateService, 'toggleManageWbsSlider');

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.toggleManageWbsSlider(isOpened);

      expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(isOpened);
    });
  });

  describe('initializeContentSearch()', () => {
    it('should set text for takeoff button', () => {
      const contentSearchService: ContentSearchService = TestBed.inject(ContentSearchService);
      contentSearchService.options.actions.addSearchItem = { text: '' };

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.takeoffMode = undefined;

      component.initializeContentSearch();

      expect(contentSearchService.options.actions.addSearchItem.text).toBeTruthy();
    });

    it('should add the favorites content provider if takeoff mode is Favorites', () => {
      const contentSearchService: ContentSearchService = TestBed.inject(ContentSearchService);
      const addSpy = spyOn(contentSearchService, 'addSearchProviders');
      const stateService: StateService = TestBed.inject(StateService);
      const mockProvider = <any>{ id: 'abc123', contentSearchConfig: { providerKey: 'favorites' } };
      stateService.favoritesContentProviders$ = of([mockProvider]);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.takeoffMode = TakeoffMode.Favorites;

      component.initializeContentSearch();

      expect(addSpy).toHaveBeenCalledWith([mockProvider.contentSearchConfig]);
    });

    it('should add the "default" content providers if takeoff mode is ContentSearch', () => {
      const contentSearchService: ContentSearchService = TestBed.inject(ContentSearchService);
      const addSpy = spyOn(contentSearchService, 'addSearchProviders');
      const stateService: StateService = TestBed.inject(StateService);
      const mockProvider = <any>{ id: 'abc123', contentSearchConfig: { providerKey: 'tradeService' } };
      stateService.contentProviders$ = of([mockProvider]);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.takeoffMode = TakeoffMode.ContentSearch;

      component.initializeContentSearch();

      expect(addSpy).toHaveBeenCalledWith([mockProvider.contentSearchConfig]);
    });
  });

  describe('Create Custom Item Form Cancelled', () => {
    it('should clear selected estimate line item', () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'clearSelectedLineItem');
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.detectChanges();

      fixture.componentInstance.takeoffMode = TakeoffMode.NewCustomItem;
      const takeoffBottomComponent = fixture.debugElement
        .query(By.directive(TakeoffBottomPanelComponent))
        .injector.get(TakeoffBottomPanelComponent);
      takeoffBottomComponent.customItemFormCancelled.emit();

      expect(stateService.clearSelectedLineItem).toHaveBeenCalled();
    });

    it('should cancel current takeoff', () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'cancelCurrentTakeoff');
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.detectChanges();

      fixture.componentInstance.takeoffMode = TakeoffMode.NewCustomItem;
      const takeoffBottomComponent = fixture.debugElement
        .query(By.directive(TakeoffBottomPanelComponent))
        .injector.get(TakeoffBottomPanelComponent);
      takeoffBottomComponent.customItemFormCancelled.emit();

      expect(stateService.cancelCurrentTakeoff).toHaveBeenCalled();
    });

    it('should deselect the selected custom grid row', () => {
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.detectChanges();
      const deselectSpyOn = spyOn(fixture.componentInstance.shouldDeselectCustomItemRow, 'next');

      fixture.componentInstance.takeoffMode = TakeoffMode.NewCustomItem;
      const takeoffBottomComponent = fixture.debugElement
        .query(By.directive(TakeoffBottomPanelComponent))
        .injector.get(TakeoffBottomPanelComponent);
      takeoffBottomComponent.customItemFormCancelled.emit();

      expect(deselectSpyOn).toHaveBeenCalledWith(true);
    });
  });

  describe('Sizes', () => {
    it('should show sizes to choose one size for an item', () => {
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.componentInstance.sizes$ = of(['size 1', 'size 2']);
      fixture.detectChanges();

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);

      expect(takeoffAddItemComponent.sizes).toEqual(['size 1', 'size 2']);
    });

    it('should set size details for a selected estimate line item', () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'setSelectedLineItemSize');
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.detectChanges();

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      takeoffAddItemComponent.sizeChanged.emit('size 1');

      expect(stateService.setSelectedLineItemSize).toHaveBeenCalledWith('size 1');
    });
  });

  describe('getContentProvider', () => {
    const contentProviders = [
      { providerKey: 'assemblies', name: 'assemblies' },
      { providerKey: 'building-data', name: 'building-data' },
      { providerKey: 'item-library', name: 'item-library' },
      { providerKey: 'luckins-uk', name: 'luckins-uk' },
      { providerKey: 'luckins-igh', name: 'luckins-igh' },
      { providerKey: 'topaz-electrical-us', name: 'topaz-electrical-us' },
    ];

    using
      .cases(
        ['assemblies', Catalog.Assemblies],
        ['building-data', Catalog.BuildingData],
        ['item-library', Catalog.ItemLibrary],
        ['luckins-uk', Catalog.Luckins],
        ['luckins-igh', Catalog.LuckinsIGH],
        ['topaz-electrical-us', Catalog.TopazNaElectrical]
      )
      .it(
        'Should return the correct provider associated with the source Catalog if the provider key is Favorites ',
        (providerName: string, source: Catalog) => {
          const fixture = TestBed.createComponent(GraphicalTakeoffComponent);

          const contentProvider: any = fixture.componentInstance.getContentProvider(
            {
              providerKey: 'favorites',
              data: {
                source: source,
              },
            },
            <any>contentProviders
          );

          expect(contentProvider.name).toEqual(providerName);
        }
      );

    using
      .cases(
        ['assemblies', Catalog.Assemblies],
        ['building-data', Catalog.BuildingData],
        ['item-library', Catalog.ItemLibrary],
        ['luckins-uk', Catalog.Luckins],
        ['luckins-igh', Catalog.LuckinsIGH],
        ['topaz-electrical-us', Catalog.TopazNaElectrical]
      )
      .it(
        'Should return the correct provider associated with the the provider key if the providerkey is not favorites ',
        (providerKey: string) => {
          const fixture = TestBed.createComponent(GraphicalTakeoffComponent);

          const contentProvider: any = fixture.componentInstance.getContentProvider(
            { providerKey: providerKey },
            <any>contentProviders
          );

          expect(contentProvider.name).toEqual(providerKey);
        }
      );
  });
});
