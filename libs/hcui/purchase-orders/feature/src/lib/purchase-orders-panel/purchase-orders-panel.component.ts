import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-purchase-orders-panel',
  templateUrl: './purchase-orders-panel.component.html',
  styleUrls: ['./purchase-orders-panel.component.scss']
})
export class PurchaseOrdersPanelComponent implements OnInit {

  @Input('isPanelOpen') public isPanelOpen: boolean = false;
  @Output() public closePurchaseOrdersPanel = new EventEmitter<any>();

  constructor() { }

  ngOnInit(): void {
  }

  closePanel() {
    this.closePurchaseOrdersPanel.emit("close");
  }
}
