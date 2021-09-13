import { Component, OnInit } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorsGridColumnDefinition } from './configuration/distributors-grid-column-definition';
import { DistributorsGridConfig } from './configuration/distributors-grid.config';

@Component({
  selector: 'mep-distributors-grid',
  templateUrl: './distributors-grid.component.html',
  styleUrls: ['./distributors-grid.component.scss'],
  providers: [DistributorsGridConfig, DistributorsGridColumnDefinition],
})
export class DistributorsGridComponent implements OnInit {
  gridOptions: MEPGridOptions;

  constructor(private gridConfig: DistributorsGridConfig) {}

  ngOnInit() {
    this.gridOptions = this.setupGridOptions();

    this.gridOptions.dataSource = <any>[
      {
        distributorId: '234235',
        distributorName: 'AMP',
        distributorAddress: '206 Tanglewood Rd., Jamestown, NY 14701',
        statusChangeDate: '03/11/2021 06:29pm',
      },
      {
        distributorId: '23798',
        distributorName: 'Associated of Los Angeles',
        distributorAddress: '68 Edgefield St., Danville, VA 24540',
        statusChangeDate: '04/11/2021 06:29pm',
      },
      {
        distributorId: '345345',
        distributorName: 'Average Market Price - Canada',
        distributorAddress: '9979 E. Newbridge St., West Fargo, ND 58078',
        statusChangeDate: '04/11/2021 06:29pm',
      },
    ];
  }

  private setupGridOptions(): MEPGridOptions {
    const options = this.gridConfig.getGridOptions();
    // config
    options.sorting.mode = 'multiple';
    options.allowColumnReordering = false;    
    options.editing.allowUpdating = false;
    options.showBorders = true;
    options.showColumnLines = false;
    options.showColumnHeaders = true;

    return options;
  }
}
