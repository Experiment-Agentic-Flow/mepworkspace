import { Component, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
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
  private unsubscribe = new Subject();
  gridOptions: MEPGridOptions;
  hasDistributors = false;

  constructor(
    private gridConfig: DistributorsGridConfig,
    private distributorManagementFacade: DistributorManagementFacade
  ) {}

  ngOnInit() {
    this.gridOptions = this.setupGridOptions();
    this.distributorManagementFacade.loadMyDistributors();
    this.distributorManagementFacade.myDistributors$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((myDistributors) => {
        myDistributors = []; // to be removed after https://jira.trimble.tools/browse/HON-11543 is done
        this.gridOptions.dataSource = myDistributors;
        this.hasDistributors = myDistributors?.length > 0;
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  private setupGridOptions(): MEPGridOptions {
    const options = this.gridConfig.getGridOptions();
    options.editing.allowUpdating = false;

    return options;
  }
}
