import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CANVAS_CALLBACK } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../..';
import { MockService } from 'ng-mocks';

import { LiveCountGraphicalTakeoffComponent } from './live-count-graphical-takeoff.component';
import { GraphicalTakeoffFacade } from '@hcworkspace/livecount/graphical-takeoff/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';

describe('LiveCountGraphicalTakeoffComponent', () => {
  let component: LiveCountGraphicalTakeoffComponent;
  let fixture: ComponentFixture<LiveCountGraphicalTakeoffComponent>;

  beforeEach(async () => {
    const stateServiceStub = MockService(StateService, {
      cancelCurrentTakeoff: () => {}
    });

    const annotationsFacadeStub = MockService(AnnotationsFacade);

    await TestBed.configureTestingModule({
      declarations: [ LiveCountGraphicalTakeoffComponent ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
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
      component.onCanvasCallback({ name: CANVAS_CALLBACK.endRunCallBack, annotationGroup: updateGroup});
  
      expect(console.log).toHaveBeenCalledWith(updateGroup);
    });

    it('should call saveLinkedAnnotationObjects', () => {
      spyOn(component, 'saveLinkedAnnotationObjects');
      const updateGroup = <any>{ 
        annotations: [
          { takeoffId: 'test-takeoff-id' }
        ]
      };
      component.onCanvasCallback({ name: CANVAS_CALLBACK.endRunCallBack, annotationGroup: updateGroup});
  
      expect(component.saveLinkedAnnotationObjects).toHaveBeenCalledWith(updateGroup);
    });
  });
  
  describe('updateAnnotationGroup', () => {
    it('should call graphicalTakeoff.saveAnnotations with the annotationGroup', () => {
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
});
