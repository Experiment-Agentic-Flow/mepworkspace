import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { PurchaseOrder } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-procurement-list-raise-order',
  templateUrl: './procurement-list-raise-order.component.html',
  styleUrls: ['./procurement-list-raise-order.component.scss'],
})
export class ProcurementListRaiseOrderComponent implements OnInit {
  @Input() isOpenPurchaseOrder = false;
  @Input() totalItems = 0;

  currentPurchaseOrder: PurchaseOrder;
  @Input() dialogVisible = false;
  @Input() purchaseOrders: PurchaseOrder[];

  @Output() public addPurchaseOrder = new EventEmitter<any>();
  @Output() public purchaseOrderChanged = new EventEmitter<any>();

  @Output() public closeDialog = new EventEmitter<any>();

  @ViewChild('chosepurchaseorders') public purchaseOrderNgSelect;

  constructor() {}

  ngOnInit(): void {}

  onCancelAddItems() {
    this.isOpenPurchaseOrder = false;
    this.currentPurchaseOrder = null;
    this.purchaseOrderNgSelect.handleClearClick();
    this.closeDialog.emit({ dialogVisible: false, openPurchaseorder: false });
  }

  onAddItems() {
    this.addPurchaseOrder.emit({
      openPurchaseOrder: this.isOpenPurchaseOrder,
      purchaseOrder: this.currentPurchaseOrder,
    });
    this.closeDialog.emit(false);
  }

  searchPurchaseOrdersFn(term: string, item: any) {
    term = term.toLocaleLowerCase();
    const lowerCasePoNumber: string = item.poNumber.toLocaleLowerCase();
    return lowerCasePoNumber.indexOf(term) > -1;
  }

  onSelectionChanged(event) {
    this.currentPurchaseOrder = event;
  }

  onSearch(event) {
    const searchTerm = event.term;
    if (searchTerm === '') {
      this.currentPurchaseOrder = null;
      const emptyCode = '';
      this.purchaseOrderChanged.emit(emptyCode);
    }
  }
}
