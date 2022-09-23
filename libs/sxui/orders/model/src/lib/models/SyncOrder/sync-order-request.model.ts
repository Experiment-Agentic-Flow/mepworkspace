import { DateTime } from '@grapecity/wijmo';
import { MepAuthenticateFacade } from "@hcworkspace/shared-platform-mep-authenticate-data-access";
import { OrderLineViewModel } from "../order-line-view.model";
import { OrderViewModel } from "../order-view.model";
import { Billing } from "./billing.model";
import { CivicAddress } from "./civic-address.model";
import { Cost } from "./cost.model";
import { CreatedBy } from "./created-by.model";
import { CrossReference } from "./cross-reference.model";
import { Delivery } from "./delivery.model";
import { Distributor } from "./distributor.model";
import { Pricing } from "./pricing.model";
import { Project } from "./project.model";
import { PurchaseOrderItem } from "./purchase-order-item.model";
import { WorkBreakDown } from "./work-break-down.model";

export class SyncOrderRequest {
  number: string;
  orderDate: string;
  orderStatus: string;
  glCode: string;
  cost: Cost;
  createdBy: CreatedBy;
  project: Project;
  distributor: Distributor;
  billing: Billing;
  delivery: Delivery;
  items: PurchaseOrderItem[];

  public createOrderRequest(order: OrderViewModel, orderLines: OrderLineViewModel[], mepAuthenticateFacade: MepAuthenticateFacade){
    const erpOrder: SyncOrderRequest = new SyncOrderRequest();

    // Base Fields
    erpOrder.number = order.purchaseOrderNo.toString();
    erpOrder.orderDate = new Date().toLocaleDateString();
    erpOrder.orderStatus = "Confirmed";
    erpOrder.glCode = '1515';

    // Cost Fields
    erpOrder.cost = new Cost();
    erpOrder.cost.total = order.totalOrderCost;
    erpOrder.cost.currency = "USD";

    // Created By Fields
    erpOrder.createdBy = new CreatedBy();
    mepAuthenticateFacade.userId$.subscribe((userId)=> {
      erpOrder.createdBy.userId = userId;
    });
    mepAuthenticateFacade.userName$.subscribe((userName)=> {
      erpOrder.createdBy.name = userName;
    });
    mepAuthenticateFacade.userEmail$.subscribe((userEmail)=> {
      erpOrder.createdBy.email = userEmail;
    });

    // Project Fields
    erpOrder.project = new Project();
    erpOrder.project.projectId = order.projectId;
    erpOrder.project.name = order.projectName;
    erpOrder.project.number = 'CTP001';

    // Distributor Fields
    erpOrder.distributor = new Distributor();
    erpOrder.distributor.distributorId = '500';
    erpOrder.distributor.name = order.supplierName;
    erpOrder.distributor.contactEmail = order.contactEmails[0];

    //Delivery Fields
    erpOrder.delivery = new Delivery();
    erpOrder.delivery.dueDate = order.requiredByDate.toLocaleDateString();
    erpOrder.delivery.specialInstructions = order.internalNotes;

    // Billing Fields
    erpOrder.billing = new Billing();
    const billTo = new CivicAddress();
    billTo.address1 = 'adr1';
    billTo.address2 = 'adr2';
    billTo.city = 'city';
    billTo.country = 'country';
    billTo.postalCode = 'postalCode';
    billTo.stateProvince = 'stateService';
    erpOrder.billing.billTo = billTo;

    // Item Fields
    erpOrder.items = new Array<PurchaseOrderItem>();
    orderLines.forEach((item, index) => {
    // Items Base Fields
    erpOrder.items[index] = new PurchaseOrderItem();
    erpOrder.items[index].componentName = item.description;
    erpOrder.items[index].manufacturerName = item.manufacturer;
    erpOrder.items[index].quantity = item.quantity;
    erpOrder.items[index].totalCost = item.totalPrice;

    // Items Pricing Fields
    erpOrder.items[index].pricing = new Pricing();
    erpOrder.items[index].pricing.currency = "USD";
    erpOrder.items[index].pricing.unitPrice = item.unitPrice;
    erpOrder.items[index].pricing.uom = item.uom === 1000 ? "M" : item.uom === 100 ? "C": "E"
    erpOrder.items[index].pricing.uomQuantity = item.uom;
    erpOrder.items[index].pricing.uomType = 'uomType';

    // Items WorkBreakDown Fields
    erpOrder.items[index].workBreakDown = new WorkBreakDown();
    erpOrder.items[index].workBreakDown.costCode = '050100';
    erpOrder.items[index].workBreakDown.phase = 'phase';

    // Items Reference Fields
    erpOrder.items[index].references = new Array<CrossReference>();
    if (item.catalogNumber != null) {
      erpOrder.items[index].references.push({
        source: "CatalogNumber", identifier: item.catalogNumber
      });
    }
  });

    return erpOrder;
  }
}
