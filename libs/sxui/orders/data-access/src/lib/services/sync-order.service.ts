import {
  Billing,
  CivicAddress,
  Cost,
  CreatedBy,
  CrossReference,
  Delivery,
  Distributor,
  OrderLineResponse,
  OrderLineViewModel,
  OrderResponse,
  Paginated,
  Pricing,
  Project,
  PurchaseOrderItem,
  SyncOrder,
  WorkBreakDown } from '@hcworkspace/sxui/orders/model';
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { OrdersDataAccessConfig } from "../config/orders-data-access.config";
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class SyncOrderService {
  constructor(private httpClient: HttpClient, private config: OrdersDataAccessConfig) {}

  syncOrder(order: OrderResponse, orderLines: OrderLineResponse[], sessionToken: SessionToken): Observable<string> {
    const syncOrder = new SyncOrder();

    // Base Fields
    syncOrder.number = order.number.toString();
    syncOrder.orderDate = new Date().toLocaleDateString();
    syncOrder.orderStatus = "Confirmed";
    syncOrder.glCode = order.erpSync.glCode;

    // Cost Fields
    syncOrder.cost = new Cost();
    syncOrder.cost.total = order.totalCost;
    syncOrder.cost.currency = "USD";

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
    syncOrder.distributor.contactEmail = order.contactEmails[0];

    //Delivery Fields
    syncOrder.delivery = new Delivery();
    syncOrder.delivery.dueDate = order.requiredByDate !== null ? order.requiredByDate.toLocaleString() : null;
    syncOrder.delivery.specialInstructions = order.internalNotes;
    const shipTo = new CivicAddress();
    shipTo.address1 = 'adr1';
    shipTo.address2 = 'adr2';
    shipTo.city = 'city';
    shipTo.country = 'country';
    shipTo.postalCode = 'postalCode';
    shipTo.stateProvince = 'stateService';
    syncOrder.delivery.shipTo = shipTo;

    // Billing Fields
    syncOrder.billing = new Billing();
    const billTo = new CivicAddress();
    billTo.address1 = 'adr1';
    billTo.address2 = 'adr2';
    billTo.city = 'city';
    billTo.country = 'country';
    billTo.postalCode = 'postalCode';
    billTo.stateProvince = 'stateService';
    syncOrder.billing.billTo = billTo;

    // Item Fields
    syncOrder.items = new Array<PurchaseOrderItem>();
    orderLines.forEach((item, index) => {
    // Items Base Fields
    syncOrder.items[index] = new PurchaseOrderItem();
    syncOrder.items[index].componentName = item.componentName;
    syncOrder.items[index].manufacturerName = item.manufacturerName;
    syncOrder.items[index].quantity = item.quantity;
    syncOrder.items[index].totalCost = item.totalCost;

    // Items Pricing Fields
    syncOrder.items[index].pricing = new Pricing();
    syncOrder.items[index].pricing.currency = "USD";
    syncOrder.items[index].pricing.unitPrice = item.unitPrice;
    syncOrder.items[index].pricing.uom = item.uomQuantity === 1000 ? "M" : item.uomQuantity === 100 ? "C": "E"
    syncOrder.items[index].pricing.uomQuantity = item.uomQuantity;
    syncOrder.items[index].pricing.uomType = item.uomQuantity === 1000 ? "M" : item.uomQuantity === 100 ? "C": "E"

    // Items WorkBreakDown Fields
    syncOrder.items[index].workBreakDown = new WorkBreakDown();
    syncOrder.items[index].workBreakDown.costCode = item.costCode;
    syncOrder.items[index].workBreakDown.phase = 'phase';

    // Items Reference Fields
    syncOrder.items[index].references = new Array<CrossReference>();
    if (item.catalogNumber != null) {
      syncOrder.items[index].references.push({
        source: "CatalogNumber", identifier: item.catalogNumber
      });
    }
  });

    return this.httpClient.post<string>(`${this.config.contractorIntegrationURI}/purchaseOrders`, syncOrder);
  }
}
