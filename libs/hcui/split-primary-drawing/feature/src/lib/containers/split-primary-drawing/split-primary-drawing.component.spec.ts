import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  PRIMARY_APPLICATION_WINDOW_NAME,
  SplitPrimaryDrawingFacade,
} from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  CrudOperation,
  DrawingCompareConfig,
  SnackbarNames,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor, Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { ActiveCanvasService, CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  DrawingCanvasSnackbarService,
  MainGraphicalTakeoffComponent,
  ToolsProvider,
} from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import {
  CANVAS_CALLBACK_NAME,
  COMMAND,
  CanvasCommand,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SnackbarComponent, SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TakeoffAutomaticFittingService } from '@hcworkspace/takeoff/estimate/data-access';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';
import { SplitPrimaryDrawingComponent } from './split-primary-drawing.component';

describe('SplitPrimaryDrawingComponent', () => {
  let component: SplitPrimaryDrawingComponent;
  let fixture: ComponentFixture<SplitPrimaryDrawingComponent>;

  let splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade;
  let drawingCanvasSnackbarService: DrawingCanvasSnackbarService;
  let primaryDrawingStateService: PrimaryDrawingStateService;
  let activeCanvasService: ActiveCanvasService;
  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let canvasManagerService: CanvasManager;
  let toolsProvider: ToolsProvider;
  let takeoffAutomaticFittingService: TakeoffAutomaticFittingService;

  beforeEach(() => {
    splitPrimaryDrawingFacade = MockService(SplitPrimaryDrawingFacade);
    spyOnAllFunctions(splitPrimaryDrawingFacade);
    splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = of(true);
    splitPrimaryDrawingFacade.linkLineItemAnnotationCompleted$ = new Subject<void>();
    splitPrimaryDrawingFacade.linkLineItemAnnotationFailed$ = new Subject<void>();
    splitPrimaryDrawingFacade.selectedLineItemToBeLinked$ = new Subject<{
      payload: {
        selectedLineItemId: string;
        itemDescription: string;
        lineItemType: AnnotationGroupType;
      };
    }>();
    splitPrimaryDrawingFacade.activeTakeoff$ = new Subject<{
      estimateLineItemId: string;
      measureType: ItemMeasureType;
      itemDescription: string;
      isAssembly: boolean;
      mode: TakeoffMode;
    }>();
    splitPrimaryDrawingFacade.deleteTakeoffFailed$ = new Subject<{ annotationGroupId: string }>();
    splitPrimaryDrawingFacade.deleteTakeoffCompleted$ = new Subject<void>();
    splitPrimaryDrawingFacade.finishTakeoffFromSplitTakeoff$ = new Subject<void>();
    splitPrimaryDrawingFacade.broadcastedSelectAnnotationByEstimateLineItemId$ = new Subject<{
      payload: { selectedLineItemId: string };
    }>();
    splitPrimaryDrawingFacade.broadcastedSetIsPrimaryDrawingDisabled$ = new Subject<{
      payload: { isPrimaryDrawingDisabled: boolean };
    }>();
    splitPrimaryDrawingFacade.takeoffQuantityCleared$ = new Subject<void>();

    drawingCanvasSnackbarService = MockService(DrawingCanvasSnackbarService);
    spyOnAllFunctions(drawingCanvasSnackbarService);

    primaryDrawingStateService = MockService(PrimaryDrawingStateService);
    spyOnAllFunctions(primaryDrawingStateService);
    primaryDrawingStateService.selectedAnnotationGroup$ = new Subject<AnnotationGroup>();
    primaryDrawingStateService.selectedEstimateId$ = new Subject<string>();
    primaryDrawingStateService.selectedDrawing$ = new Subject<Drawing>();
    primaryDrawingStateService.currentAnnotation$ = new Subject<AnnotationGroup>();

    activeCanvasService = MockService(ActiveCanvasService);
    spyOnAllFunctions(activeCanvasService);

    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor);
    spyOnAllFunctions(annotationQuantityProcessor);

    canvasManagerService = MockService(CanvasManager);
    spyOnAllFunctions(canvasManagerService);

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

    takeoffAutomaticFittingService = MockService(TakeoffAutomaticFittingService);
    spyOnAllFunctions(takeoffAutomaticFittingService);

    TestBed.configureTestingModule({
      declarations: [
        SplitPrimaryDrawingComponent,
        MockDirective(SpinnerDirective),
        MockComponent(MainGraphicalTakeoffComponent),
        MockComponent(SnackbarComponent),
      ],
      providers: [
        { provide: SplitPrimaryDrawingFacade, useValue: splitPrimaryDrawingFacade },
        { provide: DrawingCanvasSnackbarService, useValue: drawingCanvasSnackbarService },
        { provide: PrimaryDrawingStateService, useValue: primaryDrawingStateService },
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantityProcessor },
        { provide: CanvasManager, useValue: canvasManagerService },
        { provide: ToolsProvider, useValue: toolsProvider },
      ],
    })
      .overrideComponent(SplitPrimaryDrawingComponent, {
        set: {
          providers: [
            {
              provide: TakeoffAutomaticFittingService,
              useValue: takeoffAutomaticFittingService,
            },
          ],
        },
      })
      .compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(SplitPrimaryDrawingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
    expect(splitPrimaryDrawingFacade.setIsPrimaryDrawingDetached).toHaveBeenCalled();
  });

  describe('constructor', () => {
    it('should call setIsPrimaryDrawingDetached', () => {
      initComponent();

      expect(splitPrimaryDrawingFacade.setIsPrimaryDrawingDetached).toHaveBeenCalled();
    });

    it('should call window.self.close when isPrimaryDrawingDetached$ emits false and focus window opened with PRIMARY_APPLICATION_WINDOW_NAME', () => {
      splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = of(false);
      const windowCloseSpy = spyOn(window.self, 'close').and.returnValue(null);
      const windowFocusSpy = jasmine.createSpyObj('Window', ['focus']);
      spyOn(window, 'open').and.returnValue(windowFocusSpy);

      initComponent();

      expect(windowCloseSpy).toHaveBeenCalled();
      expect(window.open).toHaveBeenCalledWith('', PRIMARY_APPLICATION_WINDOW_NAME);
    });

    it(`should not call window.self.close when isPrimaryDrawingDetached$ emits true and don't call focus window opened with PRIMARY_APPLICATION_WINDOW_NAME`, () => {
      splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = of(true);
      let windowCloseSpy = spyOn(window.self, 'close').and.returnValue(null);

      initComponent();

      expect(windowCloseSpy).not.toHaveBeenCalled();
    });

    it('should call activeCanvasService for next takeoff and drawingSnackbarService to toggleAnnotationLink with manualCountTakeoffAnnotation when lineItemType is manualCountTakeoff', () => {
      const expectedTakeoffTool = {
        ...toolsProvider.manualCountTakeoffAnnotation,
        tool: { ...toolsProvider.manualCountTakeoffAnnotation.tool, itemDescription: 'description' },
      };

      initComponent();

      const selectedLineItemToBeLinked = {
        payload: {
          selectedLineItemId: 'selectLineItemId',
          itemDescription: 'description',
          lineItemType: AnnotationGroupType.manualCountTakeoff,
        },
      };

      (
        splitPrimaryDrawingFacade.selectedLineItemToBeLinked$ as Subject<{
          payload: {
            selectedLineItemId: string;
            itemDescription: string;
            lineItemType: AnnotationGroupType;
          };
        }>
      ).next(selectedLineItemToBeLinked);

      expect(activeCanvasService.setNextTakeoff).toHaveBeenCalledWith({
        takeoffId: selectedLineItemToBeLinked.payload.selectedLineItemId,
        command: expectedTakeoffTool,
        isLinkToEstimatingStep: true,
        canDraw: false,
      });

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledWith(true);
    });

    it('should call activeCanvasService for next takeoff and drawingSnackbarService to toggleAnnotationLink with lengthTakeoffAnnotation when lineItemType is lengthTakeoff', () => {
      const expectedTakeoffTool = {
        ...toolsProvider.lengthTakeoffAnnotation,
        tool: { ...toolsProvider.lengthTakeoffAnnotation.tool, itemDescription: 'description' },
      };

      initComponent();

      const selectedLineItemToBeLinked = {
        payload: {
          selectedLineItemId: 'selectLineItemId',
          itemDescription: 'description',
          lineItemType: AnnotationGroupType.lengthTakeoff,
        },
      };

      (
        splitPrimaryDrawingFacade.selectedLineItemToBeLinked$ as Subject<{
          payload: {
            selectedLineItemId: string;
            itemDescription: string;
            lineItemType: AnnotationGroupType;
          };
        }>
      ).next(selectedLineItemToBeLinked);

      expect(activeCanvasService.setNextTakeoff).toHaveBeenCalledWith({
        takeoffId: selectedLineItemToBeLinked.payload.selectedLineItemId,
        command: expectedTakeoffTool,
        isLinkToEstimatingStep: true,
        canDraw: false,
      });

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledWith(true);
    });

    describe('setRunOnTakeoffStarted', () => {
      it('should call canvas manager setTakeoffTool with Count takeoff when starting takeoff with measure type count and is a digital drawing', () => {
        initComponent();

        const estimateLineItemId = '1';

        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Count,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Add,
        };

        const expectedTakeoffTool = {
          ...toolsProvider.manualCountTakeoffAnnotation,
          tool: { ...toolsProvider.manualCountTakeoffAnnotation.tool, itemDescription: 'test' },
        };

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: true,
        } as Drawing);

        (
          splitPrimaryDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        expect(canvasManagerService.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, estimateLineItemId);
      });

      it('should call canvas manager setTakeoffTool with Length takeoff when starting takeoff with measure type length and is a digital drawing ', () => {
        initComponent();

        const estimateLineItemId = '1';

        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Length,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Add,
        };

        const expectedTakeoffTool = {
          ...toolsProvider.lengthTakeoffAnnotation,
          tool: { ...toolsProvider.lengthTakeoffAnnotation.tool, itemDescription: 'test' },
        };

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: true,
        } as Drawing);

        (
          splitPrimaryDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        expect(canvasManagerService.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, estimateLineItemId);
      });

      it('should NOT call canvas manager setTakeoffTool when starting takeoff and is NOT digital drawing', () => {
        initComponent();

        const estimateLineItemId = '1';

        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Length,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Add,
        };

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: false,
        } as Drawing);

        (
          splitPrimaryDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        expect(canvasManagerService.setTakeoffTool).not.toHaveBeenCalled();
      });

      it('should NOT call canvas manager setTakeoffTool when starting takeoff and takeoff mode is edit', () => {
        initComponent();
        component.isPrimaryDrawingDisabled = true;

        const estimateLineItemId = '1';

        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Length,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Edit,
        };

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: true,
        } as Drawing);

        (
          splitPrimaryDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        expect(canvasManagerService.setTakeoffTool).not.toHaveBeenCalled();
      });

      [
        { measureType: ItemMeasureType.Length, isAssembly: true },
        { measureType: ItemMeasureType.Count, isAssembly: false },
      ].forEach((testCase) => {
        it(`should call takeoffAutomaticFittingService.initFittingsGeneration on setTakeoffTool when starting takeoff with measureType:${testCase.measureType}, isAssembly:${testCase.isAssembly}`, () => {
          initComponent();

          const activeTakeOff = {
            estimateLineItemId: '1',
            measureType: testCase.measureType,
            itemDescription: 'test',
            isAssembly: testCase.isAssembly,
            mode: TakeoffMode.Add,
          };

          (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
            id: '1',
            isDigitalDrawing: false,
          } as Drawing);

          (
            splitPrimaryDrawingFacade.activeTakeoff$ as Subject<{
              estimateLineItemId: string;
              measureType: ItemMeasureType;
              itemDescription: string;
              isAssembly: boolean;
              mode: TakeoffMode;
            }>
          ).next(activeTakeOff);

          expect(takeoffAutomaticFittingService.initFittingsGeneration).toHaveBeenCalledWith(
            testCase.measureType,
            activeTakeOff.isAssembly
          );
        });
      });
    });

    describe('resetRunOnTakeoffFinished', () => {
      it('should call canvasManager cancelRun and takeoffAutomaticFittingService finalizeFittingGeneration when takeoff was canceled', () => {
        initComponent();
        (splitPrimaryDrawingFacade.finishTakeoffFromSplitTakeoff$ as Subject<void>).next(null);

        expect(canvasManagerService.cancelRun).toHaveBeenCalledOnceWith(true);
        expect(takeoffAutomaticFittingService.finalizeFittingGeneration).toHaveBeenCalled();
      });

      it('should not call canvasManager cancelRun and takeoffAutomaticFittingService finalizeFittingGeneration when cancel takeoff was not triggered', () => {
        initComponent();

        expect(canvasManagerService.cancelRun).not.toHaveBeenCalled();
        expect(takeoffAutomaticFittingService.finalizeFittingGeneration).not.toHaveBeenCalled();
      });
    });

    describe('resetRunOnTakeoffQuantityCleared', () => {
      it('should reset takeoff by calling canvasManager setTakeoffTool on count quantity cleared from panel when is a digital drawing', () => {
        initComponent();

        const estimateLineItemId = '1';
        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Count,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Add,
        };
        const expectedTakeoffTool = {
          ...toolsProvider.manualCountTakeoffAnnotation,
          tool: { ...toolsProvider.manualCountTakeoffAnnotation.tool, itemDescription: 'test' },
        };

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: true,
        } as Drawing);
        (
          splitPrimaryDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        (splitPrimaryDrawingFacade.takeoffQuantityCleared$ as BehaviorSubject<void>).next(null);

        expect(canvasManagerService.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, estimateLineItemId);
      });

      it('should reset takeoff by calling canvasManager setTakeoffTool on length quantity cleared from panel when is a digital drawing', () => {
        initComponent();

        const estimateLineItemId = '1';
        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Length,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Add,
        };
        const expectedTakeoffTool = {
          ...toolsProvider.lengthTakeoffAnnotation,
          tool: { ...toolsProvider.lengthTakeoffAnnotation.tool, itemDescription: 'test' },
        };

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: true,
        } as Drawing);
        (
          splitPrimaryDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        (splitPrimaryDrawingFacade.takeoffQuantityCleared$ as BehaviorSubject<void>).next(null);

        expect(canvasManagerService.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, estimateLineItemId);
      });

      it('should reset takeoff by calling canvasManager setTakeoffTool on count quantity cleared from panel when is a digital drawing', () => {
        initComponent();

        const estimateLineItemId = '1';
        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Count,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Add,
        };
        const expectedTakeoffTool = {
          ...toolsProvider.manualCountTakeoffAnnotation,
          tool: { ...toolsProvider.manualCountTakeoffAnnotation.tool, itemDescription: 'test' },
        };

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: true,
        } as Drawing);
        (
          splitPrimaryDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        (splitPrimaryDrawingFacade.takeoffQuantityCleared$ as BehaviorSubject<void>).next(null);

        expect(canvasManagerService.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, estimateLineItemId);
      });

      it('should call takeoffAutomaticFittingService.clearSolutions() on count quantity cleared from panel', () => {
        initComponent();

        const activeTakeOff = {
          estimateLineItemId: '1',
          measureType: ItemMeasureType.Count,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Add,
        };

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: true,
        } as Drawing);
        (
          splitPrimaryDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        (splitPrimaryDrawingFacade.takeoffQuantityCleared$ as BehaviorSubject<void>).next(null);

        expect(takeoffAutomaticFittingService.clearSolutions).toHaveBeenCalled();
      });

      it('should not call  canvasManager setTakeoffTool and call takeoffAutomaticFittingService.clearSolutions() on count quantity cleared from panel when is not a digital drawing', () => {
        initComponent();

        const activeTakeOff = {
          estimateLineItemId: '1',
          measureType: ItemMeasureType.Count,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Add,
        };

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: false,
        } as Drawing);
        (
          splitPrimaryDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        (splitPrimaryDrawingFacade.takeoffQuantityCleared$ as BehaviorSubject<void>).next(null);

        expect(canvasManagerService.setTakeoffTool).not.toHaveBeenCalled();
        expect(takeoffAutomaticFittingService.clearSolutions).toHaveBeenCalled();
      });
    });

    it('should close drawingSnackbarService and spinner when linkLineItemAnnotationCompleted$ emits', () => {
      initComponent();
      component.isSpinnerVisible = true;
      fixture.detectChanges();

      (splitPrimaryDrawingFacade.linkLineItemAnnotationCompleted$ as Subject<void>).next(null);

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledWith(false);
      expect(component.isSpinnerVisible).toEqual(false);
    });

    it('should close the spinner when link LineItem to Annotation failed', () => {
      initComponent();
      component.isSpinnerVisible = true;
      fixture.detectChanges();

      (splitPrimaryDrawingFacade.linkLineItemAnnotationFailed$ as Subject<void>).next(null);

      expect(component.isSpinnerVisible).toEqual(false);
    });

    it('should close the spinner when delete takeoff failed', () => {
      initComponent();
      component.isSpinnerVisible = true;
      fixture.detectChanges();

      (splitPrimaryDrawingFacade.deleteTakeoffFailed$ as Subject<{ annotationGroupId: string }>).next({
        annotationGroupId: '1',
      });

      expect(component.isSpinnerVisible).toEqual(false);
    });

    it('should close the spinner when delete takeoff completed', () => {
      initComponent();
      component.isSpinnerVisible = true;
      fixture.detectChanges();

      (splitPrimaryDrawingFacade.deleteTakeoffCompleted$ as Subject<void>).next(null);

      expect(component.isSpinnerVisible).toEqual(false);
    });

    it('should set selectedEstimateLineItemId$ with the new selected estimate line item id value from the broadcastedSelectAnnotationByEstimateLineItemId action', () => {
      initComponent();
      const selectedLineItemId = 'selected_line_item_id';

      (
        splitPrimaryDrawingFacade.broadcastedSelectAnnotationByEstimateLineItemId$ as Subject<{
          payload: { selectedLineItemId: string };
        }>
      ).next({ payload: { selectedLineItemId: selectedLineItemId } });

      const results = [];
      component.selectedEstimateLineItemId$.subscribe((result) => {
        results.push(result);
      });
      expect(results[0]).toBe(selectedLineItemId);
    });

    describe('currentAnnotation$', () => {
      it('it should call primaryDrawingFacade.setCurrentAnnotationGroup on currentAnnotation changed', () => {
        initComponent();
        let annotation = {
          id: 'test-group-id',
          estimateLineItemId: 'test-takeoff-id',
          annotations: [],
          sourceName: 'recepticle',
        } as AnnotationGroup;

        (primaryDrawingStateService.currentAnnotation$ as BehaviorSubject<AnnotationGroup>).next(annotation);

        expect(splitPrimaryDrawingFacade.setCurrentAnnotationGroup).toHaveBeenCalledOnceWith(annotation);
      });
    });
  });

  describe('onCanvasCallback', () => {
    it('should call primaryDrawingFacade.cancelTakeoff when data isExternal is false and callback is cancelRunCallBack', () => {
      initComponent();
      const data = { isExternal: false };
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.cancelRunCallBack, data: data });

      expect(splitPrimaryDrawingFacade.cancelTakeoff).toHaveBeenCalledOnceWith();
    });

    it('should call primaryDrawingFacade.cancelTakeoff when data isExternal is undefined and groupId is defined and callback is cancelRunCallBack', () => {
      initComponent();
      const data = { isExternal: undefined, groupId: '1' };
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.cancelRunCallBack, data: data });

      expect(splitPrimaryDrawingFacade.cancelTakeoff).toHaveBeenCalledOnceWith();
    });

    it('should not call primaryDrawingFacade.cancelTakeoff when data isExternal is true and callback is cancelRunCallBack', () => {
      initComponent();
      const data = { isExternal: true };
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.cancelRunCallBack, data: data });

      expect(splitPrimaryDrawingFacade.cancelTakeoff).not.toHaveBeenCalled();
    });

    it('should call primaryDrawingFacade.commitTakeoff when callback is endRunCallBack', () => {
      initComponent();
      const data = 'No data';
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.endRunCallBack, data: data });

      expect(splitPrimaryDrawingFacade.commitTakeoff).toHaveBeenCalledTimes(1);
    });
    describe('on saveLinkedAnnotationGroupsCallBack', () => {
      it('should call primaryDrawingFacade.saveAnnotationGroups when callback is saveLinkedAnnotationGroupsCallBack', () => {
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
        (primaryDrawingStateService.selectedEstimateId$ as BehaviorSubject<string>).next('estimate-id');
        initComponent();

        component.onCanvasCallback({
          name: CANVAS_CALLBACK_NAME.saveLinkedAnnotationGroupsCallBack,
          data,
        });

        // ASSERT
        expect(splitPrimaryDrawingFacade.updateLineItemByChangingAnnotationGroup).toHaveBeenCalledTimes(2);
        expect(splitPrimaryDrawingFacade.updateLineItemByChangingAnnotationGroup).toHaveBeenCalledWith([], {
          annotationGroup: linkedGroupToSave1,
          countedCount: 1001,
          countedLength: 1002,
        });
        expect(splitPrimaryDrawingFacade.updateLineItemByChangingAnnotationGroup).toHaveBeenCalledWith([], {
          annotationGroup: linkedGroupToSave2,
          countedCount: 2001,
          countedLength: 2002,
        });

        expect(splitPrimaryDrawingFacade.startDeleteTakeoff).toHaveBeenCalledTimes(2);
        expect(splitPrimaryDrawingFacade.saveAnnotationGroups).toHaveBeenCalledWith([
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

  describe('onActivateDrawingCompareMode', () => {
    it('should set the drawing config, set the spinner and drawing compare flag to true and disable Takeoff', () => {
      initComponent();
      const drawingConfig = {originalDrawing: { id: 'abc123' }, revisedDrawing: { id: 'def456' }} as DrawingCompareConfig
      const drawingsEvent = {
          config: drawingConfig,
          realignMode: false,
      };
      component.onActivateDrawingCompareMode(drawingsEvent);

      expect(component.drawingCompareConfig).toEqual(drawingConfig);
      expect(component.isSpinnerVisible).toEqual(true);
      expect(component.isDrawingCompareMode).toEqual(true);
      expect(component.isInRealignMode).toBe(false);
      expect(splitPrimaryDrawingFacade.toggleTakeoff).toHaveBeenCalledWith(true);
    });

    it('should activate drawing compare mode and set isInRealignMode to true', () => {
      initComponent();
      const drawingConfig = {originalDrawing: { id: 'test1' }, revisedDrawing: { id: 'test2' }} as DrawingCompareConfig
      const drawingsEvent = {
          config: drawingConfig,
          realignMode: true,
      };
      component.onActivateDrawingCompareMode(drawingsEvent);

      expect(component.drawingCompareConfig).toEqual(drawingConfig);
      expect(component.isSpinnerVisible).toEqual(true);
      expect(component.isDrawingCompareMode).toBe(true);
      expect(component.isInRealignMode).toBe(true);
      expect(splitPrimaryDrawingFacade.toggleTakeoff).toHaveBeenCalledWith(true);
    });
  });

  describe('onDeactivateDrawingCompareMode', () => {
    it('should set the drawing config to undefined, set the spinner and drawing compare flag to false and enable Takeoff', () => {
      initComponent();
      component.onDeactivateDrawingCompareMode();

      expect(component.drawingCompareConfig).toEqual(undefined);
      expect(component.isSpinnerVisible).toEqual(false);
      expect(component.isDrawingCompareMode).toEqual(false);
      expect(component.isInRealignMode).toEqual(false);
      expect(splitPrimaryDrawingFacade.toggleTakeoff).toHaveBeenCalledWith(false);
    });
  });

  describe('onToggleSpinner', () => {
    [true, false].forEach((testCase) => {
      it(`should set spinner to ${testCase}`, () => {
        initComponent();
        component.onToggleSpinner(testCase);

        expect(component.isSpinnerVisible).toEqual(testCase);
      });
    });
  });

  describe('beforeUnloadHandler', () => {
    it('should call primaryDrawingFacade.combinePrimaryDrawing', () => {
      initComponent();

      component.beforeUnloadHandler();

      expect(splitPrimaryDrawingFacade.combinePrimaryDrawing).toHaveBeenCalled();
    });
  });

  describe('onAnnotationLinkBtnClicked', () => {
    let groupQuantities: Quantities;
    let annotationGroup: AnnotationGroup;
    let selectedLineItemToBeLinked;

    beforeEach(() => {
      initComponent();
      groupQuantities = {
        countedCount: 3,
        countedLength: 3.5,
      } as Quantities;

      annotationGroup = {
        id: 'test-group-id',
        estimateLineItemId: 'test-takeoff-id',
        annotations: [],
        sourceName: 'recepticle',
      } as AnnotationGroup;

      selectedLineItemToBeLinked = {
        payload: {
          selectedLineItemId: 'selectLineItemId',
          itemDescription: 'description',
          lineItemType: AnnotationGroupType.manualCountTakeoff,
        },
      };

      (
        splitPrimaryDrawingFacade.selectedLineItemToBeLinked$ as Subject<{
          payload: {
            selectedLineItemId: string;
            itemDescription: string;
            lineItemType: AnnotationGroupType;
          };
        }>
      ).next(selectedLineItemToBeLinked);
      (annotationQuantityProcessor.getGroupQuantities as jasmine.Spy).and.returnValue(groupQuantities);
      (primaryDrawingStateService.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next(annotationGroup);
    });

    it('should make visible the spinner', () => {
      component.onAnnotationLinkBtnClicked();

      expect(component.isSpinnerVisible).toEqual(true);
    });

    it('should call getGroupQuantities with selectedAnnotationGroup', () => {
      component.onAnnotationLinkBtnClicked();

      expect(annotationQuantityProcessor.getGroupQuantities).toHaveBeenCalledOnceWith(annotationGroup);
    });

    it('should call linkLineItemAnnotation from splitPrimaryDrawingFacade', () => {
      component.onAnnotationLinkBtnClicked();

      expect(splitPrimaryDrawingFacade.linkLineItemAnnotation).toHaveBeenCalledOnceWith({
        estimateLineItemId: selectedLineItemToBeLinked.payload.selectedLineItemId,
        annotationGroupId: annotationGroup.id,
        estimateId: annotationGroup.estimateId,
        count: groupQuantities.countedCount,
        length: groupQuantities.countedLength,
        itemDescription: selectedLineItemToBeLinked.payload.itemDescription,
        annotationSourceName: annotationGroup.sourceName,
      });
    });
  });

  describe('onAnnotationLinkCancelled', () => {
    it('should close the snackbar by calling toggleAnnotationLink in drawingSnackbarService with false and calling cancelLinkAnnotation in primaryDrawingFacade', () => {
      initComponent();

      component.onAnnotationLinkCancelled();

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledWith(false);
      expect(splitPrimaryDrawingFacade.cancelLinkAnnotation).toHaveBeenCalled();
    });

    it('should allow subsequent selection of annotations for different item type in the canvas', () => {
      initComponent();

      component.onAnnotationLinkCancelled();

      expect(activeCanvasService.clearNextTakeoff).toHaveBeenCalled();
    });
  });

  describe('onScaleChanged', () => {
    it('should call primaryDrawingFacade.updateScale  when scaleMultiplier !== 1', () => {
      initComponent();
      const scale = { activeDrawing: { id: '1' }, scaleMultiplier: 1.4 };
      component.onScaleChanged(scale);

      expect(splitPrimaryDrawingFacade.updateScale).toHaveBeenCalled();
    });
  });

  [{ scaleMultiplier: 1 }, { scaleMultiplier: Infinity }].forEach((testCase) => {
    it('should not call primaryDrawingFacade.updateScale  when scaleMultiplier is 1 or Infinity', () => {
      initComponent();
      const scale = { activeDrawing: { id: '1' }, scaleMultiplier: testCase.scaleMultiplier };
      component.onScaleChanged(scale);

      expect(splitPrimaryDrawingFacade.updateScale).not.toHaveBeenCalled();
    });
  });

  describe('onCanvasAnnotationsDeleted', () => {
    it('should call primaryDrawingFacade.startDeleteTakeoff', () => {
      initComponent();
      const estimateId = '3';
      const expectedItemId = 'eli_id1';
      const expectedAnnotationGroupIdToDelete = 'aG_id1';
      (primaryDrawingStateService.selectedEstimateId$ as BehaviorSubject<string>).next(estimateId);

      component.onCanvasAnnotationsDeleted({
        itemId: expectedItemId,
        itemDescription: null,
        takeoffIdsToDelete: [expectedItemId],
        annotationGroupIdToDelete: expectedAnnotationGroupIdToDelete,
      });

      expect(splitPrimaryDrawingFacade.startDeleteTakeoff).toHaveBeenCalledTimes(1);
      expect(splitPrimaryDrawingFacade.startDeleteTakeoff).toHaveBeenCalledWith(
        expectedItemId,
        expectedAnnotationGroupIdToDelete,
        estimateId
      );
      expect(component.isSpinnerVisible).toEqual(true);
    });
  });

  describe('updateLineItemAnnotationGroup', () => {
    it('should call primaryDrawingFacade.updateLineItemByChangingAnnotationGroup', () => {
      initComponent();
      const estimateId = '3';
      const expectedItemId = 'eli_id1';
      (primaryDrawingStateService.selectedEstimateId$ as BehaviorSubject<string>).next(estimateId);

      component.updateLineItemAnnotationGroup({
        annotationGroup: null,
        countedCount: 10,
        countedLength: 0,
        idsToDelete: [expectedItemId],
      });
      const annotationDetails = {
        annotationGroup: null,
        countedCount: 10,
        countedLength: 0,
      };

      expect(splitPrimaryDrawingFacade.updateLineItemByChangingAnnotationGroup).toHaveBeenCalledOnceWith(
        [expectedItemId],
        annotationDetails
      );
    });
  });

  describe('broadcastedSetIsPrimaryDrawingDisabled$', () => {
    [true, false].forEach((testCase) => {
      it('should set isPrimaryDrawingVisible based on the action payload', () => {
        initComponent();
        component.isPrimaryDrawingDisabled = !testCase;

        (
          splitPrimaryDrawingFacade.broadcastedSetIsPrimaryDrawingDisabled$ as Subject<{
            payload: { isPrimaryDrawingDisabled: boolean };
          }>
        ).next({ payload: { isPrimaryDrawingDisabled: testCase } });

        expect(component.isPrimaryDrawingDisabled).toEqual(testCase);
      });
    });
  });

  it('should call cancelTakeoff from primaryDrawingFacade when change drawing', () => {
    initComponent();

    (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
      id: '2',
      isDigitalDrawing: true,
    } as Drawing);

    expect(splitPrimaryDrawingFacade.cancelTakeoff).toHaveBeenCalledOnceWith();
  });

  describe('ngAfterViewInit', () => {
    it('should dispach SplitPrimaryDrawingFacade.setIsPrimaryDrawingLoaded with true', () => {
      initComponent();

      expect(splitPrimaryDrawingFacade.setIsPrimaryDrawingLoaded).toHaveBeenCalledOnceWith(true);
    });
  });

  describe('mep-snackbar', () => {
    [null, undefined].forEach((selectedAnnotationGroup) => {
      it('should disable the link button if there is no annotation selected', () => {
        primaryDrawingStateService.selectedAnnotationGroup$ = of(selectedAnnotationGroup);

        drawingCanvasSnackbarService.annotationLinkConfig = {
          id: SnackbarNames.AnnotationLink,
        } as SnackbarConfig;
        const fixture = TestBed.createComponent(SplitPrimaryDrawingComponent);
        const component = fixture.componentInstance;
        component.isDrawingCompareMode = false;
        fixture.detectChanges();
        const mepSnackbar = fixture.debugElement.query(By.directive(SnackbarComponent)).injector.get(SnackbarComponent);

        expect(mepSnackbar.isOkBtnDisabled).toEqual(true);
      });
    });

    it('should enable the link button if there is an annotation selected', () => {
      const annotationGroup: AnnotationGroup = { id: 'id1' } as AnnotationGroup;

      primaryDrawingStateService.selectedAnnotationGroup$ = of(annotationGroup);

      drawingCanvasSnackbarService.annotationLinkConfig = {
        id: SnackbarNames.AnnotationLink,
      } as SnackbarConfig;
      const fixture = TestBed.createComponent(SplitPrimaryDrawingComponent);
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

      const fixture = TestBed.createComponent(SplitPrimaryDrawingComponent);
      const component = fixture.componentInstance;
      component.isDrawingCompareMode = false;
      fixture.detectChanges();
      const mepSnackbar = fixture.debugElement.query(By.directive(SnackbarComponent));

      expect(mepSnackbar).not.toBeNull();
    });

    [null, undefined].forEach((annotationLinkConfig) => {
      it(`should not be visible if annotationLinkConfig is ${annotationLinkConfig}`, () => {
        drawingCanvasSnackbarService.annotationLinkConfig = annotationLinkConfig;
        const fixture = TestBed.createComponent(SplitPrimaryDrawingComponent);
        const component = fixture.componentInstance;
        component.isDrawingCompareMode = false;
        const mepSnackbar = fixture.debugElement.query(By.directive(SnackbarComponent));
        fixture.detectChanges();

        expect(mepSnackbar).toBeNull();
      });
    });
  });
});
