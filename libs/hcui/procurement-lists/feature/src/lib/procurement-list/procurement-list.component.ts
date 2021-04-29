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
  raiseOrderVisible = false;

  isPanelOpen$: Observable<boolean>;
  purchaseOrders$: Observable<PurchaseOrder[]>;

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

    this.procurementListsFacade.loadPurchaseOrders();
    this.purchaseOrders$ = this.stateService.purchaseOrders$;
    this.purchaseOrders$ = this.purchaseOrders$.pipe(
      map((purchaseOrders) => purchaseOrders.filter((purchaseOrder) => purchaseOrder.status == 'draft'))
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
    this.raiseOrderVisible = true;
  }

  closeAddItemsDialog(event) {
    this.raiseOrderVisible = event;
  }
}
