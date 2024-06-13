import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/item-library/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';
import { TrimbleItemLibraryContentProviderFactory } from '../services/factories/trimble-item-library-content-provider.factory';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'root' })
export class ItemLibraryFeatureStateService extends StateService {
  featureMigrateLegacyItems$: Observable<boolean>;
  featureTopazUserPricing$: Observable<boolean>;
  contentProviders$: Observable<ContentProvider[]>;

  constructor(private licenseFacade: LicenseFacade, private contentProviderFactory: TrimbleItemLibraryContentProviderFactory) {
    super();

    this.featureMigrateLegacyItems$ = this.licenseFacade.featureMigrateLegacyItems$;
    this.featureTopazUserPricing$ = this.licenseFacade.featureTopazUserPricing$;
    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
  }
}
