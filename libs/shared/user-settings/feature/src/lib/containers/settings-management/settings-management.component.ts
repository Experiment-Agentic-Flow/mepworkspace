import { Component, OnInit, OnDestroy } from '@angular/core';
import { CanvasSettings, PolarSettings } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/user-settings/data-access';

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
    {
      name: 'scales',
      disabled: false,
      template: 'scalesList'
    }
  ];

  canvasSettings$: Observable<CanvasSettings>;
  polarSettings$: Observable<PolarSettings>;
  canvasSettingsData: CanvasSettings;
  polarSettingsData: PolarSettings;
  popupVisible: boolean;

  constructor(private sharedUserSettingsFacade: SharedUserSettingsFacade) {
    this.canvasSettings$ = this.sharedUserSettingsFacade.canvasSettings$;
    this.polarSettings$ = this.sharedUserSettingsFacade.polarSettings$;
  }

  ngOnInit() {
    this.canvasSettings$.pipe(takeWhile(() => this.alive)).subscribe(canvasSettings => {
      this.canvasSettingsData = canvasSettings;
    });
    this.polarSettings$.pipe(takeWhile(() => this.alive)).subscribe(polarSettings => {
      this.polarSettingsData = polarSettings;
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
