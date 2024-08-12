import { Injectable } from '@angular/core';
import {
  DiscoveryNAContentProvider,
  DiscoveryUKContentProvider,
} from '@hcworkspace/ctui/content-providers/feature';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Observable } from 'rxjs';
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
  ) {
    this.contentProviders$ = this.featureFlagsApi.isUkLicenseFlag$.pipe(
      take(1),
      map((isUKLicense) => {
        const contentProviders: ContentProvider[] = [];
        if (isUKLicense) {
          contentProviders.push(this.discoveryUKProvider);
        } else {
          contentProviders.push(this.discoveryNAProvider);
        }
        return contentProviders;
      })
    );
  }
}
