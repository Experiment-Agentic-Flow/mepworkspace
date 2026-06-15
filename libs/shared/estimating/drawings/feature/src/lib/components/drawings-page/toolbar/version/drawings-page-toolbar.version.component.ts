import { ChangeDetectionStrategy, Component, computed, effect, inject, OnDestroy, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DrawingsFacade, VersionDrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import {
  Drawing,
  DrawingVersioningResults,
  VersionDrawingRequest,
  VersionDrawingRequestStatus,
} from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { SharedUserInterfaceMepSnackbarModule, SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { Guid } from 'guid-typescript';
import { Subject, takeUntil } from 'rxjs';
import { FeatureFlags } from '../../../../../../../drawings-flags';
import { VersionDrawingsFailuresDialogComponent } from '../../../version-drawings-failures-dialog/version-drawings-failures-dialog.component';
import { VersionDrawingsLinkComponent } from '../../../version-drawings-link/version-drawings-link.component';
import { VersionDrawingsProgressDialogComponent } from '../../../version-drawings-progress-dialog/version-drawings-progress-dialog.component';
import { VersionDrawingsComponent } from '../../../version-drawings/version-drawings.component';

@Component({
  selector: 'mep-drawings-page-toolbar-version',
  imports: [
    DxPopupModule,
    IconButtonComponent,
    SharedUserInterfaceMepSnackbarModule,
    TranslocoPipe,
    VersionDrawingsComponent,
    VersionDrawingsFailuresDialogComponent,
    VersionDrawingsLinkComponent,
    VersionDrawingsProgressDialogComponent,
  ],
  template: `
    <mep-icon-button
      (click)="popupVisible.set('version')"
      dataTestId="versionDrawingsMenuButton"
      dataProductId="versionDrawingsGridToolbarButton"
      [icon]="{ svgSrc: 'assets/estimation/images/version-drawings.svg' }"
      [tooltip]="{ text: 'drawingsFeature.newDrawingList.versionDrawings' | transloco }"
    />

    @switch (popupVisible()) {
      @case ('version') {
        <dx-popup
          id="versionDrawingsModalId"
          [visible]="true"
          height="80%"
          minHeight="600px"
          width="40%"
          minWidth="800px"
          [dragEnabled]="false"
          [showCloseButton]="false"
          [hideOnOutsideClick]="false"
          [showTitle]="true"
          [title]="'drawingsFeature.batchDrawingVersioning.versionDrawings' | transloco"
          [wrapperAttr]="{ class: 'version-drawings-modal' }"
          (onHiding)="popupVisible.set(undefined)"
        >
          <mep-version-drawings
            [drawings]="drawings()"
            [initiallySelectedDrawings]="initiallySelectedDrawings()"
            (close)="popupVisible.set(undefined)"
            (continueToLink)="continueToVersionDrawingsLinkModal($event)"
          />
        </dx-popup>
      }
      @case ('link') {
        <dx-popup
          id="versionDrawingsLinkModalId"
          [visible]="true"
          width="calc(100% - 32px)"
          maxWidth="1600px"
          height="80%"
          width="80%"
          minWidth="1000px"
          [dragEnabled]="false"
          [showCloseButton]="false"
          [hideOnOutsideClick]="false"
          [showTitle]="true"
          [title]="'drawingsFeature.batchDrawingVersioning.versionDrawings' | transloco"
          [wrapperAttr]="{ class: 'drawing-versions-link-dialog' }"
          (onHiding)="popupVisible.set(undefined)"
        >
          <mep-version-drawings-link
            [selectedDrawings]="selectedDrawingsForLinking()"
            (close)="popupVisible.set(undefined)"
            (copyingAnnotations)="onCopyAnnotationsToNewVersions($event)"
          />
        </dx-popup>
      }
      @case ('progress') {
        <mep-version-drawings-progress-dialog
          [isVisible]="true"
          [disableCancelButton]="cancellingInProgress"
          (cancelClicked)="onCancelDrawingVersioning()"
          [progressText]="progressText()"
        />
      }
      @case ('failures') {
        <mep-version-drawings-failures-dialog
          [isVisible]="true"
          (closeClicked)="popupVisible.set(undefined)"
          (retryClicked)="onRetryFailedVersions()"
          [drawingVersioningResults]="drawingVersioningResults"
        />
      }
    }

    @if (snackbarConfig(); as config) {
      <mep-snackbar [config]="config" (snackbarClose)="snackbarConfig.set(undefined)" />
    }
  `,
  styleUrl: './drawings-page-toolbar.version.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingsPageToolbarVersionComponent implements OnDestroy {
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly drawingsFacade = inject(DrawingsFacade);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly translocoService = inject(TranslocoService);
  private readonly versionDrawingsFacade = inject(VersionDrawingsFacade);

  readonly popupVisible = signal<'version' | 'link' | 'progress' | 'failures' | undefined>(undefined);

  readonly drawings = computed(() => {
    return this.drawingsFacade.allActiveDrawings().filter((drawing) => drawing.imagePath || drawing.pngPath);
  });

  readonly initiallySelectedDrawings = this.drawingsFacade.selectedDigitalDrawings;

  readonly selectedDrawingsForLinking = signal<Drawing[]>([]);

  readonly featureDrawingCompareServiceChange = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DrawingCompareServiceChange
  );

  readonly snackbarConfig = signal<SnackbarConfig | undefined>(undefined);
  readonly progressText = signal('');
  cancellingInProgress = false;
  drawingVersioningResults: DrawingVersioningResults;
  cancelStarted$ = new Subject<void>();

  constructor() {
    effect(() => {}, {});
    this.versionDrawingsFacade.createVersionDrawingHub(this.estimatesApi.selectedEstimateId());

    this.versionDrawingsFacade.requestsInProgress$.pipe(takeUntilDestroyed()).subscribe((requestsInProgress) => {
      if (requestsInProgress.filter((r) => r.status === null).length === 0) {
        this.popupVisible.set(undefined);
        if (requestsInProgress.length > 0) {
          this.showDrawingVersioningResults(requestsInProgress);
        }
      } else {
        const requestsCompleted = requestsInProgress.filter(
          (r) =>
            r.status === VersionDrawingRequestStatus.CompletedSuccessfully ||
            r.status === VersionDrawingRequestStatus.Failed
        ).length;
        const totalRequests = requestsInProgress.length;
        //If cancelling is in progress, don't update the requestsCompleted progress text
        //Just the cancelling text with the requestsCompleted at the time the cancel was started
        if (!this.cancellingInProgress) {
          this.progressText.set(
            this.translocoService.translate('drawingsFeature.batchDrawingVersioning.progressDialogText', {
              requestsCompleted,
              totalRequests,
            })
          );
        } else {
          this.progressText.set(
            this.translocoService.translate('drawingsFeature.batchDrawingVersioning.cancelDialogText', {
              requestsCompleted,
              totalRequests,
            })
          );
        }
      }
    });
  }

  ngOnDestroy() {
    this.versionDrawingsFacade.disconnectVersionDrawingHub(this.estimatesApi.selectedEstimateId());
  }

  continueToVersionDrawingsLinkModal(drawings: Drawing[]) {
    this.selectedDrawingsForLinking.set(drawings);
    this.popupVisible.set('link');
  }

  onCopyAnnotationsToNewVersions(totalRequests) {
    this.snackbarConfig.set(undefined);
    this.progressText.set(
      this.translocoService.translate('drawingsFeature.batchDrawingVersioning.progressDialogText', {
        requestsCompleted: 0,
        totalRequests: totalRequests,
      })
    );
    this.cancellingInProgress = false;
    this.popupVisible.set('progress');
  }

  showDrawingVersioningResults(results: VersionDrawingRequest[]) {
    this.drawingVersioningResults = {
      totalSuccesses: results.filter((r) => r.status === VersionDrawingRequestStatus.CompletedSuccessfully).length,
      totalFailures: results.filter(
        (r) => r.status === VersionDrawingRequestStatus.Failed || r.status === VersionDrawingRequestStatus.Cancelled
      ).length,
      failures: [],
    };
    results.forEach((result) => {
      if (result.status !== VersionDrawingRequestStatus.CompletedSuccessfully) {
        this.drawingVersioningResults.failures.push({
          correlationId: result.correlationId,
          originalDrawingId: result.originalDrawingId,
          originalDrawingName: result.originalDrawingName,
          revisedDrawingId: result.revisedDrawingId,
          estimateId: result.estimateId,
        });
      }
    });

    if (results.length > 0) {
      if (this.drawingVersioningResults.totalSuccesses === results.length) {
        this.snackbarConfig.set({
          id: 'drawingVersioningSuccess',
          content: this.translocoService.translate('drawingsFeature.batchDrawingVersioning.drawingVersioningSuccess', {
            totalDrawings: this.drawingVersioningResults.totalSuccesses,
          }),
          type: 'snack-success',
          icon: '',
          showCloseBtn: true,
        });
      } else {
        this.popupVisible.set('failures');
      }
      //reload the drawings
      this.drawingsFacade.refreshDrawings(this.estimatesApi.selectedEstimateId());
      //will need to be moved to only clear down the requests on success when retry functionality is implemented
      this.versionDrawingsFacade.orchestrateCopyAnnotationsToNewDrawingsCompleted();
    }
  }

  onRetryFailedVersions() {
    const versionDrawingRequests: VersionDrawingRequest[] = this.drawingVersioningResults.failures.map((result) => {
      return {
        correlationId: Guid.create().toString(),
        originalDrawingId: result.originalDrawingId,
        originalDrawingName: result.originalDrawingName,
        revisedDrawingId: result.revisedDrawingId,
        transformMatrix: null,
        estimateId: result.estimateId,
        status: null,
        useServiceEndpoint: this.featureDrawingCompareServiceChange(),
      };
    });

    this.versionDrawingsFacade.orchestrateCopyAnnotations(versionDrawingRequests);

    this.snackbarConfig.set(undefined);
    this.progressText.set(
      this.translocoService.translate('drawingsFeature.batchDrawingVersioning.progressDialogText', {
        requestsCompleted: 0,
        totalRequests: versionDrawingRequests.length,
      })
    );
    this.cancellingInProgress = false;
    this.popupVisible.set('progress');
  }

  onCancelDrawingVersioning() {
    this.versionDrawingsFacade.requestsInProgress$
      .pipe(takeUntil(this.cancelStarted$))
      .subscribe((requestsInProgress) => {
        const requestsCompleted = requestsInProgress.filter((r) => r.status !== null).length;
        const totalRequests = requestsInProgress.length;

        const correlationIds = [];
        requestsInProgress.forEach((request) => {
          if (request.status === null) {
            correlationIds.push(request.correlationId);
          }
        });

        this.progressText.set(
          this.translocoService.translate('drawingsFeature.batchDrawingVersioning.cancelDialogText', {
            requestsCompleted,
            totalRequests,
          })
        );
        this.cancellingInProgress = true;

        //Only call the server if there are items to cancel
        if (correlationIds.length > 0) {
          this.versionDrawingsFacade.orchestrateCopyAnnotationsToNewDrawingsCancelled(
            correlationIds,
            this.estimatesApi.selectedEstimateId()
          );
        }

        //Close the subscription only after the requests are in state, this is to stop errors when clicking cancel straight after starting versioning and the requests were not yet in state
        if (requestsInProgress.length > 0) {
          this.cancelStarted$.next();
        }
      });
  }
}
