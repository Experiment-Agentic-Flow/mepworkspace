import { ComponentFixture, fakeAsync, flush, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MockComponent, MockService } from 'ng-mocks';
import { CompareDrawingsToolbarComponent } from '../../components/compare-drawings-toolbar/compare-drawings-toolbar.component';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { CompareDrawingsBaseComponent } from './compare-drawings-base.component';
import { AutoAlignCompleteToastComponent } from '../../components/auto-align-complete-toast/auto-align-complete-toast.component';
import { CanvasComponent } from '@hcworkspace/shared/canvas-framework/feature';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { DrawingViewToolbarComponent } from '../../components/drawing-view-toolbar/drawing-view-toolbar.component';

describe('CompareDrawingsBaseComponent', () => {
  let component: CompareDrawingsBaseComponent;
  let fixture: ComponentFixture<CompareDrawingsBaseComponent>;
  let canvasManager: CanvasManager;
  let annotationsFacade: AnnotationsFacade;

  beforeEach(waitForAsync(() => {
    canvasManager = MockService(CanvasManager);
    annotationsFacade = MockService(AnnotationsFacade);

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
        { provide: CanvasManager, useValue: canvasManager }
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

      component.onActivateManualAlignMode();
      flush();

      expect(canvasManager.activateManualAlignmentMode).toHaveBeenCalled();
      expect(component.isInManualAlignMode).toBe(true);
    }));
  });

  describe('onDeactivateManualAlignMode()', () => {
    it('should set isInManualAlignMode to false and deactivate drawing compare mode', () => {
      component.isInManualAlignMode = true;
      spyOn(component, 'onDeactivateDrawingCompareMode');

      component.onDeactivateManualAlignMode();

      expect(component.onDeactivateDrawingCompareMode).toHaveBeenCalled();
      expect(component.isInManualAlignMode).toBe(false);
    });
  });

  describe('onToolsSelected', () => {
    it('should set the activeCommand on tool selection', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const addCanvasCommandSpy = spyOn(annotationsFacade, 'setActiveCanvasCommand');
      const command = <any>{ id: 'canvasToolPan', executeImmediately: true };
  
      component.onToolSelected(command);
      expect(addCanvasCommandSpy).toHaveBeenCalled();
      expect(component.activeCommand).toEqual(command);
    });
  
    it('should deactivate the pan mode if command is null', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const addCanvasCommandSpy = spyOn(annotationsFacade, 'setActiveCanvasCommand');
      const oldActiveCommand = <any>{ executeImmediately: true };
      component.activeCommand = oldActiveCommand;
  
      component.onToolSelected(null);
      expect(addCanvasCommandSpy).not.toHaveBeenCalled();
      expect(component.activeCommand).toEqual(oldActiveCommand);
    });
  });
});