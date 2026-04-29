import { Component, EventEmitter, Output, signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { LiveCountMessageApi } from '@hcworkspace/livecount/message/api';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationGroupPersistenceData, AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MainGraphicalTakeoffComponent } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { Subject } from 'rxjs';
import { LiveCountGraphicalTakeoffComponent } from './livecount-graphical-takeoff.component';

@Component({ selector: 'mep-drawing-compare-align-v2-container', template: '', standalone: false })
class DrawingCompareAlignV2ContainerStubComponent {
  @Output() deactivateDrawingCompare = new EventEmitter();
  @Output() toggleSpinner = new EventEmitter();
}
@Component({ selector: 'mep-drawing-compare-align-container', template: '', standalone: false })
class DrawingCompareAlignContainerStubComponent {
  @Output() deactivateDrawingCompare = new EventEmitter();
  @Output() toggleSpinner = new EventEmitter();
}

describe('LiveCountGraphicalTakeoffComponent', () => {
  let annotationsApi: AnnotationsApi;
  let canvasManager: CanvasManager;
  let drawingCompareApi: DrawingCompareApi;
  let featureFlagsApi: FeatureFlagsApi;
  let livecountMessageApi: LiveCountMessageApi;
  let navigationFacade: NavigationFacade;
  let toastService: MepToastService;
  let translocoService: TranslocoService;

  let component: LiveCountGraphicalTakeoffComponent;
  let fixture: ComponentFixture<LiveCountGraphicalTakeoffComponent>;

  beforeEach(async () => {
    navigationFacade = MockService(NavigationFacade);
    spyOnAllFunctions(navigationFacade);

    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    annotationsApi = MockService(AnnotationsApi, {
      linkedAnnotationGroupsPersistenceRequiresHandling$: new Subject<AnnotationGroupPersistenceData>(),
      linkedAnnotationGroupsDeletionRequiresHandling$: new Subject<AnnotationGroup>(),
      persistGroups: jest.fn(),
      reloadAnnotationGroups: jest.fn(),
    });

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    drawingCompareApi = MockService(DrawingCompareApi, {
      isAlignmentInProgress: signal(false),
    });
    spyOnAllFunctions(drawingCompareApi);

    featureFlagsApi = MockService(FeatureFlagsApi, { getFlagStatus: () => signal(false) });
    spyOnAllFunctions(featureFlagsApi);

    translocoService = MockService(TranslocoService);
    spyOnAllFunctions(translocoService);

    livecountMessageApi = MockService(LiveCountMessageApi, {
      disconnected: signal(false),
    });

    await TestBed.configureTestingModule({
      declarations: [
        LiveCountGraphicalTakeoffComponent,
        MockComponent(MainGraphicalTakeoffComponent),
        DrawingCompareAlignV2ContainerStubComponent,
        DrawingCompareAlignContainerStubComponent,
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: DrawingCompareApi, useValue: drawingCompareApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: LiveCountMessageApi, useValue: livecountMessageApi },
        { provide: MepToastService, useValue: toastService },
        { provide: NavigationFacade, useValue: navigationFacade },
        { provide: TranslocoService, useValue: translocoService },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(LiveCountGraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  beforeEach(() => {
    createComponent();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('linkedAnnotationGroupsPersistenceRequiresHandling$', () => {
    it('if not disconnected from LC Message, should persist the annotation groups', () => {
      jest.spyOn(livecountMessageApi, 'disconnected').mockImplementation(signal(false));
      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToSave: [annotationGroup],
      } as AnnotationGroupPersistenceData;

      const linkedAnnotationGroupsPersistenceRequiresHandling$ =
        annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>;

      linkedAnnotationGroupsPersistenceRequiresHandling$.next(annotationGroupPersistenceData);

      expect(annotationsApi.persistGroups).toHaveBeenCalledWith(annotationGroupPersistenceData);
      expect(annotationsApi.reloadAnnotationGroups).not.toHaveBeenCalled();
      expect(toastService.error).not.toHaveBeenCalled();
    });

    it('if disconnected from LC Message, should show red toaster and not save', () => {
      jest.spyOn(livecountMessageApi, 'disconnected').mockImplementation(signal(true));
      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToSave: [annotationGroup],
      } as AnnotationGroupPersistenceData;

      const linkedAnnotationGroupsPersistenceRequiresHandling$ =
        annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>;

      linkedAnnotationGroupsPersistenceRequiresHandling$.next(annotationGroupPersistenceData);

      expect(annotationsApi.persistGroups).not.toHaveBeenCalled();
      expect(annotationsApi.reloadAnnotationGroups).toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalled();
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

  describe('drawing compare container rendering', () => {
    it('should not render either drawing compare container when alignment is not in progress', () => {
      (drawingCompareApi as any).isAlignmentInProgress = signal(false);
      createComponent();
      expect(fixture.debugElement.query(By.css('mep-drawing-compare-align-v2-container'))).toBeNull();
      expect(fixture.debugElement.query(By.css('mep-drawing-compare-align-container'))).toBeNull();
    });

    it('should render mep-drawing-compare-align-v2-container when alignment is in progress and the feature flag is enabled', () => {
      (drawingCompareApi as any).isAlignmentInProgress = signal(true);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      createComponent();
      expect(fixture.debugElement.query(By.css('mep-drawing-compare-align-v2-container'))).not.toBeNull();
      expect(fixture.debugElement.query(By.css('mep-drawing-compare-align-container'))).toBeNull();
    });

    it('should render mep-drawing-compare-align-container when alignment is in progress and the feature flag is disabled', () => {
      (drawingCompareApi as any).isAlignmentInProgress = signal(true);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));
      createComponent();
      expect(fixture.debugElement.query(By.css('mep-drawing-compare-align-v2-container'))).toBeNull();
      expect(fixture.debugElement.query(By.css('mep-drawing-compare-align-container'))).not.toBeNull();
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
});
