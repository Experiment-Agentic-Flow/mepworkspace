import { ComponentFixture, TestBed } from '@angular/core/testing';
import {} from '@hcworkspace/data-models/estimate-models';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { DrawingsCanvasBaseComponent } from '@hcworkspace/shared/annotations/feature';
import { ActionType, AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import { ActiveCanvasService } from '@hcworkspace/shared/canvas-framework/util';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { StateService } from '../../..';
import { LiveCountGraphicalTakeoffComponent } from './live-count-graphical-takeoff.component';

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
      declarations: [
        LiveCountGraphicalTakeoffComponent,
        MockComponent(DrawingsCanvasBaseComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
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
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.endRunCallBack, data: updateGroup });

      expect(component.saveAnnotationGroup).toHaveBeenCalledWith(updateGroup);
    });

    it('should call saveAnnotationGroups on the annotations Facade when the callback is saveAnnotationGroupsCallBack and no actionType is specified', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'saveAnnotationGroups');
      spyOn(annotationsFacade, 'splitSaveAnnotationGroups');
      spyOn(annotationsFacade, 'mergeSaveAnnotationGroups');
      const updateGroup = <any>{
        annotations: [{ takeoffId: 'test-takeoff-id' }],
      };
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.saveAnnotationGroupsCallBack, data: [updateGroup] });

      expect(annotationsFacade.saveAnnotationGroups).toHaveBeenCalledWith([updateGroup]);
      expect(annotationsFacade.splitSaveAnnotationGroups).not.toHaveBeenCalled();
      expect(annotationsFacade.mergeSaveAnnotationGroups).not.toHaveBeenCalled();
    });

    it('should call splitSaveAnnotationGroups on the annotations Facade when the callback is saveAnnotationGroupsCallBack and the actionType is split', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'saveAnnotationGroups');
      spyOn(annotationsFacade, 'splitSaveAnnotationGroups');
      spyOn(annotationsFacade, 'mergeSaveAnnotationGroups');
      const updateGroup = <any>{
        actionType: ActionType.split,
        annotations: [{ takeoffId: 'test-takeoff-id' }],
      };
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.saveAnnotationGroupsCallBack, data: [updateGroup] });

      expect(annotationsFacade.splitSaveAnnotationGroups).toHaveBeenCalledWith([updateGroup]);
      expect(annotationsFacade.saveAnnotationGroups).not.toHaveBeenCalled();
      expect(annotationsFacade.mergeSaveAnnotationGroups).not.toHaveBeenCalled();
    });

    it('should call mergeSaveAnnotationGroups on the annotations Facade when the callback is saveAnnotationGroupsCallBack and the actionType is merge', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'saveAnnotationGroups');
      spyOn(annotationsFacade, 'splitSaveAnnotationGroups');
      spyOn(annotationsFacade, 'mergeSaveAnnotationGroups');
      const updateGroup = <any>{
        actionType: ActionType.merge,
        annotations: [{ takeoffId: 'test-takeoff-id' }],
      };
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.saveAnnotationGroupsCallBack, data: [updateGroup] });

      expect(annotationsFacade.mergeSaveAnnotationGroups).toHaveBeenCalledWith([updateGroup]);
      expect(annotationsFacade.splitSaveAnnotationGroups).not.toHaveBeenCalled();
      expect(annotationsFacade.saveAnnotationGroups).not.toHaveBeenCalled();
    });

    it('should not call any saveAnnotationGroups functions on the annotations Facade when the callback is saveAnnotationGroupsCallBack if annotations group length is 0', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'saveAnnotationGroups');
      spyOn(annotationsFacade, 'splitSaveAnnotationGroups');
      spyOn(annotationsFacade, 'mergeSaveAnnotationGroups');
      const updateGroups = [];

      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.saveAnnotationGroupsCallBack, data: updateGroups });

      expect(annotationsFacade.saveAnnotationGroups).not.toHaveBeenCalled();
      expect(annotationsFacade.splitSaveAnnotationGroups).not.toHaveBeenCalled();
      expect(annotationsFacade.mergeSaveAnnotationGroups).not.toHaveBeenCalled();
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
    it('should activate drawing compare mode, configure the drawings to use, hide the nav sidebar, and show the loading spinner', () => {
      const navigationFacade = TestBed.inject(NavigationFacade);
      spyOn(navigationFacade, 'setIsSidebarShown');
      fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      const drawings = <any>{ originalDrawing: { id: 'abc123' }, revisedDrawing: { id: 'def456' } };
      spyOn(component, 'onToggleSpinner');

      component.onActivateDrawingCompareMode(drawings);

      expect(component.isDrawingCompareMode).toBe(true);
      expect(component.drawingCompareConfig).toEqual(drawings);
      expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(false);
      expect(component.onToggleSpinner).toHaveBeenCalledWith(true);
    });
  });

  describe('onDeactivateDrawingCompareMode()', () => {
    it('should always set drawing compare mode to false, reset the drawings to use, show the nav sidebar, and hide the loading spinner', () => {
      const navigationFacade = TestBed.inject(NavigationFacade);
      spyOn(navigationFacade, 'setIsSidebarShown');
      fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      spyOn(component, 'onToggleSpinner');

      component.onDeactivateDrawingCompareMode(null);

      expect(component.isDrawingCompareMode).toBe(false);
      expect(component.drawingCompareConfig).toBeFalsy();
      expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(true);
      expect(component.onToggleSpinner).toHaveBeenCalledWith(false);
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

  describe('onToggleSpinner()', () => {
    it('should show the spinner', () => {
      fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isSpinnerVisible = false;

      component.onToggleSpinner(true);

      expect(component.isSpinnerVisible).toBe(true);
    });

    it('should hide the spinner', () => {
      fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isSpinnerVisible = true;

      component.onToggleSpinner(false);

      expect(component.isSpinnerVisible).toBe(false);
    });
  });

  describe('onCancelCurrentTakeoff', () => {
    it('should cancel the current takeoff', () => {
      fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
      component = fixture.componentInstance;

      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'cancelCurrentTakeoff');

      component.onCancelCurrentTakeoff();

      expect(stateService.cancelCurrentTakeoff).toHaveBeenCalled();
    });
  });
});
