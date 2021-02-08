import { takeWhile } from 'rxjs/operators';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { Injectable, OnDestroy } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { map } from 'rxjs/operators';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { Discriminator, DiscriminatorIndustry, EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { getCurrencySymbol } from '@angular/common';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { WbsFacade, WbsNode } from '@hcworkspace/hcui/wbs/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class EstimateTakeoffStateService extends StateService implements OnDestroy {
  alive = true;

  accessToken$: Observable<string>;
  contentProviders$: Observable<ContentProviderConfig[]>;
  currencySymbol$: Observable<string>;
  region$: Observable<ContentViewType>;
  selectedEstimateId$: Observable<string>;
  contentViewType$: Observable<ContentViewType>;
  isEUContent$: Observable<boolean>;
  companyIndustry$: Observable<DiscriminatorIndustry>;
  isSwissRegion$: Observable<boolean>;
  featureWBS$: Observable<boolean>;
  isItemAdded$: Observable<boolean>;
  customerWbsNodes$: Observable<WbsNode[]>;
  wbsLastCreatedNode$: Observable<WbsNode>;

  constructor(
    private contentProviderFactory: ContentProviderFactory,
    private licenseFacade: LicenseFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private estimatesFacade: EstimatesFacade,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private contentViewTypeService: ContentViewTypeService,
    private wbsFacade: WbsFacade
  ) {
    super();
    this.contentProviders$ = this.contentProviderFactory.contentProviders$;

    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.accessToken$ = this.mepAuthenticateFacade.token$;

    this.currencySymbol$ = this.estimatesFacade.currency$.pipe(
      takeWhile(() => this.alive),
      map((data) => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );

    this.region$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.isCHLicenseFlag$,
      this.appSettingsFacade.companySettings$,
    ]).pipe(
      takeWhile(() => this.alive),
      map(([isUkLicenseFlag, isCHLicenseFlag, companySettings]) => {
        if (isUkLicenseFlag) {
          return ContentViewType.UK;
        }

        if (isCHLicenseFlag) {
          return ContentViewType.Swiss;
        }

        if (
          (companySettings.region === Discriminator.US || companySettings.region === Discriminator.CA) &&
          companySettings.industry === DiscriminatorIndustry.Mechanical
        ) {
          return ContentViewType.NAMechanical;
        }

        if (
          (companySettings.region === Discriminator.US || companySettings.region === Discriminator.CA) &&
          companySettings.industry === DiscriminatorIndustry.Electrical
        ) {
          return ContentViewType.NAElectrical;
        }
      })
    );
    this.contentViewType$ = this.contentViewTypeService.viewType$;

    this.isEUContent$ = this.licenseFacade.isEUContent$;
    this.isSwissRegion$ = this.licenseFacade.isCHLicenseFlag$;
    this.companyIndustry$ = this.appSettingsFacade.companyIndustry$;
    this.featureWBS$ = this.licenseFacade.featureWBS$;
    this.customerWbsNodes$ = this.wbsFacade.customerWbsNodes$;
    this.isItemAdded$ = this.estimateTakeoffFacade.isItemAdded$;
    this.wbsLastCreatedNode$ = this.wbsFacade.lastCreatedNode$;
  }

  addEstimateLineItem(estimateItem: EstimateLineItem) {
    this.estimateTakeoffFacade.addEstimateLineItem(estimateItem);
  }

  prepareWbsNodeCreation(nodeName: string) {
    this.wbsFacade.prepareNodeCreation(nodeName);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
