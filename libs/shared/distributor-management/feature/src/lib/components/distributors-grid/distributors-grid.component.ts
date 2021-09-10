import { Component, OnInit } from '@angular/core';
import { createScrollOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorsGridConfig } from './configuration/distributors-grid.config';

@Component({
  selector: 'mep-distributors-grid',
  templateUrl: './distributors-grid.component.html',
  styleUrls: ['./distributors-grid.component.scss'],
})
export class DistributorsGridComponent implements OnInit {
  gridOptions: MEPGridOptions;

  constructor(private gridConfig: DistributorsGridConfig) {}

  ngOnInit() {
    this.gridOptions = this.setupGridOptions();

    this.gridOptions.dataSource = <any>[
      { distributorId: 'test1', distributorName: 'test1',  },
      { distributorId: 'test2', distributorName: 'test2' },
    ];
  }

  private setupGridOptions(): MEPGridOptions {
    const options = this.gridConfig.getGridOptions();
    // config
    options.sorting.mode = 'multiple';
    options.remoteOperations = true;
    options.allowColumnReordering = false;
    options.editing.allowUpdating = false;

    return options;
  }
}
