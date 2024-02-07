import { Injectable } from '@angular/core';
import { ContentProvider, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { StateService } from '@hcworkspace/shared/estimating/favorite-lists/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, combineLatest, forkJoin, of } from 'rxjs';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/hcui/content-provider/item-library/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { switchMap } from 'rxjs/operators';
import {
  DiscoveryNAElectricalContentProvider,
  DiscoveryNAMechanicalContentProvider,
  DiscoveryUKElectricalContentProvider,
  DiscoveryUKMechanicalContentProvider,
  ItemLibraryContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';

@Injectable({ providedIn: 'root' })
export class FavoriteListsFeatureStateService extends StateService {
  applicationSettings$: Observable<ApplicationSettings>;
  hvacFeatureEnabled$: Observable<boolean>;
  componentProviders$: Observable<ContentProvider[]>;
  isUkLicense$: Observable<boolean>;

  constructor(
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private licenseFacade: LicenseFacade,
    private itemLibrarySearchConfigFactory: ItemLibrarySearchConfigFactory,
    private topazComponentSearchConfigFactory: ComponentSearchConfigFactory,
    private discoveryNAElectricalProvider: DiscoveryNAElectricalContentProvider,
    private discoveryNAMechanicalProvider: DiscoveryNAMechanicalContentProvider,
    private dicoveryUKElectricalProvider: DiscoveryUKElectricalContentProvider,
    private discoveryUKMechanicalProvider: DiscoveryUKMechanicalContentProvider,
    private itemLibraryProvider: ItemLibraryContentProvider
  ) {
    super();

    this.componentProviders$ = of([
      this.discoveryNAElectricalProvider,
      this.discoveryNAMechanicalProvider,
      this.dicoveryUKElectricalProvider,
      this.discoveryUKMechanicalProvider,
      this.itemLibraryProvider,
    ]);
    this.applicationSettings$ = this.applicationSettingsFacade.applicationSettings$;
    this.hvacFeatureEnabled$ = this.licenseFacade.featureHvacIndustry$;
    this.isUkLicense$ = this.licenseFacade.isUkLicenseFlag$;
  }

  getSearchConfigs(industries: string[]): Observable<ContentSearchProviderConfig[]> {
    return this.licenseFacade.isUkLicenseFlag$.pipe(
      switchMap((isUKLicense) => {
        const configs: Observable<ContentSearchProviderConfig>[] = [];
        if (isUKLicense) {
          if (industries.includes(DiscriminatorIndustry.Electrical)) {
            configs.push(this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.ElectricalUK));
          }
          if (industries.includes(DiscriminatorIndustry.Mechanical)) {
            configs.push(this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.MechanicalUK));
          }
        } else {
          if (industries.includes(DiscriminatorIndustry.Electrical)) {
            configs.push(this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.ElectricalNA));
          } else {
            if (industries.includes(DiscriminatorIndustry.Mechanical)) {
              configs.push(this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.MechanicalNA));
            }
          }
        }

        industries.forEach((industry) => {
          configs.push(
            this.itemLibrarySearchConfigFactory.getSearchConfig(isUKLicense, industry as DiscriminatorIndustry)
          );
        });

        return forkJoin(configs);
      })
    );
  }
}
