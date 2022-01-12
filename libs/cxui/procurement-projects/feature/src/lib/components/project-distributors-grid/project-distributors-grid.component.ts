import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Component, OnInit } from '@angular/core';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ProjectDistributorsGridConfig } from './configuration/project-distributors-grid-config';
import { ProjectDistributorsGridColumnDefinition } from './configuration/project-distributors-grid-column-definition';
import { defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';

@Component({
  selector: 'mep-cxui-project-distributors-grid',
  templateUrl: './project-distributors-grid.component.html',
  styleUrls: ['./project-distributors-grid.component.scss'],
  providers: [ProjectDistributorsGridConfig, ProjectDistributorsGridColumnDefinition],
})
export class ProjectDistributorsGridComponent implements OnInit {
  gridOptions: MEPGridOptions;
  private readonly unsubscribe = new Subject();

  constructor(
    private gridConfig: ProjectDistributorsGridConfig,
    private distributorManagementFacade: DistributorManagementFacade
  ) {}

  ngOnInit(): void {
    this.distributorManagementFacade.loadMyDistributors();
    this.setupGridOptions();
    this.setupDatasource();
  }

  private setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.onToolbarPreparing = (e) =>
      (e.toolbarOptions.elementAttr = { id: 'projectDistributorsGridToolbar', class: 'mep-toolbar-compact' });
    this.gridOptions.editing.mode = 'cell';
    // this.gridOptions.toolbarOptions.visible = true;
    // this.gridOptions.toolbarOptions.items = [
    //   {
    //     ...defaultDeleteToolbarItem,
    //   },
    // ];
  }

  private setupDatasource(): void {
    this.distributorManagementFacade.myDistributors$.pipe(takeUntil(this.unsubscribe)).subscribe((myDistributors) => {
      this.gridOptions.dataSource = myDistributors;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
