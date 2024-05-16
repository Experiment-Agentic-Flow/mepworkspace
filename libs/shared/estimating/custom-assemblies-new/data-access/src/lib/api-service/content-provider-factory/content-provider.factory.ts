import { Injectable } from '@angular/core';
import {
  DiscoveryNAContentProvider,
  DiscoveryUKContentProvider,
} from '@hcworkspace/ctui/content-providers/feature';
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ContentProviderFactory {
  contentProviders$: Observable<ContentProvider[]>;

  constructor(
    private licenseFacade: LicenseFacade,
    private discoveryNAProvider: DiscoveryNAContentProvider,
    private discoveryUKProvider: DiscoveryUKContentProvider,
    private itemLibraryProvider: ItemLibraryContentProvider
  ) {
    this.contentProviders$ = combineLatest([this.licenseFacade.isUkLicenseFlag$, this.licenseFacade.featureFlagData$]).pipe(
      take(1),
      map(([isUKLicense, data]) => {
        const contentProviders: ContentProvider[] = [];
        if (isUKLicense) {
          contentProviders.push(this.discoveryUKProvider);
        } else {
          contentProviders.push(this.discoveryNAProvider);
        }
        if (data.CT_TrimbleCreatorReplacement) {
          contentProviders.push(this.itemLibraryProvider);
        }
        return contentProviders;
      })
    );
  }
}