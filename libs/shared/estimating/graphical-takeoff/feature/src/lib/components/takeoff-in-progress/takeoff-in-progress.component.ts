import { Component, computed, effect, linkedSignal, ChangeDetectionStrategy } from '@angular/core';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { LinkToEstimatingComponent } from '../link-to-estimating/link-to-estimating.component';

export const isLinkToEstimatingStep_settingsKey = 'isLinkToEstimatingStep';

@Component({
  selector: 'mep-takeoff-in-progress',
  imports: [TranslocoDirective, LinkToEstimatingComponent, SharedUserInterfaceMepSnackbarModule],
  templateUrl: './takeoff-in-progress.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./takeoff-in-progress.component.scss'],
})
export class TakeoffInProgressComponent {
  readonly takeoffInProgress = this.sharedGraphicalTakeoffApi.takeoffInProgress;

  readonly isLinkedToEstimatingStepSetting = this.userSettingsApi.linkedSetting<boolean>(
    isLinkToEstimatingStep_settingsKey,
    undefined
  );

  constructor(
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private readonly userSettingsApi: UserSettingsApi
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

    this.sharedGraphicalTakeoffApi.cancelRun(true);
    this.sharedGraphicalTakeoffApi.startTakeoff(takeoffInProgress);
  }
}
