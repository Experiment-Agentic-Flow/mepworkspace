import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ActiveCanvasService, NextTakeoff } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup, AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import {
  CompareDrawingsComponent,
  DrawingCanvasSnackbarService,
  MainGraphicalTakeoffComponent,
} from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { StateService } from '../../..';
import { LiveCountGraphicalTakeoffComponent } from './live-count-graphical-takeoff.component';
import { of } from 'rxjs';
import { LinkTakeoffComponent } from '../link-takeoff/link-takeoff.component';

describe('LiveCountGraphicalTakeoffComponent', () => {
  let activeCanvasService: ActiveCanvasService;
  let drawingCanvasSnackbarService: DrawingCanvasSnackbarService;
  let component: LiveCountGraphicalTakeoffComponent;
  let fixture: ComponentFixture<LiveCountGraphicalTakeoffComponent>;

  beforeEach(async () => {
    activeCanvasService = MockService(ActiveCanvasService, {
      nextTakeoff$: of(null),
    });
    spyOnAllFunctions(activeCanvasService);

    const navigationFacadeStub = MockService(NavigationFacade);
    const toastServiceStub = MockService(ToastService);
    const stateServiceStub = MockService(StateService, {
      cancelCurrentTakeoff: () => {},
    });

    const annotationsFacadeStub = MockService(AnnotationsFacade);

    drawingCanvasSnackbarService = MockService(DrawingCanvasSnackbarService);
    spyOnAllFunctions(drawingCanvasSnackbarService);

    await TestBed.configureTestingModule({
      declarations: [
        LiveCountGraphicalTakeoffComponent,
        MockComponent(MainGraphicalTakeoffComponent),
        MockComponent(CompareDrawingsComponent),
        MockComponent(LinkTakeoffComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: DrawingCanvasSnackbarService, useFactory: () => drawingCanvasSnackbarService },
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

    it('should call saveAnnotationGroupsByAction on the annotations Facade when the callback is saveAnnotationGroupsCallBack', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'saveAnnotationGroupsByAction');
      const updateGroup = {
        annotationGroup: { annotations: [{ takeoffId: 'test-takeoff-id' }] },
      } as AnnotationGroupSaveObject;
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.saveAnnotationGroupsCallBack, data: [updateGroup] });

      expect(annotationsFacade.saveAnnotationGroupsByAction).toHaveBeenCalledWith([updateGroup]);
    });

    it('should call annotationsFacade.cancelRun when the callback is cancelRunCallBack', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'cancelRun');
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.cancelRunCallBack, data: {} });

      expect(annotationsFacade.cancelRun).toHaveBeenCalled();
    });

    it('should not call saveAnnotationGroupsByAction on the annotations Facade when the callback is saveAnnotationGroupsCallBack and data does not contain groups to save', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'saveAnnotationGroupsByAction');
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.saveAnnotationGroupsCallBack, data: [] });

      expect(annotationsFacade.saveAnnotationGroupsByAction).not.toHaveBeenCalled();
    });
  });

  describe('updateAnnotationGroup', () => {
    it('should call annotationsFacade.saveNonTakeoffAnnotations with the annotationGroup', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'saveNonTakeoffAnnotations');
      const annotationGroup = {
        annotations: [{ takeoffId: 'test-takeoff-id' }],
      } as AnnotationGroup;
      component.onCanvasLineItemAnnotationsUpdated({ annotationGroup });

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

      component.onDeactivateDrawingCompareMode({ success: true, message: 'woohoo!' });

      expect(toastService.success).toHaveBeenCalledWith('woohoo!', null, 5000);
    });

    it('should show an error message if drawing compare fails', () => {
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');

      fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
      component = fixture.componentInstance;

      component.onDeactivateDrawingCompareMode({ success: false, message: 'failed!' });

      expect(toastService.error).toHaveBeenCalledWith('failed!', null, 5000);
    });

    it('should not show a success message if drawing compare is (canceled)', () => {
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

  describe('next Takeoff', () => {
    it('should display linkExistingTakeoff snackbar', () => {
      activeCanvasService.nextTakeoff$ = of({
        takeoffId: 'takeoffId',
        isLinkToEstimatingStep: false,
      } as NextTakeoff);

      fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(drawingCanvasSnackbarService.toggleLinkExistingTakeoff).toHaveBeenCalledWith(true);
    });

    it('should display linkToEstimating snackbar', () => {
      activeCanvasService.nextTakeoff$ = of({
        takeoffId: 'takeoffId',
        isLinkToEstimatingStep: true,
      } as NextTakeoff);

      fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(drawingCanvasSnackbarService.toggleLinkToEstimating).toHaveBeenCalledWith(true);
    });

    it('should hide linkTakeoff snackbars when next takeoff model is undefined', () => {
      activeCanvasService.nextTakeoff$ = of(null);

      fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(drawingCanvasSnackbarService.toggleLinkExistingTakeoff).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleLinkToEstimating).toHaveBeenCalledWith(false);
    });
  });
});
