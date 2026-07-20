import { Injectable } from '@angular/core';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { RelationshipResponse } from '@hcworkspace/shared/content/distributor/management/model';
import { DistributorPricingFacade } from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import {
  CreateOrdersRequest,
  OrderSummaryResponse,
  ProcurementPage,
  ProjectInfo,
  Paginated,
} from '@hcworkspace/sxui/orders/model';
import { StateService } from '@hcworkspace/sxui/procurement-projects/feature';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { AddressResponse } from '@hcworkspace/shared/platform/projects/model';
import { PricingStatusService } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({
  providedIn: 'root',
})
export class ProcurementProjectsStateService extends StateService {
  applicationName = environment.applicationName;

  license$: Observable<TrimbleLicense>;
  userId$: Observable<string>;
  sessionToken$: Observable<SessionToken>;
  relationships$: Observable<Paginated<RelationshipResponse>>;
  isProjectAddressVisible$: Observable<boolean>;
  isPublishItemsForDistributorPricingSuccess$: Observable<any>;
  isPublishItemsForDistributorPricingFailure$: Observable<any>;
  isCreateOrdersSuccess$: Observable<any>;
  isCreateOrdersFailure$: Observable<any>;
  isDigitalOrdersEnabled$: Observable<boolean>;
  orderSummaries$: Observable<ProcurementPage<OrderSummaryResponse>>;
  isCreateBomEnabled$: Observable<boolean>;
  projectInfo$: Observable<ProjectInfo>;
  address$: Observable<AddressResponse>;
  isSendToERPEnabled$: Observable<boolean>;

  constructor(
    private licenseFacade: LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private distributorManagementFacade: DistributorManagementFacade,
    private distributorPricingFacade: DistributorPricingFacade,
    private projectsFacade: ProjectsFacade,
    private ordersFacade: OrdersFacade,
    private pricingService: PricingStatusService,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    super();

    this.license$ = this.licenseFacade.license$;
    this.userId$ = this.licenseFacade.license$.pipe(map((license) => license?.uuid));
    this.sessionToken$ = this.mepAuthenticateFacade.sessionToken$;
    this.relationships$ = this.distributorManagementFacade.relationships$;
    this.isPublishItemsForDistributorPricingSuccess$ = this.distributorPricingFacade.isPublishPricingItemsSuccess$;
    this.isPublishItemsForDistributorPricingFailure$ = this.distributorPricingFacade.isPublishPricingItemsFailure$;
    this.isCreateOrdersSuccess$ = this.ordersFacade.isCreateOrdersSuccess$;
    this.isCreateOrdersFailure$ = this.ordersFacade.isCreateOrdersFailure$;
    this.isDigitalOrdersEnabled$ = this.featureFlagsApi.featureFlagData$.pipe(
      map((data) => data.SX_DEV_Digital_Orders)
    );
    this.orderSummaries$ = this.ordersFacade.orderSummaries$;
    this.isCreateBomEnabled$ = this.featureFlagsApi.featureFlagData$.pipe(map((data) => data.SX_DEV_CreateBOM));
    this.projectInfo$ = this.ordersFacade.projectInfo$;
    this.isProjectAddressVisible$ = of(environment.features.isProjectAddressVisible);
    this.address$ = this.projectsFacade.address$;
    this.isSendToERPEnabled$ = this.featureFlagsApi.featureFlagData$.pipe(map((data) => data.SX_DEV_SendERP));
  }

  loadOrderSummaries(projectId: string, pageNumber: number, pageSize: number) {
    this.ordersFacade.refreshOrderSummaries();
    this.ordersFacade.loadOrderSummaries(projectId, pageNumber, pageSize);
  }

  loadRelationships(pageNumber: number, pageSize: number, status: string) {
    this.distributorManagementFacade.loadRelationships(pageNumber, pageSize, status);
  }

  deleteRelationship(relationshipId: string) {
    this.distributorManagementFacade.deleteRelationship(relationshipId);
  }

  publishItemsForDistributorPricing(applicationId: string, aggregateId: string, pricingItems: PricingItem[]) {
    this.distributorPricingFacade.publishPricingItems(applicationId, aggregateId, pricingItems);
  }

  createOrders(createOrdersRequest: CreateOrdersRequest) {
    this.ordersFacade.createOrders(createOrdersRequest);
  }

  loadAddress(uuid: string) {
    this.projectsFacade.loadAddress(uuid);
  }

  createHubConnection(pricingRequestId: string, isDialogVisible: boolean) {
    this.pricingService.createHubConnection(pricingRequestId, isDialogVisible);
  }

  stopExistingHubConnection() {
    this.pricingService.stopExistingHubConnection();
  }
}
