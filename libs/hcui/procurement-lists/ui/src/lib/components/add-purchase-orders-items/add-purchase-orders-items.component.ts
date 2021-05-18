import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { PurchaseOrder } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-add-purchase-orders-items',
  templateUrl: './add-purchase-orders-items.component.html',
  styleUrls: ['./add-purchase-orders-items.component.scss'],
})
export class AddPurchaseOrdersItemsComponent implements OnInit {
  showWarningUnselectedPurchaseOrder = false;
  @Input() isOpenPurchaseOrder = false;
  @Input() numberOfSelectedItems = 0;

  currentPurchaseOrder: PurchaseOrder;
  @Input() dialogVisible = false;
  @Input() purchaseOrders: PurchaseOrder[];

  @Output() public addPurchaseOrder = new EventEmitter<any>();
  @Output() public purchaseOrderChanged = new EventEmitter<any>();

  @Output() public closeDialog = new EventEmitter<any>();

  @ViewChild('chosePurchaseOrdersChild') public purchaseOrderNgSelect;

  constructor() {}

  ngOnInit(): void {}

  onCancelAddItems() {
    this.showWarningUnselectedPurchaseOrder = false;
    this.isOpenPurchaseOrder = false;
    this.currentPurchaseOrder = null;
    this.purchaseOrderNgSelect.handleClearClick();
    this.closeDialog.emit({ dialogVisible: false, openPurchaseorder: false });
  }

  onAddItems() {
    if (this.currentPurchaseOrder) {
      this.addPurchaseOrder.emit({
        openPurchaseOrder: this.isOpenPurchaseOrder,
        purchaseOrder: this.currentPurchaseOrder,
      });
      this.closeDialog.emit(false);
    } else {
      this.showWarningUnselectedPurchaseOrder = true;
    }
  }

  searchPurchaseOrdersFn(term: string, item: any) {
    term = term.toLocaleLowerCase();
    const lowerCasePoNumber: string = item.poNumber.toLocaleLowerCase();
    return lowerCasePoNumber.indexOf(term) > -1;
  }

  onSelectionChanged(event) {
    this.showWarningUnselectedPurchaseOrder = false;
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
