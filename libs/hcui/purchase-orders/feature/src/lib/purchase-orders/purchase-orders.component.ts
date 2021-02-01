import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'hcworkspace-purchase-orders',
  templateUrl: './purchase-orders.component.html',
  styleUrls: ['./purchase-orders.component.scss']
})
export class PurchaseOrdersComponent implements OnInit {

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
