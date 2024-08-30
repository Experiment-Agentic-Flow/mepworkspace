import { Injectable } from '@angular/core';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TrimbleLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/trimble-library/feature';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { combineLatest, forkJoin, Observable } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AssembliesSearchConfigFactory {
  private contentProvidersConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private featureFlagsApi: FeatureFlagsApi,
    private topazComponentSearchConfigFactory: ComponentSearchConfigFactory,
    private trimbleLibrarySearchConfigFactory: TrimbleLibrarySearchConfigFactory,
    private applicationSettingsApi: ApplicationSettingsApi
  ) {}

  getSearchConfigs() {
    this.contentProvidersConfigs$ = combineLatest([
      this.featureFlagsApi.isUkLicenseFlag$,
      this.featureFlagsApi.featureTopazUserPricing$,
    ]).pipe(
      take(1),
      switchMap(([isUKLicense, isFeatureTopazUserPricing]) => {
        const configs$: Observable<ContentSearchProviderConfig>[] = [];

        const factory = isFeatureTopazUserPricing
          ? this.trimbleLibrarySearchConfigFactory
          : this.topazComponentSearchConfigFactory;

        configs$.push(
          factory.getSearchConfig(
            isUKLicense ? TopazComponentProvider.UK : TopazComponentProvider.NA,
            LaborUnits.TrimbleLabor,
            this.applicationSettingsApi.region()
          )
        );
        return forkJoin(configs$);
      })
    );
    return this.contentProvidersConfigs$;
  }
}
