import { Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { BuildingDataSearchConfigFactory } from '@hcworkspace/hcui/content-provider/building-data/feature';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/hcui/content-provider/item-library/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { combineLatest, forkJoin, Observable } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { LuckinsSearchConfigFactory } from '@hcworkspace/hcui/content-provider/luckins/feature';
import { LuckinsComponentProvider } from '@hcworkspace/hcui/content-provider/luckins/model';

@Injectable({
  providedIn: 'root',
})
export class LibraryTakeoffSearchConfigFactory {
  private searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private estimatesFacade: EstimatesFacade,
    private licenseFacade: LicenseFacade,
    private buildingDataSearchConfigFactory: BuildingDataSearchConfigFactory,
    private itemLibrarySearchConfigFactory: ItemLibrarySearchConfigFactory,
    private topazComponentSearchConfigFactory: ComponentSearchConfigFactory,
    private luckinsSearchConfigFactory: LuckinsSearchConfigFactory
  ) {}

  getSearchConfigs() {
    this.searchProviderConfigs$ = combineLatest([
      this.estimatesFacade.selectedEstimate$.pipe(
        filter((estimate) => !!estimate),
        map((estimate) => estimate.industry)
      ),
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.isCHLicenseFlag$,
      this.licenseFacade.featureTopazDiscoveryUK$,
      this.licenseFacade.featureDevTopazDiscoveryNAMech$,
    ]).pipe(
      switchMap(([industry, isUKLicense, isCHLicense, isTopazUKEnabled, isTopazDiscoveryNAMechEnabled]) => {
        const configs: Observable<ContentSearchProviderConfig>[] = [];
        if (isUKLicense) {
          if (isTopazUKEnabled) {
            if (industry === DiscriminatorIndustry.Electrical) {
              configs.push(this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.ElectricalUK));
            }
            if (industry === DiscriminatorIndustry.Mechanical) {
              configs.push(this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.MechanicalUK));
            }
          } else {
            configs.push(this.luckinsSearchConfigFactory.getSearchConfig(LuckinsComponentProvider.Luckins));
          }
        } else if (isCHLicense) {
          configs.push(this.luckinsSearchConfigFactory.getSearchConfig(LuckinsComponentProvider.LuckinsIGH));
        } else {
          if (industry === DiscriminatorIndustry.Electrical) {
            configs.push(this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.ElectricalNA));
          } else {
            if (isTopazDiscoveryNAMechEnabled) {
              configs.push(this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.MechanicalNA));
            } else {
              configs.push(this.buildingDataSearchConfigFactory.getSearchConfig());
            }
          }
        }

        configs.push(this.itemLibrarySearchConfigFactory.getSearchConfig(isUKLicense, isCHLicense, industry));

        return forkJoin(configs);
      })
    );

    return this.searchProviderConfigs$;
  }
}
