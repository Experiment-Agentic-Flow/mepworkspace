import { Injectable } from '@angular/core';
import { DiscoveryContentProvider } from '@hcworkspace/ctui/content-providers/feature';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TrimbleLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/trimble-library/feature';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { combineLatest, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AssembliesContentProviderFactory {
  contentProviders$: Observable<ContentProvider[]>;

  constructor(
    private featureFlagsApi: FeatureFlagsApi,
    private discoveryProvider: DiscoveryContentProvider,
    private topazComponentSearchConfigFactory: ComponentSearchConfigFactory,
    private trimbleLibrarySearchConfigFactory: TrimbleLibrarySearchConfigFactory,
    private applicationSettingsApi: ApplicationSettingsApi
  ) {
    this.contentProviders$ = combineLatest([
      this.featureFlagsApi.isUkLicenseFlag$,
      this.featureFlagsApi.featureTopazUserPricing$,
    ]).pipe(
      take(1),
      map(([isUKLicense, isFeatureTopazUserPricing]) => {
        const contentProviders: ContentProvider[] = [];

        const factory = isFeatureTopazUserPricing
          ? this.trimbleLibrarySearchConfigFactory
          : this.topazComponentSearchConfigFactory;

        this.discoveryProvider.initializeContentSearchProviderConfig(
          factory.getSearchConfig(
            isUKLicense ? TopazComponentProvider.UK : TopazComponentProvider.NA,
            LaborUnits.TrimbleLabor,
            this.applicationSettingsApi.region()
          )
        );

        contentProviders.push(this.discoveryProvider);
        return contentProviders;
      })
    );
  }
}
