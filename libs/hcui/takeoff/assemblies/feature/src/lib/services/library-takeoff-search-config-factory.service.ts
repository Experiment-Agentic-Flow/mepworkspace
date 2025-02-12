import { Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TrimbleLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/trimble-library/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { combineLatest, forkJoin, Observable } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { ItemLibraryApi } from '@hcworkspace/shared/estimating/content-provider/item-library/api';

@Injectable({
  providedIn: 'root',
})
export class LibraryTakeoffSearchConfigFactory {
  private searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private estimatesApi: EstimatesApi,
    private featureFlagsApi: FeatureFlagsApi,
    private itemLibraryApi: ItemLibraryApi,
    private trimbleLibrarySearchConfigFactory: TrimbleLibrarySearchConfigFactory,
    private applicationSettingsApi: ApplicationSettingsApi
  ) {}

  getSearchConfigs() {
    this.searchProviderConfigs$ = combineLatest([
      this.estimatesApi.selectedEstimate$.pipe(
        filter((estimate) => !!estimate),
        map((estimate) => ({ industry: estimate.industry, laborUnits: estimate.laborUnits }))
      ),
      this.featureFlagsApi.isUkLicenseFlag$,
    ]).pipe(
      switchMap(([{ industry, laborUnits }, isUKLicense]) => {
        const configs: Observable<ContentSearchProviderConfig>[] = [];
        const region = this.applicationSettingsApi.region();

        const getSearchConfig = (factory, provider, laborUnits) => {
          return factory.getSearchConfig(provider, laborUnits, region);
        };

        const factory = this.trimbleLibrarySearchConfigFactory;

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

        configs.push(this.itemLibraryApi.getSearchConfig(region, laborUnits));

        return forkJoin(configs);
      })
    );

    return this.searchProviderConfigs$;
  }
}
