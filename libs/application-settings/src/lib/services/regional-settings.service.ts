import {
  USSettings,
  CASettings,
  EUSettings,
  Region,
  RegionalSettings,
  CHSettings,
} from '@hcworkspace/data-models/estimate-models';
import { Injectable } from '@angular/core';
import { filter, map, switchMap } from 'rxjs/operators';
import { Observable, of, combineLatest } from 'rxjs';
import { AppSettingsStateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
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
      case 'UK': {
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
      }
      case 'CH': {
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
    return this.appSettingsStateService.selectedCustomer$.pipe(
      filter((customer) => customer != null),
      switchMap((customer) => this.appSettingsStateService.createLuckinsCustomer(customer.accountName, 'UK'))
    );
  }

  private buildCHCommonSettings() {
    return this.appSettingsStateService.selectedCustomer$.pipe(
      filter((customer) => customer != null),
      switchMap((customer) => {
        return combineLatest([
          this.appSettingsStateService.createLuckinsCustomer(customer.accountName, 'DECH'),
          this.appSettingsStateService.createLuckinsCustomer(customer.accountName, 'FRCH'),
        ]);
      })
    );
  }
}
