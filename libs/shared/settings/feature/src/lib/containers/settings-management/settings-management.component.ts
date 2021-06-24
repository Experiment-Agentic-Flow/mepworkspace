import { Component, OnInit, OnDestroy } from '@angular/core';
import { UserSettings } from '@hcworkspace/data-models/estimate-models';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-settings-management',
  templateUrl: './settings-management.component.html',
  styleUrls: ['./settings-management.component.scss']
})
export class SettingsManagementComponent implements OnInit, OnDestroy {

  alive = true;
  defaultUserData = {
    value: {
      canvasSettings: {
        verticalLength: '',
        adderValue: 0,
        showOnCanvas: true
      }
    }
  }
  tabs = [
    { name: 'userSettings.userSettings',
      disabled: false,
      template: 'userSettings'
    },
    { name: 'userSettings.scales',
      disabled: false,
      template: 'scaleSettings'
    }
  ];

  userSettingsViewModel: UserSettings;

  constructor(private stateService: StateService) {}

  ngOnInit() {
    this.stateService.userAppData$.pipe(takeWhile(() => this.alive))
      .subscribe(applicationSettings => {
        if (applicationSettings) {
          this.userSettingsViewModel = applicationSettings.value ? applicationSettings : this.defaultUserData;
        }
      });
  }

  onUserSettingSaved(event) {
    this.stateService.saveUserAppSettings({ value: { canvasSettings: event.value.canvasSettings } });
  }

  ngOnDestroy(): void {
    this.alive = false;
  }

}
