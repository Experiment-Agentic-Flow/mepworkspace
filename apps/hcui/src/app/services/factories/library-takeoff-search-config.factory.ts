import { Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TrimbleLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/trimble-library/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { combineLatest, forkJoin, Observable } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class LibraryTakeoffSearchConfigFactory {
  private searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private estimatesFacade: EstimatesFacade,
    private featureFlagsApi: FeatureFlagsApi,
    private topazComponentSearchConfigFactory: ComponentSearchConfigFactory,
    private itemLibrarySearchConfigFactory: ItemLibrarySearchConfigFactory,
    private trimbleLibrarySearchConfigFactory: TrimbleLibrarySearchConfigFactory,
    private applicationSettingsApi: ApplicationSettingsApi
  ) {}

  getSearchConfigs() {
    this.searchProviderConfigs$ = combineLatest([
      this.estimatesFacade.selectedEstimate$.pipe(
        filter((estimate) => !!estimate),
        map((estimate) => ({ industry: estimate.industry, laborUnits: estimate.laborUnits }))
      ),
      this.featureFlagsApi.isUkLicenseFlag$,
      this.featureFlagsApi.featureTopazUserPricing$,
    ]).pipe(
      switchMap(([{ industry, laborUnits }, isUKLicense, featureTopazUserPricing]) => {
        const configs: Observable<ContentSearchProviderConfig>[] = [];
        const region = this.applicationSettingsApi.region();

        const getSearchConfig = (factory, provider, laborUnits) => {
          return factory.getSearchConfig(provider, laborUnits, region);
        };

        const factory = featureTopazUserPricing
          ? this.trimbleLibrarySearchConfigFactory
          : this.topazComponentSearchConfigFactory;

        if (isUKLicense) {
          if (industry === DiscriminatorIndustry.Electrical) {
            configs.push(getSearchConfig(factory, TopazComponentProvider.ElectricalUK, LaborUnits.TrimbleLabor));
          } else if (industry === DiscriminatorIndustry.Mechanical) {
            configs.push(getSearchConfig(factory, TopazComponentProvider.MechanicalUK, LaborUnits.TrimbleLabor));
          }
        } else {
          if (industry === DiscriminatorIndustry.Electrical) {
            configs.push(getSearchConfig(factory, TopazComponentProvider.ElectricalNA, laborUnits));
          } else {
            configs.push(getSearchConfig(factory, TopazComponentProvider.MechanicalNA, laborUnits));
          }
        }
        // if (featureTopazUserPricing) {
        //   if (isUKLicense) {
        //     if (industry === DiscriminatorIndustry.Electrical) {
        //       configs.push(
        //         this.trimbleLibrarySearchConfigFactory.getSearchConfig(
        //           TopazComponentProvider.ElectricalUK,
        //           LaborUnits.TrimbleLabor,
        //           region
        //         )
        //       );
        //     }
        //     if (industry === DiscriminatorIndustry.Mechanical) {
        //       configs.push(
        //         this.trimbleLibrarySearchConfigFactory.getSearchConfig(
        //           TopazComponentProvider.MechanicalUK,
        //           LaborUnits.TrimbleLabor,
        //           region
        //         )
        //       );
        //     }
        //   } else {
        //     if (industry === DiscriminatorIndustry.Electrical) {
        //       configs.push(
        //         this.trimbleLibrarySearchConfigFactory.getSearchConfig(
        //           TopazComponentProvider.ElectricalNA,
        //           laborUnits,
        //           region
        //         )
        //       );
        //     } else {
        //       configs.push(
        //         this.trimbleLibrarySearchConfigFactory.getSearchConfig(
        //           TopazComponentProvider.MechanicalNA,
        //           laborUnits,
        //           region
        //         )
        //       );
        //     }
        //   }
        // } else {
        //   if (isUKLicense) {
        //     if (industry === DiscriminatorIndustry.Electrical) {
        //       configs.push(
        //         this.topazComponentSearchConfigFactory.getSearchConfig(
        //           TopazComponentProvider.ElectricalUK,
        //           LaborUnits.TrimbleLabor,
        //           region
        //         )
        //       );
        //     }
        //     if (industry === DiscriminatorIndustry.Mechanical) {
        //       configs.push(
        //         this.topazComponentSearchConfigFactory.getSearchConfig(
        //           TopazComponentProvider.MechanicalUK,
        //           LaborUnits.TrimbleLabor,
        //           region
        //         )
        //       );
        //     }
        //   } else {
        //     if (industry === DiscriminatorIndustry.Electrical) {
        //       configs.push(
        //         this.topazComponentSearchConfigFactory.getSearchConfig(
        //           TopazComponentProvider.ElectricalNA,
        //           laborUnits,
        //           region
        //         )
        //       );
        //     } else {
        //       configs.push(
        //         this.topazComponentSearchConfigFactory.getSearchConfig(
        //           TopazComponentProvider.MechanicalNA,
        //           laborUnits,
        //           region
        //         )
        //       );
        //     }
        //   }
        //}

        configs.push(this.itemLibrarySearchConfigFactory.getSearchConfig(region, laborUnits));

        return forkJoin(configs);
      })
    );

    return this.searchProviderConfigs$;
  }
}
