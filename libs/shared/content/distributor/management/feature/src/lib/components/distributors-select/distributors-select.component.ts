import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { DistributorsSelectGridColumnDefinition } from './configuration/distributors-select-grid-column-defenition';
import { DistributorsSelectGridConfig } from './configuration/distributors-select-grid.config';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { Distributor, RelationshipResponse, RelationshipStatus } from '@hcworkspace/shared/content/distributor/management/model';
import { createSelectionOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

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
    this.loadApprovedRelationships();
    this.isBusy = false;
  }

  async loadApprovedRelationships() {
    this.isBusy = true;
    let relationships: RelationshipResponse[] = [];
    const response = await this.loadRelationshipsByPage();
    relationships = [...response.relationships];

    for (let index = 2; index <= response.totalPages; index++) {
      const nextPageResponse = await this.loadRelationshipsByPage(index);
      relationships = [...relationships, ...nextPageResponse.relationships];
    }

    this.gridOptions.dataSource = relationships;
  }

  async loadRelationshipsByPage(pageNumber = 1): Promise<{relationships: RelationshipResponse[], totalPages: number}> {
    return new Promise((resolve) => {
      this.distributorManagementFacade.loadRelationships(pageNumber, 100, RelationshipStatus.Approved);

      this.distributorManagementFacade.relationships$.pipe(takeUntil(this.unsubscribe)).subscribe((response) => {
        if(response && response.items && response.totalPages) {
          resolve({ relationships: response.items, totalPages: response.totalPages });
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
