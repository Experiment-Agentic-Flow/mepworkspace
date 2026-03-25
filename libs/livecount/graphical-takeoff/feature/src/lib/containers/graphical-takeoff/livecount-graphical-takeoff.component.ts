import { Component, OnDestroy, Signal } from '@angular/core';
import { LiveCountMessageApi } from '@hcworkspace/livecount/message/api';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../livecount-graphical-flags';

@Component({
  selector: 'mep-lc-graphical-takeoff',
  templateUrl: './livecount-graphical-takeoff.component.html',
  styleUrls: ['./livecount-graphical-takeoff.component.scss'],
  standalone: false,
})
export class LiveCountGraphicalTakeoffComponent implements OnDestroy {
  readonly unsubscribe = new Subject<void>();
  readonly isDrawingCompareAlignmentInProgress = this.drawingCompareApi.isAlignmentInProgress;
  readonly newManualDrawingAlignmentEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_LC_2DCanvas_ManualDrawingAlignment);
  isSpinnerVisible: boolean;

  constructor(
    private annotationsApi: AnnotationsApi,
    private drawingCompareApi: DrawingCompareApi,
    private livecountMessageApi: LiveCountMessageApi,
    private navigationFacade: NavigationFacade,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((data) => {
        if (this.livecountMessageApi.disconnected()) {
          this.toastService.error(
            this.translocoService.translate('livecountGraphical.livecountDisconnectedTakeoffNotCommitted'),
            'toastError',
            4000
          );
          this.annotationsApi.reloadAnnotationGroups();
          return;
        }

        this.annotationsApi.persistGroups(data);
      });

    this.annotationsApi.linkedAnnotationGroupsDeletionRequiresHandling$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.toastService.warning(this.translocoService.translate('cannotDeleteTakeoffToast'));
      });
  }

  onActivateDrawingCompareMode(): void {
    this.onToggleSpinner(true);
    this.navigationFacade.setIsSidebarShown(false);
  }

  onDeactivateDrawingCompareMode(event: { success?: boolean; message: string }): void {
    this.navigationFacade.setIsSidebarShown(true);

    //If message is null then the user pressed cancel, so no error required
    if (event?.message) {
      event.success
        ? this.toastService.success(event.message, null, 5000)
        : this.toastService.error(event.message, null, 5000);
    }
    this.onToggleSpinner(false);
  }

  onToggleSpinner(value: boolean) {
    this.isSpinnerVisible = value;
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
