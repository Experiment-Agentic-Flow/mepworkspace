import {
  UKSettings,
  USSettings,
  CASettings,
  CHSettings,
  Region,
  RegionalSettings
} from '@hcworkspace/data-models/estimate-models';
import { Injectable } from '@angular/core';
import { filter, map, switchMap } from 'rxjs/operators';
import { Observable, of, combineLatest } from 'rxjs';
import { AppSettingsStateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root'
})
export class RegionalSettingsService {
  isSwissRegionFeature: boolean;
  constructor(private appSettingsStateService: AppSettingsStateService) {}

  public buildSettings(region: Region, existingRegionSettings: RegionalSettings = null): Observable<any> {
    //if you are in the edit mode, return the existing regional settings
    if (existingRegionSettings) {
      return of(existingRegionSettings);
    }
    //else follow the flow of creating new settings.
    switch (region) {
      case 'CH':
      case 'UK': {
        const commonSettings$ = this.buildEUCommonSettings(region);
        return commonSettings$.pipe(
          map(([identifier, isLinked]) => {
            this.validateSettings(identifier, isLinked);
            const settings: UKSettings | CHSettings = {
              luckinsIdentifier: identifier,
              contractManagementEnabled: isLinked
            };
            return settings;
          })
        );
      }
      case 'US': {
        return of(new USSettings());
      }
      case 'CA': {
        return of(new CASettings());
      }
      default: {
        return of(new USSettings());
      }
    }
  }

  private validateSettings(identifier: string, isLinked: boolean) {
    if (identifier == null) {
      throw new Error('Luckins identifier is invalid!');
    }
    if (isLinked == null) {
      throw new Error('Contract management database creation failed!');
    }
  }

  private buildEUCommonSettings(region: Region) {
    return this.appSettingsStateService.selectedCustomer$.pipe(
      filter(customer => customer != null),
      switchMap(customer => {
        return combineLatest([
          this.appSettingsStateService.createLuckinsCustomer(customer.accountName, region),
          region === 'UK' ? this.appSettingsStateService.createContractManagementDb() : of(false)
        ]);
      })
    );
  }
}
