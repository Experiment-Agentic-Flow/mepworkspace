import { Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { BuildingDataSearchConfigFactory } from '@hcworkspace/hcui/content-provider/building-data/feature';
import { ItemLibrarySearchConfigFactory as ItemLibrarySearchConfigFactoryOld } from '@hcworkspace/hcui/content-provider/item-library/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { combineLatest, forkJoin, Observable } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable({
  providedIn: 'root',
})
export class LibraryTakeoffSearchConfigFactory {
  private searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private estimatesFacade: EstimatesFacade,
    private licenseFacade: LicenseFacade,
    private buildingDataSearchConfigFactory: BuildingDataSearchConfigFactory,
    private itemLibrarySearchConfigFactoryOld: ItemLibrarySearchConfigFactoryOld,
    private topazComponentSearchConfigFactory: ComponentSearchConfigFactory,
    private itemLibrarySearchConfigFactory: ItemLibrarySearchConfigFactory
  ) {}

  getSearchConfigs() {
    this.searchProviderConfigs$ = combineLatest([
      this.estimatesFacade.selectedEstimate$.pipe(
        filter((estimate) => !!estimate),
        map((estimate) => ({ industry: estimate.industry, region: estimate.region, laborUnits: estimate.laborUnits }))
      ),
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.featureDevTopazDiscoveryNAMech$,
      this.licenseFacade.featureItemLibraryNew$,
      this.licenseFacade.featureTopazExtendedAttributes$,
    ]).pipe(
      switchMap(
        ([
          { industry, region, laborUnits },
          isUKLicense,
          isTopazDiscoveryNAMechEnabled,
          isItemLibraryNewEnabled,
          isTopazExtendedAttributesEnabled,
        ]) => {
          const configs: Observable<ContentSearchProviderConfig>[] = [];
          if (isUKLicense) {
            if (industry === DiscriminatorIndustry.Electrical) {
              configs.push(
                this.topazComponentSearchConfigFactory.getSearchConfig(
                  TopazComponentProvider.ElectricalUK,
                  LaborUnits.TrimbleLabor,
                  isTopazExtendedAttributesEnabled
                )
              );
            }
            if (industry === DiscriminatorIndustry.Mechanical) {
              configs.push(
                this.topazComponentSearchConfigFactory.getSearchConfig(
                  TopazComponentProvider.MechanicalUK,
                  LaborUnits.TrimbleLabor,
                  isTopazExtendedAttributesEnabled
                )
              );
            }
          } else {
            if (industry === DiscriminatorIndustry.Electrical) {
              configs.push(
                this.topazComponentSearchConfigFactory.getSearchConfig(
                  TopazComponentProvider.ElectricalNA,
                  laborUnits,
                  isTopazExtendedAttributesEnabled
                )
              );
            } else {
              if (isTopazDiscoveryNAMechEnabled) {
                configs.push(
                  this.topazComponentSearchConfigFactory.getSearchConfig(
                    TopazComponentProvider.MechanicalNA,
                    laborUnits,
                    isTopazExtendedAttributesEnabled
                  )
                );
              } else {
                configs.push(this.buildingDataSearchConfigFactory.getSearchConfig());
              }
            }
          }

          if (isItemLibraryNewEnabled) {
            configs.push(this.itemLibrarySearchConfigFactory.getSearchConfig(region));
          } else {
            configs.push(this.itemLibrarySearchConfigFactoryOld.getSearchConfig(isUKLicense, industry));
          }

          return forkJoin(configs);
        }
      )
    );

    return this.searchProviderConfigs$;
  }
}
