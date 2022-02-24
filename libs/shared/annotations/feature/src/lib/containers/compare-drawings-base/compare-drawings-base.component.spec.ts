import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { MockComponent, MockService } from 'ng-mocks';
import { CompareDrawingsToolbarComponent } from '../../components/compare-drawings-toolbar/compare-drawings-toolbar.component';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { CompareDrawingsBaseComponent } from './compare-drawings-base.component';
import { CanvasComponent, ToolsProvider } from '@hcworkspace/shared/canvas-framework/feature';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { DrawingViewToolbarComponent } from '../../components/drawing-view-toolbar/drawing-view-toolbar.component';
import { DrawingCompareMode, ManualAlignStep } from '@hcworkspace/shared/annotations/model';
import { AlignmentSuccessToastComponent } from '../../components/alignment-success-toast/alignment-success-toast.component';
import { StateService } from '../../..';

describe('CompareDrawingsBaseComponent', () => {
  let component: CompareDrawingsBaseComponent;
  let fixture: ComponentFixture<CompareDrawingsBaseComponent>;
  let canvasManager: CanvasManager;
  let annotationsFacade: AnnotationsFacade;
  let toolsProvider: ToolsProvider;
  let stateServiceMock: StateService;
  

  beforeEach(waitForAsync(() => {
    canvasManager = MockService(CanvasManager);
    annotationsFacade = MockService(AnnotationsFacade);
    toolsProvider = MockService(ToolsProvider);
    stateServiceMock = <any>{
      swapDrawings(){}
    }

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
        { provide: CanvasManager, useValue: canvasManager },
        { provide: ToolsProvider, useValue: toolsProvider },
        { provide: StateService, useFactory: () =>  stateServiceMock}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CompareDrawingsBaseComponent);
    component = fixture.componentInstance;
    component.drawingCompareConfig = <any>{  originalDrawing: { name: 'abc' },  revisedDrawing: { name: 'def' } };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should show the AlignmentSuccessToast with drawing compare mode as "auto"', () => {
      component.ngOnInit()

      expect(component.drawingCompareMode).toBe(DrawingCompareMode.auto)
    });
  });

  describe('ngAfterViewInit', () => {
    it('should call canvasManager.loadDrawingsForCompare()', () => {
      component.revisedImageTransformValues = {
        a: 1.451984,
        b: -0.034095,
        c: 0.035646,
        d: 1.448919,
        tx: 42.748760,
        ty: 43.631375
      };
      const loadSpy = spyOn(canvasManager, 'loadDrawingsForCompare');

      component.ngAfterViewInit();

      expect(loadSpy).toHaveBeenCalledWith(component.drawingCompareConfig, component.revisedImageTransformValues)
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
      const resetSpy = spyOn(canvasManager, 'resetManualAlignment');

      component.onDeactivateManualAlignMode();

      expect(deactivateSpy).toHaveBeenCalled();
      expect(resetSpy).toHaveBeenCalled();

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
      eventWithCurrentRunData = { data: { currentRun: <any>[{id: '1'}, {id: '2'}] } };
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
        component.manualAlignStep = ManualAlignStep.step1;
  
        component.onNotifyUser(eventWithCurrentRunData);
  
        expect(component.manualAlignStep1Annotations.length).toBe(2);
        expect(component.manualAlignStep1Annotations).toEqual(eventWithCurrentRunData.data.currentRun);
      });

      it('should store an empty array if annotations from step 1 are falsy', () => {
        component.manualAlignStep = ManualAlignStep.step1;
        eventWithCurrentRunData = { data: { currentRun: null } };
  
        component.onNotifyUser(eventWithCurrentRunData);
  
        expect(component.manualAlignStep1Annotations.length).toBe(0);
        expect(component.manualAlignStep1Annotations).toEqual([]);
      });

      it('should enable the next button to proceed to step 2 if there are two annotations', () => {
        component.manualAlignStep = ManualAlignStep.step1;
  
        component.onNotifyUser(eventWithCurrentRunData);
  
        expect(component.isNextBtnEnabledStep1).toBe(true);
      });

      it('should NOT enable the next button to proceed to step 2 if there are not two annotations', () => {
        component.manualAlignStep = ManualAlignStep.step1;
        eventWithCurrentRunData = { data: { currentRun: <any>[{id: '1'}] } };
  
        component.onNotifyUser(eventWithCurrentRunData);
  
        expect(component.isNextBtnEnabledStep1).toBe(false);
      });
    });

    describe('when in manual align step 2', () => {
      it('should store the reference point annotations from step 2', () => {
        component.manualAlignStep = ManualAlignStep.step2;
  
        component.onNotifyUser(eventWithCurrentRunData);
  
        expect(component.manualAlignStep2Annotations.length).toBe(2);
        expect(component.manualAlignStep2Annotations).toEqual(eventWithCurrentRunData.data.currentRun);
      });

      it('should store an empty array if annotations from step 2 are falsy', () => {
        component.manualAlignStep = ManualAlignStep.step2;
        eventWithCurrentRunData = { data: { currentRun: null } };
  
        component.onNotifyUser(eventWithCurrentRunData);
  
        expect(component.manualAlignStep2Annotations.length).toBe(0);
        expect(component.manualAlignStep2Annotations).toEqual([]);
      });

      it('should enable the next button to proceed beyond step 2 if there are two annotations', () => {
        component.manualAlignStep = ManualAlignStep.step2;
  
        component.onNotifyUser(eventWithCurrentRunData);
  
        expect(component.isNextBtnEnabledStep2).toBe(true);
      });

      it('should NOT enable the next button to proceed beyond step 2 if there are not two annotations', () => {
        component.manualAlignStep = ManualAlignStep.step2;
        eventWithCurrentRunData = { data: { currentRun: <any>[{id: '1'}] } };
  
        component.onNotifyUser(eventWithCurrentRunData);
  
        expect(component.isNextBtnEnabledStep2).toBe(false);
      });
    });
  });

  describe('onCanvasResized()', () => {

    describe('after setting isInManualAlignMode to true', () => {
      it(`should set manual align mode to initialized and call activateManualAlignmentMode(), and call onToolSelected() with manual alignment pointgroup tool`, () => {
        component.isInManualAlignMode = true;
        component.isManualAlignModeInitialized = false;
        spyOn(canvasManager, 'activateManualAlignmentMode');
        spyOn(component, 'onToolSelected');
  
        component.onCanvasResized();
  
        expect(canvasManager.activateManualAlignmentMode).toHaveBeenCalled();
        expect(component.onToolSelected).toHaveBeenCalledWith(toolsProvider.manualDrawingAlign);
        expect(component.manualAlignStep).toBe(ManualAlignStep.step1);
        expect(component.isManualAlignModeInitialized).toBe(true);
      });
    });

    describe('after setting isInManualAlignMode to false', () => {
      it(`should uninitialize manual align mode, disable annotation mode on the canvas, and reset all manual alignment values and canvas objects`, () => {
        component.isInManualAlignMode = false;
        component.isManualAlignModeInitialized = true;
        spyOn(canvasManager, 'resetManualAlignment');
        spyOn(canvasManager, 'loadDrawingsForCompare');
        spyOn(canvasManager, 'endRun');
        
        component.onCanvasResized();
  
        expect(canvasManager.resetManualAlignment).toHaveBeenCalled();
        expect(canvasManager.endRun).toHaveBeenCalledWith(false);
        expect(canvasManager.loadDrawingsForCompare).toHaveBeenCalledWith(component.drawingCompareConfig, component.revisedImageTransformValues);
        expect(component.isInManualAlignMode).toBe(false);
        expect(component.isManualAlignModeInitialized).toBe(false);
        expect(component.isNextBtnEnabledStep1).toBe(false);
        expect(component.isNextBtnEnabledStep2).toBe(false);
        expect(component.manualAlignStep).toBe(null);
        expect(component.manualAlignStep1Annotations).toEqual([]);
        expect(component.manualAlignStep2Annotations).toEqual([]);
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
          spyOn(canvasManager, 'activateManualAlignmentMode');
          spyOn(component, 'onToolSelected');
          spyOn(canvasManager, 'resetManualAlignment');
          spyOn(canvasManager, 'loadDrawingsForCompare');
          spyOn(canvasManager, 'endRun');
  
          component.onCanvasResized();
  
          expect(canvasManager.activateManualAlignmentMode).not.toHaveBeenCalled();
          expect(component.onToolSelected).not.toHaveBeenCalled();
          expect(canvasManager.resetManualAlignment).not.toHaveBeenCalled();
          expect(canvasManager.endRun).not.toHaveBeenCalled();
          expect(canvasManager.loadDrawingsForCompare).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('onManualAlignmentComplete()', () => {
    it('should set isInManualAlignMode to false', () => {
      component.isInManualAlignMode = true;
      component.onManualAlignmentComplete();
      expect(component.isInManualAlignMode).toBe(false);
      expect(component.showAlignmentSuccessToast).toBe(true);
      
    });
  });

  describe('onCopyAllAnnotations()', () => {
    it('should call swapDrawings on the state service with the original drawing id, the revised drawing id and appending Old to the old drawing name', () => {
      const stateService = TestBed.inject(StateService);
      
      component.drawingCompareConfig = <any>{  originalDrawing: { id: "orig_1234", name: 'Original_Drawing' },  revisedDrawing: {id: "rev_5678" ,name: 'Revised' } };
      const swapDrawingsSpy = spyOn(stateService,"swapDrawings");

      component.onCopyAllAnnotations();

      expect(swapDrawingsSpy).toHaveBeenCalledWith("orig_1234", "rev_5678", "Original_Drawing_en.sharedAnnotations.drawingCompare.old" )
      
    });
  });
});