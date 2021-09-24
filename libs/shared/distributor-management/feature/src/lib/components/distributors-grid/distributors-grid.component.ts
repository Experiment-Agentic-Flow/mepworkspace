import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultPrimaryButtonToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { DistributorsGridColumnDefinition } from './configuration/distributors-grid-column-definition';
import { DistributorsGridConfig } from './configuration/distributors-grid.config';

@Component({
  selector: 'mep-distributors-grid',
  templateUrl: './distributors-grid.component.html',
  styleUrls: ['./distributors-grid.component.scss'],
  providers: [DistributorsGridConfig, DistributorsGridColumnDefinition],
})
export class DistributorsGridComponent implements OnInit {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  gridOptions: MEPGridOptions;

  constructor(
    private router: Router,
    private gridConfig: DistributorsGridConfig,
    private translocoService: TranslocoService
  ) {}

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
    options.onToolbarPreparing = (e) =>
      (e.toolbarOptions.elementAttr = { id: 'distributorsGridToolbar', class: 'mep-toolbar' });
    options.toolbarOptions.visible = true;
    options.toolbarOptions.items = [
      {
        ...defaultPrimaryButtonToolbarItem,
        text: this.translocoService.translateObject('distributorsManagement.addDistributor'),
        id: 'addDistributor',
        itemClicked: (e) => {
          this.router.navigate(['mydistributors/add']);
        },
      },
    ];

    options.editing.allowUpdating = false;
    options.noDataText = 'No data found.';

    return options;
  }
}
