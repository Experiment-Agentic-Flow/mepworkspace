import { Injectable } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { PicklistsFacade, TakeoffPartView } from '@hcworkspace/hcui/legacy/picklist/data-access';
import { StateService } from '@hcworkspace/hcui/legacy/takeoff/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Observable } from 'rxjs';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { HideSystemsService } from './../services/hide-systems.service';

@Injectable({ providedIn: 'root' })
export class TakeoffStateService extends StateService {
  contentProviders$: Observable<ContentProvider[]>;
  customItem$: Observable<TakeoffPartView>;
  featureFlagData$: Observable<FeatureToggleData>;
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
  }
}
