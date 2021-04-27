import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { DiscriminatorIndustry, FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '@hcworkspace/hcui/item-manager/feature';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { filter, map, takeWhile } from 'rxjs/operators';
import { getCurrencySymbol } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class ItemManagerStateService extends StateService {
  isEUContent$: Observable<boolean>;
  companyIndustry$: Observable<DiscriminatorIndustry>;
  isSwissRegion$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  isAlive = true;

  constructor(
    private licenseFacade: LicenseFacade, 
    private applicationSettingsFacade: ApplicationSettingsFacade,
  ) {
    super();
    this.isEUContent$ = this.licenseFacade.isEUContent$;
    this.isSwissRegion$ = this.licenseFacade.isCHLicenseFlag$;
    this.companyIndustry$ = this.applicationSettingsFacade.companyIndustry$;
  }
}
