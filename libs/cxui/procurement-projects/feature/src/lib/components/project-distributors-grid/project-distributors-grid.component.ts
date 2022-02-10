import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Component, OnInit, OnDestroy } from '@angular/core';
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
export class ProjectDistributorsGridComponent implements OnInit, OnDestroy {

  private readonly unsubscribe$ = new Subject<void>();

  gridOptions: MEPGridOptions;

  constructor(
    private gridConfig: ProjectDistributorsGridConfig,
    private distributorManagementFacade: DistributorManagementFacade
  ) {}

  ngOnInit(): void {
    this.distributorManagementFacade.loadMyDistributors();
    this.setupGridOptions();
    this.setupDatasource();
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
  }

  setupDatasource(): void {
    this.distributorManagementFacade.myDistributors$.pipe(takeUntil(this.unsubscribe$)).subscribe((myDistributors) => {
      this.gridOptions.dataSource = myDistributors;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
