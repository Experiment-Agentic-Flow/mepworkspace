import { EstimateLineItemService, FilterOptions, RequestOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Component, OnDestroy, OnInit } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import { MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { StateService } from '../application-services/state.service';
import { takeWhile } from 'rxjs/operators';
import { ProcurementListConfigFactory } from './configuration/procurement-list-grid-config-factory';
import { combineLatest, Observable } from 'rxjs';

@Component({
  selector: 'hcworkspace-procurement-list',
  templateUrl: './procurement-list.component.html',
  styleUrls: ['./procurement-list.component.scss'],
})
export class ProcurementListComponent implements OnInit, OnDestroy {
  gridOptions: MEPGridOptions;
  dataSource: DataSource;

  currencySymbol$: Observable<string>;
  filter: FilterOptions;
  alive = true;

  constructor(
    private stateService: StateService,
    private estimateLineItemService: EstimateLineItemService,
    private gridConfigFactory: ProcurementListConfigFactory
  ) {
    this.stateService.contentViewType$.pipe(takeWhile(() => this.alive)).subscribe((viewType) => {
      this.gridOptions = this.gridConfigFactory.getGridOptions(viewType);
      this.createGridOptions();
    });
  }

  ngOnInit(): void {
    const filter = { estimateId: '75db3ee2-c57b-456f-850a-8d92f4f20d2f' };
    const requestOptions: RequestOptions = {
      filterOptions: filter,
    };
    this.dataSource = this.estimateLineItemService.loadItems(
      this.dataSource,
      '6f4d20ce2a8966d1a2cbca1589f963fd',
      requestOptions
    );
    this.gridOptions.dataSource = this.dataSource;

    // combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
    //   .pipe(takeWhile(() => this.alive))
    //   .subscribe(([selectedEstimateId, accessToken]) => {
    //     this.filter = {
    //       estimateId: selectedEstimateId,
    //     };
    //     const requestOptions: RequestOptions = {
    //       filterOptions: this.filter,
    //     };
    //     this.dataSource = this.estimateLineItemService.loadItems(this.dataSource, accessToken, requestOptions);
    //   });
    // this.gridOptions.dataSource = this.dataSource;
  }
  createGridOptions() {
    this.gridOptions.remoteOperations = true;
  }
  ngOnDestroy() {
    this.alive = false;
  }
}
