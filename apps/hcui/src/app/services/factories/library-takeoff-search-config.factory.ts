import { Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { combineLatest, forkJoin, Observable } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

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
    private applicationSettingsApi: ApplicationSettingsApi,
  ) {}

  getSearchConfigs() {
    this.searchProviderConfigs$ = combineLatest([
      this.estimatesFacade.selectedEstimate$.pipe(
        filter((estimate) => !!estimate),
        map((estimate) => ({ industry: estimate.industry, laborUnits: estimate.laborUnits }))
      ),
      this.featureFlagsApi.isUkLicenseFlag$,
    ]).pipe(
      switchMap(([{ industry, laborUnits }, isUKLicense]) => {
        const configs: Observable<ContentSearchProviderConfig>[] = [];
        const region = this.applicationSettingsApi.region();
        if (isUKLicense) {
          if (industry === DiscriminatorIndustry.Electrical) {
            configs.push(
              this.topazComponentSearchConfigFactory.getSearchConfig(
                TopazComponentProvider.ElectricalUK,
                LaborUnits.TrimbleLabor,
                region
              )
            );
          }
          if (industry === DiscriminatorIndustry.Mechanical) {
            configs.push(
              this.topazComponentSearchConfigFactory.getSearchConfig(
                TopazComponentProvider.MechanicalUK,
                LaborUnits.TrimbleLabor,
                region
              )
            );
          }
        } else {
          if (industry === DiscriminatorIndustry.Electrical) {
            configs.push(
              this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.ElectricalNA, laborUnits, region)
            );
          } else {
            configs.push(
              this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.MechanicalNA, laborUnits, region)
            );
          }
        }

        configs.push(this.itemLibrarySearchConfigFactory.getSearchConfig(region, laborUnits));

        return forkJoin(configs);
      })
    );

    return this.searchProviderConfigs$;
  }
}
