import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/takeoff';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/persist';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';

@Injectable({ providedIn: 'root' })
export class TakeoffStateService extends StateService {
  isUkLicense$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  isEUContent$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  contentProvider$: Observable<ContentProviderConfig>;

  constructor(private licenseFacade: LicenseFacade, private contentProviderFactory: ContentProviderFactory) {
    super();
    this.isUkLicense$ = this.licenseFacade.isUkLicenseFlag$;
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.isEUContent$ = this.licenseFacade.isEUContent$;
    this.isCHLicense$ = this.licenseFacade.isCHLicenseFlag$;
    this.contentProvider$ = this.contentProviderFactory.getContentProvider();
  }
}
