import { ComponentFixture, fakeAsync, flush, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MockComponent, MockService } from 'ng-mocks';
import { CompareDrawingsToolbarComponent } from '../../components/compare-drawings-toolbar/compare-drawings-toolbar.component';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { CompareDrawingsBaseComponent } from './compare-drawings-base.component';
import { AutoAlignCompleteToastComponent } from '../../components/auto-align-complete-toast/auto-align-complete-toast.component';
import { CanvasComponent, ToolsProvider } from '@hcworkspace/shared/canvas-framework/feature';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { DrawingViewToolbarComponent } from '../../components/drawing-view-toolbar/drawing-view-toolbar.component';
import { ManualAlignStep } from '@hcworkspace/shared/annotations/model';

describe('CompareDrawingsBaseComponent', () => {
  let component: CompareDrawingsBaseComponent;
  let fixture: ComponentFixture<CompareDrawingsBaseComponent>;
  let canvasManager: CanvasManager;
  let annotationsFacade: AnnotationsFacade;
  let toolsProvider: ToolsProvider;

  beforeEach(waitForAsync(() => {
    canvasManager = MockService(CanvasManager);
    annotationsFacade = MockService(AnnotationsFacade);
    toolsProvider = MockService(ToolsProvider);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ 
        CompareDrawingsBaseComponent,
        MockComponent(CompareDrawingsToolbarComponent),
        MockComponent(AutoAlignCompleteToastComponent),
        MockComponent(CanvasComponent),
        MockComponent(DrawingViewToolbarComponent)
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: ToolsProvider, useValue: toolsProvider }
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
    it('should set isInManualAlignMode to true and activate manual align mode', fakeAsync(() => {
      component.isInManualAlignMode = false;
      spyOn(canvasManager, 'activateManualAlignmentMode');
      spyOn(component, 'onToolSelected');

      component.onActivateManualAlignMode();
      flush();

      expect(canvasManager.activateManualAlignmentMode).toHaveBeenCalled();
      expect(component.isInManualAlignMode).toBe(true);
      expect(component.manualAlignStep).toBe(ManualAlignStep.step1);
      expect(component.onToolSelected).toHaveBeenCalledWith(toolsProvider.manualDrawingAlign);
    }));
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
      component.isInManualAlignMode = true;
      component.manualAlignStep1Annotations = <any>[{},{}];
      component.manualAlignStep2Annotations = <any>[{},{}];
      component.isNextBtnEnabledStep1 = true;
      component.isNextBtnEnabledStep2 = true;
      component.manualAlignStep = ManualAlignStep.step1;
      canvasManager.setManualAlignStep(ManualAlignStep.step1);
      const deactivateSpy = spyOn(component, 'onDeactivateDrawingCompareMode');
      const stepSpy = spyOn(canvasManager, 'setManualAlignStep');

      component.onDeactivateManualAlignMode();

      expect(deactivateSpy).toHaveBeenCalled();
      expect(stepSpy).toHaveBeenCalledWith(null);

      expect(component.isInManualAlignMode).toBe(false);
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

});