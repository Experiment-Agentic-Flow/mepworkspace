import { Injectable } from '@angular/core';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { StateService } from '@hcworkspace/shared/hvac/hvac-settings/feature';
import { combineLatest, filter, map, Observable } from 'rxjs';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { SharedUserSettingsDataAccessStateService } from './shared-user-settings-data-access-state.service';


@Injectable({
  providedIn: 'root',
})
export class HvacSettingsStateService extends StateService {
  defaultMeasurementUnit$: Observable<MeasurementSystem>;
  userSettings$: Observable<any>;

  constructor(
    private sharedUserSettingsDataAccessStateService: SharedUserSettingsDataAccessStateService,
    private sharedUserSettingsFacade: SharedUserSettingsFacade
  ) {
    super();

    this.userSettings$ = combineLatest([
      this.sharedUserSettingsFacade.userSettings$,
      this.sharedUserSettingsDataAccessStateService.defaultMeasurementUnit$,
      this.sharedUserSettingsFacade.IsUserSettingsLoaded$,
    ]).pipe(
      filter(([userSettings, defaultMeasurementUnit, isLoaded]) => isLoaded),
      map(([userSettings, defaultMeasurementUnit, isLoaded]) => {
        let settings: any;
        if (userSettings) {
          const measurementUnit: MeasurementSystem = userSettings.measurementUnit ?? defaultMeasurementUnit;

          settings = {
            measurementUnit: measurementUnit
          };

          return settings;
        }
      })
    )
  }
}
