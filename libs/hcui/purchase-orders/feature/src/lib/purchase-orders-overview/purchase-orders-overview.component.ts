import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'hcworkspace-purchase-orders-overview',
  templateUrl: './purchase-orders-overview.component.html',
  styleUrls: ['./purchase-orders-overview.component.scss']
})
export class PurchaseOrdersOverviewComponent implements OnInit {

  isCreatePurchaseOrderPanelOpen: boolean;

  constructor() { }

  ngOnInit() {
  }

  createNewPurchaseOrder()
  {
    this.isCreatePurchaseOrderPanelOpen = true;
  }

  closePurchaseOrdersPanel() {
    this.isCreatePurchaseOrderPanelOpen = false;
  }
}
