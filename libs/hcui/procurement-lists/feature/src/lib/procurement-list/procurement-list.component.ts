import { Component, OnDestroy, OnInit } from '@angular/core';
import { EstimateLineItemService, RequestOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { ProcurementListsFacade } from '@hcworkspace/hcui/procurement-lists/data-access';
import DataSource from 'devextreme/data/data_source';
import { combineLatest, Observable } from 'rxjs';
import { takeWhile, map } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { PurchaseOrder } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-procurement-list',
  templateUrl: './procurement-list.component.html',
  styleUrls: ['./procurement-list.component.scss'],
})
export class ProcurementListComponent implements OnInit, OnDestroy {
  isAlive = true;
  procurementListItems: DataSource;
  addPurchaseOrderDialogVisible = false;

  isPanelOpen$: Observable<boolean>;
  purchaseOrders$: Observable<PurchaseOrder[]>;
  isOpenPurchaseOrder = false;
  numberOfSelectedItems = 0;

  constructor(
    private stateService: StateService,
    private estimateLineItemService: EstimateLineItemService,
    private procurementListsFacade: ProcurementListsFacade
  ) {}

  ngOnInit() {
    this.isPanelOpen$ = this.procurementListsFacade.isPanelOpen$;

    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(([selectedEstimateId, accessToken]) => {
        const filter = {
          estimateId: selectedEstimateId,
        };
        const requestOptions: RequestOptions = {
          filterOptions: filter,
        };
        this.procurementListItems = this.estimateLineItemService.loadItems(
          this.procurementListItems,
          accessToken,
          requestOptions
        );
      });

    this.preparePurchaseOrders();
  }

  private preparePurchaseOrders() {
    this.procurementListsFacade.loadPurchaseOrders();
    this.purchaseOrders$ = this.stateService.purchaseOrders$.pipe(
      // Filter only draft purchase orders
      map((purchaseOrders) => purchaseOrders.filter((purchaseOrder) => purchaseOrder.status === 'draft')),
      // Sort purchase orders
      map((purchaseOrders) =>
        purchaseOrders.sort((a: PurchaseOrder, b: PurchaseOrder) => {
          if (a.poNumber < b.poNumber) return -1;
          if (a.poNumber > b.poNumber) return 1;
          return 0;
        })
      )
    );
  }

  openProcurementListsPanel() {
    this.procurementListsFacade.openSliderPanel();
  }

  closeProcurementListsPanel() {
    this.procurementListsFacade.closeSliderPanel();
  }

  ngOnDestroy() {
    this.isAlive = false;
  }

  openAddItemsDialog() {
    this.isOpenPurchaseOrder = false;
    this.addPurchaseOrderDialogVisible = true;
  }

  closeAddItemsDialog(event) {
    this.addPurchaseOrderDialogVisible = event.dialogVisible;
    this.isOpenPurchaseOrder = event.openPurchaseOrder;
  }

  addToExistingPurchaseOrder(event) {
    this.isOpenPurchaseOrder = event.openPurchaseOrder;
  }

  assignNumberOfSelectedItems(event: number) {
    this.numberOfSelectedItems = event;
  }
}
