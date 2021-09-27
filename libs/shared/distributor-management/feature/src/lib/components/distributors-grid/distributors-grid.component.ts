import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultPrimaryButtonToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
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
  private unsubscribe = new Subject();
  hasDistributors = false;

  constructor(
    private router: Router,
    private gridConfig: DistributorsGridConfig,
    private translocoService: TranslocoService,
    private distributorManagementFacade: DistributorManagementFacade
  ) {}

  ngOnInit() {
    this.gridOptions = this.setupGridOptions();
    this.distributorManagementFacade.loadMyDistributors();
    this.distributorManagementFacade.myDistributors$.pipe(takeUntil(this.unsubscribe)).subscribe((myDistributors) => {
      this.gridOptions.dataSource = myDistributors;
      this.hasDistributors = myDistributors?.length > 0;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  private setupGridOptions(): MEPGridOptions {
    const options = this.gridConfig.getGridOptions();
    options.onToolbarPreparing = (e) =>
      (e.toolbarOptions.elementAttr = { id: 'distributorsGridToolbar', class: 'mep-toolbar' });
    options.toolbarOptions.visible = true;
    options.toolbarOptions.items = [
      {
        ...defaultPrimaryButtonToolbarItem,
        text: this.translocoService.translateObject('distributorManagement.addDistributor'),
        id: 'addDistributor',
        itemClicked: (e) => {
          this.router.navigate(['mydistributors/add']);
        },
      },
    ];

    options.editing.allowUpdating = false;

    return options;
  }
}
