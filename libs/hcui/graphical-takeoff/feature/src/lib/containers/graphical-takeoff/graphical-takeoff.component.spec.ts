import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, fakeAsync, flush, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { ToolsService } from '@hcworkspace/canvas';
import {
  AuditTrailRecord,
  CanvasCommand,
  CanvasObject,
  COMMAND,
  EstimateLineItem,
  EstimateLineItemCreationConfig,
  KEY_BINDING_ACTION,
  RunIncludes,
  TakeoffViewModel,
  TOOL_CATEGORY,
  TOOL_TYPE,
  WbsNode,
  TakeoffMode,
  Catalog,
  CANVAS_CALLBACK,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import {
  DxContextMenuDoubleComponent,
  DxPopupTestDoubleComponent,
  DxTemplateTestDoubleDirective,
} from '@hcworkspace/devextreme-test-doubles';
import { Drawing, DrawingsDataAccessConfig, DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { DrawingRotationComponent } from '@hcworkspace/shared/drawings/feature';
import { EstimateTakeoffConfig, RequestOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { GraphicalTakeoffFacade } from '@hcworkspace/hcui/graphical-takeoff/data-access';
import { StateService } from '@hcworkspace/hcui/graphical-takeoff/feature';
import { TakeoffAddCustomItemComponent, TakeoffAddItemComponent } from '@hcworkspace/hcui/takeoff/ui';
import { LoggerConfig, LoggerService, LogsFacade } from '@hcworkspace/logger';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { HotkeysService } from 'angular2-hotkeys';
import DataSource from 'devextreme/data/data_source';
import { using } from 'jasmine-test-cases';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, ReplaySubject, Subject } from 'rxjs';
import { CanvasToolbarComponent, DrawingsCanvasBaseComponent } from '@hcworkspace/shared/annotations/feature';
import { TakeoffBottomPanelComponent } from '../../components/takeoff-bottom-panel/takeoff-bottom-panel.component';
import { GraphicalTakeoffComponent } from './graphical-takeoff.component';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { AnnotationObjectInfo } from '@hcworkspace/shared/annotations/util';
import { SliderPanelComponent } from '@hcworkspace/hcui/shared/ui';
import { ManageExtendedWbsComponent, ManageWorkBreakdownsComponent } from '@hcworkspace/hcui/wbs/feature';
import {
  TakeoffAddItemComponent as TakeoffAddItemFeatureComponent,
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAssemblyItemSearchComponent,
  TakeoffContentService,
} from '@hcworkspace/hcui/estimate-takeoff/feature';

describe('GraphicalTakeoffComponent', () => {
  let component: GraphicalTakeoffComponent;
  let fixture: ComponentFixture<GraphicalTakeoffComponent>;

  const mockGraphicalTakeoffCustomItemsOverview = <any>{
    takeoffAddCustomItem: {
      onFormSubmit: () => {},
      onCancelForm: () => {},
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
        lastUsedNode$: EMPTY,
        featureFavoriteListMgmt$: of(),
        isSwissRegion$: of(false),
        featureNewApplicationNavigation$: of(false),

        addCanvasCommand(command: CanvasCommand) {},
        saveLineItem(estimateLineItem: EstimateLineItem, node: WbsNode) {},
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
        updateSelectedLineItemDescription() {},
        setIsAssemblyDescriptionUniqueError() {},
        setIsLineItemDescriptionUniqueError() {},
      };

      const mockEstimateTakeoffConfig = {};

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

      const takeoffContentServiceStub = MockService(TakeoffContentService, {
        prepareContentForTakeoff: () => {},
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, HttpClientTestingModule, NgSelectModule, FormsModule],
        declarations: [
          GraphicalTakeoffComponent,
          MockComponent(CanvasToolbarComponent),
          MockComponent(DrawingRotationComponent),
          MockComponent(DrawingsCanvasBaseComponent),
          MockComponent(TakeoffToolbarComponent),
          MockComponent(TakeoffAddItemComponent),
          MockComponent(TakeoffBottomPanelComponent),
          MockComponent(SliderPanelComponent),
          MockComponent(TakeoffAddCustomItemComponent),
          MockComponent(TakeoffAssemblyItemSearchComponent),
          MockComponent(ManageExtendedWbsComponent),
          MockComponent(TakeoffAddItemFeatureComponent),
          MockComponent(ManageWorkBreakdownsComponent),
          DxTemplateTestDoubleDirective,
          DxContextMenuDoubleComponent,
          DxPopupTestDoubleComponent,
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: AnnotationObjectInfo, useFactory: () => annotationObjectInfo },
          { provide: ToolsService, useFactory: () => toolsServiceStub },
          { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
          { provide: StateService, useFactory: () => stateServiceStub },
          { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
          { provide: HotkeysService, useFactory: () => ({ add: () => {} }) },
          { provide: DrawingsDataAccessConfig, useFactory: () => mockDrawingConfig },
          { provide: EstimateTakeoffConfig, useFactory: () => mockEstimateTakeoffConfig },
          { provide: GraphicalTakeoffFacade, useFactory: () => mockGraphicalTakeoffFacade },
          { provide: LicenseFacade, useFactory: () => mockLicenseFacade },
          { provide: LoggerService, useValue: {} },
          { provide: LoggerConfig, useValue: {} },
          { provide: LogsFacade, useValue: {} },
          { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
          { provide: TakeoffContentService, useFactory: () => takeoffContentServiceStub },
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

    describe('showFavoritesTakeoff$', () => {
      [
        { hasFeature: true, expected: true },
        { hasFeature: false, expected: false },
      ].forEach(({ hasFeature, expected }) => {
        it(`should be ${expected} when featureFavoriteListMgmt$ is ${hasFeature}`, () => {
          const stateServiceStub = <StateService>TestBed.inject(StateService);
          stateServiceStub.featureFavoriteListMgmt$ = of(hasFeature);

          const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
          const component = fixture.componentInstance;
          fixture.detectChanges();

          component.showFavoritesTakeoff$.subscribe((val) => expect(val).toBe(expected));
        });
      });
    });

    it('should set new application navigation observable based on new application feature from state service', (done: DoneFn) => {
      const stateService = TestBed.inject(StateService);
      stateService.featureNewApplicationNavigation$ = of(true);
      const newNavigationValues = [];

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.isNewApplicationNavigationEnabled$.subscribe((value) => {
        newNavigationValues.push(value);
        done();
      });
      expect(newNavigationValues.length).toBe(1);
      expect(newNavigationValues[0]).toEqual(true);
    });

    it('should set measureType and call updateSelectedLineItemMeasureType on the state Service when onMeasureTypeChanged is called', () => {
      const stateService = TestBed.inject(StateService);
      component.measureType = null;

      spyOn(stateService, 'updateSelectedLineItemMeasureType');
      component.onMeasureTypeChanged('test');

      expect(component.measureType).toBe('test');
      expect(stateService.updateSelectedLineItemMeasureType).toHaveBeenCalled();
    });

    it('should set currentAnnotation with data coming from state service currentAnnotation$', () => {
      const annotationMock = <any>{
        id: 'annotationGroupId-test',
      };

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const stateService = TestBed.inject(StateService);
      stateService.currentAnnotation$ = of(annotationMock);

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.currentAnnotation.id).toEqual(annotationMock.id);
    });

    describe('onTakeOffToolbarSearch()', () => {
      it('should set active bottom panel, close wbs slider, set takeoff mode, and initialize content search', () => {
        component.takeoffMode = null;
        spyOn(component, 'setActiveBottomPanel');
        spyOn(component, 'toggleManageWbsSlider');
        spyOn(component, 'initializeContentSearch');

        component.onTakeOffToolbarSearch();

        expect(component.setActiveBottomPanel).toHaveBeenCalledWith('search');
        expect(component.toggleManageWbsSlider).toHaveBeenCalledWith(false);
        expect(component.takeoffMode).toBe(TakeoffMode.ContentSearch);
        expect(component.initializeContentSearch).toHaveBeenCalled();
      });
    });

    describe('onTakeOffToolbarFavoritesTakeoff()', () => {
      it('should set active bottom panel, close wbs slider, set takeoff mode, and initialize content search', () => {
        component.takeoffMode = null;
        spyOn(component, 'setActiveBottomPanel');
        spyOn(component, 'toggleManageWbsSlider');
        spyOn(component, 'initializeContentSearch');

        component.onTakeOffToolbarFavoritesTakeoff();

        expect(component.setActiveBottomPanel).toHaveBeenCalledWith('favoritesTakeoff');
        expect(component.toggleManageWbsSlider).toHaveBeenCalledWith(false);
        expect(component.takeoffMode).toBe(TakeoffMode.Favorites);
        expect(component.initializeContentSearch).toHaveBeenCalled();
      });
    });

    describe('onTakeOffToolbarAddCustomItem()', () => {
      it('should set active bottom panel, close sliders, and set: takeoff mode, active takeoff, quantity, custom item', () => {
        component.takeoffMode = null;
        component.isActiveTakeoff = true;
        component.customItemQuantity = 56;
        component.newCustomItem = null;
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'toggleAddTakeoffItemSlider');
        spyOn(component, 'setActiveBottomPanel');
        spyOn(component, 'toggleManageWbsSlider');
        spyOn(component, 'emptyNewCustomItemObject').and.callThrough();

        component.onTakeOffToolbarAddCustomItem();

        expect(component.takeoffMode).toBe(TakeoffMode.NewCustomItem);
        expect(component.isActiveTakeoff).toBe(false);
        expect(component.customItemQuantity).toBe(0);
        expect(component.newCustomItem).toBeTruthy();
        expect(component.setActiveBottomPanel).toHaveBeenCalledWith('addCustomItem');
        expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(false);
        expect(component.toggleManageWbsSlider).toHaveBeenCalledWith(false);
        expect(component.emptyNewCustomItemObject).toHaveBeenCalled();
      });
    });

    describe('onTakeOffToolbarAuditTrail()', () => {
      it('should set activeBottomPanel to auditTrail and close wbs slider', () => {
        spyOn(component, 'setActiveBottomPanel');
        spyOn(component, 'toggleManageWbsSlider');

        component.onTakeOffToolbarAuditTrail();

        expect(component.setActiveBottomPanel).toHaveBeenCalledWith('auditTrail');
        expect(component.toggleManageWbsSlider).toHaveBeenCalledWith(false);
      });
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

    it('should set the selected estimate id on ngOnInit', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('Estimate123');
      component.selectedEstimateId = null;
      component.ngOnInit();
      fixture.detectChanges();
      expect(component.selectedEstimateId).toEqual('Estimate123');
    });

    it('should set the User Id on ngOnInit', () => {
      const stateService = TestBed.inject(StateService);
      stateService.userId$ = of('booya');
      component.selectedEstimateId = null;
      component.ngOnInit();
      fixture.detectChanges();
      expect(component.userId).toEqual('booya');
    });

    it('currentLineItemQuantity$ from state service should set the quantity field on the estimate line item and the customItemQuantity', () => {
      const stateService = TestBed.inject(StateService);
      stateService.updateSelectedLineItemQuantity = jasmine.createSpy('updateSelectedLineItemQuantity');

      component.takeoffMode = TakeoffMode.ExistingCustomItem;
      component.estimateLineItem = <EstimateLineItem>{ quantity: 0 };
      component.annotationQuantity$ = of(3);
      component.customItemQuantity = 0;

      component.ngOnInit();
      fixture.detectChanges();

      expect(stateService.updateSelectedLineItemQuantity).toHaveBeenCalledWith(3);
      expect(component.customItemQuantity).toBe(3);
    });

    it('currentLineItemQuantity$ from state service should set the quantity field on the new custom item object when the takeoff mode is new custom item', () => {
      component.newCustomItem = <any>{ quantity: 0 };
      component.takeoffMode = TakeoffMode.NewCustomItem;
      component.annotationQuantity$ = of(3);

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.newCustomItem.quantity).toEqual(3);
    });

    it('should set the top position and height of add takeoff item slider panel to old values when not using new navigation', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureNewApplicationNavigation$ = of(false);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.componentInstance.takeoffMode = TakeoffMode.ExistingCustomItem;
      fixture.detectChanges();

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      expect(takeoffAddItemComponent.panelHeight).toEqual('calc(100% - 96px)');
      expect(takeoffAddItemComponent.panelTopPosition).toEqual('48px');
    });

    it('should set the top position and height of add takeoff item slider panel to new values when using new navigation', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureNewApplicationNavigation$ = of(true);
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.componentInstance.takeoffMode = TakeoffMode.Favorites;
      fixture.detectChanges();

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);

      expect(takeoffAddItemComponent.panelHeight).toEqual('calc(100% - 88px)');
      expect(takeoffAddItemComponent.panelTopPosition).toEqual('40px');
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

    it('onCanvasAnnotationsDeleted() should call deleteTakeoff with the estimateLIneItemId when delete is clicked', () => {
      const mockItemIdDelete = { itemId: '123456', itemDescription: null };

      spyOn(component, 'deleteTakeoff');

      component.onCanvasAnnotationsDeleted(mockItemIdDelete);
      fixture.detectChanges();
      expect(component.deleteTakeoff).toHaveBeenCalledWith(mockItemIdDelete.itemId, mockItemIdDelete.itemDescription);
    });

    describe('canvas toolbar', () => {
      it('onScaleChanged() calls updateEstimateItemsForScaleChange()', () => {
        const updateEstimateItemsForScaleChangeSpy = spyOn(component, 'updateEstimateItemsForScaleChange');

        const mockDrawingId = '1234';
        const mockMultiplier = 2;
        const mockScale = <any>{ activeDrawing: { id: mockDrawingId }, scaleMultiplier: mockMultiplier };

        component.onScaleChanged(mockScale);
        expect(updateEstimateItemsForScaleChangeSpy).toHaveBeenCalledWith(mockDrawingId, mockMultiplier);
      });

      it('onScaleChanged() when no drawing set calls updateEstimateItemsForScaleChange() with drawing id undefined', () => {
        const updateEstimateItemsForScaleChangeSpy = spyOn(component, 'updateEstimateItemsForScaleChange');

        const mockMultiplier = 2;
        const mockScale = <any>{ activeDrawing: null, scaleMultiplier: mockMultiplier };

        component.onScaleChanged(mockScale);
        expect(updateEstimateItemsForScaleChangeSpy).toHaveBeenCalledWith(undefined, mockMultiplier);
      });
    });

    describe('onHandleOnCanvasDrawingChanged', () => {
      it('should call onHandleOnCanvasDrawingChanged when isDigitalDrawing is true', () => {
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'toggleAddTakeoffItemSlider');

        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        const canvasDrawingChanged = {
          drawingId: 'selectedDrawingId_1234',
          isScaleSet: true,
          isDigitalDrawing: true,
          drawingName: 'selectedDrawingName_5678',
        };
        component.onHandleOnCanvasDrawingChanged(canvasDrawingChanged);

        expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(false);
      });

      it('should call onHandleOnCanvasDrawingChanged when isDigitalDrawing is false', () => {
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'toggleAddTakeoffItemSlider');

        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        const canvasDrawingChanged = {
          drawingId: 'selectedDrawingId_1234',
          isScaleSet: false,
          isDigitalDrawing: false,
          drawingName: 'selectedDrawingName_5678',
        };
        component.onHandleOnCanvasDrawingChanged(canvasDrawingChanged);

        expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(false);
      });

      it('should not toggle takeoff item slider if changed drawing is active drawing', () => {
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'toggleAddTakeoffItemSlider');

        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        component.activeDrawing = { id: 'selectedDrawingId_1234' };
        component.isScaleSet = false;
        const canvasDrawingChanged = {
          drawingId: 'selectedDrawingId_1234',
          isScaleSet: false,
          isDigitalDrawing: false,
          drawingName: 'selectedDrawingName_5678',
        };
        component.onHandleOnCanvasDrawingChanged(canvasDrawingChanged);

        expect(stateService.toggleAddTakeoffItemSlider).not.toHaveBeenCalled();
      });

      it('should close bottom panel if canvas drawing changed', () => {
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'toggleAddTakeoffItemSlider');
        spyOn(stateService, 'toggleManageWbsSlider');

        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const canvasDrawingChanged = {
          drawingId: 'selectedDrawingId_1234',
          isScaleSet: false,
          isDigitalDrawing: true,
          drawingName: 'selectedDrawingName_5678',
        };
        component.onHandleOnCanvasDrawingChanged(canvasDrawingChanged);

        const takeoffToolbar = fixture.debugElement
          .query(By.directive(TakeoffToolbarComponent))
          .injector.get(TakeoffToolbarComponent);
        expect(takeoffToolbar.activeToolbarItem).toBeUndefined();
        expect(component.isBottomPanelOpen).toBeFalsy();
        expect(stateService.toggleManageWbsSlider).toHaveBeenCalledWith(false);
      });

      it('should show audit trail tab on bottom panel if drawings changed and scale has been set', () => {
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'toggleAddTakeoffItemSlider');

        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const canvasDrawingChanged = {
          drawingId: 'selectedDrawingId_1234',
          isScaleSet: false,
          isDigitalDrawing: false,
          drawingName: 'selectedDrawingName_5678',
        };
        component.onHandleOnCanvasDrawingChanged(canvasDrawingChanged);
        fixture.detectChanges();

        const takeoffToolbar = fixture.debugElement
          .query(By.directive(TakeoffToolbarComponent))
          .injector.get(TakeoffToolbarComponent);
        expect(component.activeBottomPanel).toEqual('auditTrail');
        expect(takeoffToolbar.activeToolbarItem).toEqual(ToolbarOptions.AuditTrail);
        expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(false);
      });

      it('should not set audit trail as active tab on bottom panel if already on audit trail', () => {
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'toggleAddTakeoffItemSlider');

        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const canvasDrawingChanged = {
          drawingId: 'selectedDrawingId_1234',
          isScaleSet: false,
          isDigitalDrawing: false,
          drawingName: 'selectedDrawingName_5678',
        };
        component.activeBottomPanel = 'auditTrail';
        spyOn(component, 'onTakeOffToolbarAuditTrail');

        component.onHandleOnCanvasDrawingChanged(canvasDrawingChanged);

        expect(component.onTakeOffToolbarAuditTrail).not.toHaveBeenCalled();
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
      it('should call takeoffAddCustomItem.onFormSubmit() when takeoff mode is new custom item', () => {
        component.takeoffBottomPanel.graphicalTakeoffCustomItemsOverview = mockGraphicalTakeoffCustomItemsOverview;
        const submitSpy = spyOn(
          component.takeoffBottomPanel.graphicalTakeoffCustomItemsOverview.takeoffAddCustomItem,
          'onFormSubmit'
        );
        component.takeoffMode = TakeoffMode.NewCustomItem;

        component.onCanvasCallback({ name: CANVAS_CALLBACK.endRunCallBack });

        expect(submitSpy).toHaveBeenCalled();
      });

      it('should call takeoffAddItemComponent.onFormSubmit() when takeoff mode is existing custom item', () => {
        component.takeoffAddItemComponent = <any>{ onFormSubmit: () => {} };
        const submitSpy = spyOn(component.takeoffAddItemComponent, 'onFormSubmit');
        component.takeoffMode = TakeoffMode.ExistingCustomItem;

        component.onCanvasCallback({ name: CANVAS_CALLBACK.endRunCallBack });

        expect(submitSpy).toHaveBeenCalled();
      });

      it('should call takeoffAddItemComponent.onFormSubmit() when takeoff mode is content search', () => {
        component.takeoffAddItemComponent = <any>{ onFormSubmit: () => {} };
        const submitSpy = spyOn(component.takeoffAddItemComponent, 'onFormSubmit');
        component.takeoffMode = TakeoffMode.Favorites;

        component.onCanvasCallback({ name: CANVAS_CALLBACK.endRunCallBack });
        component.endRun();

        expect(submitSpy).toHaveBeenCalled();
      });
    });
  });

  describe('test defaults overwritten', () => {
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

  describe('onHandleOnCanvasDrawingChanged', () => {
    const mockDrawingChangedEvent = {
      drawingId: 'selectedDrawingId_1234',
      isScaleSet: true,
      isDigitalDrawing: true,
      drawingName: 'selectedDrawingName_5678',
    };

    it('should hide the takeoff item slider', () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'toggleAddTakeoffItemSlider');

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.onHandleOnCanvasDrawingChanged(mockDrawingChangedEvent);
      expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(false);
    });

    it('should call onTakeOffToolbarAuditTrail if the scale is set', () => {
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'onTakeOffToolbarAuditTrail');

      component.onHandleOnCanvasDrawingChanged(mockDrawingChangedEvent);
      fixture.detectChanges();
      expect(component.onTakeOffToolbarAuditTrail).toHaveBeenCalled();
    });
  });

  describe('estimateLineItem form', () => {
    describe('onCancelForm', () => {
      it('should cancel current takeoff, clear selected line item, and re-open the bottom panel for all takeoff modes', () => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        component.formCancelled = false;
        component.isBottomPanelOpen = false;
        component.takeoffMode = null;
        const stateService = TestBed.inject(StateService);
        const clearSpy = spyOn(stateService, 'clearSelectedLineItem');
        const cancelSpy = spyOn(stateService, 'cancelCurrentTakeoff');

        component.onCancelForm();

        expect(clearSpy).toHaveBeenCalled();
        expect(cancelSpy).toHaveBeenCalled();
        expect(component.isBottomPanelOpen).toBe(true);
        expect(component.formCancelled).toBe(true);
      });

      it('should deselect custom item row and reset newCustomItem when takeoff mode is NewCustomItem', () => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        component.newCustomItem = null;
        component.takeoffMode = TakeoffMode.NewCustomItem;
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'clearSelectedLineItem');
        spyOn(stateService, 'cancelCurrentTakeoff');
        const deselectSpy = spyOn(component.shouldDeselectCustomItemRow, 'next');
        const emptyNewItemSpy = spyOn(component, 'emptyNewCustomItemObject').and.callThrough();

        component.onCancelForm();

        expect(emptyNewItemSpy).toHaveBeenCalled();
        expect(deselectSpy).toHaveBeenCalledWith(true);
        expect(component.newCustomItem).toBeTruthy();
      });

      it('should deselect custom item row, close takeoff slider, and reset newCustomItem and takeoff mode when takeoff mode is ExistingCustomItem', () => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        component.newCustomItem = null;
        component.takeoffMode = TakeoffMode.ExistingCustomItem;
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'clearSelectedLineItem');
        spyOn(stateService, 'cancelCurrentTakeoff');
        spyOn(stateService, 'toggleAddTakeoffItemSlider');
        const deselectSpy = spyOn(component.shouldDeselectCustomItemRow, 'next');
        const emptyNewItemSpy = spyOn(component, 'emptyNewCustomItemObject').and.callThrough();

        component.onCancelForm();

        expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(false);
        expect(emptyNewItemSpy).toHaveBeenCalled();
        expect(deselectSpy).toHaveBeenCalledWith(true);
        expect(component.newCustomItem).toBeTruthy();
        expect(component.takeoffMode.toString()).toEqual(TakeoffMode.NewCustomItem.toString());
      });

      it(`should call toggleAddTakeoffItemSlider and set activeToolBarItem when takeoff mode is favorites`, () => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        component.takeoffMode = TakeoffMode.Favorites;
        component.activeToolbarItem = null;
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'clearSelectedLineItem');
        spyOn(stateService, 'cancelCurrentTakeoff');
        spyOn(stateService, 'toggleAddTakeoffItemSlider');

        component.onCancelForm();

        expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(false);
        expect(component.activeToolbarItem).toBeTruthy();
      });
    });

    it('clearing the quantity field should reset the current annotation when the form is not submitted or cancelled', fakeAsync(() => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.takeoffMode = TakeoffMode.Favorites;
      fixture.detectChanges();

      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'resetCurrentTakeoff');
      spyOn(stateService, 'createAnnotationGroup');

      component.takeoffMode = TakeoffMode.Favorites;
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
      component.takeoffMode = TakeoffMode.ExistingCustomItem;
      fixture.detectChanges();

      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'createAnnotationGroup');
      stateService.selectedLineItem$ = of(<any>{
        id: 'line-item-id',
        itemId: 'item-id',
        name: 'newItem',
        measureType: 'length',
      });

      component.estimateLineItem = <any>{ id: 'line-item-id', measureType: 'count' };
      component.activeDrawing = { isDigitalDrawing: true };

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
      stateService.selectedLineItem$ = of(<any>{
        id: 'line-item-id',
        itemId: 'item-id',
        name: 'newItem',
        measureType: 'count',
      });

      component.takeoffMode = TakeoffMode.Favorites;
      component.activeDrawing = { id: 'drawingId', isDigitalDrawing: true };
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
      stateService.selectedLineItem$ = of(<any>{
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

    it('should call estimateLineItemService when an item was added', () => {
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

      const addItemSubject = new Subject();
      const options = new ContentSearchOptions();
      options.api = <any>{
        events: {
          searchItemAdded$: addItemSubject.asObservable(),
        },
      };

      const createItemSpy = spyOn(stateService, 'createEstimateLineItem').and.callFake(() => {});

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.takeoffMode = TakeoffMode.Favorites;
      component.activeDrawing = {
        id: 'mockDrawingId1',
        name: 'MockSVGDrawing',
      };

      fixture.componentInstance.onSearchReady(options);

      addItemSubject.next(<any>{ providerKey: 'graphicaltakeoffitemprovider', data: { id: '1' } });

      const mockCreationConfig: EstimateLineItemCreationConfig = {
        itemId: '1',
        estimateId: 'estimate-1',
        contentProvider: contentProviders[0],
        drawingId: 'mockDrawingId1',
        drawingName: 'MockSVGDrawing',
      };

      expect(createItemSpy).toHaveBeenCalledWith(mockCreationConfig);
    });

    it('should not show assembly or item description duplicate error message while takeoff assembly', () => {
      const stateService: StateService = TestBed.inject(StateService);
      spyOn(stateService, 'setIsAssemblyDescriptionUniqueError');
      spyOn(stateService, 'setIsLineItemDescriptionUniqueError');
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

      const addItemSubject = new Subject();
      const options = new ContentSearchOptions();
      options.api = <any>{
        events: {
          searchItemAdded$: addItemSubject.asObservable(),
        },
      };

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.activeDrawing = {
        id: 'mockDrawingId1',
        name: 'MockSVGDrawing',
      };
      component.takeoffMode = TakeoffMode.Favorites;
      component.onSearchReady(options);

      addItemSubject.next(<any>{ providerKey: 'graphicaltakeoffitemprovider', data: { id: '1' } });

      expect(stateService.setIsLineItemDescriptionUniqueError).toHaveBeenCalledWith(false);
      expect(stateService.setIsAssemblyDescriptionUniqueError).toHaveBeenCalledWith(false);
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

      const addItemSubject = new Subject();
      const options = new ContentSearchOptions();
      options.api = <any>{
        events: {
          searchItemAdded$: addItemSubject.asObservable(),
        },
      };

      const createItemSpy = spyOn(stateService, 'createEstimateLineItem').and.callFake(() => {});

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.takeoffMode = TakeoffMode.Favorites;
      component.contentSearchOptions = options;
      component.activeDrawing = {
        id: 'mockDrawingId1',
        name: 'MockSVGDrawing',
      };
      fixture.detectChanges();

      component.onSearchReady(options);

      // Act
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
      component.takeoffMode = TakeoffMode.ExistingCustomItem;
      component.isAddTakeoffBusy = true;
      fixture.detectChanges();

      selectItemSubject.next(<any>{ id: 'line-item-id', itemId: 'item-id', name: 'newItem' });
      fixture.detectChanges();

      const addTakeoffPanel = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);

      expect(addTakeoffPanel.showBusy).toBeFalsy();
    });

    describe('setupSaveAnnotations()', () => {
      describe('saveAnnotationsSuccess$', () => {
        it('should cancel current takeoff, clear selected line item, and re-open the bottom panel for all takeoff modes', fakeAsync(() => {
          const stateService: StateService = TestBed.inject(StateService);
          const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
          graphicalTakeoffFacade.saveAnnotationsSuccess$ = of(true);
          const clearSpy = spyOn(stateService, 'clearSelectedLineItem');
          const cancelSpy = spyOn(stateService, 'cancelCurrentTakeoff');
          fixture = TestBed.createComponent(GraphicalTakeoffComponent);
          component = fixture.componentInstance;
          component.isBottomPanelOpen = false;
          component.takeoffMode = null;

          fixture.detectChanges();
          component.ngOnInit();
          flush();

          expect(clearSpy).toHaveBeenCalled();
          expect(cancelSpy).toHaveBeenCalled();
          expect(component.isBottomPanelOpen).toBe(true);
        }));

        it(`should close the add takeoff slider, unbusy the spinner, and set: form canceled, active toolbar item, and line item when takeoff mode is Favorites`, fakeAsync(() => {
          const stateService: StateService = TestBed.inject(StateService);
          spyOn(stateService, 'clearSelectedLineItem');
          spyOn(stateService, 'cancelCurrentTakeoff');
          spyOn(stateService, 'toggleAddTakeoffItemSlider');
          const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
          graphicalTakeoffFacade.saveAnnotationsSuccess$ = of(true);
          fixture = TestBed.createComponent(GraphicalTakeoffComponent);
          component = fixture.componentInstance;
          component.takeoffMode = TakeoffMode.Favorites;
          component.formCancelled = false;
          component.isAddTakeoffBusy = true;
          component.activeToolbarItem = null;
          component.estimateLineItem = null;

          fixture.detectChanges();
          component.ngOnInit();
          flush();

          expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(false);
          expect(component.formCancelled).toBe(true);
          expect(component.isAddTakeoffBusy).toBe(false);
          expect(component.activeToolbarItem).toBeTruthy();
          expect(component.estimateLineItem).toEqual(<any>{});
        }));

        it('should close the add takeoff slider, unbusy the spinner, and set: form canceled, active toolbar item, takeoff mode, and line item, when takeoff mode is ExistingCustomItem', fakeAsync(() => {
          const stateService: StateService = TestBed.inject(StateService);
          spyOn(stateService, 'clearSelectedLineItem');
          spyOn(stateService, 'cancelCurrentTakeoff');
          spyOn(stateService, 'toggleAddTakeoffItemSlider');
          const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
          graphicalTakeoffFacade.saveAnnotationsSuccess$ = of(true);
          fixture = TestBed.createComponent(GraphicalTakeoffComponent);
          component = fixture.componentInstance;
          component.takeoffMode = TakeoffMode.ExistingCustomItem;
          component.formCancelled = false;
          component.isAddTakeoffBusy = true;
          component.activeToolbarItem = null;
          component.estimateLineItem = null;

          fixture.detectChanges();
          component.ngOnInit();
          flush();

          expect(component.estimateLineItem).toEqual(<any>{});
          expect(component.isAddTakeoffBusy).toBe(false);
          expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(false);
          expect(component.formCancelled).toBe(true);
          expect(component.takeoffMode.toString()).toBe(TakeoffMode.NewCustomItem.toString());
        }));

        it('should set formSubmitted false and reset newCustomItem when takeoff mode is NewCustomItem', fakeAsync(() => {
          const stateService: StateService = TestBed.inject(StateService);
          spyOn(stateService, 'clearSelectedLineItem');
          spyOn(stateService, 'cancelCurrentTakeoff');
          const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
          graphicalTakeoffFacade.saveAnnotationsSuccess$ = of(true);
          fixture = TestBed.createComponent(GraphicalTakeoffComponent);
          component = fixture.componentInstance;
          const emptyNewItemSpy = spyOn(component, 'emptyNewCustomItemObject').and.callThrough();
          component.takeoffMode = TakeoffMode.NewCustomItem;
          component.formSubmitted = true;
          component.newCustomItem = null;

          fixture.detectChanges();
          component.ngOnInit();
          flush();

          expect(emptyNewItemSpy).toHaveBeenCalled();
          expect(component.newCustomItem).toBeTruthy();
          expect(component.formSubmitted).toBe(false);
        }));
      });

      describe('saveAnnotationsFailure$', () => {
        it('should unbusy the add takeoff panel when a saveAnnotationsFailure$ emits true', () => {
          const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
          graphicalTakeoffFacade.saveAnnotationsFailure$ = of(true);
          const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
          const component = fixture.componentInstance;
          spyOn(component, 'isItemValid').and.returnValue(true);
          component.isAddTakeoffBusy = true;
          component.takeoffMode = TakeoffMode.Favorites;
          fixture.detectChanges();

          const addTakeoffPanel = fixture.debugElement
            .query(By.directive(TakeoffAddItemComponent))
            .injector.get(TakeoffAddItemComponent);

          expect(addTakeoffPanel.showBusy).toBeFalsy();
        });
      });
    });

    describe('commitTakeoff()', () => {
      it('should do nothing when the item is invalid', () => {
        const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
        spyOn(graphicalTakeoffFacade, 'saveAnnotations');
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        spyOn(component, 'isItemValid').and.returnValue(false);
        component.takeoffMode = TakeoffMode.Favorites;
        component.isAddTakeoffBusy = false;
        component.formSubmitted = false;

        component.commitTakeoff();

        expect(graphicalTakeoffFacade.saveAnnotations).not.toHaveBeenCalled();
        expect(component.formSubmitted).toBe(false);
        expect(component.isAddTakeoffBusy).toBe(false);
      });

      it('should set form submitted, busy the spinner, and save annotations as default behavior', () => {
        const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
        spyOn(graphicalTakeoffFacade, 'saveAnnotations');
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        spyOn(component, 'isItemValid').and.returnValue(true);
        component.takeoffMode = null;
        component.isAddTakeoffBusy = false;
        component.formSubmitted = false;

        component.commitTakeoff();

        expect(graphicalTakeoffFacade.saveAnnotations).toHaveBeenCalled();
        expect(component.formSubmitted).toBe(true);
        expect(component.isAddTakeoffBusy).toBe(true);
      });

      it('should set isCustomItemSpinnerVisible with true when takeoff mode is NewCustomItem', () => {
        const stateService: StateService = TestBed.inject(StateService);
        const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
        spyOn(graphicalTakeoffFacade, 'saveAnnotations');
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        spyOn(component, 'isItemValid').and.returnValue(true);
        component.takeoffMode = TakeoffMode.NewCustomItem;

        component.commitTakeoff();

        expect(component.isCustomItemSpinnerVisible).toBeTruthy();
      });

      it('should busy the add takeoff panel after a line item is submitted', () => {
        const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
        spyOn(graphicalTakeoffFacade, 'saveAnnotations');
        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'isItemValid').and.returnValue(true);
        component.isAddTakeoffBusy = false;
        component.takeoffMode = TakeoffMode.Favorites;
        fixture.detectChanges();

        component.commitTakeoff();
        fixture.detectChanges();

        const addTakeoffPanel = fixture.debugElement
          .query(By.directive(TakeoffAddItemComponent))
          .injector.get(TakeoffAddItemComponent);
        expect(addTakeoffPanel.showBusy).toBeTruthy();
      });
    });
  });

  describe('updateAnnotationsAndEstimateItemsForScaleChange', () => {
    it('should not reload the audit trail and annotations for the drawing when the scale change is complete when the drawing has no existing annotations', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;

      fixture.detectChanges();

      const stateService = TestBed.inject(StateService);
      const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);

      spyOn(stateService, 'loadAnnotationsForDrawing');
      spyOn(stateService, 'reloadAuditTrail');
      spyOn(graphicalTakeoffFacade, 'updateScale');

      component.updateEstimateItemsForScaleChange('test', 2);

      expect(stateService.reloadAuditTrail).not.toHaveBeenCalled();
      expect(stateService.loadAnnotationsForDrawing).not.toHaveBeenCalled();
    });
  });

  it('should set wbsNodes$ with customerWbsNodes$', () => {
    const stateService = TestBed.inject(StateService);
    stateService.lastUsedNode$ = of(null);
    stateService.customerWbsNodes$ = of(<WbsNode[]>{});

    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const emit = [];
    component.wbsNodes$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(<WbsNode[]>{});
  });

  it('should set selectedWbsNode$ with lastUsedNode$', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const wbsNode: WbsNode = { nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834' };
    stateService.lastUsedNode$ = of(<WbsNode>wbsNode);

    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emit = [];
    component.selectedWbsNode$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(wbsNode);
  });

  it('should set selectedWbsNode$ to EMPTY', () => {
    const stateService: StateService = TestBed.inject(StateService);

    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.selectedWbsNode$).toBe(EMPTY);
  });

  it('should call the state service when the description is changed', () => {
    const stateService = TestBed.inject(StateService);
    spyOn(stateService, 'updateSelectedLineItemDescription');

    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;

    component.onEstimateLineItemDescriptionChanged('New description');
    fixture.detectChanges();

    expect(stateService.updateSelectedLineItemDescription).toHaveBeenCalledWith('New description');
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

  describe('getMeasureType()', () => {
    [TakeoffMode.Favorites, TakeoffMode.ExistingCustomItem].forEach((takeoffMode) => {
      it(`should return estimate item measure type when takeoff mode is ${TakeoffMode[takeoffMode]}`, () => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        component.estimateLineItem = <any>{ measureType: 'count' };
        component.takeoffMode = takeoffMode;

        const result = component.getMeasureType();

        expect(result).toEqual('count');
      });
    });

    it('should return custom item measure type when takeoff mode is NewCustomItem', () => {
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.newCustomItem = <any>{ measureType: 'length' };
      component.takeoffMode = TakeoffMode.NewCustomItem;

      const result = component.getMeasureType();

      expect(result).toEqual('length');
    });
  });

  describe('getItemId', () => {
    using
      .cases([TakeoffMode.ExistingCustomItem], [TakeoffMode.Favorites])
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
    component.takeoffMode = TakeoffMode.Favorites;
    component.estimateLineItem = <any>{
      id: 'estimate-item-id',
      measureType: 'count',
      itemDescription: 'estimate-item',
    };
    component.newCustomItem = <any>{ id: 'custom-item-id', measureType: 'length', itemDescription: 'custom item name' };

    const result = component.isItemValid();

    expect(result).toBe(false);
  });

  describe('Show add item slider and close bottom panel', () => {
    it('should set slider open status as true and close bottom panel when item in search results is selected for takeoff', () => {
      const stateService = TestBed.inject(StateService);

      stateService.selectedEstimateId$ = of('Estimate_Id');
      stateService.contentProviders$ = of(<any>[{ providerKey: 'key-1' }, { providerKey: 'key-2' }]);
      spyOn(stateService, 'toggleAddTakeoffItemSlider');

      const addItemSubject = new Subject();
      const options = new ContentSearchOptions();
      options.api = <any>{
        events: {
          searchItemAdded$: addItemSubject.asObservable(),
        },
      };

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.detectChanges();
      fixture.componentInstance.takeoffMode = TakeoffMode.Favorites;

      fixture.componentInstance.onSearchReady(options);
      const closeSpy = spyOn(fixture.componentInstance, 'closeActiveBottomPanel');

      addItemSubject.next({ providerKey: 'key-2', data: { id: 'id-2' } });
      fixture.detectChanges();

      expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(true);
      expect(closeSpy).toHaveBeenCalled();
    });

    it('should show slider when select the item from search results', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isAddTakeoffItemSliderOpened$ = of(true);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.componentInstance.takeoffMode = TakeoffMode.Favorites;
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

      stateService.selectedEstimateId$ = of('Estimate_Id');
      stateService.contentProviders$ = of(<any>[{ providerKey: 'key-1' }, { providerKey: 'key-2' }]);

      const addItemSubject = new Subject();
      const options = new ContentSearchOptions();
      options.api = <any>{
        events: {
          searchItemAdded$: addItemSubject.asObservable(),
        },
      };

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.detectChanges();
      fixture.componentInstance.takeoffMode = TakeoffMode.Favorites;
      fixture.componentInstance.onSearchReady(options);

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

      fixture.componentInstance.takeoffMode = TakeoffMode.Favorites;
      selectedEstimateSubject.next(<any>{ id: 'line-item-id', itemId: 'itemId-1' });
      fixture.detectChanges();

      const addTakeoffPanel = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);

      expect(addTakeoffPanel.showBusy).toBeFalsy();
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

    it('should NOT create an annotation group when the current annotation was set', () => {
      const mockCustomItem = { itemDescription: 'Item 1', measureType: 'count' };
      const stateService = TestBed.inject(StateService);
      const createAnnotationGroupSpy = spyOn(stateService, 'createAnnotationGroup');

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;

      const annotationGroup: AnnotationGroup = <any>{
        id: 'id',
        drawingId: 'drawing-id',
        estimateId: 'estimate-id',
      };
      stateService.currentAnnotation$ = of(annotationGroup);
      component.selectedEstimateId = 'estimate-id';
      component.activeDrawing = { id: 'drawing-id' };
      component.newCustomItem = <any>{ id: 'custom-item-id' };

      fixture.detectChanges();

      component.handleCustomItemChanged(mockCustomItem);

      expect(createAnnotationGroupSpy).not.toHaveBeenCalled();
    });

    it('should create an annotation group when current annotation is no set', () => {
      const mockCustomItem = { itemDescription: 'Item 1', measureType: 'count' };
      const stateService = TestBed.inject(StateService);
      const createAnnotationGroupSpy = spyOn(stateService, 'createAnnotationGroup');

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      const onMeasureTypeChangedSpy = spyOn(component, 'onMeasureTypeChanged');
      stateService.currentAnnotation$ = of(null);

      component.selectedEstimateId = 'estimate-id';
      component.activeDrawing = { id: 'drawing-id' };
      component.newCustomItem = <any>{ id: 'custom-item-id' };

      fixture.detectChanges();

      component.handleCustomItemChanged(mockCustomItem);

      expect(createAnnotationGroupSpy).toHaveBeenCalled();
    });

    it('should clear the quantity when the quantity is cleared in the custom item form', () => {
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const quantityClearedSpy = spyOn(component, 'handleEstimateLineItemQuantityCleared');

      const mockCustomItem = { id: 'custom-item-id', itemDescription: 'Item 1', measureType: 'count' };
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
        component.currentAnnotation = <any>{ annotations: [] };

        component.handleCustomItemFormSubmitted({ estimateItem: mockEstimateLineItem, node: <any>{} });
        fixture.detectChanges();

        expect(commitTakeoffSpy).toHaveBeenCalled();
      });

      it('should save the line item using the custom items properties', () => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;

        spyOn(component, 'commitTakeoff');
        const saveLineItemSpy = spyOn(component.stateService, 'saveLineItem');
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
          annotationGroupId: 'current-annotation-group-id',
        };

        component.activeDrawing = <any>{ id: 'draw-1', name: 'test drawing' };
        component.newCustomItem = <any>{ id: 'estimate-item-id-custom', measureType: 'count' };
        component.currentAnnotation = <any>{
          id: 'current-annotation-group-id',
          annotations: [{ id: 'annotation-id' }],
        };

        component.handleCustomItemFormSubmitted({ estimateItem: mockEstimateLineItem, node: <any>{} });
        fixture.detectChanges();

        expect(saveLineItemSpy).toHaveBeenCalledWith(updatedLineItem, {});
      });
    });

    describe('handleCreateCustomItem', () => {
      it('should call closeActiveBottomPanel()', () => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        spyOn(component, 'closeActiveBottomPanel');

        component.handleCreateCustomItem();

        expect(component.closeActiveBottomPanel).toHaveBeenCalled();
      });
    });

    describe('handleCustomItemSelected', () => {
      it('set selected line item, open takeoff slider, and close bottom panel as default behavior', () => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'setSelectedLineItem');
        spyOn(stateService, 'toggleAddTakeoffItemSlider');
        spyOn(component, 'closeActiveBottomPanel');

        component.handleCustomItemSelected(<any>{ id: 'exists' });

        expect(component.closeActiveBottomPanel).toHaveBeenCalled();
        expect(stateService.setSelectedLineItem).toHaveBeenCalled();
        expect(stateService.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(true);
      });

      it('should set takeoffMode to ExistingCustomItem with truthy input value', () => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        component.takeoffMode = null;
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'setSelectedLineItem');
        spyOn(stateService, 'toggleAddTakeoffItemSlider');
        spyOn(component, 'closeActiveBottomPanel');

        component.handleCustomItemSelected(<any>{ id: 'exists' });

        expect(component.takeoffMode).toEqual(TakeoffMode.ExistingCustomItem);
      });

      it('should set takeoffMode to NewCustomItem with falsy input value', () => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        component.takeoffMode = null;
        component.newCustomItem = <any>{ id: 'asdf', measureType: null };
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'setSelectedLineItem');
        spyOn(stateService, 'toggleAddTakeoffItemSlider');
        spyOn(component, 'closeActiveBottomPanel');

        component.handleCustomItemSelected(null);

        expect(component.takeoffMode).toEqual(TakeoffMode.NewCustomItem);
      });
    });
  });

  describe('handleEstimateLineItemFormSubmitted', () => {
    it('should allow for currentAnnotation being null', () => {
      const stateService: StateService = TestBed.inject(StateService);

      const mockEstimateLineItem = <any>{
        id: 'estimate-item-id',
        itemDescription: 'Item',
        quantity: 1,
        measureType: 'count',
        isAssembly: true,
        children: [<any>{ itemDescription: 'child item', drawingName: 'drawing' }],
        annotationGroupId: null,
      };
      const mockWbsNode = <any>{
        id: 'nodeId',
        nodeName: 'wbsNode',
      };

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const commitTakeoffSpy = spyOn(component, 'commitTakeoff');
      const saveLineItemSpy = spyOn(stateService, 'saveLineItem');
      component.currentAnnotation = null;

      component.handleEstimateLineItemFormSubmitted({ estimateItem: mockEstimateLineItem, node: mockWbsNode });

      expect(commitTakeoffSpy).toHaveBeenCalled();
      expect(saveLineItemSpy).toHaveBeenCalledWith(mockEstimateLineItem, mockWbsNode);
      expect(mockEstimateLineItem.annotationGroupId).toBeNull();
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
        annotationGroupId: 'current-annotation-group-id',
      };
      const mockWbsNode = <any>{
        id: 'nodeId',
        nodeName: 'wbsNode',
      };

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const commitTakeoffSpy = spyOn(component, 'commitTakeoff');
      const saveLineItemSpy = spyOn(stateService, 'saveLineItem');
      component.currentAnnotation = <any>{ id: 'new-annotation-group-id', annotations: [{ id: 'annotation-id' }] };

      component.handleEstimateLineItemFormSubmitted({ estimateItem: mockEstimateLineItem, node: mockWbsNode });

      expect(commitTakeoffSpy).toHaveBeenCalled();
      expect(saveLineItemSpy).toHaveBeenCalledWith(mockEstimateLineItem, mockWbsNode);
      expect(mockEstimateLineItem.annotationGroupId).toEqual('new-annotation-group-id');
    });
  });

  it('updateAnnotationGroup should call updateAnnotationGroup on the graphicalTakeoffFacade', () => {
    const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
    const updateAnnotationGroupSpy = spyOn(graphicalTakeoffFacade, 'updateAnnotationGroup');

    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;

    const mockEventData = { annotationGroup: {}, quantity: 3 };
    component.updateAnnotationGroup(mockEventData);
    expect(updateAnnotationGroupSpy).toHaveBeenCalledWith(mockEventData.annotationGroup, mockEventData.quantity);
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

  describe('Configure Content Search', () => {
    it('should set text for takeoff button', () => {
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.takeoffMode = undefined;

      component.initializeContentSearch();

      expect(component.contentSearchOptions.actions.addSearchItem.text).toBeTruthy();
    });

    it('should add the favorites content provider if takeoff mode is Favorites', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const mockProvider = <any>{ id: 'abc123', contentSearchConfig: { providerKey: 'favorites' } };
      stateService.favoritesContentProviders$ = of([mockProvider]);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.takeoffMode = TakeoffMode.Favorites;

      component.initializeContentSearch();

      expect(component.contentSearchOptions.providers).toEqual([mockProvider.contentSearchConfig]);
    });

    it('should add the "default" content providers if takeoff mode is ContentSearch', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const mockProvider = <any>{ id: 'abc123', contentSearchConfig: { providerKey: 'tradeService' } };
      stateService.contentProviders$ = of([mockProvider]);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      const component = fixture.componentInstance;
      component.takeoffMode = TakeoffMode.ContentSearch;

      component.initializeContentSearch();

      expect(component.contentSearchOptions.providers).toEqual([mockProvider.contentSearchConfig]);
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
      fixture.componentInstance.takeoffMode = TakeoffMode.Favorites;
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
      fixture.componentInstance.takeoffMode = TakeoffMode.Favorites;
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
      { providerKey: 'topaz-electrical-ca', name: 'topaz-electrical-ca' },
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

    it('Should return topaz-electrical-ca provider for TopazNaElectrical', () => {
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);

      const contentProviders = [
        { providerKey: 'assemblies', name: 'assemblies' },
        { providerKey: 'building-data', name: 'building-data' },
        { providerKey: 'item-library', name: 'item-library' },
        { providerKey: 'luckins-uk', name: 'luckins-uk' },
        { providerKey: 'luckins-igh', name: 'luckins-igh' },
        { providerKey: 'topaz-electrical-ca', name: 'topaz-electrical-ca' },
      ];

      const contentProvider: any = fixture.componentInstance.getContentProvider(
        {
          providerKey: 'favorites',
          data: {
            source: Catalog.TopazNaElectrical,
          },
        },
        <any>contentProviders
      );

      expect(contentProvider.name).toEqual('topaz-electrical-ca');
    });
  });

  describe('Assembly Details change', () => {
    it('should call the updateAssemblyItem state service when the assembly item is changed', () => {
      const stateService = TestBed.inject(StateService);
      stateService.updateAssemblyItem = jasmine.createSpy('updateAssemblyItem');

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;

      const assemblyItem = { id: '1', quantity: 2 } as EstimateLineItem;

      component.onAssemblyItemChanged(assemblyItem);
      fixture.detectChanges();

      expect(stateService.updateAssemblyItem).toHaveBeenCalledWith(assemblyItem);
    });
  });

  describe('Delete Assembly Item', () => {
    it('should call the deleteAssemblyItem state service when onDeleteAssemblyItemClicked', () => {
      const stateService = TestBed.inject(StateService);
      stateService.deleteAssemblyItem = jasmine.createSpy('updateAssemblyItem');

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;

      const assemblyItem = { id: '1', quantity: 2 } as EstimateLineItem;

      component.onDeleteAssemblyItemClicked(assemblyItem);
      fixture.detectChanges();

      expect(stateService.deleteAssemblyItem).toHaveBeenCalledWith(assemblyItem);
    });
  });

  describe('Add Assembly Item', () => {
    it('should NOT display the assembly item search when the add assembly items options has NOT been selected', () => {
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.detectChanges();

      const assemblyItemSearch = fixture.debugElement.query(By.css('#graphical-takeoff-assembly-item-search'));

      expect(assemblyItemSearch).toBeNull();
    });

    it('should display the assembly item search when the add assembly items options was selected', () => {
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.componentInstance.takeoffMode = TakeoffMode.Favorites;
      fixture.detectChanges();

      const takeoffAddItem = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      takeoffAddItem.addAssemblyItemClicked.emit();
      fixture.detectChanges();

      const assemblyItemSearch = fixture.debugElement
        .query(By.directive(TakeoffAssemblyItemSearchComponent))
        .injector.get(TakeoffAssemblyItemSearchComponent);

      expect(assemblyItemSearch).toBeDefined();
    });

    it('should stop displaying the assembly item search when the search is closed', () => {
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isAssemblyItemSearchActive = true;
      fixture.detectChanges();

      component.closeAssemblyItemSearch();
      fixture.detectChanges();

      const assemblyItemSearch = fixture.debugElement.query(By.directive(TakeoffAssemblyItemSearchComponent));

      expect(assemblyItemSearch).toBeNull();
    });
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

  it('should clear the selected results after the item has been taken off', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const contentProviders = [{}];
    stateService.selectedEstimateId$ = of('estimate-1');
    stateService.contentProviders$ = of(<any>contentProviders);
    const sliderOpenSubject = new ReplaySubject<boolean>(1);
    stateService.isAddTakeoffItemSliderOpened$ = sliderOpenSubject.asObservable();

    const options = new ContentSearchOptions();
    options.api = <any>{
      clearSelectedResults: jasmine.createSpy('clearSelectedResults'),
    };

    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    component.contentSearchOptions = options;

    component.ngOnInit();
    sliderOpenSubject.next(true);
    sliderOpenSubject.next(false);

    expect(options.api.clearSelectedResults).toHaveBeenCalled();
  });

  it('should remove active toolbar item if click active toolbar item again', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    fixture.detectChanges();
    fixture.componentInstance.activeBottomPanel = 'auditTrail';

    let takeoffToolbar = fixture.debugElement
      .query(By.directive(TakeoffToolbarComponent))
      .injector.get(TakeoffToolbarComponent);
    takeoffToolbar.auditTrailClicked.emit();
    fixture.detectChanges();

    takeoffToolbar = fixture.debugElement
      .query(By.directive(TakeoffToolbarComponent))
      .injector.get(TakeoffToolbarComponent);
    expect(takeoffToolbar.activeToolbarItem).toBeUndefined();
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

  describe('Set active tab and open bottom panel on cancel takeoff', () => {
    it(`should set search as active tab and open bottom panel on cancelling favorite's takeoff`, () => {
      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.detectChanges();
      fixture.componentInstance.takeoffMode = TakeoffMode.Favorites;

      fixture.componentInstance.onCancelForm();
      fixture.detectChanges();

      const takeoffToolbar = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      expect(takeoffToolbar.activeToolbarItem).toEqual(ToolbarOptions.Favorites);
      expect(fixture.componentInstance.isBottomPanelOpen).toBeTruthy();
    });
  });

  describe('Set active tab and open bottom panel on annotation success', () => {
    it(`should set favorites as active tab and open bottom panel on cancelling favorite's takeoff`, () => {
      const graphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
      graphicalTakeoffFacade.saveAnnotationsSuccess$ = of(true);

      const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      fixture.detectChanges();
      fixture.componentInstance.takeoffMode = TakeoffMode.Favorites;

      fixture.componentInstance.setupSaveAnnotations();
      fixture.detectChanges();

      const takeoffToolbar = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      expect(takeoffToolbar.activeToolbarItem).toEqual(ToolbarOptions.Favorites);
      expect(fixture.componentInstance.isBottomPanelOpen).toBeTruthy();
      expect(fixture.componentInstance.isCustomItemSpinnerVisible).toBeFalsy();
    });
  });

  //New takeoff feature component
  describe('Takeoff add item feature component', () => {
    describe('Disable Takeoff Toolbar', () => {
      it('should disable takeoff toolbar when takeoff additem slider is open', () => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        component.showAddTakeoffPanel$.next(true);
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
        component.showAddTakeoffPanel$.next(true);
        fixture.detectChanges();
      });

      it('should set annotation group id to takeoff an item', () => {
        const takeoffAddItemComponent = fixture.debugElement
          .query(By.directive(TakeoffAddItemFeatureComponent))
          .injector.get(TakeoffAddItemFeatureComponent);
        expect(takeoffAddItemComponent.annotationGroupId).toEqual('1');
      });

      it('should not set annotation group id to takeoff an item when there no annotations on annotation group', () => {
        currentAnnotationSubject.next(<AnnotationGroup>{
          id: '2',
          annotations: [],
        });
        fixture.detectChanges();

        const takeoffAddItemComponent = fixture.debugElement
          .query(By.directive(TakeoffAddItemFeatureComponent))
          .injector.get(TakeoffAddItemFeatureComponent);
        expect(takeoffAddItemComponent.annotationGroupId).toBeUndefined();
      });
    });

    describe('Create annotation group', () => {
      let stateService: StateService;
      let drawingSubject: BehaviorSubject<Drawing>;
      let takeoffAddItemComponent: TakeoffAddItemFeatureComponent;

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
        component.showAddTakeoffPanel$.next(true);
        fixture.detectChanges();
        takeoffAddItemComponent = fixture.debugElement
          .query(By.directive(TakeoffAddItemFeatureComponent))
          .injector.get(TakeoffAddItemFeatureComponent);
      });

      it('should create annotation group when add takeoff item component is ready', () => {
        takeoffAddItemComponent.componentReady.emit({
          estimateLineItem: <EstimateLineItem>{ id: 'Estimate-line-item-id-1', measureType: ItemMeasureType.Count },
          api: {
            commit: () => {},
            cancel: () => {},
            clearItemQuantity: () => {},
          },
        });

        expect(stateService.createAnnotationGroup).toHaveBeenCalledWith({
          drawingId: 'Drawing-id-1',
          estimateId: 'Estimate-id-1',
          measureType: ItemMeasureType.Count,
          estimateLineItemId: 'Estimate-line-item-id-1',
          systemColor: '#084A91',
        });
      });

      it('should create annotation group when add takeoff item measure type changed', () => {
        takeoffAddItemComponent.measureTypeChanged.emit({
          estimateLineItem: <EstimateLineItem>{ id: 'Estimate-line-item-id-1' },
          measureType: ItemMeasureType.Length,
        });

        expect(stateService.createAnnotationGroup).toHaveBeenCalledWith({
          drawingId: 'Drawing-id-1',
          estimateId: 'Estimate-id-1',
          measureType: ItemMeasureType.Length,
          estimateLineItemId: 'Estimate-line-item-id-1',
          systemColor: '#084A91',
        });
      });

      it('should reset current annotation when add takeoff item quantity cleared', fakeAsync(() => {
        takeoffAddItemComponent.quantityCleared.emit({
          estimateLineItem: <EstimateLineItem>{ id: 'Estimate-line-item-id-1', measureType: ItemMeasureType.Length },
        });

        tick();

        expect(stateService.resetCurrentTakeoff).toHaveBeenCalled();
      }));

      it('should create annotation group when add takeoff item quantity cleared', fakeAsync(() => {
        takeoffAddItemComponent.quantityCleared.emit({
          estimateLineItem: <EstimateLineItem>{ id: 'Estimate-line-item-id-1', measureType: ItemMeasureType.Length },
        });

        tick();

        expect(stateService.createAnnotationGroup).toHaveBeenCalledWith({
          drawingId: 'Drawing-id-1',
          estimateId: 'Estimate-id-1',
          measureType: ItemMeasureType.Length,
          estimateLineItemId: 'Estimate-line-item-id-1',
          systemColor: '#084A91',
        });
      }));

      it('should not create annotation group if current drawing is not digital drawing when add takeoff item component is ready', () => {
        drawingSubject.next(<Drawing>{ id: '2', isDigitalDrawing: false });

        takeoffAddItemComponent.componentReady.emit({
          estimateLineItem: <EstimateLineItem>{ id: 'Estimate-line-item-id-1', measureType: ItemMeasureType.Count },
          api: {
            commit: () => {},
            cancel: () => {},
            clearItemQuantity: () => {},
          },
        });

        expect(stateService.createAnnotationGroup).not.toHaveBeenCalled();
      });
    });

    describe('Takeoff AddItem Committed', () => {
      it('should save annotations after add takeoff item is committed', () => {
        const graphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
        spyOn(graphicalTakeoffFacade, 'saveAnnotations');
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        component.showAddTakeoffPanel$.next(true);
        fixture.detectChanges();

        const takeoffAddItemComponent = fixture.debugElement
          .query(By.directive(TakeoffAddItemFeatureComponent))
          .injector.get(TakeoffAddItemFeatureComponent);
        takeoffAddItemComponent.takeoffCommitted.emit();

        expect(graphicalTakeoffFacade.saveAnnotations).toHaveBeenCalled();
      });
    });

    describe('Takeoff AddItem Cancelled', () => {
      let stateService: StateService;
      let takeoffAddItemComponent: TakeoffAddItemFeatureComponent;

      beforeEach(() => {
        stateService = TestBed.inject(StateService);
        spyOn(stateService, 'cancelCurrentTakeoff');
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        component.showAddTakeoffPanel$.next(true);
        fixture.detectChanges();
        takeoffAddItemComponent = fixture.debugElement
          .query(By.directive(TakeoffAddItemFeatureComponent))
          .injector.get(TakeoffAddItemFeatureComponent);
      });

      it('should cancel current annotation after add takeoff item is cancalled', () => {
        takeoffAddItemComponent.takeoffCancelled.emit();

        expect(stateService.cancelCurrentTakeoff).toHaveBeenCalled();
      });

      it('should open bottom panel after add takeoff item is cancalled', () => {
        takeoffAddItemComponent.takeoffCancelled.emit();
        fixture.detectChanges();

        const bottomPanel = fixture.debugElement
          .query(By.directive(TakeoffBottomPanelComponent))
          .injector.get(TakeoffBottomPanelComponent);
        expect(bottomPanel.isPanelOpen).toBeTruthy();
      });

      it('should set content search active tab after add takeoff item is cancalled', () => {
        takeoffAddItemComponent.takeoffCancelled.emit();
        fixture.detectChanges();

        const takeoffToolbarComponent = fixture.debugElement
          .query(By.directive(TakeoffToolbarComponent))
          .injector.get(TakeoffToolbarComponent);
        expect(takeoffToolbarComponent.activeToolbarItem).toEqual(ToolbarOptions.Search);
      });
    });

    describe('Takeoff canvas commit', () => {
      it('should commit takeoff add item when click commit button in drawing canvas', () => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        component.showAddTakeoffPanel$.next(true);
        fixture.detectChanges();

        const takeoffAddItemComponentReadyEventArgs = <TakeoffAddItemComponentReadyEventArgs>{
          estimateLineItem: <EstimateLineItem>{ id: '1' },
          api: {
            commit: jasmine.createSpy('commit'),
            cancel: () => {},
            clearItemQuantity: () => {},
          },
        };
        const takeoffAddItemComponent = fixture.debugElement
          .query(By.directive(TakeoffAddItemFeatureComponent))
          .injector.get(TakeoffAddItemFeatureComponent);

        takeoffAddItemComponent.componentReady.emit(takeoffAddItemComponentReadyEventArgs);

        const drawingCanvasBaseComponent = fixture.debugElement
          .query(By.directive(DrawingsCanvasBaseComponent))
          .injector.get(DrawingsCanvasBaseComponent);
        drawingCanvasBaseComponent.canvasCallback.emit({ name: CANVAS_CALLBACK.endRunCallBack });

        expect(takeoffAddItemComponentReadyEventArgs.api.commit).toHaveBeenCalled();
      });
    });

    describe('Takeoff add item panel open change', () => {
      let takeoffAddItemComponent: TakeoffAddItemFeatureComponent;

      beforeEach(() => {
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        component.showAddTakeoffPanel$.next(true);
        fixture.detectChanges();
        component.contentSearchOptions = <any>{
          api: {
            clearSelectedResults: jasmine.createSpy('clearSelectedResults'),
          },
        };
        takeoffAddItemComponent = fixture.debugElement
          .query(By.directive(TakeoffAddItemFeatureComponent))
          .injector.get(TakeoffAddItemFeatureComponent);
      });

      it('should clear content search results on panel close', () => {
        takeoffAddItemComponent.isOpenChange.emit(false);
        fixture.detectChanges();

        expect(component.contentSearchOptions.api.clearSelectedResults).toHaveBeenCalled();
      });

      it('should not show add takeoff item slider on panel close', () => {
        component.contentSearchOptions = <ContentSearchOptions>{};
        takeoffAddItemComponent.isOpenChange.emit(false);
        fixture.detectChanges();

        const featureComponent = fixture.debugElement.query(By.directive(TakeoffAddItemFeatureComponent));
        expect(featureComponent).toBeNull();
      });

      it('should not show add takeoff item slider on panel open change', () => {
        takeoffAddItemComponent.isOpenChange.emit(true);
        fixture.detectChanges();

        takeoffAddItemComponent = fixture.debugElement
          .query(By.directive(TakeoffAddItemFeatureComponent))
          .injector.get(TakeoffAddItemFeatureComponent);
        expect(takeoffAddItemComponent.isOpen).toBeTruthy();
      });
    });

    describe('Content Search Ready', () => {
      let searchItemAddedSubject: Subject<any>;
      beforeEach(() => {
        searchItemAddedSubject = new Subject();
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const searchReadyEventArgs = {
          api: {
            events: {
              searchItemAdded$: searchItemAddedSubject.asObservable(),
            },
          },
        };
        component.onSearchReady(searchReadyEventArgs);
      });

      it('should get details of selected search item', () => {
        const takeoffContentService = TestBed.inject(TakeoffContentService);
        spyOn(takeoffContentService, 'prepareContentForTakeoff');

        searchItemAddedSubject.next({ data: { id: '1' }, providerKey: 'TradeService' });

        expect(takeoffContentService.prepareContentForTakeoff).toHaveBeenCalledWith('1', 'TradeService');
      });

      it('should show the takeoff add item slider when item selected from search grid', () => {
        searchItemAddedSubject.next({ data: { id: '1' }, providerKey: 'TradeService' });
        fixture.detectChanges();

        const takeoffAddItemComponent = fixture.debugElement
          .query(By.directive(TakeoffAddItemFeatureComponent))
          .injector.get(TakeoffAddItemFeatureComponent);
        expect(takeoffAddItemComponent.isOpen).toBeTruthy();
      });

      it('should close bottom panel when item selected from search grid', () => {
        searchItemAddedSubject.next({ data: { id: '1' }, providerKey: 'TradeService' });
        fixture.detectChanges();

        const takeoffBottomPanelComponent = fixture.debugElement
          .query(By.directive(TakeoffBottomPanelComponent))
          .injector.get(TakeoffBottomPanelComponent);
        expect(takeoffBottomPanelComponent.isPanelOpen).toBeFalsy();
      });
    });

    describe('Canvas quantity change', () => {
      let canvasQuantityChangeSubject: BehaviorSubject<number>;
      let takeoffAddItemComponentReadyEventArgs: TakeoffAddItemComponentReadyEventArgs;

      beforeEach(() => {
        takeoffAddItemComponentReadyEventArgs = {
          estimateLineItem: <EstimateLineItem>{ id: '1' },
          api: {
            commit: () => {},
            cancel: () => {},
            clearItemQuantity: () => {},
          },
        };
        canvasQuantityChangeSubject = new BehaviorSubject(undefined);
        const stateService = TestBed.inject(StateService);
        stateService.currentLineItemQuantity$ = canvasQuantityChangeSubject.asObservable();
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        component.showAddTakeoffPanel$ = new BehaviorSubject(true);
        fixture.detectChanges();
        component.onTakeoffAddItemComponentReady(takeoffAddItemComponentReadyEventArgs);
      });

      it('should update canvas quantity on selected line item', () => {
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'updateSelectedLineItemQuantity');

        canvasQuantityChangeSubject.next(22.5);

        expect(stateService.updateSelectedLineItemQuantity).toHaveBeenCalledWith(22.5);
      });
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
        expect(takeoffBottomPanelComponent.isPanelOpen).toBeTruthy();
      });
    });

    describe('Drawing Canvas LineItemId', () => {
      it('should assign canvas line item id while takeoff library item', () => {
        const takeoffAddItemComponentReadyEventArgs = {
          estimateLineItem: <EstimateLineItem>{ id: '1' },
          api: {
            commit: () => {},
            cancel: () => {},
            clearItemQuantity: () => {},
          },
        };
        fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        component = fixture.componentInstance;
        component.showAddTakeoffPanel$ = new BehaviorSubject(true);
        fixture.detectChanges();

        component.onTakeoffAddItemComponentReady(takeoffAddItemComponentReadyEventArgs);
        fixture.detectChanges();

        const drawingCanvasBaseComponent = fixture.debugElement
          .query(By.directive(DrawingsCanvasBaseComponent))
          .injector.get(DrawingsCanvasBaseComponent);
        expect(drawingCanvasBaseComponent.selectedItemId).toEqual('1');
      });
    });
  });
});
