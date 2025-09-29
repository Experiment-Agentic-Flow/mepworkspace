import { Component, computed, effect, linkedSignal } from '@angular/core';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { LinkToEstimatingComponent } from '../link-to-estimating/link-to-estimating.component';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';

@Component({
  selector: 'mep-takeoff-in-progress',
  imports: [TranslocoDirective, LinkToEstimatingComponent, SharedUserInterfaceMepSnackbarModule],
  templateUrl: './takeoff-in-progress.component.html',
  styleUrls: ['./takeoff-in-progress.component.scss'],
})
export class TakeoffInProgressComponent {
  private IS_LINK_TO_ESTIMATE_STEP_KEY = 'isLinkToEstimatingStep';

  readonly takeoffInProgress = this.sharedGraphicalTakeoffApi.takeoffInProgress;

  isLinkedToEstimatingStepSetting = linkedSignal(
    () => this.userSettingsApi.userSettings()?.[this.IS_LINK_TO_ESTIMATE_STEP_KEY]
  );
  readonly snackbarConfig = computed(() => {
    const takeoffInProgress = this.takeoffInProgress();

    return takeoffInProgress && !this.sharedGraphicalTakeoffApi.isMultiPageRunInProgress()
      ? {
          id: 'takeoffInProgressSnackbar',
          content: this.translocoService.translate(
            takeoffInProgress.isLinkToEstimatingStep
              ? 'sharedAnnotations.linkTakeoff.linkToEstimatingToast'
              : 'sharedAnnotations.linkTakeoff.drawNewAnnotationAndCommit'
          ),
          type: 'snack-info' as const,
          cancelBtnText: this.translocoService.translate('sharedAnnotations.linkTakeoff.cancel'),
        }
      : undefined;
  });

  constructor(
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private userSettingsApi: UserSettingsApi,
    private translocoService: TranslocoService
  ) {
    effect(() => {
      const takeoffInProgress = this.takeoffInProgress();
      if (!takeoffInProgress || !takeoffInProgress.canDraw) {
        return;
      }

      if (
        this.isLinkedToEstimatingStepSetting() !== undefined &&
        this.isLinkedToEstimatingStepSetting() !== takeoffInProgress.isLinkToEstimatingStep
      ) {
        this.setIsLinkToEstimatingStep(this.isLinkedToEstimatingStepSetting());
      }
    });
  }

  setIsLinkToEstimatingStep(value: boolean) {
    const takeoffInProgress = { ...this.sharedGraphicalTakeoffApi.takeoffInProgress() };
    takeoffInProgress.isLinkToEstimatingStep = value;

    this.isLinkedToEstimatingStepSetting.set(value);
    this.userSettingsApi.updateUserSettings(this.IS_LINK_TO_ESTIMATE_STEP_KEY, value);

    this.sharedGraphicalTakeoffApi.cancelRun(true);

    this.sharedGraphicalTakeoffApi.startTakeoff(takeoffInProgress);
  }

  cancelRun() {
    this.sharedGraphicalTakeoffApi.cancelRun(false);
  }
}
