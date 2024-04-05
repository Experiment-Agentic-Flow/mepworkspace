import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  PRIMARY_APPLICATION_WINDOW_NAME,
  SplitPrimaryDrawingFacade,
} from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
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
      takeoffIdValue: string;
      isAssembly: boolean;
    }>();
    splitPrimaryDrawingFacade.deleteTakeoffFailed$ = new Subject<{ annotationGroupId: string }>();
    splitPrimaryDrawingFacade.deleteTakeoffCompleted$ = new Subject<void>();
    splitPrimaryDrawingFacade.cancelTakeoffFromSplitTakeoff$ = new Subject<void>();
    splitPrimaryDrawingFacade.broadcastedSelectAnnotationByEstimateLineItemId$ = new Subject<{
      payload: { selectedLineItemId: string };
    }>();
    splitPrimaryDrawingFacade.broadcastedPrimaryDrawingStatus$ = new Subject<{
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
        const takeoffIdValue = '2';

        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Count,
          itemDescription: 'test',
          takeoffIdValue,
          isAssembly: true,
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
            takeoffIdValue: string;
            isAssembly: boolean;
          }>
        ).next(activeTakeOff);

        expect(canvasManagerService.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, estimateLineItemId);
      });

      it('should call canvas manager setTakeoffTool with Length takeoff when starting takeoff with measure type length and is a digital drawing ', () => {
        initComponent();

        const estimateLineItemId = '1';
        const takeoffIdValue = '2';

        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Length,
          itemDescription: 'test',
          takeoffIdValue,
          isAssembly: true,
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
            takeoffIdValue: string;
            isAssembly: boolean;
          }>
        ).next(activeTakeOff);

        expect(canvasManagerService.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, estimateLineItemId);
      });

      [{ estimateLineItemId: null }, { estimateLineItemId: '' }].forEach((testCase) => {
        it('should call canvas manager setTakeoffTool with length measure type and use takeoffIdValue if estimateLineItemId is empty', () => {
          initComponent();

          const estimateLineItemId = testCase.estimateLineItemId;
          const takeoffIdValue = '2';

          const activeTakeOff = {
            estimateLineItemId,
            measureType: ItemMeasureType.Length,
            itemDescription: 'test',
            takeoffIdValue,
            isAssembly: true,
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
              takeoffIdValue: string;
              isAssembly: boolean;
            }>
          ).next(activeTakeOff);

          expect(canvasManagerService.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, takeoffIdValue);
        });
      });

      [{ estimateLineItemId: null }, { estimateLineItemId: '' }].forEach((testCase) => {
        it('should call canvas manager setTakeoffTool with count measure type and use takeoffIdValue if estimateLineItemId is empty', () => {
          initComponent();

          const estimateLineItemId = testCase.estimateLineItemId;
          const takeoffIdValue = '2';

          const activeTakeOff = {
            estimateLineItemId,
            measureType: ItemMeasureType.Count,
            itemDescription: 'test',
            takeoffIdValue,
            isAssembly: true,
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
              takeoffIdValue: string;
              isAssembly: boolean;
            }>
          ).next(activeTakeOff);

          expect(canvasManagerService.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, takeoffIdValue);
        });
      });

      it('should NOT call canvas manager setTakeoffTool when starting takeoff and is NOT digital drawing', () => {
        initComponent();

        const estimateLineItemId = '1';

        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Length,
          itemDescription: 'test',
          takeoffIdValue: 'testId',
          isAssembly: true,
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
            takeoffIdValue: string;
            isAssembly: boolean;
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
            takeoffIdValue: 'testId',
            isAssembly: testCase.isAssembly,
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
              takeoffIdValue: string;
              isAssembly: boolean;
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
        (splitPrimaryDrawingFacade.cancelTakeoffFromSplitTakeoff$ as Subject<void>).next(null);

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
        const takeoffIdValue = '2';
        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Count,
          itemDescription: 'test',
          takeoffIdValue,
          isAssembly: true,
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
            takeoffIdValue: string;
            isAssembly: boolean;
          }>
        ).next(activeTakeOff);

        (splitPrimaryDrawingFacade.takeoffQuantityCleared$ as BehaviorSubject<void>).next(null);

        expect(canvasManagerService.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, estimateLineItemId);
      });

      [{ estimateLineItemId: null }, { estimateLineItemId: '' }].forEach((testCase) => {
        it('should reset takeoff by calling canvasManager setTakeoffTool on count quantity cleared from panel using takeoffIdValue if estimateLineItemId is empty when is a digital drawing', () => {
          initComponent();

          const estimateLineItemId = testCase.estimateLineItemId;
          const takeoffIdValue = '2';
          const activeTakeOff = {
            estimateLineItemId,
            measureType: ItemMeasureType.Count,
            itemDescription: 'test',
            takeoffIdValue,
            isAssembly: true,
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
              takeoffIdValue: string;
              isAssembly: boolean;
            }>
          ).next(activeTakeOff);

          (splitPrimaryDrawingFacade.takeoffQuantityCleared$ as BehaviorSubject<void>).next(null);

          expect(canvasManagerService.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, takeoffIdValue);
        });
      });

      it('should reset takeoff by calling canvasManager setTakeoffTool on length quantity cleared from panel when is a digital drawing', () => {
        initComponent();

        const estimateLineItemId = '1';
        const takeoffIdValue = '2';
        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Length,
          itemDescription: 'test',
          takeoffIdValue,
          isAssembly: true,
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
            takeoffIdValue: string;
            isAssembly: boolean;
          }>
        ).next(activeTakeOff);

        (splitPrimaryDrawingFacade.takeoffQuantityCleared$ as BehaviorSubject<void>).next(null);

        expect(canvasManagerService.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, estimateLineItemId);
      });

      [{ estimateLineItemId: null }, { estimateLineItemId: '' }].forEach((testCase) => {
        it('should reset takeoff by calling canvasManager setTakeoffTool on length quantity cleared from panel using takeoffIdValue if estimateLineItemId is empty when is a digital drawing', () => {
          initComponent();

          const estimateLineItemId = testCase.estimateLineItemId;
          const takeoffIdValue = '2';
          const activeTakeOff = {
            estimateLineItemId,
            measureType: ItemMeasureType.Length,
            itemDescription: 'test',
            takeoffIdValue,
            isAssembly: true,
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
              takeoffIdValue: string;
              isAssembly: boolean;
            }>
          ).next(activeTakeOff);

          (splitPrimaryDrawingFacade.takeoffQuantityCleared$ as BehaviorSubject<void>).next(null);

          expect(canvasManagerService.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, takeoffIdValue);
        });
      });

      it('should reset takeoff by calling canvasManager setTakeoffTool on count quantity cleared from panel when is a digital drawing', () => {
        initComponent();

        const estimateLineItemId = '1';
        const takeoffIdValue = '2';
        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Count,
          itemDescription: 'test',
          takeoffIdValue,
          isAssembly: true,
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
            takeoffIdValue: string;
            isAssembly: boolean;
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
          takeoffIdValue: '2',
          isAssembly: true,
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
            takeoffIdValue: string;
            isAssembly: boolean;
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
          takeoffIdValue: '2',
          isAssembly: true,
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
            takeoffIdValue: string;
            isAssembly: boolean;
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
    it('should call primaryDrawingFacade.cancelTakeoff when data isExternal is false', () => {
      initComponent();
      const data = { isExternal: false };
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.cancelRunCallBack, data: data });

      expect(splitPrimaryDrawingFacade.cancelTakeoff).toHaveBeenCalledOnceWith();
    });

    it('should call primaryDrawingFacade.cancelTakeoff when data isExternal is undefined and groupId is defined', () => {
      initComponent();
      const data = { isExternal: undefined, groupId: '1' };
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.cancelRunCallBack, data: data });

      expect(splitPrimaryDrawingFacade.cancelTakeoff).toHaveBeenCalledOnceWith();
    });

    it('should not call primaryDrawingFacade.cancelTakeoff when data isExternal is true', () => {
      initComponent();
      const data = { isExternal: true };
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.cancelRunCallBack, data: data });

      expect(splitPrimaryDrawingFacade.cancelTakeoff).not.toHaveBeenCalled();
    });
  });

  describe('onActivateDrawingCompareMode', () => {
    it('should set the drawing config, set the spinner and drawing compare flag to true and disable Takeoff', () => {
      initComponent();
      const input = { originalDrawing: undefined, revisedDrawing: undefined };
      component.onActivateDrawingCompareMode(input);

      expect(component.drawingCompareConfig).toEqual(input);
      expect(component.isSpinnerVisible).toEqual(true);
      expect(component.isDrawingCompareMode).toEqual(true);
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

  describe('broadcastedPrimaryDrawingStatus$', () => {
    [true,false].forEach((testCase) => {
      it('should set isPrimaryDrawingVisible based on the action payload', () => {
        initComponent();
        component.isPrimaryDrawingDisabled = !testCase;

        (
          splitPrimaryDrawingFacade.broadcastedPrimaryDrawingStatus$ as Subject<{
            payload: { isPrimaryDrawingDisabled: boolean };
          }>
        ).next({ payload: { isPrimaryDrawingDisabled: testCase } });
  
        expect(component.isPrimaryDrawingDisabled).toEqual(testCase);
      });
    })  
  });
});
