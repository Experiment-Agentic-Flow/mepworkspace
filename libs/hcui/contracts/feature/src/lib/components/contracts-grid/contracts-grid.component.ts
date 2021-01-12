import { Component, OnInit } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { ContractsGridConfig } from './configuration/contracts-grid.config';
import { ContractsFacade } from '@hcworkspace/hcui/contracts/data-access';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-contracts-grid',
  templateUrl: './contracts-grid.component.html',
  styleUrls: ['./contracts-grid.component.scss']
})
export class ContractsGridComponent implements OnInit {
  gridOptions: MEPGridOptions;

  constructor(private contractsGridConfig: ContractsGridConfig, private contractsFacade: ContractsFacade) {
    this.gridOptions = this.contractsGridConfig.options;

    this.contractsFacade.contracts$.pipe(take(1)).subscribe(contracts => {
      this.gridOptions.dataSource = contracts;
    });
  }

  ngOnInit() {
    this.gridOptions.allowColumnReordering = false;
    this.gridOptions.editing.allowUpdating = false;
    /* this.gridOptions.columns = [
      {
        caption:'',
        dataField:'',
        editorOptions: {
          show
        }
      }
    ] */
  }
}
