import { Component, effect } from '@angular/core';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';

@Component({
  selector: 'mep-link-takeoff',
  templateUrl: './link-takeoff.component.html',
  styleUrls: ['./link-takeoff.component.scss'],
  standalone: false,
})
export class LinkTakeoffComponent {
  private IS_LINK_TO_ESTIMATE_STEP_KEY = 'isLinkToEstimatingStep';

  readonly takeoffInProgress = this.sharedGraphicalTakeoffApi.takeoffInProgress;

  // create a local clone of user settings to avoid waiting for saving user settings on server
  // when call setIsLinkToEstimatingStep function
  // also, when call setIsLinkToEstimatingStep function the takeoffInProgress effect is trigger but
  // with old value of user settings - call to server to update user settings is not done yet
  userSettings: Record<string, any> | undefined = undefined;

  constructor(
    private canvasManager: CanvasManager,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private userSettingsApi: UserSettingsApi
  ) {
    effect(() => {
      this.userSettings = { ...this.userSettingsApi.userSettings() };
    });

    effect(() => {
      const takeoffInProgress = this.takeoffInProgress();
      if (!takeoffInProgress) {
        return;
      }

      const isLinkedToEstimatingStep = this.userSettings?.[this.IS_LINK_TO_ESTIMATE_STEP_KEY];

      if (
        isLinkedToEstimatingStep !== undefined &&
        isLinkedToEstimatingStep !== takeoffInProgress.isLinkToEstimatingStep
      ) {
        this.setIsLinkToEstimatingStep(isLinkedToEstimatingStep);
      }
    });
  }

  cancel() {
    this.canvasManager.cancelRun(false);
  }

  setIsLinkToEstimatingStep(value: boolean) {
    const takeoffInProgress = { ...this.sharedGraphicalTakeoffApi.takeoffInProgress() };
    takeoffInProgress.isLinkToEstimatingStep = value;

    this.userSettings[this.IS_LINK_TO_ESTIMATE_STEP_KEY] = value;
    this.userSettingsApi.updateUserSettings(this.IS_LINK_TO_ESTIMATE_STEP_KEY, value);

    this.canvasManager.cancelRun(true);

    this.sharedGraphicalTakeoffApi.startTakeoff(takeoffInProgress);
  }
}
