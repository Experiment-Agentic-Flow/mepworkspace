import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Component, OnInit } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ProjectDistributorsGridConfig } from './configuration/project-distributors-grid-config';
import { ProjectDistributorsGridColumnDefinition } from './configuration/project-distributors-grid-column-definition';

@Component({
  selector: 'mep-cxui-project-distributors-grid',
  templateUrl: './project-distributors-grid.component.html',
  styleUrls: ['./project-distributors-grid.component.scss'],
  providers: [ProjectDistributorsGridConfig, ProjectDistributorsGridColumnDefinition],
})
export class ProjectDistributorsGridComponent implements OnInit {
  gridOptions: MEPGridOptions;
  datSource: DataSource;
  private readonly unsubscribe = new Subject();

  constructor(
    private gridConfig: ProjectDistributorsGridConfig,
    private distributorManagementFacade: DistributorManagementFacade
  ) {}

  ngOnInit(): void {
    this.distributorManagementFacade.loadMyDistributors();
    this.gridOptions = this.setupGridOptions();
    this.setupDatasource();
  }

  private setupGridOptions(): MEPGridOptions {
    const options = this.gridConfig.getGridOptions();

    return options;
  }

  private setupDatasource() {
    this.distributorManagementFacade.myDistributors$.pipe(takeUntil(this.unsubscribe)).subscribe((myDistributors) => {
      this.gridOptions.dataSource = myDistributors;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
