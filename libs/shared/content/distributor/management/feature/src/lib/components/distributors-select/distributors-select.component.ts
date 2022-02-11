import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { skip, take } from 'rxjs/operators';
import { DistributorsSelectGridColumnDefinition } from './configuration/distributors-select-grid-column-defenition';
import { DistributorsSelectGridConfig } from './configuration/distributors-select-grid.config';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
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
    private distributorManagementFacade: DistributorManagementFacade
  ) {}

  ngOnInit(): void {
    this.gridOptions = this.setupGridOptions();
    this.setupDataSource();
  }

  private setupDataSource() {
    this.gridOptions.dataSource = new DataSource(
      new CustomStore({
        load: () => this.distributorManagementFacade.approvedDistributors$.pipe(skip(1), take(1)).toPromise(),
      })
    );
    this.distributorManagementFacade.loadMyDistributors();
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
    return options;
  }

  onSelectionChanged = (event) => {
    this.selectionChanged.emit(event.selectedRowsData);
  };

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
