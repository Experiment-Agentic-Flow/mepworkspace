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
  hasDistributors = false;

  constructor(private gridConfig: DistributorsGridConfig) {}

  ngOnInit() {
    this.gridOptions = this.setupGridOptions();
    this.gridOptions.dataSource = <any>[];
    this.hasDistributors = (this.gridOptions.dataSource as any[]).length > 0;
  }

  private setupGridOptions(): MEPGridOptions {
    const options = this.gridConfig.getGridOptions();
    options.editing.allowUpdating = false;

    return options;
  }
}
