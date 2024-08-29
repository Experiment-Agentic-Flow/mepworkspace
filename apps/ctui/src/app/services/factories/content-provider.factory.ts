import { Injectable } from '@angular/core';
import { DiscoveryContentProvider } from '@hcworkspace/ctui/content-providers/feature';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ContentProviderFactory {
  contentProviders$: Observable<ContentProvider[]>;

  constructor(
    private discoveryProvider: DiscoveryContentProvider,
    private itemLibraryProvider: ItemLibraryContentProvider,
    private topazComponentSearchConfigFactory: ComponentSearchConfigFactory,
    private featureFlagsFacade: FeatureFlagsFacade,
    private applicationSettingsApi: ApplicationSettingsApi
  ) {
    this.contentProviders$ = this.featureFlagsFacade.isUkLicenseFlag$.pipe(
      take(1),
      map((isUKLicense) => {
        const contentProviders: ContentProvider[] = [];

        this.discoveryProvider.initializeContentSearchProviderConfig(
          this.topazComponentSearchConfigFactory.getSearchConfig(
            isUKLicense ? TopazComponentProvider.UK : TopazComponentProvider.NA,
            LaborUnits.TrimbleLabor,
            this.applicationSettingsApi.region()
          )
        );

        contentProviders.push(this.discoveryProvider);
        contentProviders.push(this.itemLibraryProvider);
        return contentProviders;
      })
    );
  }
}
