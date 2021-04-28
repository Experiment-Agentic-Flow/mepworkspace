import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Observable } from 'rxjs';
import { PurchaseOrder } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'hcworkspace-procurement-list-raise-order',
  templateUrl: './procurement-list-raise-order.component.html',
  styleUrls: ['./procurement-list-raise-order.component.scss'],
})
export class ProcurementListRaiseOrderComponent implements OnInit {
  isPanelOpen$: Observable<boolean>;
  openPurchaseOrder = false;
  totalItems = 0;

  @Input() currentPurchaseOrder: { id: string; poNumber: any };
  @Input() raiseOrderVisible: boolean = false;
  @Input() purchaseOrders: PurchaseOrder[];
  @Output() public closeDialog = new EventEmitter<any>();
  @Output() public addPurchaseOrder = new EventEmitter<PurchaseOrder>();
  @Output() public deleteContact = new EventEmitter<string>();
  @Output() public purchaseOrderChanged = new EventEmitter<any>();

  @Output() public open = new EventEmitter<boolean>();
  @Output() public close = new EventEmitter<boolean>();

  constructor() {}

  ngOnInit(): void {}

  onCancelAddItems() {
    this.raiseOrderVisible = false;
  }

  onAddItems() {
    this.raiseOrderVisible = false;
  }

  searchPurchaseOrdersFn(term: string, item: any) {
    term = term.toLocaleLowerCase();
    const translatedName: string = item.poNumber.toLocaleLowerCase();
    return translatedName.indexOf(term) > -1;
  }

  onSelectionChanged(event) {
    this.purchaseOrderChanged.emit(event.code);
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
