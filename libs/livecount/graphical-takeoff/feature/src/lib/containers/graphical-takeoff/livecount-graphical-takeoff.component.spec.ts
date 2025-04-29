import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationGroupPersistenceData, AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingCompareAlignContainerComponent } from '@hcworkspace/shared/estimating/drawing-compare/feature';
import { MainGraphicalTakeoffComponent } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { SharedGraphicalTakeoffApi, TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { DrawingCanvasSnackbarService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoService } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { LinkTakeoffComponent } from '../link-takeoff/link-takeoff.component';
import { LiveCountGraphicalTakeoffComponent } from './livecount-graphical-takeoff.component';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Scale } from 'libs/shared/estimating/drawing-scales/model/src/lib/models/scales.model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

describe('LiveCountGraphicalTakeoffComponent', () => {
  let annotationsApi: AnnotationsApi;
  let canvasManager: CanvasManager;
  let drawingCanvasSnackbarService: DrawingCanvasSnackbarService;
  let drawingCompareApi: DrawingCompareApi;
  let graphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let navigationFacade: NavigationFacade;
  let toastService: ToastService;
  let translocoService: TranslocoService;

  let component: LiveCountGraphicalTakeoffComponent;
  let fixture: ComponentFixture<LiveCountGraphicalTakeoffComponent>;
  let drawingsApi: DrawingsApi;

  beforeEach(async () => {
    navigationFacade = MockService(NavigationFacade);
    spyOnAllFunctions(navigationFacade);

    toastService = MockService(ToastService);
    spyOnAllFunctions(toastService);

    annotationsApi = MockService(AnnotationsApi, {
      linkedAnnotationGroupsPersistenceRequiresHandling$: new Subject<AnnotationGroupPersistenceData>(),
      linkedAnnotationGroupsDeletionRequiresHandling$: new Subject<AnnotationGroup>(),
      persistGroups: jest.fn(),
    });
    spyOnAllFunctions(annotationsApi);

    drawingCanvasSnackbarService = MockService(DrawingCanvasSnackbarService);
    spyOnAllFunctions(drawingCanvasSnackbarService);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    drawingCompareApi = MockService(DrawingCompareApi, {
      isAlignmentInProgress: signal(false),
    });
    spyOnAllFunctions(drawingCompareApi);

    graphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get takeoffInProgress$() {
        return of(null);
      },
    });

    translocoService = MockService(TranslocoService);
    spyOnAllFunctions(translocoService);

    drawingsApi = MockService(DrawingsApi, {
      scaleChangeRequested$: new Subject<({ changeScaleRequest: { scale: Scale, drawing: Drawing, scaleMultiplier: number } })>(),
      setScaleOnDrawing: jest.fn(),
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
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: NavigationFacade, useValue: navigationFacade },
        { provide: ToastService, useValue: toastService },
        { provide: DrawingCanvasSnackbarService, useValue: drawingCanvasSnackbarService },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: DrawingCompareApi, useValue: drawingCompareApi },
        { provide: SharedGraphicalTakeoffApi, useValue: graphicalTakeoffApi },
        { provide: TranslocoService, useValue: translocoService },
        { provide: DrawingsApi, useValue: drawingsApi },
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

  describe('linkedAnnotationGroupsPersistenceRequiresHandling$', () => {
    it('should persist the annotation groups', () => {
      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToCreate: [annotationGroup],
      };

      const linkedAnnotationGroupsPersistenceRequiresHandling$ =
        annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>;

      linkedAnnotationGroupsPersistenceRequiresHandling$.next(
        annotationGroupPersistenceData as AnnotationGroupPersistenceData
      );

      expect(annotationsApi.persistGroups).toHaveBeenCalledWith(annotationGroupPersistenceData);
    });
  });

  describe('linkedAnnotationGroupsDeletionRequiresHandling$', () => {
    it('should show warning message via toast', () => {
      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;

      const linkedAnnotationGroupsDeletionRequiresHandling$ =
        annotationsApi.linkedAnnotationGroupsDeletionRequiresHandling$ as Subject<AnnotationGroup>;

      linkedAnnotationGroupsDeletionRequiresHandling$.next(annotationGroup as AnnotationGroup);

      expect(toastService.warning).toHaveBeenCalled();
      expect(translocoService.translate).toHaveBeenCalledWith('cannotDeleteTakeoffToast');
    });
  });

  describe('onActivateDrawingCompareMode()', () => {
    it('should activate drawing compare mode, hide the nav sidebar, and show the loading spinner', () => {
      jest.spyOn(component, 'onToggleSpinner');

      component.onActivateDrawingCompareMode();

      expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(false);
      expect(component.onToggleSpinner).toHaveBeenCalledWith(true);
    });
  });

  describe('onDeactivateDrawingCompareMode()', () => {
    it('should always set drawing compare mode to false, reset the drawings to use, show the nav sidebar, and hide the loading spinner', () => {
      jest.spyOn(component, 'onToggleSpinner');

      component.onDeactivateDrawingCompareMode(null);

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

    describe('scaleChangeRequested$', () => {
      it('should call setScaleOnDrawing() method method from drawingsApi', () => {
        const scaleChangeRequestData = {
          changeScaleRequest: {
            scale: { id: 'scaleId', name: 'Scale 1' } as Scale,
            drawing: { id: 'drawingId', name: 'Drawing 1' } as Drawing,
            scaleMultiplier: 2,
          } as { scale: Scale; drawing: Drawing; scaleMultiplier: number },
        };

        const scaleChangeRequested$ = drawingsApi.scaleChangeRequested$ as Subject<{
          changeScaleRequest: { scale: Scale; drawing: Drawing; scaleMultiplier: number };
        }>;

        fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        scaleChangeRequested$.next(scaleChangeRequestData);

        expect(drawingsApi.setScaleOnDrawing).toHaveBeenCalledWith(
          scaleChangeRequestData.changeScaleRequest.scale,
          scaleChangeRequestData.changeScaleRequest.drawing,
          scaleChangeRequestData.changeScaleRequest.scaleMultiplier
        );
      });
    });
  });
});
