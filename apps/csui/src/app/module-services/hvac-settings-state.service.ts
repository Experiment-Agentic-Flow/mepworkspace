import { Injectable } from '@angular/core';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { StateService } from '@hcworkspace/shared/hvac/hvac-settings/feature';
import { combineLatest, Observable } from 'rxjs';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { Discriminator, MeasurementUnits, Region } from '@hcworkspace/shared/application-settings/model';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { filter, map, tap } from 'rxjs/operators';


@Injectable({
  providedIn: 'root',
})
export class HvacSettingsStateService extends StateService {
  region$: Observable<Region>;
  defaultMeasurementUnit: string;
  userSettings$: Observable<any>;

  constructor(
    private sharedUserSettingsFacade: SharedUserSettingsFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
  ) {
    super();

    this.region$ = this.applicationSettingsFacade.region$;

    this.userSettings$ = combineLatest([
      this.sharedUserSettingsFacade.userSettings$,
      this.region$,
      this.sharedUserSettingsFacade.IsUserSettingsLoaded$,
    ]).pipe(
      filter(([userSettings, region, isLoaded]) => isLoaded),
      map(([userSettings, region, isLoaded]) => {
        let settings: any;

        this.defaultMeasurementUnit =
          this.getEnumKeyAsString(region === Discriminator.US ? MeasurementSystem.UsScale : MeasurementSystem.MetricScale);

        const measurementUnit: MeasurementSystem = userSettings?.measurementUnit ?? this.defaultMeasurementUnit;

        settings = {
          measurementUnit: measurementUnit
        }

        return settings;
      })
    );
  }

  public saveUserSettings(settings) {
    this.sharedUserSettingsFacade.saveUserSettings(settings);
  }

  private getEnumKeyAsString(system: MeasurementSystem) {
    return Object.keys(MeasurementSystem).filter((key) => MeasurementSystem[key] === system)[0];
  }
}
