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
export class ItemManagerApiService extends StateService {
  isEUContent$: Observable<boolean>;
  companyIndustry$: Observable<DiscriminatorIndustry>;
  isSwissRegion$: Observable<boolean>;
  contentViewType$: Observable<ContentViewType>;
  currencySymbol$: Observable<string>;
  featureFlagData$: Observable<FeatureToggleData>;
  isAlive = true;

  constructor(
    private licenseFacade: LicenseFacade, 
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private contentViewTypeService: ContentViewTypeService,
    private estimatesFacade: EstimatesFacade
  ) {
    super();
    this.isEUContent$ = this.licenseFacade.isEUContent$;
    this.isSwissRegion$ = this.licenseFacade.isCHLicenseFlag$;
    this.companyIndustry$ = this.applicationSettingsFacade.companyIndustry$;
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.contentViewType$ = this.contentViewTypeService.viewType$;

    this.currencySymbol$ = this.estimatesFacade.currency$.pipe(
      takeWhile(() => this.isAlive),
      filter(data => !!data),
      map((data) => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
