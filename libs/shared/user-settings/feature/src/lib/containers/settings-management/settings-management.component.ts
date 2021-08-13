import { Component, OnInit, OnDestroy } from '@angular/core';
import { CanvasSettings, PolarSettings } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/user-settings/data-access';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-settings-management',
  templateUrl: './settings-management.component.html',
  styleUrls: ['./settings-management.component.scss']
})
export class SettingsManagementComponent implements OnInit, OnDestroy {

  alive = true;
  tabs = [
    {
      name: 'canvasSettings.userSettings',
      disabled: false,
      template: 'canvasSettings'
    },
  ];

  canvasSettings$: Observable<CanvasSettings>;
  polarSettings$: Observable<PolarSettings>;
  canvasSettingsData: CanvasSettings;
  polarSettingsData: PolarSettings;
  enableNewScalesFeature$: Observable<boolean>;
  popupVisible: boolean;
  enableAddersElevationFeature$: Observable<boolean>;
  enableSettingsFeature$: Observable<boolean>;
  constructor(
    private sharedUserSettingsFacade: SharedUserSettingsFacade,
    private stateService: StateService
  ) {
    this.canvasSettings$ = this.sharedUserSettingsFacade.canvasSettings$;
    this.polarSettings$ = this.sharedUserSettingsFacade.polarSettings$;
    this.enableNewScalesFeature$ = this.stateService.enableNewScalesFeature$;
    this.enableAddersElevationFeature$ = this.stateService.enableAddersElevationFeature$;
  }

  ngOnInit() {
    this.canvasSettings$.pipe(takeWhile(() => this.alive)).subscribe(canvasSettings => {
      this.canvasSettingsData = canvasSettings;
    });
    this.polarSettings$.pipe(takeWhile(() => this.alive)).subscribe(polarSettings => {
      this.polarSettingsData = polarSettings;
    });

    this.enableNewScalesFeature$.pipe(takeWhile(() => this.alive)).subscribe(enableScalesFeature => {
      if (enableScalesFeature) {
        this.tabs.push({
          name: 'scales',
          disabled: false,
          template: 'scalesList'
        });
      }
    });
  }

  onCanvasSettingsChanged(event) {
    this.canvasSettingsData = event.value?.canvasSettings;
    this.saveSettings();
  }

  onPolarSettingsChanged(event) {
    this.polarSettingsData = event.value?.polarSettings
    this.saveSettings();
  }

  saveSettings() {
    const objectToSave = {
      canvasSettings: {
        ...this.canvasSettingsData,
        polarSettings: { ...this.polarSettingsData }
      }
    }
    this.sharedUserSettingsFacade.saveUserSettings(objectToSave);
  }

  ngOnDestroy(): void {
    this.alive = false;
  }

}
