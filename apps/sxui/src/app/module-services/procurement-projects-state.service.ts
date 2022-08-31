import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';
import { StateService } from '@hcworkspace/sxui/procurement-projects/feature';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';
import { DistributorPricingFacade } from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { environment } from '../../environments/environment';
import { CreateOrdersRequest } from '@hcworkspace/sxui/orders/model';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';

@Injectable({
  providedIn: 'root',
})
export class ProcurementProjectsStateService extends StateService {
  applicationName = environment.applicationName;

  license$: Observable<TrimbleLicense>;
  userId$: Observable<string>;
  sessionToken$: Observable<SessionToken>;
  myDistributors$: Observable<MyDistributor[]>;
  isPublishItemsForDistributorPricingSuccess$: Observable<any>;
  isPublishItemsForDistributorPricingFailure$: Observable<any>;
  isCreateOrdersSuccess$: Observable<any>;
  isCreateOrdersFailure$: Observable<any>;
  isDigitalOrdersEnabled$: Observable<boolean>;

  constructor(
    private licenseFacade: LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private distributorManagementFacade: DistributorManagementFacade,
    private distributorPricingFacade: DistributorPricingFacade,
    private projectsFacade: ProjectsFacade,
    private ordersFacade: OrdersFacade
  ) {
    super();

    this.license$ = this.licenseFacade.license$;
    this.userId$ = this.licenseFacade.license$.pipe(map((license) => license?.uuid));
    this.sessionToken$ = this.mepAuthenticateFacade.sessionToken$;
    this.myDistributors$ = this.distributorManagementFacade.myDistributors$;
    this.isPublishItemsForDistributorPricingSuccess$ = this.distributorPricingFacade.isPublishPricingItemsSuccess$;
    this.isPublishItemsForDistributorPricingFailure$ = this.distributorPricingFacade.isPublishPricingItemsFailure$;
    this.isCreateOrdersSuccess$ = this.ordersFacade.isCreateOrdersSuccess$;
    this.isCreateOrdersFailure$ = this.ordersFacade.isCreateOrdersFailure$;
    this.isDigitalOrdersEnabled$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.SX_DEV_Digital_Orders));
  }

  loadMyDistributors() {
    this.distributorManagementFacade.loadMyDistributors();
  }

  publishItemsForDistributorPricing(applicationId: string, aggregateId: string, pricingItems: PricingItem[]) {
    this.distributorPricingFacade.publishPricingItems(applicationId, aggregateId, pricingItems);
  }

  createOrders(createOrdersRequest: CreateOrdersRequest) {
    this.ordersFacade.createOrders(createOrdersRequest);
  }
}
