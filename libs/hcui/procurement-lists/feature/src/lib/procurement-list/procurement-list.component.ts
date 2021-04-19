import { Component, OnDestroy, OnInit } from '@angular/core';
import { EstimateLineItemService, RequestOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { ProcurementListsFacade } from '@hcworkspace/hcui/procurement-lists/data-access';
import DataSource from 'devextreme/data/data_source';
import { combineLatest, Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Component({
  selector: 'mep-procurement-list',
  templateUrl: './procurement-list.component.html',
  styleUrls: ['./procurement-list.component.scss'],
})
export class ProcurementListComponent implements OnInit, OnDestroy {
  isAlive = true;
  procurementListItems: DataSource;

  isPanelOpen$: Observable<boolean>;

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
}
