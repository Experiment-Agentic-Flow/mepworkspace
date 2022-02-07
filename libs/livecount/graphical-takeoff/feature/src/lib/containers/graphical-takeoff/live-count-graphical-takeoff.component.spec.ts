import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CANVAS_CALLBACK } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../..';
import { MockService } from 'ng-mocks';

import { LiveCountGraphicalTakeoffComponent } from './live-count-graphical-takeoff.component';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';

describe('LiveCountGraphicalTakeoffComponent', () => {
  let component: LiveCountGraphicalTakeoffComponent;
  let fixture: ComponentFixture<LiveCountGraphicalTakeoffComponent>;

  beforeEach(async () => {
    const navigationFacadeStub = MockService(NavigationFacade);
    const stateServiceStub = MockService(StateService, {
      cancelCurrentTakeoff: () => {}
    });

    const annotationsFacadeStub = MockService(AnnotationsFacade);

    await TestBed.configureTestingModule({
      declarations: [ LiveCountGraphicalTakeoffComponent ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onCanvasCallback', () => {
    it('should log event.objects with an endRunCallback', () => {
      spyOn(console, 'log');
      const updateGroup = <any>{ 
        annotations: [
          { takeoffId: 'test-takeoff-id' }
        ]
      };
      component.onCanvasCallback({ name: CANVAS_CALLBACK.endRunCallBack, data: updateGroup});
  
      expect(console.log).toHaveBeenCalledWith(updateGroup);
    });

    it('should call saveLinkedAnnotationObjects when the callback is endRunCallback and the annotation group is linked', () => {
      spyOn(component, 'saveLinkedAnnotationObjects');
      const updateGroup = <any>{ 
        annotations: [
          { takeoffId: 'test-takeoff-id' }
        ]
      };
      component.onCanvasCallback({ name: CANVAS_CALLBACK.endRunCallBack, data: updateGroup});
  
      expect(component.saveLinkedAnnotationObjects).toHaveBeenCalledWith(updateGroup);
    });

    it('should call saveAnnotationGroups on the annotations Facade when the callback is saveAnnotationGroupsCallBack', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'saveAnnotationGroups');
      const updateGroup = <any>{ 
        annotations: [
          { takeoffId: 'test-takeoff-id' }
        ]
      };
      component.onCanvasCallback({ name: CANVAS_CALLBACK.saveAnnotationGroupsCallBack, data: [updateGroup]});
  
      expect(annotationsFacade.saveAnnotationGroups).toHaveBeenCalledWith([updateGroup]);
    });

    it('should not call saveAnnotationGroups on the annotations Facade when the callback is saveAnnotationGroupsCallBack if annotations group length is 0', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'saveAnnotationGroups');
      const updateGroups = []
      
      component.onCanvasCallback({ name: CANVAS_CALLBACK.saveAnnotationGroupsCallBack, data: updateGroups});
  
      expect(annotationsFacade.saveAnnotationGroups).not.toHaveBeenCalled();
    });
  });
  
  describe('updateAnnotationGroup', () => {
    it('should call annotationsFacade.saveNonTakeoffAnnotations with the annotationGroup', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'saveNonTakeoffAnnotations');
      const updateGroup = <any>{ 
        annotations: [
          { takeoffId: 'test-takeoff-id' }
        ]
      };
      component.updateAnnotationGroup({annotationGroup: updateGroup, quantity: null});
  
      expect(annotationsFacade.saveNonTakeoffAnnotations).toHaveBeenCalledWith(updateGroup);
    });
  });

  describe('saveLinkedAnnotationObjects', () => {
    it('should call graphicalTakeoff facade after populating estimateLineItemId', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'saveNonTakeoffAnnotations');
      const updateGroup = <any>{ 
        annotations: [
          { takeoffId: 'test-takeoff-id' }
        ]
      };
      component.saveLinkedAnnotationObjects(updateGroup);
  
      expect(annotationsFacade.saveNonTakeoffAnnotations).toHaveBeenCalledWith(updateGroup);
    });
  })

  describe('onActivateDrawingCompareMode()', () => {
    it('should activate drawing compare mode, configure the drawings to use, and hide the nav sidebar', () => {
      const navigationFacade = TestBed.inject(NavigationFacade);
      spyOn(navigationFacade, 'setIsSidebarShown');
      fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      const drawings = <any>{ originalDrawing: { id: 'abc123' }, revisedDrawing: { id: 'def456' } };

      component.onActivateDrawingCompareMode(drawings);

      expect(component.isDrawingCompareMode).toBe(true);
      expect(component.drawingCompareConfig).toEqual(drawings);
      expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(false);
    });
  });

  describe('onDeactivateDrawingCompareMode()', () => {
    it('should deactivate drawing compare mode, reset the drawings to use, and show the nav sidebar', () => {
      const navigationFacade = TestBed.inject(NavigationFacade);
      spyOn(navigationFacade, 'setIsSidebarShown');
      fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
      component = fixture.componentInstance;

      component.onDeactivateDrawingCompareMode();

      expect(component.isDrawingCompareMode).toBe(false);
      expect(component.drawingCompareConfig).toBeFalsy();
      expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(true);
    });
  });
});
