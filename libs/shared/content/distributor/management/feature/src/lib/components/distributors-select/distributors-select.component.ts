import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Subject, combineLatest } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { DistributorsSelectGridColumnDefinition } from './configuration/distributors-select-grid-column-defenition';
import { DistributorsSelectGridConfig } from './configuration/distributors-select-grid.config';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { Distributor, DistributorStatus, MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { createSelectionOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';

@Component({
  selector: 'mep-distributors-select',
  templateUrl: './distributors-select.component.html',
  styleUrls: ['./distributors-select.component.scss'],
  providers: [DistributorsSelectGridConfig, DistributorsSelectGridColumnDefinition],
})
export class DistributorsSelectComponent implements OnInit, OnDestroy {
  @Output() selectionChanged = new EventEmitter<Distributor[]>();
  gridOptions: MEPGridOptions;
  isBusy = false;
  private unsubscribe = new Subject<void>();

  constructor(
    private translocoService: TranslocoService,
    private gridConfig: DistributorsSelectGridConfig,
    private distributorManagementFacade: DistributorManagementFacade,
  ) {}

  ngOnInit(): void {
    this.gridOptions = this.setupGridOptions();
    this.loadApprovedDistributors();
  }

  async loadApprovedDistributors() {
    this.isBusy = true;
    let distributors: MyDistributor[] = [];
    const response = await this.loadDistributorsByPage();
    distributors = [...response.distributors];

    for (let index = 2; index <= response.totalPages; index++) {
      const nextPageResponse = await this.loadDistributorsByPage(index);
      distributors = [...distributors, ...nextPageResponse.distributors];
    }

    this.gridOptions.dataSource = distributors;
    this.isBusy = false;
  }

  async loadDistributorsByPage(pageNumber = 1): Promise<{distributors: MyDistributor[], totalPages: number}> {
    return new Promise((resolve) => {
      this.isBusy = true;
      this.distributorManagementFacade.loadMyDistributors(pageNumber);

      combineLatest([this.distributorManagementFacade.myDistributors$, this.distributorManagementFacade.approvedDistributors$])
        .pipe(takeUntil(this.unsubscribe))
        .subscribe(([response, approvedDistributors]) => {
          if (response && approvedDistributors) {
            resolve({ distributors: approvedDistributors, totalPages: response.totalPages });
            this.isBusy = false;
          }
        });
    });
  }

  private setupGridOptions(): MEPGridOptions {
    const options = this.gridConfig.getGridOptions();
    options.loadPanel = { enabled: false };

    options.editing.allowUpdating = false;
    options.scrolling.showScrollbar = 'onHover';
    options.selection = createSelectionOptions({
      mode: 'multiple',
      showCheckBoxesMode: 'always',
      allowSelectAll: true,
    });
    options.onSelectionChanged = this.onSelectionChanged;

    options.noDataInfoGraphic = {
      imageSrc: 'assets/estimation/images/sad-faces.svg',
      title: this.translocoService.translateObject('distributorManagement.distributorsGrid.noDataInfographicTitle'),
      message: this.translocoService.translateObject('distributorManagement.distributorsGrid.noDataInfographicMessage'),
      showOnlyOnInitialLoad: false,
    };
    options.remoteOperations = true;
    options.scrolling.rowRenderingMode = 'virtual';
    options.scrolling.mode = 'virtual';
    options.paging.pageSize = 100;

    return options;
  }

  onSelectionChanged = (event) => {
    this.selectionChanged.emit(event.selectedRowsData);
  };

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
