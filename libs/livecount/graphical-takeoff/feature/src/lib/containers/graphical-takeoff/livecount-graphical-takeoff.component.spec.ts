import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  DrawingCompareConfig,
} from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareAlignContainerComponent } from '@hcworkspace/shared/estimating/drawing-compare/feature';
import { MainGraphicalTakeoffComponent } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { SharedGraphicalTakeoffApi, TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { DrawingCanvasSnackbarService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { LinkTakeoffComponent } from '../link-takeoff/link-takeoff.component';
import { LiveCountGraphicalTakeoffComponent } from './livecount-graphical-takeoff.component';

describe('LiveCountGraphicalTakeoffComponent', () => {
  let annotationsFacade: AnnotationsFacade;
  let canvasManager: CanvasManager;
  let graphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let drawingCanvasSnackbarService: DrawingCanvasSnackbarService;
  let navigationFacade: NavigationFacade;
  let toastService: ToastService;

  let component: LiveCountGraphicalTakeoffComponent;
  let fixture: ComponentFixture<LiveCountGraphicalTakeoffComponent>;

  beforeEach(async () => {
    navigationFacade = MockService(NavigationFacade);
    spyOnAllFunctions(navigationFacade);

    toastService = MockService(ToastService);
    spyOnAllFunctions(toastService);

    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);

    drawingCanvasSnackbarService = MockService(DrawingCanvasSnackbarService);
    spyOnAllFunctions(drawingCanvasSnackbarService);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    graphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get takeoffInProgress$() {
        return of(null);
      },
    });

    await TestBed.configureTestingModule({
      declarations: [
        LiveCountGraphicalTakeoffComponent,
        MockComponent(MainGraphicalTakeoffComponent),
        MockComponent(DrawingCompareAlignContainerComponent),
        MockComponent(LinkTakeoffComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: NavigationFacade, useValue: navigationFacade },
        { provide: ToastService, useValue: toastService },
        { provide: DrawingCanvasSnackbarService, useValue: drawingCanvasSnackbarService },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: SharedGraphicalTakeoffApi, useValue: graphicalTakeoffApi },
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
      jest.spyOn(component, 'saveAnnotationGroup');
      const updateGroup = <any>{
        annotations: [{ takeoffId: 'test-takeoff-id' }],
      };
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.endRunCallBack, data: updateGroup });

      expect(component.saveAnnotationGroup).toHaveBeenCalledWith(updateGroup);
    });

    it('should call saveAnnotationGroupsByAction on the annotations Facade when the callback is saveLinkedAnnotationGroupsCallBack', () => {
      const updateGroup = {
        annotationGroup: { annotations: [{ takeoffId: 'test-takeoff-id' }] },
      } as AnnotationGroupSaveObject;
      component.onCanvasCallback({
        name: CANVAS_CALLBACK_NAME.saveLinkedAnnotationGroupsCallBack,
        data: [updateGroup],
      });

      expect(annotationsFacade.saveAnnotationGroupsByAction).toHaveBeenCalledWith([updateGroup]);
    });

    it('should not call saveAnnotationGroupsByAction on the annotations Facade when the callback is saveLinkedAnnotationGroupsCallBack and data does not contain groups to save', () => {
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.saveLinkedAnnotationGroupsCallBack, data: [] });

      expect(annotationsFacade.saveAnnotationGroupsByAction).not.toHaveBeenCalled();
    });
  });

  describe('updateAnnotationGroup', () => {
    it('should call annotationsFacade.saveNonTakeoffAnnotations with the annotationGroup', () => {
      const annotationGroup = {
        annotations: [{ takeoffId: 'test-takeoff-id' }],
      } as AnnotationGroup;
      component.onCanvasLineItemAnnotationsUpdated({ annotationGroup });

      expect(annotationsFacade.saveNonTakeoffAnnotations).toHaveBeenCalledWith(annotationGroup);
    });
  });

  describe('saveAnnotationGroup', () => {
    it('should call graphicalTakeoff facade after populating estimateLineItemId', () => {
      const group = {
        annotations: [{ takeoffId: 'test-takeoff-id' }],
      } as AnnotationGroup;
      component.saveAnnotationGroup(group);

      expect(annotationsFacade.saveNonTakeoffAnnotations).toHaveBeenCalledWith(group);
    });
  });

  describe('onActivateDrawingCompareMode()', () => {
    it('should activate drawing compare mode, configure the drawings to use, hide the nav sidebar, and show the loading spinner', () => {
      const drawingConfig = {
        originalDrawing: { id: 'abc123' },
        revisedDrawing: { id: 'def456' },
        realignMode: false,
      } as DrawingCompareConfig;

      jest.spyOn(component, 'onToggleSpinner');
      component.onActivateDrawingCompareMode(drawingConfig);

      expect(component.isDrawingCompareMode).toBe(true);
      expect(component.drawingCompareConfig).toEqual(drawingConfig);
      expect(component.drawingCompareConfig.realignMode).toBe(false);
      expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(false);
      expect(component.onToggleSpinner).toHaveBeenCalledWith(true);
    });

    it('should activate drawing compare mode and set realignMode to true', () => {
      const drawingConfig = {
        originalDrawing: { id: 'abc123' },
        revisedDrawing: { id: 'def456' },
        realignMode: true,
      } as DrawingCompareConfig;

      jest.spyOn(component, 'onToggleSpinner');
      component.onActivateDrawingCompareMode(drawingConfig);

      expect(component.isDrawingCompareMode).toBe(true);
      expect(component.drawingCompareConfig).toEqual(drawingConfig);
      expect(component.drawingCompareConfig.realignMode).toBe(true);
      expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(false);
      expect(component.onToggleSpinner).toHaveBeenCalledWith(true);
    });
  });

  describe('onDeactivateDrawingCompareMode()', () => {
    it('should always set drawing compare mode to false, reset the drawings to use, show the nav sidebar, and hide the loading spinner', () => {
      jest.spyOn(component, 'onToggleSpinner');

      component.onDeactivateDrawingCompareMode(null);

      expect(component.isDrawingCompareMode).toBe(false);
      expect(component.drawingCompareConfig).toBeFalsy();
      expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(true);
      expect(component.onToggleSpinner).toHaveBeenCalledWith(false);
    });

    it('should show a success message if drawing compare is complete', () => {
      component.onDeactivateDrawingCompareMode({ success: true, message: 'woohoo!' });

      expect(toastService.success).toHaveBeenCalledWith('woohoo!', null, 5000);
    });

    it('should show an error message if drawing compare fails', () => {
      component.onDeactivateDrawingCompareMode({ success: false, message: 'failed!' });

      expect(toastService.error).toHaveBeenCalledWith('failed!', null, 5000);
    });

    it('should not show a success message if drawing compare is (canceled)', () => {
      component.onDeactivateDrawingCompareMode(null);

      expect(toastService.success).not.toHaveBeenCalled();
    });
  });

  describe('onToggleSpinner()', () => {
    it('should show the spinner', () => {
      component.isSpinnerVisible = false;

      component.onToggleSpinner(true);

      expect(component.isSpinnerVisible).toBe(true);
    });

    it('should hide the spinner', () => {
      component.isSpinnerVisible = true;

      component.onToggleSpinner(false);

      expect(component.isSpinnerVisible).toBe(false);
    });
  });

  describe('takeoff in progress', () => {
    it('should display linkExistingTakeoff snackbar', () => {
      jest.spyOn(graphicalTakeoffApi, 'takeoffInProgress$', 'get').mockReturnValue(
        of({
          takeoffId: 'takeoffId',
          isLinkToEstimatingStep: false,
        } as TakeoffInProgress)
      );

      fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(drawingCanvasSnackbarService.toggleLinkExistingTakeoff).toHaveBeenCalledWith(true);
    });

    it('should display linkToEstimating snackbar', () => {
      jest.spyOn(graphicalTakeoffApi, 'takeoffInProgress$', 'get').mockReturnValue(
        of({
          takeoffId: 'takeoffId',
          isLinkToEstimatingStep: true,
        } as TakeoffInProgress)
      );

      fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(drawingCanvasSnackbarService.toggleLinkToEstimating).toHaveBeenCalledWith(true);
    });

    it('should hide linkTakeoff snackbars when takeoff is not in progress', () => {
      jest.spyOn(graphicalTakeoffApi, 'takeoffInProgress$', 'get').mockReturnValue(of(null));

      fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(drawingCanvasSnackbarService.toggleLinkExistingTakeoff).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleLinkToEstimating).toHaveBeenCalledWith(false);
    });
  });
});
