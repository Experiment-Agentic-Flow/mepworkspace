import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';
import { PurchaseOrder } from '../models/purchase-order';
import { loadPurchaseOrders, loadSites, savePurchaseOrder } from './purchase-orders.actions';
import { PurchaseOrdersState } from './purchase-orders.reducer';
import { purchaseOrdersQuery } from './purchase-orders.selectors';

@Injectable()
export class PurchaseOrdersFacade {
  purchaseOrders$ = this.store.select(purchaseOrdersQuery.getPurchaseOrders);
  loadedPurchaseOrdersStatus$ = this.store.select(purchaseOrdersQuery.getLoadedPurchaseOrdersStatus);
  busySpinnerStatus$ = this.store.select(purchaseOrdersQuery.getBusySpinnerStatus);

  constructor(private store: Store<PurchaseOrdersState>) {}

  loadPurchaseOrders() {
    this.store.dispatch(loadPurchaseOrders());
  }

  savePurchaseOrder(purchaseOrder: PurchaseOrder) {
    this.store.dispatch(savePurchaseOrder({ payload: purchaseOrder }));
  }

  loadSites() {
    this.store.dispatch(loadSites());
  }
}
