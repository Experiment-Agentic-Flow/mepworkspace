import { Component, computed, effect, linkedSignal } from '@angular/core';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-link-takeoff',
  templateUrl: './link-takeoff.component.html',
  styleUrls: ['./link-takeoff.component.scss'],
  standalone: false,
})
export class LinkTakeoffComponent {
  private IS_LINK_TO_ESTIMATE_STEP_KEY = 'isLinkToEstimatingStep';

  readonly takeoffInProgress = this.sharedGraphicalTakeoffApi.takeoffInProgress;

  isLinkedToEstimatingStepSetting = linkedSignal(
    () => this.userSettingsApi.userSettings()?.[this.IS_LINK_TO_ESTIMATE_STEP_KEY]
  );
  readonly snackbarConfig = computed(() => {
    const takeoffInProgress = this.takeoffInProgress();

    return takeoffInProgress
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
      if (!takeoffInProgress) {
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
