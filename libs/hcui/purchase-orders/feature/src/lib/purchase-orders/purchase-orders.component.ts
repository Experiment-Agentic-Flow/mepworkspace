import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'hcworkspace-purchase-orders',
  templateUrl: './purchase-orders.component.html',
  styleUrls: ['./purchase-orders.component.scss'],
})
export class PurchaseOrdersComponent implements OnInit {
  isPurchaseOrdersPanelOpen: boolean;

  constructor() {}

  ngOnInit() {}

  openPurchaseOrdersPanel() {
    this.isPurchaseOrdersPanelOpen = true;
  }

  closePurchaseOrdersPanel() {
    this.isPurchaseOrdersPanelOpen = false;
  }
}
