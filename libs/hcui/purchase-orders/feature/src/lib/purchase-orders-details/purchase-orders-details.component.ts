import { Component, EventEmitter, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-purchase-orders-details',
  templateUrl: './purchase-orders-details.component.html',
  styleUrls: ['./purchase-orders-details.component.scss']
})
export class PurchaseOrdersDetailsComponent implements OnInit {

  @Output() public closePurchaseOrdersPanel = new EventEmitter<any>();

  constructor() { }

  ngOnInit(): void {
  }

  closePanel() {
    this.closePurchaseOrdersPanel.emit("close");
  }

}
