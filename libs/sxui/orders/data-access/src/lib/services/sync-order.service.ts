import {
  Billing,
  Cost,
  CreatedBy,
  CrossReference,
  Delivery,
  Distributor,
  OrderLineResponse,
  OrderResponse,
  Project,
  PurchaseOrderItem,
  SyncOrder,
  SyncPricing,
  WorkBreakDown,
} from '@hcworkspace/sxui/orders/model';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { HttpClient } from '@angular/common/http';
import { CivicAddress } from '@hcworkspace/shared/user-interface/mep-civic-address';
import { CONTRACTOR_INTEGRATION_BASE_URI } from '@hcworkspace/shared/content/distributor/management/tokens';

@Injectable({
  providedIn: 'root',
})
export class SyncOrderService {
  constructor(
    @Inject(CONTRACTOR_INTEGRATION_BASE_URI) private baseUri: string,
    private httpClient: HttpClient
  ) {}

  syncOrder(order: OrderResponse, orderLines: OrderLineResponse[], sessionToken: SessionToken): Observable<string> {
    const syncOrder = new SyncOrder();

    // Base Fields
    syncOrder.number = order.number.toString();
    syncOrder.orderDate = new Date().toLocaleDateString();
    syncOrder.orderStatus = 'Confirmed';
    syncOrder.glCode = order.erpSync.glCode;

    // Cost Fields
    syncOrder.cost = new Cost();
    syncOrder.cost.total = order.totalCost;
    syncOrder.cost.currency = 'USD';

    // Created By Fields
    syncOrder.createdBy = new CreatedBy();

    syncOrder.createdBy.userId = sessionToken.uuid;
    syncOrder.createdBy.name = sessionToken.name;
    syncOrder.createdBy.email = sessionToken.email;

    // Project Fields
    syncOrder.project = new Project();
    syncOrder.project.projectId = order.projectId;
    syncOrder.project.name = order.projectName;
    syncOrder.project.number = order.erpSync.erpJobCode;

    // Distributor Fields
    syncOrder.distributor = new Distributor();
    syncOrder.distributor.distributorId = order.erpSync.vendorCode;
    syncOrder.distributor.name = order.supplierName;
    syncOrder.distributor.contactEmail = order.contactEmails ? order.contactEmails[0] : undefined;

    //Delivery Fields
    syncOrder.delivery = new Delivery();
    syncOrder.delivery.dueDate = order.requiredByDate !== null ? order.requiredByDate.toLocaleString() : null;
    syncOrder.delivery.specialInstructions = order.internalNotes;
    syncOrder.delivery.method = order.deliveryMethod;

    const shipTo = new CivicAddress();
    shipTo.address1 = order.delivery.address1;
    shipTo.address2 = order.delivery.address2;
    shipTo.city = order.delivery.city;
    shipTo.country = order.delivery.country;
    shipTo.postalCode = order.delivery.postalCode;
    shipTo.stateProvince = order.delivery.stateProvince;
    syncOrder.delivery.shipTo = this.allPropertiesAreNull(shipTo) ? null : shipTo;

    // Billing Fields
    syncOrder.billing = new Billing();
    const billTo = new CivicAddress();
    billTo.address1 = order.billing.address1;
    billTo.address2 = order.billing.address2;
    billTo.city = order.billing.city;
    billTo.country = order.billing.country;
    billTo.postalCode = order.billing.postalCode;
    billTo.stateProvince = order.billing.stateProvince;
    syncOrder.billing.billTo = billTo;

    // Item Fields
    syncOrder.items = new Array<PurchaseOrderItem>();
    orderLines.forEach((item, index) => {
      // Items Base Fields
      syncOrder.items[index] = new PurchaseOrderItem();
      syncOrder.items[index].componentName = item.componentName;
      syncOrder.items[index].manufacturerName = item.manufacturerName;
      syncOrder.items[index].quantity = item.requestPricing.quantity;
      syncOrder.items[index].totalCost = item.requestPricing.totalPrice;

      // Items Pricing Fields
      syncOrder.items[index].pricing = new SyncPricing();
      syncOrder.items[index].pricing.currency = 'USD';
      syncOrder.items[index].pricing.unitPrice = item.requestPricing.unitPrice;
      syncOrder.items[index].pricing.uom =
        item.requestPricing.uomQuantity === 1000 ? 'M' : item.requestPricing.uomQuantity === 100 ? 'C' : 'E';
      syncOrder.items[index].pricing.uomQuantity = item.requestPricing.uomQuantity;
      syncOrder.items[index].pricing.uomType =
        item.requestPricing.uomQuantity === 1000 ? 'M' : item.requestPricing.uomQuantity === 100 ? 'C' : 'E';

      // Items WorkBreakDown Fields
      syncOrder.items[index].workBreakDown = new WorkBreakDown();
      syncOrder.items[index].workBreakDown.costCode = item.costCode;
      syncOrder.items[index].workBreakDown.phase = 'phase';

      // Items Reference Fields
      syncOrder.items[index].references = new Array<CrossReference>();
      if (item.catalogNumber != null) {
        syncOrder.items[index].references.push({
          source: 'CatalogNumber',
          identifier: item.catalogNumber,
        });
      }
    });

    return this.httpClient.post<string>(`${this.baseUri}/v3/purchaseOrders`, syncOrder);
  }

  private allPropertiesAreNull(obj: any): boolean {
    return Object.values(obj).every((val) => val === null);
  }
}
