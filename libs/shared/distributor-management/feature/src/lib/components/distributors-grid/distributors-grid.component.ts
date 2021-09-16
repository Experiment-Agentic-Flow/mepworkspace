import { Component, OnInit } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorsGridColumnDefinition } from './configuration/distributors-grid-column-definition';
import { DistributorsGridConfig } from './configuration/distributors-grid.config';
import { DistributorManagementFacade } from '@hcworkspace/shared/distributor-management/data-access';

@Component({
  selector: 'mep-distributors-grid',
  templateUrl: './distributors-grid.component.html',
  styleUrls: ['./distributors-grid.component.scss'],
  providers: [DistributorsGridConfig, DistributorsGridColumnDefinition],
})
export class DistributorsGridComponent implements OnInit {
  gridOptions: MEPGridOptions;

  constructor(
    private gridConfig: DistributorsGridConfig,
    private distributorManagementFacade: DistributorManagementFacade
  ) {}

  ngOnInit() {
    this.distributorManagementFacade.loadMyDistributors();
    this.gridOptions = this.setupGridOptions();
    this.distributorManagementFacade.myDistributors$.subscribe(
      (myDistributors) => (this.gridOptions.dataSource = myDistributors)
    );
  }

  private setupGridOptions(): MEPGridOptions {
    const options = this.gridConfig.getGridOptions();
    options.editing.allowUpdating = false;
    options.noDataText = 'No data found.'; //!MW!: Need translation
    return options;
  }
}
