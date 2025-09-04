import { Component, effect, linkedSignal } from '@angular/core';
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

  isLinkedToEstimatingStep = linkedSignal(
    () => this.userSettingsApi.userSettings()?.[this.IS_LINK_TO_ESTIMATE_STEP_KEY]
  );

  constructor(
    private canvasManager: CanvasManager,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private userSettingsApi: UserSettingsApi
  ) {
    effect(() => {
      const takeoffInProgress = this.takeoffInProgress();
      if (!takeoffInProgress) {
        return;
      }

      if (
        this.isLinkedToEstimatingStep() !== undefined &&
        this.isLinkedToEstimatingStep() !== takeoffInProgress.isLinkToEstimatingStep
      ) {
        this.setIsLinkToEstimatingStep(this.isLinkedToEstimatingStep());
      }
    });
  }

  cancel() {
    this.canvasManager.cancelRun(false);
  }

  setIsLinkToEstimatingStep(value: boolean) {
    const takeoffInProgress = { ...this.sharedGraphicalTakeoffApi.takeoffInProgress() };
    takeoffInProgress.isLinkToEstimatingStep = value;

    this.isLinkedToEstimatingStep.set(value);
    this.userSettingsApi.updateUserSettings(this.IS_LINK_TO_ESTIMATE_STEP_KEY, value);

    this.canvasManager.cancelRun(true);

    this.sharedGraphicalTakeoffApi.startTakeoff(takeoffInProgress);
  }
}
