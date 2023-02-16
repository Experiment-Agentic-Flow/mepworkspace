import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { map, skip, take, takeUntil } from 'rxjs/operators';
import { DistributorsSelectGridColumnDefinition } from './configuration/distributors-select-grid-column-defenition';
import { DistributorsSelectGridConfig } from './configuration/distributors-select-grid.config';
import { DistributorManagementService } from '@hcworkspace/shared/content/distributor/management/data-access';
import { Distributor, DistributorStatus, MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';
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
  private unsubscribe = new Subject();

  constructor(
    private translocoService: TranslocoService,
    private gridConfig: DistributorsSelectGridConfig,
    private distributorManagementService: DistributorManagementService
  ) {}

  ngOnInit(): void {
    this.gridOptions = this.setupGridOptions();
    this.setupDataSource();
  }

  private setupDataSource() {
    this.gridOptions.dataSource = new DataSource(
      new CustomStore({
        load: this.loadApprovedDistributors
      })
    );
  };

  loadApprovedDistributors = (loadOptions): Promise<any> => {
    const pageNumber = loadOptions['skip'] === 0 ? 1 : Math.floor(loadOptions['skip'] / loadOptions['take'] + 1);
    const pageSize = loadOptions['take'];

    return this.distributorManagementService.getDistributors(pageNumber, pageSize).pipe(
      map(
        (pageResult) =>
          <Paginated<MyDistributor>>{
            ...pageResult,
            items: [...pageResult?.items].map(
              (myDistributors) => <MyDistributor>{ ...myDistributors }
            ),
          }
      ),
      takeUntil(this.unsubscribe)
    )
    .toPromise()
    .then((response: any) => {
      return {
        data: response.items.filter((distributor) => distributor.status === DistributorStatus.Approved),
        totalCount: response.totalItems < 100 ? response.totalItems : 200 //this will be change when the backend side will be fixed.
      };
    })
    .catch(() => {
      return { data: [], totalCount: 0}
    });
  };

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
