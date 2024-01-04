import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  PRIMARY_APPLICATION_WINDOW_NAME,
  SplitPrimaryDrawingFacade,
} from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { SplitPrimaryDrawingComponent } from './split-primary-drawing.component';
import {
  DrawingCanvasSnackbarService,
  MainGraphicalTakeoffComponent,
} from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';
import { ActiveCanvasService, CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import {
  COMMAND,
  CanvasCommand,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { AnnotationQuantityProcessor, Quantities } from '@hcworkspace/shared/estimating/annotations/util';

describe('SplitPrimaryDrawingComponent', () => {
  let splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade;
  let drawingCanvasSnackbarService: DrawingCanvasSnackbarService;
  let primaryDrawingStateService: PrimaryDrawingStateService;
  let activeCanvasService: ActiveCanvasService;
  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let component: SplitPrimaryDrawingComponent;
  let fixture: ComponentFixture<SplitPrimaryDrawingComponent>;
  let canvasManagerService: CanvasManager;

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
        takeoffTool: CanvasCommand;
      };
    }>();
    //splitPrimaryDrawingFacade.isTakeoffStarted$ = new Subject();
    //splitPrimaryDrawingFacade.deleteAnnotationFailed$ = new Subject<void>();
    //splitPrimaryDrawingFacade.deleteAnnotationSuccess$ = new Subject<void>();

    drawingCanvasSnackbarService = MockService(DrawingCanvasSnackbarService);
    spyOnAllFunctions(drawingCanvasSnackbarService);

    primaryDrawingStateService = MockService(PrimaryDrawingStateService);
    spyOnAllFunctions(primaryDrawingStateService);
    primaryDrawingStateService.selectedAnnotationGroup$ = new Subject<AnnotationGroup>();
    primaryDrawingStateService.selectedEstimateId$ = new Subject<string>();

    activeCanvasService = MockService(ActiveCanvasService);
    spyOnAllFunctions(activeCanvasService);

    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor);
    spyOnAllFunctions(annotationQuantityProcessor);

    canvasManagerService = MockService(CanvasManager);
    spyOnAllFunctions(canvasManagerService);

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
      ],
    }).compileComponents();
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
    it('should call window.self.close when isPrimaryDrawingDetached$ emits false', () => {
      splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = of(false);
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

      it('should call activeCanvasService for next takeoff and drawingSnackbarService to toggleAnnotationLink', () => {
        const canvasCommand: CanvasCommand = {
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

        initComponent();

        const selectedLineItemToBeLinked = {
          payload: {
            selectedLineItemId: 'selectLineItemId',
            itemDescription: 'description',
            takeoffTool: canvasCommand,
          },
        };

        (
          splitPrimaryDrawingFacade.selectedLineItemToBeLinked$ as Subject<{
            payload: {
              selectedLineItemId: string;
              itemDescription: string;
              takeoffTool: CanvasCommand;
            };
          }>
        ).next(selectedLineItemToBeLinked);

        expect(activeCanvasService.setNextTakeoff).toHaveBeenCalledWith({
          takeoffId: selectedLineItemToBeLinked.payload.selectedLineItemId,
          command: selectedLineItemToBeLinked.payload.takeoffTool,
          isLinkToEstimatingStep: true,
          canDraw: false,
        });

        expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledWith(true);
      });

      it('should close drawingSnackbarService and spinner when linkLineItemAnnotationCompleted$ emits', () => {
        initComponent();
        component.isSpinnerVisible = true;
        fixture.detectChanges();

        (splitPrimaryDrawingFacade.linkLineItemAnnotationCompleted$ as Subject<void>).next(null);

        expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledWith(false);
      });

      it('should close the spinner when linkLineItemAnnotationFailed$ emits', () => {
        initComponent();
        component.isSpinnerVisible = true;
        fixture.detectChanges();

        (splitPrimaryDrawingFacade.linkLineItemAnnotationFailed$ as Subject<void>).next(null);

        expect(component.isSpinnerVisible).toEqual(false);
      });

      // it('should call setTakeoffTool from the canvas manager when starting takeoff drawing', () => {
      //   const takeoffTool: CanvasCommand = {
      //     tool: {
      //       name: 'test',
      //     },
      //   } as CanvasCommand;
      //   const estimateLineItemId = '1';

      //   initComponent();

      //   let isTakeoffStarted = {
      //     payload: {
      //       takeoffTool: takeoffTool,
      //       estimateLineItemId: estimateLineItemId,
      //     },
      //   };

      //   (
      //     splitPrimaryDrawingFacade.isTakeoffStarted$ as Subject<{
      //       payload: {
      //         takeoffTool: CanvasCommand;
      //         estimateLineItemId: string;
      //       };
      //     }>
      //   ).next(isTakeoffStarted);

      //   expect(canvasManagerService.setTakeoffTool).toHaveBeenCalledWith(
      //     isTakeoffStarted.payload.takeoffTool,
      //     isTakeoffStarted.payload.estimateLineItemId
      //   );
      // });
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
      let canvasCommand: CanvasCommand;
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
        } as AnnotationGroup;

        canvasCommand = {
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

        selectedLineItemToBeLinked = {
          payload: {
            selectedLineItemId: 'selectLineItemId',
            itemDescription: 'description',
            takeoffTool: canvasCommand,
          },
        };

        (
          splitPrimaryDrawingFacade.selectedLineItemToBeLinked$ as Subject<{
            payload: {
              selectedLineItemId: string;
              itemDescription: string;
              takeoffTool: CanvasCommand;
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
        });
      });
    });

    describe('onAnnotationLinkCancelled', () => {
      it('should close the snackbar by calling toggleAnnotationLink in drawingSnackbarService with false', () => {
        initComponent();

        component.onAnnotationLinkCancelled();

        expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledWith(false);
      });

      it('should allow subsequent selection of annotations for different item type in the canvas', () => {
        initComponent();

        component.onAnnotationLinkCancelled();

        expect(activeCanvasService.clearNextTakeoff).toHaveBeenCalled();
      });
    });
  });


  describe('onScaleChanged', () => {
    it('should call primaryDrawingFacade.updateScale  when scaleMultiplier !== 1', () => {
      initComponent();
      const scale = { activeDrawing: { id: '1' }, scaleMultiplier: 1.4 }
      component.onScaleChanged(scale);

      expect(splitPrimaryDrawingFacade.updateScale).toHaveBeenCalled();
    });
  });

  [
    { scaleMultiplier: 1 },
    { scaleMultiplier: Infinity },
  ].forEach((testCase) => {
    it('should not call primaryDrawingFacade.updateScale  when scaleMultiplier is 1 or Infinity', () => {
      initComponent();
      const scale = { activeDrawing: { id: '1' }, scaleMultiplier: testCase.scaleMultiplier }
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

  // it('should set isSpinnerVisible when is trigger deleteAnnotationSuccess$', () => {

  //   initComponent();
  //   component.isSpinnerVisible = true;
  //   fixture.detectChanges();

  //   (splitPrimaryDrawingFacade.deleteAnnotationSuccess$ as Subject<void>).next(null);

  //   expect(component.isSpinnerVisible).toEqual(false);
  // });

  // it('should set isSpinnerVisible when is trigger deleteAnnotationFailed$', () => {

  //   initComponent();
  //   component.isSpinnerVisible = true;
  //   fixture.detectChanges();

  //   (splitPrimaryDrawingFacade.deleteAnnotationFailed$ as Subject<void>).next(null);

  //   expect(component.isSpinnerVisible).toEqual(false);
  // });
});
