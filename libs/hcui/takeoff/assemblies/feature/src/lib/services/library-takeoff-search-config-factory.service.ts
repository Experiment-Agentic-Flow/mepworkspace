import { Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { combineLatest, forkJoin, Observable } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { ItemLibraryApi } from '@hcworkspace/shared/estimating/content-provider/item-library/api';
import { TrimbleLibraryApi } from '@hcworkspace/shared/estimating/content-provider/trimble-library/api';

@Injectable({
  providedIn: 'root',
})
export class LibraryTakeoffSearchConfigFactoryService {
  private searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  librarySearchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private estimatesApi: EstimatesApi,
    private featureFlagsApi: FeatureFlagsApi,
    private itemLibraryApi: ItemLibraryApi,
    private trimbleLibraryApi: TrimbleLibraryApi,
    private applicationSettingsApi: ApplicationSettingsApi
  ) {
    this.librarySearchProviderConfigs$ = this.getSearchConfigs();
  }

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

        const factory = this.trimbleLibraryApi;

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

        configs.push(this.itemLibraryApi.getSearchConfig(region, laborUnits, []));

        return forkJoin(configs);
      })
    );

    return this.searchProviderConfigs$;
  }
}
