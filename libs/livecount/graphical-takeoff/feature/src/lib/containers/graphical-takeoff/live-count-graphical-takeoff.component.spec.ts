import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CANVAS_CALLBACK } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../..';
import { MockComponent, MockService } from 'ng-mocks';

import { LiveCountGraphicalTakeoffComponent } from './live-count-graphical-takeoff.component';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { ActiveCanvasService } from '@hcworkspace/shared/canvas-framework/util';
import { DrawingsCanvasBaseComponent } from '@hcworkspace/shared/annotations/feature';
import { ToastService } from '@hcworkspace/utils-common';

describe('LiveCountGraphicalTakeoffComponent', () => {
  let activeCanvasService: ActiveCanvasService;
  let component: LiveCountGraphicalTakeoffComponent;
  let fixture: ComponentFixture<LiveCountGraphicalTakeoffComponent>;

  beforeEach(async () => {
    activeCanvasService = MockService(ActiveCanvasService);
    spyOnAllFunctions(activeCanvasService);

    const navigationFacadeStub = MockService(NavigationFacade);
    const toastServiceStub = MockService(ToastService);
    const stateServiceStub = MockService(StateService, {
      cancelCurrentTakeoff: () => {},
    });

    const annotationsFacadeStub = MockService(AnnotationsFacade);

    await TestBed.configureTestingModule({
      declarations: [LiveCountGraphicalTakeoffComponent, MockComponent(DrawingsCanvasBaseComponent)],
      providers: [
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
        { provide: ToastService, useFactory: () => toastServiceStub }
      ],
    }).compileComponents();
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
    it('should call saveAnnotationGroup when the callback is endRunCallback', () => {
      spyOn(component, 'saveAnnotationGroup');
      const updateGroup = <any>{
        annotations: [{ takeoffId: 'test-takeoff-id' }],
      };
      component.onCanvasCallback({ name: CANVAS_CALLBACK.endRunCallBack, data: updateGroup });

      expect(component.saveAnnotationGroup).toHaveBeenCalledWith(updateGroup);
    });

    it('should call saveAnnotationGroups on the annotations Facade when the callback is saveAnnotationGroupsCallBack', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'saveAnnotationGroups');
      const updateGroup = <any>{
        annotations: [{ takeoffId: 'test-takeoff-id' }],
      };
      component.onCanvasCallback({ name: CANVAS_CALLBACK.saveAnnotationGroupsCallBack, data: [updateGroup] });

      expect(annotationsFacade.saveAnnotationGroups).toHaveBeenCalledWith([updateGroup]);
    });

    it('should not call saveAnnotationGroups on the annotations Facade when the callback is saveAnnotationGroupsCallBack if annotations group length is 0', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'saveAnnotationGroups');
      const updateGroups = [];

      component.onCanvasCallback({ name: CANVAS_CALLBACK.saveAnnotationGroupsCallBack, data: updateGroups });

      expect(annotationsFacade.saveAnnotationGroups).not.toHaveBeenCalled();
    });

    it('should call activeCanvasService.cancelRun when the callback is cancelRunCallBack', () => {
      [undefined, null, '', false, true].forEach((external) => {
        component.onCanvasCallback({ name: CANVAS_CALLBACK.cancelRunCallBack, data: { isExternal: external } });

        expect(activeCanvasService.cancelRun).toHaveBeenCalledWith(Boolean(external));
      });
    });
  });

  describe('updateAnnotationGroup', () => {
    it('should call annotationsFacade.saveNonTakeoffAnnotations with the annotationGroup', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'saveNonTakeoffAnnotations');
      const annotationGroup = {
        annotations: [{ takeoffId: 'test-takeoff-id' }],
      } as AnnotationGroup;
      component.updateAnnotationGroup({ annotationGroup: annotationGroup });

      expect(annotationsFacade.saveNonTakeoffAnnotations).toHaveBeenCalledWith(annotationGroup);
    });
  });

  describe('saveAnnotationGroup', () => {
    it('should call graphicalTakeoff facade after populating estimateLineItemId', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'saveNonTakeoffAnnotations');
      const group = {
        annotations: [{ takeoffId: 'test-takeoff-id' }],
      } as AnnotationGroup;
      component.saveAnnotationGroup(group);

      expect(annotationsFacade.saveNonTakeoffAnnotations).toHaveBeenCalledWith(group);
    });
  });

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
    it('should always set drawing compare mode to false, reset the drawings to use, and show the nav sidebar', () => {
      const navigationFacade = TestBed.inject(NavigationFacade);
      spyOn(navigationFacade, 'setIsSidebarShown');
      fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
      component = fixture.componentInstance;

      component.onDeactivateDrawingCompareMode(null);

      expect(component.isDrawingCompareMode).toBe(false);
      expect(component.drawingCompareConfig).toBeFalsy();
      expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(true);
    });

    it('should show a success message if drawing compare is complete', () => {
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
      fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
      component = fixture.componentInstance;

      component.onDeactivateDrawingCompareMode('woohoo!');

      expect(toastService.success).toHaveBeenCalledWith('woohoo!', null, 5000);
    });

    it('should not show a success message if drawing compare is not complete (canceled)', () => {
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');

      fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
      component = fixture.componentInstance;

      component.onDeactivateDrawingCompareMode(null);

      expect(toastService.success).not.toHaveBeenCalled();
    });
  });
});
