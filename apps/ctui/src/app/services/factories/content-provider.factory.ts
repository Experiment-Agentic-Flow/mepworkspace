import { Injectable } from '@angular/core';
import {
  DiscoveryNAElectricalContentProvider,
  DiscoveryNAMechanicalContentProvider,
  DiscoveryUKElectricalContentProvider,
  DiscoveryUKMechanicalContentProvider,
} from '@hcworkspace/ctui/content-providers/feature';
import { ContentProvider, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, Subject, combineLatest } from 'rxjs';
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
    private discoveryNAMechanicalProvider: DiscoveryNAMechanicalContentProvider,
    private discoveryUKElectricalProvider: DiscoveryUKElectricalContentProvider,
    private discoveryUKMechanicalProvider: DiscoveryUKMechanicalContentProvider,
    private assembliesFacade: AssembliesFacade
  ) {
    this.contentProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.featureTopazDiscoveryUK$,
      this.appSettingsFacade.selectedIndustries$,
      this.assembliesFacade.selectedRootFolderName$
    ]).pipe(
      take(1),
      map(([isUKLicense, isTopazDiscoveryUKEnabled, industries, selectedIndustry]: [boolean, boolean, DiscriminatorIndustry[], DiscriminatorIndustry]) => {
        const contentProviders: ContentProvider[] = [];
        if (isUKLicense) {
          if (isTopazDiscoveryUKEnabled) {
            if (industries.some((industry) => industry === DiscriminatorIndustry.Electrical) && selectedIndustry === DiscriminatorIndustry.Electrical) {
              contentProviders.push(this.discoveryUKElectricalProvider);
            }
            if (industries.some((industry) => industry === DiscriminatorIndustry.Mechanical) && selectedIndustry === DiscriminatorIndustry.Mechanical) {
              contentProviders.push(this.discoveryUKMechanicalProvider);
            }
          }
        } else {
          if (industries.some((industry) => industry === DiscriminatorIndustry.Electrical) && selectedIndustry === DiscriminatorIndustry.Electrical) {
            contentProviders.push(this.discoveryNAElectricalProvider);
          }
          if (industries.some((industry) => industry === DiscriminatorIndustry.Mechanical) && selectedIndustry === DiscriminatorIndustry.Mechanical) {
            contentProviders.push(this.discoveryNAMechanicalProvider);
          }
        }

        return contentProviders;
      })
    );
  }
}
