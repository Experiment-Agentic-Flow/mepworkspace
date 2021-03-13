import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ItemManagerStateService } from '@hcworkspace/hcui/item-manager/feature';

@Injectable({
  providedIn: 'root'
})
export class ItemManagerApiService extends ItemManagerStateService {
  isEUContent$: Observable<boolean>;
  companyIndustry$: Observable<DiscriminatorIndustry>;
  isSwissRegion$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade, private applicationSettingsFacade: ApplicationSettingsFacade) {
    super();
    this.isEUContent$ = this.licenseFacade.isEUContent$;
    this.isSwissRegion$ = this.licenseFacade.isCHLicenseFlag$;
    this.companyIndustry$ = this.applicationSettingsFacade.companyIndustry$;
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
  }
}
