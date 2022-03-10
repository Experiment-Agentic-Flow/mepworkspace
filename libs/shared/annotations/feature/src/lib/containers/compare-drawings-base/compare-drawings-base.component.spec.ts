import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { MockComponent, MockService } from 'ng-mocks';
import { CompareDrawingsToolbarComponent } from '../../components/compare-drawings-toolbar/compare-drawings-toolbar.component';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { CompareDrawingsBaseComponent } from './compare-drawings-base.component';
import { CanvasComponent, ToolsProvider } from '@hcworkspace/shared/canvas-framework/feature';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AnnotationsConfig, AnnotationsFacade, resetDrawingCompareMatrix } from '@hcworkspace/shared/annotations/data-access';
import { DrawingViewToolbarComponent } from '../../components/drawing-view-toolbar/drawing-view-toolbar.component';
import { DrawingCompareMode, ManualAlignStep } from '@hcworkspace/shared/annotations/model';
import { AlignmentSuccessToastComponent } from '../../components/alignment-success-toast/alignment-success-toast.component';
import { StateService } from '../../..';
import { of } from 'rxjs';
import Calculate from 'libs/shared/canvas-framework/util/src/lib/core/calculate';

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
      swapDrawings(){}
    }
    resetMatrixSpy = spyOn(annotationsFacade,"resetDrawingCompareMatrix");

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        CompareDrawingsBaseComponent,
        MockComponent(CompareDrawingsToolbarComponent),
        MockComponent(AlignmentSuccessToastComponent),
        MockComponent(CanvasComponent),
        MockComponent(DrawingViewToolbarComponent)
      ],
      providers: [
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
  });

  describe('ngOnInit', () => {
    it('should subscribe to drawingCompareMatrix$ and call loadDrawingsForCompare when the matrix in state changes', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(canvasManager, "loadDrawingsForCompare");
      spyOn(annotationsFacade,"manuallyAlignDrawings");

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
      component.drawingCompareMode = DrawingCompareMode.manual;

      component.ngOnInit()

      expect(canvasManager.loadDrawingsForCompare).toHaveBeenCalledWith(drawingCompareConfig, returnedMatrix);
      expect(component.drawingCompareMode).toBe(DrawingCompareMode.auto)
    });

    it('should call automaticallyAlignDrawing on annotationsFacade', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const alignSpy = spyOn(annotationsFacade, 'automaticallyAlignDrawings');
      const annotationsConfig = TestBed.inject(AnnotationsConfig);
      annotationsConfig.drawingCompareSettings = {
        drawingCompareURI: 'test',
        drawingCompareFeatureCount: 1,
        drawingCompareFeaturePercent: 2
      };
      component.drawingCompareConfig = {
        originalDrawing: {
          pngPath: 'original'
        } as any,
        revisedDrawing: {
          pngPath: 'revised'
        } as any
      };

      component.ngOnInit();

      expect(alignSpy).toHaveBeenCalledWith('original', 'revised', 1, 2);
    });
  });

  describe('onDeactivateDrawingCompareMode()', () => {
    it('should emit deactivate drawing compare mode event to graphical takeoff', () => {
      spyOn(component.deactivateDrawingCompareMode, 'emit');

      component.onDeactivateDrawingCompareMode();

      expect(component.deactivateDrawingCompareMode.emit).toHaveBeenCalled();
    });
  });

  describe('onActivateManualAlignMode()', () => {
    it('should set isInManualAlignMode to true', () => {
      component.isInManualAlignMode = false;
      component.onActivateManualAlignMode();
      expect(component.isInManualAlignMode).toBe(true);
      expect(component.drawingCompareMode).toBe(DrawingCompareMode.manual);
      expect(component.showAlignmentSuccessToast).toBe(false);
    });
  });

  describe('onActivateStep2ManualAlignMode()', () => {
    it('should set manualAlignmentStep to step2 and activate step 2 of manual align mode', () => {
      spyOn(canvasManager, 'activateStep2ManualAlignmentMode');

      component.onActivateStep2ManualAlignMode();

      expect(canvasManager.activateStep2ManualAlignmentMode).toHaveBeenCalled();
      expect(component.manualAlignStep).toBe(ManualAlignStep.step2);
    });
  });

  describe('onDeactivateManualAlignMode()', () => {
    it('should reset manual alignment values and deactivate drawing compare mode', () => {
      const deactivateSpy = spyOn(component, 'onDeactivateDrawingCompareMode');

      component.onDeactivateManualAlignMode();

      expect(deactivateSpy).toHaveBeenCalled();

      expect(component.isInManualAlignMode).toBe(false);
      expect(component.isManualAlignModeInitialized).toBe(false);
      expect(component.isNextBtnEnabledStep1).toBe(false);
      expect(component.isNextBtnEnabledStep2).toBe(false);
      expect(component.manualAlignStep).toBe(null);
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
    let eventWithCurrentRunData;
    beforeEach(()=>{
      eventWithCurrentRunData = { data: { currentRun: <any>[{id: '1'}, {id: '2'}] , ManualAlignStep: null} };
      component.manualAlignStep = null;
      component.manualAlignStep1Annotations = null;
      component.manualAlignStep2Annotations = null;
      component.isNextBtnEnabledStep1 = false;
      component.isNextBtnEnabledStep2 = false;
    });

    describe('when values are invalid', () => {
      [null, {}, { data: undefined }].forEach(event => {
        it(`should do nothing when value for event is ${JSON.stringify(event)}`, () => {
          component.onNotifyUser(event);

          expect(component.manualAlignStep1Annotations).toBeFalsy();
          expect(component.manualAlignStep2Annotations).toBeFalsy();
          expect(component.isNextBtnEnabledStep1).toBe(false);
          expect(component.isNextBtnEnabledStep2).toBe(false);
        });
      });

      it(`should do nothing when there is no valid manualAlignStep`, () => {
        component.onNotifyUser(eventWithCurrentRunData);

        expect(component.manualAlignStep1Annotations).toBeFalsy();
        expect(component.manualAlignStep2Annotations).toBeFalsy();
        expect(component.isNextBtnEnabledStep1).toBe(false);
        expect(component.isNextBtnEnabledStep2).toBe(false);
      });
    });

    describe('when in manual align step 1', () => {
      it('should store the reference point annotations from step 1', () => {
        eventWithCurrentRunData.data.manualAlignStep = ManualAlignStep.step1;

        component.onNotifyUser(eventWithCurrentRunData);

        expect(component.manualAlignStep1Annotations.length).toBe(2);
        expect(component.manualAlignStep1Annotations).toEqual(eventWithCurrentRunData.data.currentRun);
      });

      it('should store an empty array if annotations from step 1 are falsy', () => {
        eventWithCurrentRunData.data.manualAlignStep = ManualAlignStep.step1;
        eventWithCurrentRunData.data.currentRun = null;


        component.onNotifyUser(eventWithCurrentRunData);

        expect(component.manualAlignStep1Annotations.length).toBe(0);
        expect(component.manualAlignStep1Annotations).toEqual([]);
      });

      it('should enable the next button to proceed to step 2 if there are two annotations', () => {
        eventWithCurrentRunData.data.manualAlignStep = ManualAlignStep.step1;

        component.onNotifyUser(eventWithCurrentRunData);

        expect(component.isNextBtnEnabledStep1).toBe(true);
      });

      it('should NOT enable the next button to proceed to step 2 if there are not two annotations', () => {
        eventWithCurrentRunData.data.manualAlignStep = ManualAlignStep.step1;
        eventWithCurrentRunData.data = { data: { currentRun: <any>[{id: '1'}] } };

        component.onNotifyUser(eventWithCurrentRunData);

        expect(component.isNextBtnEnabledStep1).toBe(false);
      });
    });

    describe('when in manual align step 2', () => {
      it('should store the reference point annotations from step 2', () => {
        eventWithCurrentRunData.data.manualAlignStep = ManualAlignStep.step2;

        component.onNotifyUser(eventWithCurrentRunData);

        expect(component.manualAlignStep2Annotations.length).toBe(2);
        expect(component.manualAlignStep2Annotations).toEqual(eventWithCurrentRunData.data.currentRun);
      });

      it('should store an empty array if annotations from step 2 are falsy', () => {
        eventWithCurrentRunData.data.manualAlignStep = ManualAlignStep.step2;
        eventWithCurrentRunData.data.currentRun = null;

        component.onNotifyUser(eventWithCurrentRunData);

        expect(component.manualAlignStep2Annotations.length).toBe(0);
        expect(component.manualAlignStep2Annotations).toEqual([]);
        expect(component.isNextBtnEnabledStep2).toBe(false);
      });

      it('should enable the next button to proceed beyond step 2 if there are two annotations', () => {
        eventWithCurrentRunData.data.manualAlignStep = ManualAlignStep.step2;

        component.onNotifyUser(eventWithCurrentRunData);

        expect(component.isNextBtnEnabledStep2).toBe(true);
      });

      it('should NOT enable the next button to proceed beyond step 2 if there are not two annotations', () => {
        eventWithCurrentRunData.data.manualAlignStep = ManualAlignStep.step2;
        eventWithCurrentRunData = { data: { currentRun: <any>[{id: '1'}] } };

        component.onNotifyUser(eventWithCurrentRunData);

        expect(component.isNextBtnEnabledStep2).toBe(false);
      });
    });
  });

  describe('onManualAlignmentComplete()', () => {
    it('should call manuallyAlignDrawing with the 4 points that were set', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(canvasManager, "endRun");
      spyOn(annotationsFacade,"manuallyAlignDrawings");

      component.showAlignmentSuccessToast = false
      component.isInManualAlignMode = true;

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

      expect(component.isInManualAlignMode).toBe(false);
      expect(component.showAlignmentSuccessToast).toBe(true);
      expect(canvasManager.endRun).toHaveBeenCalledWith(false);
      expect(annotationsFacade.manuallyAlignDrawings).toHaveBeenCalledWith(result);
    });
  });

  describe('onCopyAllAnnotations()', () => {
    let returnedMatrix
    beforeEach(() => {
      returnedMatrix = {
        a: 5.456,
        b: -0.09864,
        c: 0.09864,
        d: 5.456,
        tx: 78.123456,
        ty: 52.789123
      };
   
      annotationsFacade.drawingCompareMatrix$ = of(returnedMatrix);
    });
    it('should take the matrix in state and call stateService.swapDrawings() with original drawing id, revised drawing id, and original drawing name with "_OLD" appended and the transform matrix', () => {
      const stateService = TestBed.inject(StateService);
      
      component.drawingCompareConfig = <any>{ originalDrawing: { id: "orig_1234", name: 'Original_Drawing' }, revisedDrawing: {id: "rev_5678", name: 'Revised' } };
      const swapDrawingsSpy = spyOn(stateService, 'swapDrawings');

      component.onCopyAllAnnotations();

      expect(swapDrawingsSpy).toHaveBeenCalledWith("orig_1234", "rev_5678", "Original_Drawing_en.sharedAnnotations.drawingCompare.old", returnedMatrix );
    });

    it('should call annotationsFacade.cloneAndUnlinkAnnotations() with original drawing id and revised drawing id', () => {
   
      component.drawingCompareConfig = <any>{ originalDrawing: { id: "orig_1234", name: 'Original_Drawing' }, revisedDrawing: {id: "rev_5678", name: 'Revised' } };
      const cloneUnlinkSpy = spyOn(annotationsFacade, 'cloneAndUnlinkAnnotations');

      component.onCopyAllAnnotations();

      expect(cloneUnlinkSpy).toHaveBeenCalledWith("orig_1234", "rev_5678");
    });

    [
      { originalDrawingId: null, revisedDrawingId: 'def456', originalDrawingNewName: 'ghi789_OLD' },
      { originalDrawingId: 'abc123', revisedDrawingId: null, originalDrawingNewName: 'ghi789_OLD' },
      { originalDrawingId: 'abc123', revisedDrawingId: 'def456', originalDrawingNewName: null },
    ]
    .forEach(({originalDrawingId, revisedDrawingId, originalDrawingNewName})=>{
      it(`should do nothing when originalDrawingId is ${originalDrawingId}, revisedDrawingId is ${revisedDrawingId}, and originalDrawingNewName is ${originalDrawingNewName}`, () => {
        const stateService = TestBed.inject(StateService);
      
        component.drawingCompareConfig = <any>{ 
          originalDrawing: { id: originalDrawingId, name: originalDrawingNewName }, 
          revisedDrawing: {id: revisedDrawingId , name: 'Revised' } 
        };
        const swapDrawingsSpy = spyOn(stateService, 'swapDrawings');
        const cloneUnlinkSpy = spyOn(annotationsFacade, 'cloneAndUnlinkAnnotations');
  
        component.onCopyAllAnnotations();
  
        expect(swapDrawingsSpy).not.toHaveBeenCalled();
        expect(cloneUnlinkSpy).not.toHaveBeenCalled();
      });
    });

  });

  describe('ngOnDestroy', () => {
    it('should set alive to false', () => {
      component.alive = true;

      component.ngOnDestroy();

      expect(component.alive).toBe(false);
    });
  });
});
