import { Injectable } from '@angular/core';
import {
  DiscoveryNAContentProvider,
  DiscoveryUKContentProvider,
} from '@hcworkspace/ctui/content-providers/feature';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';
import { Observable, combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ContentProviderFactory {
  contentProviders$: Observable<ContentProvider[]>;

  constructor(
    private discoveryNAProvider: DiscoveryNAContentProvider,
    private discoveryUKProvider: DiscoveryUKContentProvider,
    private itemLibraryProvider: ItemLibraryContentProvider,
    private featureFlagsFacade: FeatureFlagsFacade,
  ) {
    this.contentProviders$ = combineLatest([this.featureFlagsFacade.isUkLicenseFlag$, this.featureFlagsFacade.featureFlagData$]).pipe(
      take(1),
      map(([isUKLicense, data]) => {
        const isTrimbleCreatorReplacementEnabled = data.CT_TrimbleCreatorReplacement ?? false;
        const contentProviders: ContentProvider[] = [];
        if (isUKLicense) {
          contentProviders.push(this.discoveryUKProvider);
        } else {
          contentProviders.push(this.discoveryNAProvider);
        }
        if (isTrimbleCreatorReplacementEnabled) {
          contentProviders.push(this.itemLibraryProvider);
        }
        return contentProviders;
      })
    );
  }
}