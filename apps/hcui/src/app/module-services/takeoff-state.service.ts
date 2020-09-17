import { HideSystemsService } from './../services/hide-systems.service';
import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/takeoff/data-access';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/persist';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { TakeoffPartView, PicklistsFacade } from '@hcworkspace/hcui/picklist/data-access';

@Injectable({ providedIn: 'root' })
export class TakeoffStateService extends StateService {
  isUkLicense$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  isEUContent$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  contentProvider$: Observable<ContentProviderConfig>;
  isCountLengthEnabled$: Observable<boolean>;
  customItem$: Observable<TakeoffPartView>;
  hideSystems$: Observable<boolean>;

  constructor(
    private licenseFacade: LicenseFacade,
    private contentProviderFactory: ContentProviderFactory,
    private picklistFacade: PicklistsFacade,
    private hideSystemsService: HideSystemsService

  ) {
    super();
    this.isUkLicense$ = this.licenseFacade.isUkLicenseFlag$;
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.isEUContent$ = this.licenseFacade.isEUContent$;
    this.isCHLicense$ = this.licenseFacade.isCHLicenseFlag$;
    this.contentProvider$ = this.contentProviderFactory.contentProvider$;
    this.isCountLengthEnabled$ = this.licenseFacade.featureCountLength$;
    this.customItem$ = this.picklistFacade.customItem$;
    this.hideSystems$ = this.hideSystemsService.checkHideSystems();
  }
}
