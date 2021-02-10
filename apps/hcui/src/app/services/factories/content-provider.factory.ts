import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { LuckinsProviderConfig, LuckinsIghProviderConfig } from '@hcworkspace/shared/content-providers/luckins/feature';
import { map, filter } from 'rxjs/operators';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TopazCaElectricalProviderConfig, TopazUsElectricalProviderConfig } from '@hcworkspace/shared/content-providers/topaz/feature';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { BuildingDataProviderConfig } from '@hcworkspace/shared/content-providers/building-data/feature';
import { ItemLibraryProviderConfig } from '@hcworkspace/hcui/content-providers/item-library/feature';
import { AssembliesProviderConfig } from '@hcworkspace/shared/content-providers/assemblies/feature';

@Injectable({
  providedIn: 'root'
})
export class ContentProviderFactory {
  constructor(
    private licenseFacade: LicenseFacade,
    private estimatesFacade: EstimatesFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private buildDataProviderConfig: BuildingDataProviderConfig,
    private luckinsProviderConfig: LuckinsProviderConfig,
    private luckinsIghProviderConfig: LuckinsIghProviderConfig,
    private topazUsEleProviderConfig: TopazUsElectricalProviderConfig,
    private topazCaEleProviderConfig: TopazCaElectricalProviderConfig,
    private itemLibraryProviderConfig: ItemLibraryProviderConfig,
    private assembliesProviderConfig: AssembliesProviderConfig
  ) { }

  contentProviders$: Observable<ContentProviderConfig[]> = combineLatest([
    this.licenseFacade.isUkLicenseFlag$,
    this.licenseFacade.isCHLicenseFlag$,
    this.estimatesFacade.selectedEstimates$.pipe(filter(estimate => !!estimate)),
    this.appSettingsFacade.companySettings$.pipe(map(x => x.region)),
    this.licenseFacade.featureAssemblies$,
  ]).pipe(
    map(([isUKLicense, isCHLicense, selectedEstimate, region, isAssembliesEnabled]) => {
      const contentProviders: ContentProviderConfig[] = [];
      if (isUKLicense) {
        contentProviders.push(this.luckinsProviderConfig);
      } else if (isCHLicense) {
        contentProviders.push(this.luckinsIghProviderConfig);
      } else if (selectedEstimate.industry === DiscriminatorIndustry.Electrical) {
        if (region === Discriminator.CA) {
          contentProviders.push(this.topazCaEleProviderConfig);
        } else if (region === Discriminator.US) {
          contentProviders.push(this.topazUsEleProviderConfig);
        }
      } else {
        contentProviders.push(this.buildDataProviderConfig);
      }

      if (isAssembliesEnabled) {
        contentProviders.push(this.assembliesProviderConfig);
      }
      contentProviders.push(this.itemLibraryProviderConfig);
      return contentProviders;
    }),

  );
}
