import { Component, OnDestroy, OnInit } from '@angular/core';
import { ContractsFacade } from '@hcworkspace/hcui/contracts/data-access';
import { MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { takeWhile } from 'rxjs/operators';
import { ContractsListConfig } from './configuration/contracts-list.config';

@Component({
  selector: 'mep-contracts-list',
  templateUrl: './contracts-list.component.html',
  styleUrls: ['./contracts-list.component.scss'],
})
export class ContractsListComponent implements OnInit, OnDestroy {
  gridOptions: MEPGridOptions;
  isAlive = true;

  constructor(
    private gridConfig: ContractsListConfig,
    private contractsFacade: ContractsFacade,
  ) {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.noDataText = 'No data found.';
    this.gridOptions.onSelectionChanged = (event) => {
      this.selectContract(event.selectedRowsData[0].id);
    };
  }

  ngOnInit() {
    this.selectContract(undefined);
    this.contractsFacade.contracts$.pipe(takeWhile(() => this.isAlive)).subscribe((contracts) => {
      this.gridOptions.dataSource = contracts;
    });
  }

  ngOnDestroy() {
    this.isAlive = false;
  }

  selectContract(id: string) {
    this.contractsFacade.selectContract(id);
  }
}
