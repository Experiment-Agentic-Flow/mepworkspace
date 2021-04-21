import { Component, OnInit } from '@angular/core';
import { ProcurementListsFacade } from '@hcworkspace/hcui/procurement-lists/data-access';
import { StateService } from '../application-services/state.service';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { PurchaseOrder } from '@hcworkspace/hcui/purchase-orders/data-access';

@Component({
  selector: 'hcworkspace-procurement-lists',
  templateUrl: './procurement-lists.component.html',
  styleUrls: ['./procurement-lists.component.scss'],
})
export class ProcurementListsComponent implements OnInit {
  isPanelOpen$: Observable<boolean>;
  raiseOrderVisible = false;
  openPurchaseOrder = false;
  totalItems = 0;
  sortedPurchaseOrders$: Observable<any[]>;
  purchaseOrders$: Observable<PurchaseOrder[]>;

  constructor(private procurementListsFacade: ProcurementListsFacade, private stateService: StateService) {}

  ngOnInit(): void {
    this.isPanelOpen$ = this.procurementListsFacade.isPanelOpen$;
    this.procurementListsFacade.loadPurchaseOrders();
    this.purchaseOrders$ = this.stateService.purchaseOrders$;
    this.purchaseOrders$ = this.purchaseOrders$.pipe(
      map((purchaseOrders) => purchaseOrders.filter((purchaseOrder) => purchaseOrder.status == 'Draft'))
    );
  }

  openProcurementListsPanel() {
    this.procurementListsFacade.openSliderPanel();
  }

  openAddItemsDialog() {
    this.raiseOrderVisible = true;
  }

  onCancelAddItems() {
    this.raiseOrderVisible = false;
  }

  onAddItems() {
    this.raiseOrderVisible = false;
  }

  closeProcurementListsPanel() {
    this.procurementListsFacade.closeSliderPanel();
  }

  searchPurchaseOrdersFn(term: string, item: any) {
    term = term.toLocaleLowerCase();
    const translatedName: string = item.name.toLocaleLowerCase();
    return translatedName.indexOf(term) > -1;
  }
}
