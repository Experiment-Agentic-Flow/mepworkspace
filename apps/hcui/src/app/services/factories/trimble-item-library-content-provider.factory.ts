import { Injectable } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import {
  DiscoveryNAContentProvider,
  DiscoveryUKContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class TrimbleItemLibraryContentProviderFactory {
  contentProviders$: Observable<ContentProvider[]>;

  constructor(
    private licenseFacade: LicenseFacade,
    private discoveryNAProvider: DiscoveryNAContentProvider,
    private discoveryUKProvider: DiscoveryUKContentProvider,
  ) {
    this.contentProviders$ = this.licenseFacade.isUkLicenseFlag$.pipe(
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
