import {
  USSettings,
  CASettings,
  EUSettings,
  Region,
  RegionalSettings,
  CHSettings,
  ApplicationType,
  UKSettings,
  LCCHSettings,
} from '@hcworkspace/data-models/estimate-models';
import { Injectable } from '@angular/core';
import { filter, map, switchMap, take } from 'rxjs/operators';
import { Observable, of, combineLatest } from 'rxjs';
import { StateService as AppSettingsStateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class RegionalSettingsService {
  isSwissRegionFeature: boolean;
  applicationId: string;
  constructor(private appSettingsStateService: AppSettingsStateService) {
    this.appSettingsStateService.applicationId$.pipe(take(1)).subscribe((applicationId) => {
      this.applicationId = applicationId;
    });
  }

  public buildSettings(region: Region, existingRegionSettings: RegionalSettings = null): Observable<any> {
    //if you are in the edit mode, return the existing regional settings
    if (existingRegionSettings) {
      return of(existingRegionSettings);
    }
    //else follow the flow of creating new settings.
    switch (region) {
      case 'UK': {
        if (this.applicationId === ApplicationType.Mep ) {
          const commonSettings$ = this.buildEUCommonSettings();
          return commonSettings$.pipe(
            map((identifier) => {
              this.validateSettings(identifier);
              const settings: EUSettings = {
                luckinsIdentifier: identifier,
              };
              return settings;
            })
          );          
        } else {
          return of(new UKSettings());
        }
      }
      case 'CH': {
        if (this.applicationId === ApplicationType.Mep) {
          const commonSettings$ = this.buildCHCommonSettings();
          return commonSettings$.pipe(
            map(([identifierDE, identifierFR]) => {
              this.validateCHSettings(identifierDE, identifierFR);
              const settings: CHSettings = {
                DECH: {
                  luckinsIdentifier: identifierDE,
                },
                FRCH: {
                  luckinsIdentifier: identifierFR,
                },
              };
              return settings;
            })
          );          
        } else {
          return of(new LCCHSettings());
        }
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

  private validateSettings(identifier: string) {
    if (identifier == null) {
      throw new Error('Luckins identifier is invalid!');
    }
  }

  private validateCHSettings(identifierDE: string, identifierFR: string) {
    if (identifierDE == null) {
      throw new Error('Luckins identifier is invalid for swiss german language!');
    }
    if (identifierFR == null) {
      throw new Error('Luckins identifier is invalid for swiss french language!');
    }
  }

  private buildEUCommonSettings() {
    return this.appSettingsStateService.customerName$.pipe(
      filter((customerName) => Boolean(customerName)),
      switchMap((customerName) => {
        return this.appSettingsStateService.createLuckinsCustomer(customerName, 'UK');
      })
    );
  }

  private buildCHCommonSettings() {
    return this.appSettingsStateService.customerName$.pipe(
      filter((customerName) => Boolean(customerName)),
      switchMap((customerName) => {
        return combineLatest([
          this.appSettingsStateService.createLuckinsCustomer(customerName, 'DECH'),
          this.appSettingsStateService.createLuckinsCustomer(customerName, 'FRCH'),
        ]);
      })
    );
  }
}
