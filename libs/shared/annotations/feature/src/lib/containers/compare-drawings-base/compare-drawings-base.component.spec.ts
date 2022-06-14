import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsConfig, AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { DrawingCompareMode, ManualAlignStep } from '@hcworkspace/shared/annotations/model';
import { CanvasComponent, ToolsProvider } from '@hcworkspace/shared/canvas-framework/feature';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { SnackbarEvents, SnackbarNames } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import Calculate from 'libs/shared/canvas-framework/util/src/lib/core/calculate';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../..';
import { CompareDrawingsToolbarComponent } from '../../components/compare-drawings-toolbar/compare-drawings-toolbar.component';
import { DrawingViewToolbarComponent } from '../../components/drawing-view-toolbar/drawing-view-toolbar.component';
import { DrawingCompareSnackbarDefinition } from '../configuration/drawing-compare-snackbar-definition';
import { CompareDrawingsBaseComponent } from './compare-drawings-base.component';

describe('CompareDrawingsBaseComponent', () => {
  let component: CompareDrawingsBaseComponent;
  let fixture: ComponentFixture<CompareDrawingsBaseComponent>;
  let canvasManager: CanvasManager;
  let annotationsFacade: AnnotationsFacade;
  let annotationsConfig: AnnotationsConfig;
  let toolsProvider: ToolsProvider;
  let stateServiceMock: StateService;
  let resetMatrixSpy;

  beforeEach(waitForAsync(() => {
    canvasManager = MockService(CanvasManager);
    annotationsFacade = MockService(AnnotationsFacade);
    annotationsConfig = <any>{
      drawingCompareSettings: {
        drawingCompareFeatureCount: 1,
        drawingCompareFeaturePercent: 2
      }
    };
    toolsProvider = MockService(ToolsProvider);
    stateServiceMock = <any>{
      swapDrawings(){},
      selectDrawing(){}
    }
    resetMatrixSpy = spyOn(annotationsFacade,"resetDrawingCompareMatrix");

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        CompareDrawingsBaseComponent,
        MockComponent(CompareDrawingsToolbarComponent),
        MockComponent(CanvasComponent),
        MockComponent(DrawingViewToolbarComponent)
      ],
      providers: [
        DrawingCompareSnackbarDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
        { provide: AnnotationsConfig, useFactory: () => annotationsConfig },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: ToolsProvider, useValue: toolsProvider },
        { provide: StateService, useFactory: () =>  stateServiceMock}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    annotationsFacade.drawingCompareMatrix$ = of();
    fixture = TestBed.createComponent(CompareDrawingsBaseComponent);
    component = fixture.componentInstance;
    component.drawingCompareConfig = <any>{  originalDrawing: { name: 'abc' },  revisedDrawing: { name: 'def' } };
    fixture.detectChanges();
  });


  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should reset the drawing compare matrix in state', () => {
      expect(resetMatrixSpy).toHaveBeenCalled();
    });

    it('should set the drawing compare mode to automatic', () => {
      expect(component.drawingCompareMode).toBe(DrawingCompareMode.auto);
    });
  });

  describe('ngOnInit', () => {
    it('should call getBaseMatrix', () => {
      const matrixSpy = spyOn(component, 'getBaseMatrix');
      component.ngOnInit();
      expect(matrixSpy).toHaveBeenCalledWith(undefined);
      expect(matrixSpy).toHaveBeenCalledTimes(1);
    });

    describe('drawingCompareMatrix$ subscribe', () => {
      it('should call loadDrawingsForCompare when the matrix in state changes', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const annotationsFacade = TestBed.inject(AnnotationsFacade);
        spyOn(canvasManager, "loadDrawingsForCompare");
  
        const returnedMatrix = {
          a: 5.456,
          b: -0.09864,
          c: 0.09864,
          d: 5.456,
          tx: 78.123456,
          ty: 52.789123
        };
  
        const drawingCompareConfig = <any>{
          originalDrawing: {id: "123456"},
          revisedDrawing: {id: "5779877"}
        }
  
        annotationsFacade.drawingCompareMatrix$ = of(<any>{},returnedMatrix);
        component.drawingCompareConfig = drawingCompareConfig;
  
        component.ngOnInit();
  
        expect(canvasManager.loadDrawingsForCompare).toHaveBeenCalledWith(drawingCompareConfig, returnedMatrix);
        expect(component.currentMatrix).toEqual(returnedMatrix);
      });

      it('should set the current matrix to null if the matrix in state is a blank object', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const annotationsFacade = TestBed.inject(AnnotationsFacade);
        spyOn(canvasManager, "loadDrawingsForCompare");

        const returnedMatrix = {};

        const drawingCompareConfig = <any>{
          originalDrawing: {id: "123456"},
          revisedDrawing: {id: "5779877"}
        }

        annotationsFacade.drawingCompareMatrix$ = of(<any>{},returnedMatrix);
        component.drawingCompareConfig = drawingCompareConfig;

        component.ngOnInit();

        expect(canvasManager.loadDrawingsForCompare).toHaveBeenCalledWith(drawingCompareConfig, null);
        expect(component.currentMatrix).toBeNull();
      });

      it('should display a snackbar for automatic alignment success', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const annotationsFacade = TestBed.inject(AnnotationsFacade);
        spyOn(canvasManager, "loadDrawingsForCompare");
        const snackDefinition = TestBed.inject(DrawingCompareSnackbarDefinition);
        spyOn(snackDefinition, 'getAutoAlignSuccess').and.callThrough();
  
        const returnedMatrix = {};
  
        const drawingCompareConfig = <any>{
          originalDrawing: {id: "123456"},
          revisedDrawing: {id: "5779877"}
        }
  
        annotationsFacade.drawingCompareMatrix$ = of(<any>{},returnedMatrix);
        component.drawingCompareConfig = drawingCompareConfig;
        component.drawingCompareMode = DrawingCompareMode.auto;
  
        component.ngOnInit();
  
        expect(snackDefinition.getAutoAlignSuccess).toHaveBeenCalled();
        expect(component.snackbarConfig.id).toBe(SnackbarNames.AutoAlignSuccess);
      });

      it('should display a snackbar for manual alignment success', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const annotationsFacade = TestBed.inject(AnnotationsFacade);
        spyOn(canvasManager, "loadDrawingsForCompare");
        const snackDefinition = TestBed.inject(DrawingCompareSnackbarDefinition);
        spyOn(snackDefinition, 'getManualAlignSuccess').and.callThrough();
  
        const returnedMatrix = {};
  
        const drawingCompareConfig = <any>{
          originalDrawing: {id: "123456"},
          revisedDrawing: {id: "5779877"}
        }

        annotationsFacade.drawingCompareMatrix$ = of(<any>{},returnedMatrix);
        component.drawingCompareConfig = drawingCompareConfig;
        component.drawingCompareMode = DrawingCompareMode.manual;
  
        component.ngOnInit();
  
        expect(snackDefinition.getManualAlignSuccess).toHaveBeenCalled();
        expect(component.snackbarConfig.id).toBe(SnackbarNames.ManualAlignmentSuccess);
      });

      it('should NOT display a snackbar if not valid drawing compare mode', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const annotationsFacade = TestBed.inject(AnnotationsFacade);
        spyOn(canvasManager, "loadDrawingsForCompare");
  
        const returnedMatrix = {};
  
        const drawingCompareConfig = <any>{
          originalDrawing: {id: "123456"},
          revisedDrawing: {id: "5779877"}
        }

        annotationsFacade.drawingCompareMatrix$ = of(<any>{},returnedMatrix);
        component.drawingCompareConfig = drawingCompareConfig;
        component.drawingCompareMode = null;
  
        component.ngOnInit();
  
        expect(component.snackbarConfig).toBeNull();
      });
    });

    it('should call automaticallyAlignDrawing on annotationsFacade', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const alignSpy = spyOn(annotationsFacade, 'automaticallyAlignDrawings');
      const annotationsConfig = TestBed.inject(AnnotationsConfig);
      annotationsConfig.drawingCompareSettings = {
        drawingCompareAutoURI: 'testAuto',
        drawingCompareManualURI: 'testManual',
        drawingCompareFeatureCount: 1,
        drawingCompareFeaturePercent: 2
      };
      component.drawingCompareConfig = {
        originalDrawing: {
          pngPath: 'original',
          rotation: -270
        } as any,
        revisedDrawing: {
          pngPath: 'revised'
        } as any
      };

      component.ngOnInit();

      expect(alignSpy).toHaveBeenCalledWith('original', 'revised', 1, 2,null,270);
    });
  });

  describe('deactivateDrawingCompareMode()', () => {
    it('should emit deactivate drawing compare event with success message if drawing compare is complete', () => {
      spyOn(component.deactivateDrawingCompare, 'emit');

      component.deactivateDrawingCompareMode(true);

      expect(component.deactivateDrawingCompare.emit).toHaveBeenCalledWith('en.sharedAnnotations.drawingCompare.completeMsg');
    });

    it('should emit deactivate drawing compare event without success message if drawing compare is not complete', () => {
      spyOn(component.deactivateDrawingCompare, 'emit');

      component.deactivateDrawingCompareMode(false);

      expect(component.deactivateDrawingCompare.emit).toHaveBeenCalledWith(null);
    });
  });

  describe('getBaseMatrix()', () => {
    it('should return null if there is no matrix', () => {
      const result = component.getBaseMatrix(null);
      expect(result).toBeNull();
    });

    it('should return a matrix in the valid order if a matrix is provided', () => {
      const inputMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const outputMatrix = "1,3,5,2,4,6,0,0,1";
      const result = component.getBaseMatrix(inputMatrix);
      expect(result).toBe(outputMatrix);
    });
  });

  describe('onCanvasResized()', () => {
    describe('after setting isInManualAlignMode to true', () => {
      it(`should set manual align mode to initialized and call activateManualAlignmentMode(), and call onToolSelected() with manual alignment pointgroup tool`, () => {
        component.isInManualAlignMode = true;
        component.isManualAlignModeInitialized = false;
        component.drawingCompareMode = null;
        spyOn(canvasManager, 'activateManualAlignmentMode');
        spyOn(component, 'onToolSelected');
        const snackDefinition = TestBed.inject(DrawingCompareSnackbarDefinition);
        spyOn(snackDefinition, 'getManualAlignStepOne').and.callThrough();
  
        component.onCanvasResized();
  
        expect(canvasManager.activateManualAlignmentMode).toHaveBeenCalled();
        expect(component.onToolSelected).toHaveBeenCalledWith(toolsProvider.manualDrawingAlign);
        expect(component.manualAlignStep).toBe(ManualAlignStep.step1);
        expect(component.isManualAlignModeInitialized).toBe(true);
        expect(component.drawingCompareMode).toBe(DrawingCompareMode.manual);
        expect(snackDefinition.getManualAlignStepOne).toHaveBeenCalled();
        expect(component.snackbarConfig.id).toBe(SnackbarNames.ManualAlignStepOne);
      });
    });

    describe('when there are no valid values', () => {
      [
        { isInMode: true, isModeInitialized: true },
        { isInMode: false, isModeInitialized: false }
      ]
      .forEach(({isInMode, isModeInitialized}) => {
        it(`should do nothing when isInManualAlignMode is ${isInMode} and isManualAlignModeInitialized is ${isModeInitialized}`, () => {
          component.isInManualAlignMode = isInMode;
          component.isManualAlignModeInitialized = isModeInitialized;
          component.manualAlignStep = null;
          component.drawingCompareMode = DrawingCompareMode.auto;
          spyOn(canvasManager, 'activateManualAlignmentMode');
          spyOn(component, 'onToolSelected');
          const snackDefinition = TestBed.inject(DrawingCompareSnackbarDefinition);
          spyOn(snackDefinition, 'getManualAlignStepOne').and.callThrough();
  
          component.onCanvasResized();
  
          expect(component.manualAlignStep).toBe(null);
          expect(component.drawingCompareMode).toBe(DrawingCompareMode.auto);
          expect(canvasManager.activateManualAlignmentMode).not.toHaveBeenCalled();
          expect(component.onToolSelected).not.toHaveBeenCalled();
          expect(snackDefinition.getManualAlignStepOne).not.toHaveBeenCalled();
          expect(component.snackbarConfig).toBeNull();
        });
      });
    });
  });

  describe('onActivateManualAlignMode()', () => {
    it('should reset manual alignment values', () => {
      component.onActivateManualAlignMode();

      expect(component.isInManualAlignMode).toBe(true);
      expect(component.isNextBtnDisabled).toBe(true);
      expect(component.isManualAlignModeInitialized).toBe(false);
      expect(component.manualAlignStep).toBe(null);
      expect(component.snackbarConfig).toBe(null);
      expect(component.manualAlignStep1Annotations).toEqual([]);
      expect(component.manualAlignStep2Annotations).toEqual([]);
    });

    it('should set isInManualAlignMode to true', () => {
      component.isInManualAlignMode = false;

      component.onActivateManualAlignMode();

      expect(component.isInManualAlignMode).toBe(true);
    });
  });

  describe('onActivateStep2ManualAlignMode()', () => {
    it('should set manualAlignmentStep to step2 and activate step 2 of manual align mode', () => {
      spyOn(canvasManager, 'activateStep2ManualAlignmentMode');
      const snackDefinition = TestBed.inject(DrawingCompareSnackbarDefinition);
      spyOn(snackDefinition, 'getManualAlignStepTwo').and.callThrough();

      component.onActivateStep2ManualAlignMode();

      expect(canvasManager.activateStep2ManualAlignmentMode).toHaveBeenCalled();
      expect(component.manualAlignStep).toBe(ManualAlignStep.step2);
      expect(snackDefinition.getManualAlignStepTwo).toHaveBeenCalled();
      expect(component.snackbarConfig.id).toBe(SnackbarNames.ManualAlignStepTwo);
    });
  });

  describe('onCancelDrawingCompareMode()', () => {
    it('should deactivate drawing compare by calling deactivateDrawingCompareMode()', () => {
      const deactivateSpy = spyOn(component, 'deactivateDrawingCompareMode');

      component.onCancelDrawingCompareMode();

      expect(deactivateSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('onDeactivateManualAlignMode()', () => {
    it('should reset manual alignment values and cancel drawing compare mode', () => {
      const cancelSpy = spyOn(component, 'onCancelDrawingCompareMode');

      component.onDeactivateManualAlignMode();

      expect(cancelSpy).toHaveBeenCalled();

      expect(component.isInManualAlignMode).toBe(false);
      expect(component.isManualAlignModeInitialized).toBe(false);
      expect(component.isNextBtnDisabled).toBe(true);
      expect(component.manualAlignStep).toBe(null);
      expect(component.snackbarConfig).toBe(null);
      expect(component.manualAlignStep1Annotations).toEqual([]);
      expect(component.manualAlignStep2Annotations).toEqual([]);
    });
  });

  describe('onToolSelected', () => {
    it('should set the activeCommand on tool selection', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const addCanvasCommandSpy = spyOn(annotationsFacade, 'setActiveCanvasCommand');
      const command = <any>{ id: 'canvasToolPan', executeImmediately: true };

      component.onToolSelected(command);

      expect(addCanvasCommandSpy).toHaveBeenCalled();
      expect(component.activeCommand).toEqual(command);
    });

    it('should do nothing if the command is falsy', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const addCanvasCommandSpy = spyOn(annotationsFacade, 'setActiveCanvasCommand');
      const oldActiveCommand = <any>{ executeImmediately: true };
      component.activeCommand = oldActiveCommand;

      component.onToolSelected(null);

      expect(addCanvasCommandSpy).not.toHaveBeenCalled();
      expect(component.activeCommand).toEqual(oldActiveCommand);
    });
  });

  describe('onNotifyUser', () => {
    let mockNotifyEvent;
    let spinnerSpy;
    beforeEach(()=>{
      mockNotifyEvent = { data: { currentRun: <any>[{id: '1'}, {id: '2'}] , manualAlignStep: null}, name: 'abc123' };
      component.manualAlignStep = null;
      component.manualAlignStep1Annotations = null;
      component.manualAlignStep2Annotations = null;
      component.isNextBtnDisabled = true;
      spinnerSpy = spyOn(component.toggleSpinner, 'emit');
    });

    describe('when values are invalid', () => {
      [null, {}].forEach(event => {
        it(`should do nothing when value for event is ${JSON.stringify(event)}`, () => {
          component.onNotifyUser(event);

          expect(component.manualAlignStep1Annotations).toBeFalsy();
          expect(component.manualAlignStep2Annotations).toBeFalsy();
          expect(component.isNextBtnDisabled).toBe(true);
          expect(spinnerSpy).not.toHaveBeenCalled();
        });
      });

      it('should not set annotation values or enable next buttons when there is no valid manualAlignStep', () => {
        component.onNotifyUser(mockNotifyEvent);

        expect(component.manualAlignStep1Annotations).toBeFalsy();
        expect(component.manualAlignStep2Annotations).toBeFalsy();
        expect(component.isNextBtnDisabled).toBe(true);
      });

      it('should not show the loading spinner if the callback is not drawingsLoadedForCompareCallBack', () => {
        component.onNotifyUser(mockNotifyEvent);

        expect(spinnerSpy).not.toHaveBeenCalled();
      });
    });

    describe('when in manual align step 1', () => {
      it('should store the reference point annotations from step 1', () => {
        mockNotifyEvent.data.manualAlignStep = ManualAlignStep.step1;

        component.onNotifyUser(mockNotifyEvent);

        expect(component.manualAlignStep1Annotations.length).toBe(2);
        expect(component.manualAlignStep1Annotations).toEqual(mockNotifyEvent.data.currentRun);
      });

      it('should store an empty array if annotations from step 1 are falsy', () => {
        mockNotifyEvent.data.manualAlignStep = ManualAlignStep.step1;
        mockNotifyEvent.data.currentRun = null;

        component.onNotifyUser(mockNotifyEvent);

        expect(component.manualAlignStep1Annotations.length).toBe(0);
        expect(component.manualAlignStep1Annotations).toEqual([]);
      });

      it('should enable the next button to proceed to step 2 if there are two annotations', () => {
        mockNotifyEvent.data.manualAlignStep = ManualAlignStep.step1;

        component.onNotifyUser(mockNotifyEvent);

        expect(component.isNextBtnDisabled).toBe(false);
      });

      it('should NOT enable the next button to proceed to step 2 if there are not two annotations', () => {
        mockNotifyEvent.data.manualAlignStep = ManualAlignStep.step1;
        mockNotifyEvent.data = { data: { currentRun: <any>[{id: '1'}] } };

        component.onNotifyUser(mockNotifyEvent);

        expect(component.isNextBtnDisabled).toBe(true);
      });
    });

    describe('when in manual align step 2', () => {
      it('should store the reference point annotations from step 2', () => {
        mockNotifyEvent.data.manualAlignStep = ManualAlignStep.step2;

        component.onNotifyUser(mockNotifyEvent);

        expect(component.manualAlignStep2Annotations.length).toBe(2);
        expect(component.manualAlignStep2Annotations).toEqual(mockNotifyEvent.data.currentRun);
      });

      it('should store an empty array if annotations from step 2 are falsy', () => {
        mockNotifyEvent.data.manualAlignStep = ManualAlignStep.step2;
        mockNotifyEvent.data.currentRun = null;

        component.onNotifyUser(mockNotifyEvent);

        expect(component.manualAlignStep2Annotations.length).toBe(0);
        expect(component.manualAlignStep2Annotations).toEqual([]);
        expect(component.isNextBtnDisabled).toBe(true);
      });

      it('should enable the next button to proceed beyond step 2 if there are two annotations', () => {
        mockNotifyEvent.data.manualAlignStep = ManualAlignStep.step2;

        component.onNotifyUser(mockNotifyEvent);

        expect(component.isNextBtnDisabled).toBe(false);
      });

      it('should NOT enable the next button to proceed beyond step 2 if there are not two annotations', () => {
        mockNotifyEvent.data.manualAlignStep = ManualAlignStep.step2;
        mockNotifyEvent = { data: { currentRun: <any>[{id: '1'}] } };

        component.onNotifyUser(mockNotifyEvent);

        expect(component.isNextBtnDisabled).toBe(true);
      });
    });

    describe('when drawings have finished loading on the canvas', () => {
      it('should hide the loading spinner', () => {
        mockNotifyEvent.name = CANVAS_CALLBACK_NAME.drawingsLoadedForCompareCallBack;

        component.onNotifyUser(mockNotifyEvent);

        expect(spinnerSpy).toHaveBeenCalledWith(false);
      });
    });

    describe('when drawing compare has failed', () => {
      it('should call onCancelDrawingCompareMode', () => {
        mockNotifyEvent.name = CANVAS_CALLBACK_NAME.cancelDrawingCompareCallBack;
        spyOn(component, 'onCancelDrawingCompareMode');

        component.onNotifyUser(mockNotifyEvent);

        expect(component.onCancelDrawingCompareMode).toHaveBeenCalled();
      });
    });
    
  });

  describe('onManualAlignmentComplete()', () => {
    it('should show the loading spinner and disable manual alignment mode', () => {
      component.manualAlignStep1Annotations = <any>[{left: 10, top: 5}, {left: 500, top: 200}];
      component.manualAlignStep2Annotations = [...component.manualAlignStep1Annotations];
      spyOn(Calculate,"getCoordinatesWithOriginTopLeft").and.callFake((left,top, imageName) => {
        return {x: left,y: top};
      })
      spyOn(component.toggleSpinner, 'emit');
      spyOn(canvasManager, 'endRun');
      component.isInManualAlignMode = true;
      component.isManualAlignModeInitialized = true;

      component.onManualAlignmentComplete();

      expect(component.toggleSpinner.emit).toHaveBeenCalledWith(true);
      expect(component.isInManualAlignMode).toBe(false);
      expect(component.isManualAlignModeInitialized).toBe(false);
      expect(canvasManager.endRun).toHaveBeenCalledWith(false);
    });

    it('should call manuallyAlignDrawing with the 4 points that were set', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade,"manuallyAlignDrawings");

      component.manualAlignStep1Annotations = [
        <any>{left: 10, top: 5},
        <any>{left: 500, top: 200},
      ]

      component.manualAlignStep2Annotations = [
        <any>{left: 56, top: 25},
        <any>{left: 700, top: 600},
      ]
      spyOn(Calculate,"getCoordinatesWithOriginTopLeft").and.callFake((left,top, imageName) => {
        return {x: left,y: top};
      })

      const result = [
        {key: "a", value: 10},
        {key: "b", value: 5},
        {key: "c", value: 500},
        {key: "d", value: 200},
        {key: "e", value: 56},
        {key: "f", value: 25},
        {key: "g", value: 700},
        {key: "h", value: 600}
      ]

      component.onManualAlignmentComplete();

      expect(annotationsFacade.manuallyAlignDrawings).toHaveBeenCalledWith(result);
    });
  });

  describe('onCopyAllAnnotations()', () => {
    let returnedMatrix;
    beforeEach(() => {
      returnedMatrix = {
        a: 5.456,
        b: -0.09864,
        c: 0.09864,
        d: 5.456,
        tx: 78.123456,
        ty: 52.789123
      };

      component.currentMatrix = returnedMatrix;
    });

    it('should call stateService.swapDrawings() with original drawing id, revised drawing id, the current transform matrix, and original drawing name with "_OLD" appended', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isDrawingsLoaded$ = of(false);
      annotationsFacade.isCloneAndUnlinkAnnotationsComplete$ = of(false);

      component.drawingCompareConfig = <any>{ originalDrawing: { id: "orig_1234", name: 'Original_Drawing' }, revisedDrawing: {id: "rev_5678", name: 'Revised' } };
      const swapDrawingsSpy = spyOn(stateService, 'swapDrawings');

      component.onCopyAllAnnotations();

      expect(swapDrawingsSpy).toHaveBeenCalledWith("orig_1234", "rev_5678", "Original_Drawing_en.sharedAnnotations.drawingCompare.old", returnedMatrix);
    });

    it('should call annotationsFacade.cloneAndUnlinkAnnotations() with original drawing id and revised drawing id', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isDrawingsLoaded$ = of(false);
      annotationsFacade.isCloneAndUnlinkAnnotationsComplete$ = of(false);
      component.drawingCompareConfig = <any>{ originalDrawing: { id: "orig_1234", name: 'Original_Drawing' }, revisedDrawing: {id: "rev_5678", name: 'Revised' } };
      const cloneUnlinkSpy = spyOn(annotationsFacade, 'cloneAndUnlinkAnnotations');

      component.onCopyAllAnnotations();

      expect(cloneUnlinkSpy).toHaveBeenCalledWith("orig_1234", "rev_5678");
    });

    it('should show the loading spinner', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isDrawingsLoaded$ = of(false);
      annotationsFacade.isCloneAndUnlinkAnnotationsComplete$ = of(false);
      component.drawingCompareConfig = <any>{ originalDrawing: { id: "orig_1234", name: 'Original_Drawing' }, revisedDrawing: {id: "rev_5678", name: 'Revised' } };
      const spinnerSpy = spyOn(component.toggleSpinner, 'emit');

      component.onCopyAllAnnotations();

      expect(spinnerSpy).toHaveBeenCalledWith(true);
    });

    [
      { originalDrawingId: null, revisedDrawingId: 'b2', originalDrawingNewName: 'c3_OLD', currentMatrix: {a:1,b:2,c:3,d:4,tx:5,ty:6} },
      { originalDrawingId: 'a1', revisedDrawingId: null, originalDrawingNewName: 'c3_OLD', currentMatrix: {a:1,b:2,c:3,d:4,tx:5,ty:6} },
      { originalDrawingId: 'a1', revisedDrawingId: 'b2', originalDrawingNewName: null, currentMatrix: {a:1, b:2,c:3,d:4,tx:5,ty:6} },
      { originalDrawingId: 'a1', revisedDrawingId: 'b2', originalDrawingNewName: 'c3_OLD', currentMatrix: null },
    ]
    .forEach(({originalDrawingId, revisedDrawingId, originalDrawingNewName, currentMatrix}) => {
      it(`should not swap drawings or clone annotations when originalDrawingId is ${originalDrawingId}, revisedDrawingId is ${revisedDrawingId}, originalDrawingNewName is ${originalDrawingNewName}, and currentMatrix is ${JSON.stringify(currentMatrix)}`, () => {
        const stateService = TestBed.inject(StateService);
        stateService.isDrawingsLoaded$ = of(false);
        annotationsFacade.isCloneAndUnlinkAnnotationsComplete$ = of(false);

        component.drawingCompareConfig = <any>{
          originalDrawing: { id: originalDrawingId, name: originalDrawingNewName },
          revisedDrawing: {id: revisedDrawingId , name: 'Revised' }
        };
        component.currentMatrix = currentMatrix;
        const swapDrawingsSpy = spyOn(stateService, 'swapDrawings');
        const cloneUnlinkSpy = spyOn(annotationsFacade, 'cloneAndUnlinkAnnotations');

        component.onCopyAllAnnotations();

        expect(swapDrawingsSpy).not.toHaveBeenCalled();
        expect(cloneUnlinkSpy).not.toHaveBeenCalled();
      });
    });

    it('should return the user to graphical takeoff after cloning annotations and reloading drawings, and ensure the revised drawing is selected', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isDrawingsLoaded$ = of(true);
      annotationsFacade.isCloneAndUnlinkAnnotationsComplete$ = of(true);

      component.drawingCompareConfig = <any>{
        originalDrawing: { id: 'foo123', name: null },
        revisedDrawing: {id: null , name: 'Revised' }
      };
      component.currentMatrix = null;
      const deactivateSpy = spyOn(component, 'deactivateDrawingCompareMode');
      const selectSpy = spyOn(stateService, 'selectDrawing');

      component.onCopyAllAnnotations();

      expect(deactivateSpy).toHaveBeenCalledWith(true);
      expect(selectSpy).toHaveBeenCalledWith('foo123');
    });

    [
      { isCloneAndUnlinkAnnotationsComplete: false, isDrawingsLoaded: true },
      { isCloneAndUnlinkAnnotationsComplete: true, isDrawingsLoaded: false },
      { isCloneAndUnlinkAnnotationsComplete: false, isDrawingsLoaded: false },
    ]
    .forEach(({isCloneAndUnlinkAnnotationsComplete, isDrawingsLoaded}) => {
      it(`should not return the user to graphical takeoff when isCloneAndUnlinkAnnotationsComplete$ is ${isCloneAndUnlinkAnnotationsComplete} and isDrawingsLoaded is ${isDrawingsLoaded}`, () => {
        const stateService = TestBed.inject(StateService);
        stateService.isDrawingsLoaded$ = of(isDrawingsLoaded);
        annotationsFacade.isCloneAndUnlinkAnnotationsComplete$ = of(isCloneAndUnlinkAnnotationsComplete);

        component.drawingCompareConfig = <any>{
          originalDrawing: { id: null, name: null },
          revisedDrawing: {id: null , name: 'Revised' }
        };
        component.currentMatrix = null;
        const deactivateSpy = spyOn(component, 'deactivateDrawingCompare');
        const selectSpy = spyOn(stateService, 'selectDrawing');

        component.onCopyAllAnnotations();

        expect(deactivateSpy).not.toHaveBeenCalled();
        expect(selectSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('ngOnDestroy', () => {
    it('should call next on unsubscribe to terminate subscriptions', () => {
      const subSpy = spyOn(component.unsubscribe, 'next');
      component.ngOnDestroy();
      expect(subSpy).toHaveBeenCalled();
    });
  });

  describe('onSnackbarOk', () => {
    it('should call onActivateStep2ManualAlignMode on ManualAlignStepOneOk', () => {
      const okSpy = spyOn(component, 'onActivateStep2ManualAlignMode');
      component.onSnackbarOk(SnackbarEvents.ManualAlignStepOneOk);
      expect(okSpy).toHaveBeenCalled();
    });

    it('should call onManualAlignmentComplete on ManualAlignStepTwoOk', () => {
      const okSpy = spyOn(component, 'onManualAlignmentComplete');
      component.onSnackbarOk(SnackbarEvents.ManualAlignStepTwoOk);
      expect(okSpy).toHaveBeenCalled();
    });
  });

  describe('onSnackbarCancel', () => {
    it('should call onDeactivateManualAlignMode on ManualAlignStepOneCancel', () => {
      const cancelSpy = spyOn(component, 'onDeactivateManualAlignMode');
      component.onSnackbarCancel(SnackbarEvents.ManualAlignStepOneCancel);
      expect(cancelSpy).toHaveBeenCalled();
    });

    it('should call onDeactivateManualAlignMode on ManualAlignStepTwoCancel', () => {
      const cancelSpy = spyOn(component, 'onDeactivateManualAlignMode');
      component.onSnackbarCancel(SnackbarEvents.ManualAlignStepTwoCancel);
      expect(cancelSpy).toHaveBeenCalled();
    });
  });
});
