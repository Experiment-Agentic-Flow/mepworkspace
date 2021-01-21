import { take, takeWhile } from 'rxjs/operators';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { DataGridRegion, StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { Injectable, OnDestroy } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { AuthFacade, LicenseFacade } from '@hcworkspace/persist';
import { map } from 'rxjs/operators';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { getCurrencySymbol } from '@angular/common';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { EstimateLineItem, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { WbsFacade, WbsNode } from '@hcworkspace/hcui/wbs/data-access';

@Injectable({ providedIn: 'root' })
export class EstimateTakeoffStateService extends StateService implements OnDestroy {

  alive = true;

  accessToken$: Observable<string>;
  contentProviders$: Observable<ContentProviderConfig[]>;
  currencySymbol$: Observable<string>;
  region$: Observable<DataGridRegion>;
  selectedEstimateId$: Observable<string>;
  contentViewType$: Observable<ContentViewType>;
  isEUContent$: Observable<boolean>;
  companyIndustry$: Observable<DiscriminatorIndustry>;
  isSwissRegion$: Observable<boolean>;
  featureWBS$: Observable<boolean>;
  isItemAdded$: Observable<boolean>;
  customerWbsNodes$: Observable<WbsNode[]>;

  constructor(
    private contentProviderFactory: ContentProviderFactory,
    private licenseFacade: LicenseFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private estimatesFacade: EstimatesFacade,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private authFacade: AuthFacade,
    private contentViewTypeService: ContentViewTypeService,
    private wbsFacade: WbsFacade
  ) {
    super();
    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.accessToken$ = this.authFacade.token$;

    this.currencySymbol$ = this.estimatesFacade.currency$.pipe(
      takeWhile(() => this.alive),
      map(data => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );

    this.region$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.isCHLicenseFlag$,
      this.appSettingsFacade.companySettings$
    ]).pipe(
      takeWhile(() => this.alive),
      map(([isUkLicenseFlag, isCHLicenseFlag, companySettings]) => {
        if (isUkLicenseFlag) {
          return DataGridRegion.UK;
        }

        if (isCHLicenseFlag) {
          return DataGridRegion.Swiss;
        }

        if (
          (companySettings.region === Discriminator.US || companySettings.region === Discriminator.CA) &&
          companySettings.industry === DiscriminatorIndustry.Mechanical
        ) {
          return DataGridRegion.NAMechanical;
        }

        if (
          (companySettings.region === Discriminator.US || companySettings.region === Discriminator.CA) &&
          companySettings.industry === DiscriminatorIndustry.Electrical
        ) {
          return DataGridRegion.NAElectrical;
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
  }

  createEstimateLineItem(estimateItem: EstimateLineItem) {
    // this.estimateTakeoffFacade.addItem(estimateItem);
    this.estimateTakeoffFacade.createEstimateLineItem(estimateItem);

    //createEstimateLineItem
    //if(nodeAvailable)
      // -> yes => this.estimateTakeoffFacade.addItem(estimateItem);
      // -> no => createNode
              // => createNodeSuccess
              //    => this.estimateTakeoffFacade.addItem(estimateItem);

              //createNode
    //createNodeSuccess
    //checkForNodeOrCreateSuccess -> estimateTakeoffFacade.addItem()
    // this.wbsFacade.customerWbsNodes$.pipe(take(1)).subscribe(nodes => {
    //    var existingNode = nodes.find(node => node.nodeName === estimateItem.wbsNodes[0].nodeName);
    //    if(existingNode){
    //     this.estimateTakeoffFacade.addItem(estimateItem);
    //    }else{
    //      this.wbsFacade.createNode((estimateItem.wbsNodes[0].nodeName, treeId);

    //    }
    // });
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
