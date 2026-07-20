import { Observable } from 'rxjs';
import { PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  CreateOrdersRequest,
  OrderSummaryResponse,
  ProcurementPage,
  ProjectInfo,
} from '@hcworkspace/sxui/orders/model';
import { AddressResponse } from '@hcworkspace/shared/platform/projects/model';
import { Paginated } from '@hcworkspace/sxui/procurement-projects/model';
import { RelationshipResponse } from '@hcworkspace/shared/content/distributor/management/model';

export abstract class StateService {
  abstract applicationName: string;

  abstract license$: Observable<any>;
  abstract userId$: Observable<string>;
  abstract sessionToken$: Observable<SessionToken>;
  abstract relationships$: Observable<Paginated<RelationshipResponse>>;
  abstract isPublishItemsForDistributorPricingSuccess$: Observable<any>;
  abstract isPublishItemsForDistributorPricingFailure$: Observable<any>;
  abstract isCreateOrdersSuccess$: Observable<any>;
  abstract isCreateOrdersFailure$: Observable<any>;
  abstract isDigitalOrdersEnabled$: Observable<boolean>;
  abstract isSendToERPEnabled$: Observable<boolean>;
  abstract orderSummaries$: Observable<ProcurementPage<OrderSummaryResponse>>;
  abstract isCreateBomEnabled$: Observable<boolean>;
  abstract projectInfo$: Observable<ProjectInfo>;
  abstract address$: Observable<AddressResponse>;

  abstract loadRelationships(pageNumber: number, pageSize: number, status: string);
  abstract deleteRelationship(relationshipId: string);
  abstract loadOrderSummaries(projectId: string, pageNumber: number, pageSize: number);
  abstract publishItemsForDistributorPricing(applicationId: string, aggregateId: string, pricingItem: PricingItem[]);
  abstract createOrders(createOrdersRequest: CreateOrdersRequest);
  abstract loadAddress(uuid: string);
  abstract createHubConnection(pricingRequestId: string, isDialogVisible: boolean);
  abstract stopExistingHubConnection();
}
