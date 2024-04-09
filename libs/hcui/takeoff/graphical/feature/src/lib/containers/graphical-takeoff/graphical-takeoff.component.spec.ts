import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NavigationStart, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { DiscriminatorIndustry, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  CrudOperation,
  DescriptionByTakeoffIds,
  SnackbarNames,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor, Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { AutoRenameApi } from '@hcworkspace/shared/estimating/auto-rename/api';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { NOT_SET_SCALE_ID } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { NextTakeoff, SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  CompareDrawingsComponent,
  DrawingCanvasSnackbarService,
  LinkedViewService,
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
import { SnackbarComponent } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TakeoffAutomaticFittingService } from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffBottomPanelComponent } from '@hcworkspace/takeoff/estimate/feature';
import { EstimateLineItem, TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { GraphicalTakeoffFacade, StateService } from '@hcworkspace/takeoff/graphical/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { TakeoffReplaceItemComponent } from 'libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-audit-trail-item-replace/takeoff-audit-trail-item-replace.component';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { GraphicalTakeoffComponent } from './graphical-takeoff.component';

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
      isInLinkingMode$: EMPTY,
    });

    stateService = MockService(StateService, {
      selectedEstimate$: of(<any>{ industry: undefined }),
      currentAnnotation$: of(<any>{ id: '12345' }),
      featureAutomaticFittings$: of(false),
      selectedDrawing$: of({} as Drawing),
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
      isPrimaryDrawingDetached$: isCanvasDetachedSubject.asObservable(),
      isPrimaryDrawingDetachable$: isCanvasDetachableSubject.asObservable(),
      featureSaveEditedAssembly$: of(false),
      featureRecommendedTakeoff$: of(false),
      isLineItemReplaced$: of(false),
      updateDescriptionsByTakeoffIds: () => {},
      updateScale: () => {},
      linkAnnotation$: linkAnnotationSubject.asObservable(),
    });

    graphicalTakeoffFacade = MockService(GraphicalTakeoffFacade);
    graphicalTakeoffFacade.saveAnnotationsSuccess$ = new BehaviorSubject<boolean>(false);
    spyOnAllFunctions(graphicalTakeoffFacade);

    takeoffPanelFacade = MockService(TakeoffPanelFacade, {
      isTakeoffPanelOpenForEdit$: of(false),
      isTakeoffPanelOpenForLinking$: of(false),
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
    (annotationQuantityProcessor.getGroupQuantities as jasmine.Spy).and.returnValue({});

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);

    autocountFacade = MockService(AutocountFacade, {
      inReviewOnDrawing$: EMPTY,
    });
    spyOnAllFunctions(autocountFacade);

    linkedViewService = MockService(LinkedViewService, {
      linkingInProgress$: EMPTY,
    });
    spyOnAllFunctions(linkedViewService);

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
    spyOnAllFunctions(takeoffAutomaticFittingService);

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
      clearNextTakeoff: jasmine.createSpy('clearNextTakeoff'),
      setNextTakeoff: jasmine.createSpy('setNextTakeoff'),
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

  describe('saveAnnotationsSuccess', () => {
    it('should call openAndEnableBottomPanel when saveAnnotation was successful', () => {
      createComponent();
      spyOn(component, 'openAndEnableBottomPanel');

      (graphicalTakeoffFacade.saveAnnotationsSuccess$ as BehaviorSubject<boolean>).next(true);

      expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
      expect(component.openAndEnableBottomPanel).toHaveBeenCalled();
    });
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

  describe('showRecommendedTakeoff$', () => {
    [
      { industry: DiscriminatorIndustry.Electrical, showRecommendedTakeoff: true, expected: true },
      { industry: DiscriminatorIndustry.Electrical, showRecommendedTakeoff: false, expected: false },
      { industry: DiscriminatorIndustry.Mechanical, showRecommendedTakeoff: true, expected: false },
    ].forEach((testCase) => {
      it(`should return ${testCase.expected} if the recommmendedTakeoff enabled flag is set ${testCase.showRecommendedTakeoff} and the selected estimate is of type ${testCase.industry} `, () => {
        stateService.featureRecommendedTakeoff$ = of(testCase.showRecommendedTakeoff);
        stateService.selectedEstimate$ = of(<any>{ industry: testCase.industry });

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const results = [];
        component.showRecommendedTakeoff$.subscribe((result) => {
          results.push(result);
        });

        fixture.componentInstance.ngOnInit();
        expect(results[0]).toBe(testCase.expected);
      });
    });
  });

  describe('disableGraphicalTakeoff', () => {
    [
      { isTakeoffPanelOpenForEdit: false, isTakeoffPanelOpenForLinking: false, expected: false },
      { isTakeoffPanelOpenForEdit: true, isTakeoffPanelOpenForLinking: false, expected: true },
      { isTakeoffPanelOpenForEdit: false, isTakeoffPanelOpenForLinking: true, expected: true },
      { isTakeoffPanelOpenForEdit: true, isTakeoffPanelOpenForLinking: true, expected: true },
    ].forEach((testCase) => {
      it(`should set to ${testCase.expected} if isTakeoffPanelOpenForEdit is ${testCase.isTakeoffPanelOpenForEdit}
      and isTakeoffPanelOpenForLinking is ${testCase.isTakeoffPanelOpenForLinking} `, () => {
        const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
        takeoffPanelFacade.isTakeoffPanelOpenForEdit$ = of(testCase.isTakeoffPanelOpenForEdit);
        takeoffPanelFacade.isTakeoffPanelOpenForLinking$ = of(testCase.isTakeoffPanelOpenForLinking);

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.disableGraphicalTakeoff).toEqual(testCase.expected);
      });
    });
  });

  describe('Takeoff / Annotations Orchestration', () => {
    describe('measureTypeChanged$', () => {
      it('should reset takeoff, create a new annotation group and call takeoffAutomaticFittingService', fakeAsync(() => {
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
        expect(takeoffAutomaticFittingService.clearSolutions).toHaveBeenCalled();
      }));
    });

    describe('setAutocountSnackbarBottom', () => {
      it('closeAndDisableBottomPanel should call setAutocountSnackbarBottom with the default collapsed bottom panel height', () => {
        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'setAutocountSnackbarBottom').and.returnValue();
        fixture.detectChanges();

        component.closeAndDisableBottomPanel();

        expect(component.setAutocountSnackbarBottom).toHaveBeenCalledWith(46, false);
      });

      it('applyLatestSplitSize should call setAutocountSnackbarBottom with the panel height from local storage as a percentage', () => {
        const localStorageService = TestBed.inject(LocalStorageService);
        spyOn(localStorageService, 'get').and.returnValue(50);
        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'setAutocountSnackbarBottom').and.returnValue();
        fixture.detectChanges();

        component.ngOnInit();

        expect(component.setAutocountSnackbarBottom).toHaveBeenCalledWith(50, true);
      });

      it('onDragEnd should call setAutocountSnackbarBottom with the size from the splitter control as a percentage', () => {
        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'setAutocountSnackbarBottom').and.returnValue();
        fixture.detectChanges();

        const event = {
          sizes: [32, 68],
        };

        component.onDragEnd(event);

        expect(component.setAutocountSnackbarBottom).toHaveBeenCalledWith(68, true);
      });

      [
        { dragPercentage: 65, expectedOffset: 45 },
        { dragPercentage: 55, expectedOffset: 35 },
        { dragPercentage: 45, expectedOffset: 25 },
        { dragPercentage: 35, expectedOffset: 15 },
        { dragPercentage: 25, expectedOffset: 10 },
      ].forEach((testCase) => {
        it(`should set the autoTakeoffSnackbar bottom to the percentage of the bottom half of the splitter 
        minus an offset of ${testCase.expectedOffset} when the splitter is dragged above ${testCase.dragPercentage} percent`, () => {
          const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
          const component = fixture.componentInstance;
          fixture.detectChanges();

          component.setAutocountSnackbarBottom(testCase.dragPercentage, true);

          expect(component.autoTakeoffSnackbarBottom).toEqual(
            'calc(' + testCase.dragPercentage + '% - ' + testCase.expectedOffset + 'px)'
          );
        });
      });

      it('should set the autoTakeoffSnackbar bottom to the pixel value + 20 when the splitter is collapsed', () => {
        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.setAutocountSnackbarBottom(100, false);

        expect(component.autoTakeoffSnackbarBottom).toEqual('120px');
      });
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

      it('should call takeoffAutomaticFittingService.initFittingsGeneration with takeoff item is assembly on true', () => {
        stateService.featureAutomaticFittings$ = of(true);

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        fixture.detectChanges();

        takeoffSubject.next({ id: '1', measureType: ItemMeasureType.Length, isAssembly: true } as ActiveTakeoff);

        expect(takeoffAutomaticFittingService.initFittingsGeneration).toHaveBeenCalledWith(
          ItemMeasureType.Length,
          true
        );
      });

      it('for digital drawing - should close the bottom panel, reset takeoff, create a new annotation group when the canvas is visible and call takeoffAutomaticFittingService', () => {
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
        expect(takeoffAutomaticFittingService.initFittingsGeneration).toHaveBeenCalledWith(
          ItemMeasureType.Count,
          false
        );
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
          isInEditMode: true,
        } as any);

        expect(component.closeAndDisableBottomPanel).toHaveBeenCalled();
        const expectedTakeoffTool = {
          ...toolsProvider.manualCountTakeoffAnnotation,
          tool: { ...toolsProvider.manualCountTakeoffAnnotation.tool, itemDescription: 'test description' },
        };
        expect(canvasManager.setTakeoffTool).not.toHaveBeenCalled();
      });

      it(`should not call settakeofftool when in linking mode`, () => {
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
          isInLinkingMode: true,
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
      it('should open the bottom panel, call the cancelCurrentTakeoff service to reset annotation state and call takeoffAutomaticFittingService', () => {
        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        const component = fixture.componentInstance;

        spyOn(component, 'openAndEnableBottomPanel');
        fixture.detectChanges();

        takeoffFinishedSubject.next();

        expect(component.openAndEnableBottomPanel).toHaveBeenCalled();
        expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
        expect(takeoffAutomaticFittingService.finalizeFittingGeneration).toHaveBeenCalled();
      });
    });

    describe('Count Annotation Drawn', () => {
      it('should set annotation quantities if there exists or are set to null', () => {
        const quantitySubject = new BehaviorSubject<any>(undefined);
        stateService.currentAnnotation$ = of({ id: 'annotation-group-A' } as any);
        stateService.currentAnnotationLinkedQty$ = quantitySubject.asObservable();

        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const updateCountSpy = spyOn(coreTakeoffFacade, 'updateTakeoffCount');
        coreTakeoffFacade.isInLinkingMode$ = of(false);

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        fixture.detectChanges();

        quantitySubject.next({ countedCount: 1 });
        quantitySubject.next({});
        expect(updateCountSpy).toHaveBeenCalledTimes(3);
        expect(updateCountSpy).toHaveBeenCalledWith(null);
        expect(updateCountSpy).toHaveBeenCalledWith(1);
        expect(updateCountSpy).toHaveBeenCalledWith(null);
      });

      it('should not set annotation quantities if in linking mode', () => {
        const quantitySubject = new BehaviorSubject<any>(undefined);
        stateService.currentAnnotation$ = of({ id: 'annotation-group-A' } as any);
        stateService.currentAnnotationLinkedQty$ = quantitySubject.asObservable();

        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const updateCountSpy = spyOn(coreTakeoffFacade, 'updateTakeoffCount');
        coreTakeoffFacade.isInLinkingMode$ = of(true);

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        fixture.detectChanges();

        quantitySubject.next({ countedCount: 1 });
        quantitySubject.next({});
        expect(updateCountSpy).not.toHaveBeenCalled();
      });

      it('should update the takeoff count when a count annotation is drawn', () => {
        const quantitySubject = new BehaviorSubject<any>({ countedCount: 0 });

        stateService.currentAnnotation$ = of({ id: 'annotation-group-A' } as any);
        stateService.currentAnnotationLinkedQty$ = quantitySubject.asObservable();

        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const updateCountSpy = spyOn(coreTakeoffFacade, 'updateTakeoffCount');
        coreTakeoffFacade.isInLinkingMode$ = of(false);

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
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.isInLinkingMode$ = of(false);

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
        coreTakeoffFacade.isInLinkingMode$ = of(false);

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        fixture.detectChanges();

        quantitySubject.next({ countedLength: 1 });
        quantitySubject.next({});
        expect(updateLengthSpy).toHaveBeenCalledTimes(3);
        expect(updateLengthSpy).toHaveBeenCalledWith(null);
        expect(updateLengthSpy).toHaveBeenCalledWith(1);
        expect(updateLengthSpy).toHaveBeenCalledWith(null);
      });

      it('should not set annotation quantities if in linking mode', () => {
        const quantitySubject = new BehaviorSubject<any>(undefined);
        stateService.currentAnnotation$ = of({ id: 'annotation-group-A' } as any);
        stateService.currentAnnotationLinkedQty$ = quantitySubject.asObservable();

        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const updateLengthSpy = spyOn(coreTakeoffFacade, 'updateTakeoffLength');
        coreTakeoffFacade.isInLinkingMode$ = of(true);

        const fixture = TestBed.createComponent(GraphicalTakeoffComponent);
        fixture.detectChanges();

        quantitySubject.next({ countedLength: 1 });
        quantitySubject.next({});
        expect(updateLengthSpy).not.toHaveBeenCalled();
      });

      it('should update the takeoff length when a length annotation is drawn', () => {
        const quantitySubject = new BehaviorSubject<any>({ countedLength: 0 });

        stateService.currentAnnotation$ = of({ id: 'annotation-group-A' } as any);
        stateService.currentAnnotationLinkedQty$ = quantitySubject.asObservable();

        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const updateLengthSpy = spyOn(coreTakeoffFacade, 'updateTakeoffLength');
        coreTakeoffFacade.isInLinkingMode$ = of(false);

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

  describe('handleDrawingChanged', () => {
    it('should set activeDrawing', () => {
      const drawing = {
        id: 'id',
        isDigitalDrawing: false,
        name: 'name',
      } as Drawing;
      stateService.selectedDrawing$ = of(drawing);
      linkedViewService.linkingInProgress$ = new BehaviorSubject(false);
      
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
      linkedViewService.linkingInProgress$ = new BehaviorSubject(false);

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
        linkedViewService.linkingInProgress$ = new BehaviorSubject(false);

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

    it('should call cancel takeoff panel if it is opened ', () => {
      takeoffPanelFacade.isTakeoffPanelOpen$ = of(true);
      const drawing = {
        id: 'id',
        isDigitalDrawing: false,
        name: 'name',
        scaleId: 'scaleId',
      } as Drawing;
      stateService.selectedDrawing$ = of(drawing);
      linkedViewService.linkingInProgress$ = new BehaviorSubject(false);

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
      linkedViewService.linkingInProgress$ = new BehaviorSubject(false);
      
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

    it('should show recommended takeoff on bottom panel when recommended items tab option clicked', () => {
      takeoffToolbarComponent.recommendedTakeoffClicked.emit();
      fixture.detectChanges();

      const takeoffBottomPanelComponent = fixture.debugElement
        .query(By.directive(TakeoffBottomPanelComponent))
        .injector.get(TakeoffBottomPanelComponent);
      expect(takeoffBottomPanelComponent.isPanelOpen).toBeTruthy();
      expect(takeoffBottomPanelComponent.activePanel).toEqual(TakeoffBottomPanelType.Recommended);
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
  });

  describe('openAndEnableBottomPanel', () => {
    [
      { panelType: TakeoffBottomPanelType.AuditTrail, toolbarOption: ToolbarOptions.AuditTrail },
      { panelType: TakeoffBottomPanelType.Library, toolbarOption: ToolbarOptions.Search },
      { panelType: TakeoffBottomPanelType.Favorites, toolbarOption: ToolbarOptions.Favorites },
      { panelType: TakeoffBottomPanelType.CustomItem, toolbarOption: ToolbarOptions.CustomItem },
      { panelType: TakeoffBottomPanelType.EstimateAssemblies, toolbarOption: ToolbarOptions.EstimateAssemblies },
    ].forEach(({ panelType, toolbarOption }) => {
      it('should set the activeBottomPanel correctly when calling openAndEnableBottomPanel', () => {
        createComponent();
        component.activeBottomPanel = panelType;
        fixture.detectChanges();

        component.openAndEnableBottomPanel();

        expect(component.isBottomPanelOpen).toBe(true);
        expect(component.activeToolbarItem).toEqual(toolbarOption);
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
      spyOn(stateService, 'updateScale');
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
      spyOn(component, 'closeAndDisableBottomPanel');
      fixture.detectChanges();

      expect(component.closeAndDisableBottomPanel).toHaveBeenCalledTimes(1);
    });

    it('should open the bottom panel when auto rename panel is closed', () => {
      const autoRenameApi = TestBed.inject(AutoRenameApi);
      autoRenameApi.isAutoRenameSnapshotPanelOpen$ = of(false);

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
      const toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'success');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isBottomPanelOpen = true;

      component.onDeactivateDrawingCompareMode({ success: true, message: 'woohoo!' });

      expect(toastService.success).toHaveBeenCalledWith('woohoo!', null, 5000);
      expect(component.isBottomPanelOpen).toBe(false);
    });

    it('should show an error toast message and hide the bottom panel if drawing compare fails', () => {
      const toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'error');
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isBottomPanelOpen = true;

      component.onDeactivateDrawingCompareMode({ success: false, message: 'failed!' });

      expect(toastService.error).toHaveBeenCalledWith('failed!', null, 5000);
      expect(component.isBottomPanelOpen).toBe(false);
    });

    it('should not show a success message or hide the bottom panel if drawing compare is (cancelled)', () => {
      const toastService = TestBed.inject(MepToastService);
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

  describe('onInit', () => {
    it('should set AuditTrail as active panel', () => {
      createComponent();

      expect(component.activeBottomPanel).toEqual(TakeoffBottomPanelType.AuditTrail);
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
        sourceName: 'recepticle',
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
      let groupQuantities: Quantities = <any>{
        countedCount: 3,
        countedLength: 3.5,
      };
      const annotationQuantityProcessor = TestBed.inject(AnnotationQuantityProcessor);
      (annotationQuantityProcessor.getGroupQuantities as jasmine.Spy).and.returnValue(groupQuantities);
      const selectedAnnotationGroup = <any>{
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        sourceName: 'recepticle',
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

  describe('setDetailWhenIsLinkToEstimateStep()', () => {
    it('should not show annotation link snackbar when takeoff is not progress', () => {
      spyOnProperty(sharedGraphicalTakeoffApi, 'nextTakeoff$', 'get').and.returnValue(of(null));

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledOnceWith(false);
    });

    it('should not show annotation link snackbar when takeoff is progress, but linking is not progress', () => {
      spyOnProperty(sharedGraphicalTakeoffApi, 'nextTakeoff$', 'get').and.returnValue(
        of({
          takeoffId: 'takeoffId',
          isLinkToEstimatingStep: false,
        } as NextTakeoff)
      );

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledOnceWith(false);
    });

    it('should show annotation link snackbar when linking is in progress', () => {
      spyOnProperty(sharedGraphicalTakeoffApi, 'nextTakeoff$', 'get').and.returnValue(
        of({
          takeoffId: 'takeoffId',
          isLinkToEstimatingStep: true,
        } as NextTakeoff)
      );

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledOnceWith(true);
    });

    it('should set disableBottomPanel$ and isCanvasToolbarDisabled with true when nextTakeoff is defined', () => {
      spyOnProperty(sharedGraphicalTakeoffApi, 'nextTakeoff$', 'get').and.returnValue(
        of({
          takeoffId: 'takeoffId',
        } as NextTakeoff)
      );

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
      spyOnProperty(sharedGraphicalTakeoffApi, 'nextTakeoff$', 'get').and.returnValue(of(null));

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

  describe('closeAndOpenBottomPanelDuringLinkedView()', () => {
    it('should close and disable bottom panel when LinkedView is in progress', () => {
      const linkingInProgress$ = new BehaviorSubject(false);
      linkedViewService.linkingInProgress$ = linkingInProgress$;

      createComponent();
      linkingInProgress$.next(true);

      const results = [];
      component.disableBottomPanel$.subscribe((result) => {
        results.push(result);
      });
      expect(results[0]).toBe(true);
      expect(component.isBottomPanelOpen).toBe(false);
    });

    it('should open and enable bottom panel when LinkedView is no longer progress', () => {
      const linkingInProgress$ = new BehaviorSubject(true);
      linkedViewService.linkingInProgress$ = linkingInProgress$;

      createComponent();
      linkingInProgress$.next(false);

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

      createComponent();
      component.activeToolbarItem = ToolbarOptions.CustomItem;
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

      createComponent();
      component.activeToolbarItem = ToolbarOptions.AuditTrail;
      fixture.detectChanges();

      const onTakeOffToolbarAuditTrailSpy = spyOn(component, 'onTakeOffToolbarAuditTrail');

      (onTakeOffToolbarAuditTrailSpy as jasmine.Spy).calls.reset();
      const navigationStartEvent = new NavigationStart(1, '/estimate-takeoff/audit-trail');
      routerEventsSubject.next(navigationStartEvent);

      expect(onTakeOffToolbarAuditTrailSpy).toHaveBeenCalledTimes(0);
    });
  });

  describe('isCanvasDetached$', () => {
    it('should hide canvas if canvas is detachable and is detached', () => {
      const router = TestBed.inject(Router);
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const spy = spyOn(router, 'navigate');

      isCanvasDetachableSubject.next(true);
      isCanvasDetachedSubject.next(true);

      expect(spy).toHaveBeenCalledOnceWith(['split-window-takeoff']);
    });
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

      expect(sharedGraphicalTakeoffApi.setNextTakeoff).toHaveBeenCalledOnceWith({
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

      expect(sharedGraphicalTakeoffApi.setNextTakeoff).toHaveBeenCalledOnceWith({
        takeoffId: '1',
        command: expectedTakeoffTool,
        isLinkToEstimatingStep: true,
        canDraw: false,
      });
    });
  });
});
