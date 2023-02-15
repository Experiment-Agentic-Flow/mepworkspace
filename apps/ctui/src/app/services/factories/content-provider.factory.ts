import { Injectable } from '@angular/core';
import {
  DiscoveryNAElectricalContentProvider,
  DiscoveryUKElectricalContentProvider,
  DiscoveryUKMechanicalContentProvider,
} from '@hcworkspace/ctui/content-providers/feature';
import { ContentProvider, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { combineLatest, Observable, Subject } from 'rxjs';
import { map, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ContentProviderFactory {
  readonly unsubscribe$ = new Subject();
  contentProviders$: Observable<ContentProvider[]>;

  constructor(
    private licenseFacade: LicenseFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private discoveryNAElectricalProvider: DiscoveryNAElectricalContentProvider,
    private discoveryUKElectricalProvider: DiscoveryUKElectricalContentProvider,
    private discoveryUKMechanicalProvider: DiscoveryUKMechanicalContentProvider
  ) {
    this.contentProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.featureTopazDiscoveryUK$,
      this.licenseFacade.featureTopazDiscovery$,
      this.appSettingsFacade.selectedIndustries$,
    ]).pipe(
      take(1),
      map(
        ([isUKLicense, isTopazDiscoveryUKEnabled, isTopazDiscoveryEnabled, industries]: [
          boolean,
          boolean,
          boolean,
          DiscriminatorIndustry[]
        ]) => {
          const contentProviders: ContentProvider[] = [];
          if (isUKLicense) {
            if (isTopazDiscoveryUKEnabled) {
              if (industries.some((industry) => industry === DiscriminatorIndustry.Electrical)) {
                contentProviders.push(this.discoveryUKElectricalProvider);
              }
              if (industries.some((industry) => industry === DiscriminatorIndustry.Mechanical)) {
                contentProviders.push(this.discoveryUKMechanicalProvider);
              }
            }
          } else if (isTopazDiscoveryEnabled) {
            contentProviders.push(this.discoveryNAElectricalProvider);
          }

          return contentProviders;
        }
      )
    );
  }
}
