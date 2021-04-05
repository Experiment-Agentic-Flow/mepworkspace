import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';
import { PurchaseOrder } from '@hcworkspace/data-models/contract-management-models';
import * as PurchaseOrdersAction from './purchase-orders.actions';
import { PurchaseOrdersState } from './purchase-orders.reducer';
import { purchaseOrdersQuery } from './purchase-orders.selectors';

@Injectable()
export class PurchaseOrdersFacade {
  purchaseOrders$ = this.store.select(purchaseOrdersQuery.getPurchaseOrders);
  loadedPurchaseOrdersStatus$ = this.store.select(purchaseOrdersQuery.getLoadedPurchaseOrdersStatus);
  busySpinnerStatus$ = this.store.select(purchaseOrdersQuery.getBusySpinnerStatus);
  isPanelOpen$ = this.store.select(purchaseOrdersQuery.getStatusPanel);

  constructor(private store: Store<PurchaseOrdersState>) {}

  loadPurchaseOrders() {
    this.store.dispatch(PurchaseOrdersAction.loadPurchaseOrders());
  }

  savePurchaseOrder(purchaseOrder: PurchaseOrder) {
    this.store.dispatch(PurchaseOrdersAction.savePurchaseOrder({ payload: purchaseOrder }));
  }

  deletePurchaseOrder(purchaseOrderId: string) {
    this.store.dispatch(PurchaseOrdersAction.deletePurchaseOrder({ payload: purchaseOrderId }));
  }

  openSliderPanel() {
    this.store.dispatch(PurchaseOrdersAction.openPanel());
  }

  closeSliderPanel() {
    this.store.dispatch(PurchaseOrdersAction.closePanel());
  }
  
  loadSites() {
    this.store.dispatch(PurchaseOrdersAction.loadSites());
  }

  loadContacts() {
    this.store.dispatch(PurchaseOrdersAction.loadContacts());
  }
}
