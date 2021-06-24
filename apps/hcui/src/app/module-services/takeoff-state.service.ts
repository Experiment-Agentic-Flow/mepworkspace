import { HideSystemsService } from './../services/hide-systems.service';
import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/old-takeoff/data-access';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { ContentProvider, FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { PicklistsFacade, TakeoffPartView } from '@hcworkspace/hcui/picklist/data-access';

@Injectable({ providedIn: 'root' })
export class TakeoffStateService extends StateService {
  contentProviders$: Observable<ContentProvider[]>;
  customItem$: Observable<TakeoffPartView>;
  featureFlagData$: Observable<FeatureToggleData>;
  featureNewApplicationNavigation$: Observable<boolean>;
  hideSystems$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  isUkLicense$: Observable<boolean>;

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
    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
    this.customItem$ = this.picklistFacade.customItem$;
    this.hideSystems$ = this.hideSystemsService.checkHideSystems();
    this.customItem$ = this.picklistFacade.customItem$;
    this.featureNewApplicationNavigation$ = licenseFacade.featureNewApplicationNavigation$;
  }
}
