import { Injectable } from '@angular/core';
import { DiscoveryNAContentProvider, DiscoveryUKContentProvider } from '@hcworkspace/ctui/content-providers/feature';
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
    private discoveryNAProvider: DiscoveryNAContentProvider,
    private discoveryUKProvider: DiscoveryUKContentProvider,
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

        if (isUKLicense) {
          this.discoveryUKProvider.initializeContentSearchProviderConfig(
            factory.getSearchConfig(
              TopazComponentProvider.UK,
              LaborUnits.TrimbleLabor,
              this.applicationSettingsApi.region()
            )
          );
          contentProviders.push(this.discoveryUKProvider);
        } else {
          this.discoveryNAProvider.initializeContentSearchProviderConfig(
            factory.getSearchConfig(
              TopazComponentProvider.NA,
              LaborUnits.TrimbleLabor,
              this.applicationSettingsApi.region()
            )
          );
          contentProviders.push(this.discoveryNAProvider);
        }
        return contentProviders;
      })
    );
  }
}
