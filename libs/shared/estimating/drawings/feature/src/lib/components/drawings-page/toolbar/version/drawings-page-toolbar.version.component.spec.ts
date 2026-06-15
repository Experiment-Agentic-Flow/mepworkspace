import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade, VersionDrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import {
  Drawing,
  VersionDrawingRequest,
  VersionDrawingRequestStatus,
} from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoPipe, TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { Subject } from 'rxjs';
import { VersionDrawingsFailuresDialogComponent } from '../../../version-drawings-failures-dialog/version-drawings-failures-dialog.component';
import { VersionDrawingsLinkComponent } from '../../../version-drawings-link/version-drawings-link.component';
import { VersionDrawingsProgressDialogComponent } from '../../../version-drawings-progress-dialog/version-drawings-progress-dialog.component';
import { VersionDrawingsComponent } from '../../../version-drawings/version-drawings.component';
import { DrawingsPageToolbarVersionComponent } from './drawings-page-toolbar.version.component';

describe('DrawingsPageToolbarVersionComponent', () => {
  let component: DrawingsPageToolbarVersionComponent;
  let fixture: ComponentFixture<DrawingsPageToolbarVersionComponent>;
  let drawingsFacade: DrawingsFacade;
  let versionDrawingsFacade: VersionDrawingsFacade;
  let requestsInProgress$: Subject<VersionDrawingRequest[]>;

  function createRequest(status: VersionDrawingRequestStatus): VersionDrawingRequest {
    return {
      correlationId: 'correlation-1',
      originalDrawingId: 'original-1',
      originalDrawingName: 'Original',
      revisedDrawingId: 'revised-1',
      transformMatrix: null,
      estimateId: 'estimate-1',
      status,
    } as VersionDrawingRequest;
  }

  beforeEach(async () => {
    jest.resetAllMocks();
    requestsInProgress$ = new Subject<VersionDrawingRequest[]>();
    drawingsFacade = MockService(DrawingsFacade, {
      allActiveDrawings: signal([{ id: 'digital-1', pngPath: 'drawing.png' }, { id: 'no-drawing-1' }] as Drawing[]),
      selectedDigitalDrawings: signal([] as Drawing[]),
      refreshDrawings: jest.fn(),
    });
    versionDrawingsFacade = MockService(VersionDrawingsFacade, {
      requestsInProgress$,
      createVersionDrawingHub: jest.fn(),
      disconnectVersionDrawingHub: jest.fn(),
      orchestrateCopyAnnotations: jest.fn(),
      orchestrateCopyAnnotationsToNewDrawingsCompleted: jest.fn(),
      orchestrateCopyAnnotationsToNewDrawingsCancelled: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        DrawingsPageToolbarVersionComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: VersionDrawingsFacade, useValue: versionDrawingsFacade },
        { provide: EstimatesApi, useValue: MockService(EstimatesApi, { selectedEstimateId: signal('estimate-1') }) },
        {
          provide: FeatureFlagsApi,
          useValue: MockService(FeatureFlagsApi, { getFlagStatus: jest.fn().mockReturnValue(signal(false)) }),
        },
      ],
    })
      .overrideComponent(DrawingsPageToolbarVersionComponent, {
        set: {
          imports: [
            MockModule(DxPopupModule),
            IconButtonComponent,
            MockModule(SharedUserInterfaceMepSnackbarModule),
            TranslocoPipe,
            MockComponent(VersionDrawingsComponent),
            MockComponent(VersionDrawingsFailuresDialogComponent),
            MockComponent(VersionDrawingsLinkComponent),
            MockComponent(VersionDrawingsProgressDialogComponent),
          ],
        },
      })
      .compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingsPageToolbarVersionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create the version drawing hub when the component initializes', () => {
    createComponent();

    expect(versionDrawingsFacade.createVersionDrawingHub).toHaveBeenCalledWith('estimate-1');
  });

  it('should disconnect the version drawing hub when the component is destroyed', () => {
    createComponent();

    fixture.destroy();

    expect(versionDrawingsFacade.disconnectVersionDrawingHub).toHaveBeenCalledWith('estimate-1');
  });

  it('should only include digital drawings when computing the drawings list', () => {
    const subject = createComponent();

    expect(subject.drawings()).toEqual([expect.objectContaining({ id: 'digital-1' })]);
  });

  it('should open the link modal with the selected drawings when continuing from the version modal', () => {
    const subject = createComponent();
    const drawings = [{ id: 'digital-1' }] as Drawing[];

    subject.continueToVersionDrawingsLinkModal(drawings);

    expect(subject.selectedDrawingsForLinking()).toEqual(drawings);
    expect(subject.popupVisible()).toBe('link');
  });

  it('should show the progress dialog when annotation copying starts', () => {
    const subject = createComponent();

    subject.onCopyAnnotationsToNewVersions(3);

    expect(subject.popupVisible()).toBe('progress');
    expect(subject.cancellingInProgress).toBe(false);
    expect(subject.progressText()).toContain('progressDialogText');
  });

  it('should update the progress text when requests are still in progress', () => {
    const subject = createComponent();

    requestsInProgress$.next([createRequest(VersionDrawingRequestStatus.CompletedSuccessfully), createRequest(null)]);

    expect(subject.progressText()).toContain('progressDialogText');
  });

  it('should show the cancel text when requests are in progress while cancelling', () => {
    const subject = createComponent();
    subject.cancellingInProgress = true;

    requestsInProgress$.next([createRequest(null)]);

    expect(subject.progressText()).toContain('cancelDialogText');
  });

  it('should show the success snackbar and refresh drawings when all requests complete successfully', () => {
    const subject = createComponent();

    requestsInProgress$.next([createRequest(VersionDrawingRequestStatus.CompletedSuccessfully)]);

    expect(subject.snackbarConfig()).toEqual(expect.objectContaining({ id: 'drawingVersioningSuccess' }));
    expect(drawingsFacade.refreshDrawings).toHaveBeenCalledWith('estimate-1');
    expect(versionDrawingsFacade.orchestrateCopyAnnotationsToNewDrawingsCompleted).toHaveBeenCalled();
  });

  it('should show the failures dialog when some requests fail', () => {
    const subject = createComponent();

    requestsInProgress$.next([
      createRequest(VersionDrawingRequestStatus.CompletedSuccessfully),
      createRequest(VersionDrawingRequestStatus.Failed),
    ]);

    expect(subject.popupVisible()).toBe('failures');
    expect(subject.drawingVersioningResults.totalSuccesses).toBe(1);
    expect(subject.drawingVersioningResults.totalFailures).toBe(1);
    expect(subject.drawingVersioningResults.failures).toHaveLength(1);
  });

  it('should retry the failed versions when retry is clicked', () => {
    const subject = createComponent();
    requestsInProgress$.next([createRequest(VersionDrawingRequestStatus.Failed)]);

    subject.onRetryFailedVersions();

    expect(versionDrawingsFacade.orchestrateCopyAnnotations).toHaveBeenCalledWith([
      expect.objectContaining({
        originalDrawingId: 'original-1',
        revisedDrawingId: 'revised-1',
        estimateId: 'estimate-1',
        status: null,
        useServiceEndpoint: false,
      }),
    ]);
    expect(subject.popupVisible()).toBe('progress');
  });

  it('should cancel the pending requests when cancelling drawing versioning', () => {
    const subject = createComponent();

    subject.onCancelDrawingVersioning();
    requestsInProgress$.next([createRequest(null)]);

    expect(subject.cancellingInProgress).toBe(true);
    expect(versionDrawingsFacade.orchestrateCopyAnnotationsToNewDrawingsCancelled).toHaveBeenCalledWith(
      ['correlation-1'],
      'estimate-1'
    );
  });

  it('should not call the server when cancelling with no pending requests', () => {
    const subject = createComponent();

    subject.onCancelDrawingVersioning();
    requestsInProgress$.next([createRequest(VersionDrawingRequestStatus.CompletedSuccessfully)]);

    expect(versionDrawingsFacade.orchestrateCopyAnnotationsToNewDrawingsCancelled).not.toHaveBeenCalled();
  });
});
