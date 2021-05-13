import { Component, OnDestroy, OnInit } from '@angular/core';
import { ContractsFacade, ContractsService } from '@hcworkspace/hcui/contracts/data-access';
import { MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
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

  constructor(private gridConfig: ContractsListConfig, private contractsFacade: ContractsFacade, private translocoService: TranslocoService) {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.noDataText = "No data found.";
  }

  ngOnInit() {
    this.contractsFacade.contracts$.pipe(takeWhile(() => this.isAlive)).subscribe((contracts) => {
      this.gridOptions.dataSource = contracts;
    });
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
