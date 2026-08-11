import { Component, EventEmitter, OnDestroy, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { DistributorsSelectGridColumnDefinition } from './configuration/distributors-select-grid-column-defenition';
import { DistributorsSelectGridConfig } from './configuration/distributors-select-grid.config';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import {
  Distributor,
  RelationshipResponse,
  RelationshipStatus,
  SummaryView,
} from '@hcworkspace/shared/content/distributor/management/model';
import { createSelectionOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

@Component({
  selector: 'mep-distributors-select',
  templateUrl: './distributors-select.component.html',
  styleUrls: ['./distributors-select.component.scss'],
  providers: [DistributorsSelectGridConfig, DistributorsSelectGridColumnDefinition],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DistributorsSelectComponent implements OnInit, OnDestroy {
  @Output() selectionChanged = new EventEmitter<Distributor[]>();
  gridOptions: MEPGridOptions;
  isBusy = false;
  private unsubscribe = new Subject<void>();

  constructor(
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private gridConfig: DistributorsSelectGridConfig,
    private distributorManagementFacade: DistributorManagementFacade
  ) {}

  ngOnInit(): void {
    this.gridOptions = this.setupGridOptions();
    this.loadApprovedRelationships();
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

    this.isBusy = false;
    this.gridOptions.dataSource = relationships;
  }

  async loadRelationshipsByPage(
    pageNumber = 1
  ): Promise<{ relationships: RelationshipResponse[]; totalPages: number }> {
    return new Promise((resolve, reject) => {
      this.distributorManagementFacade.loadRelationships(pageNumber, 100, RelationshipStatus.Approved);

      this.distributorManagementFacade.isLoadedRelationshipFailure$.pipe(take(1)).subscribe((_) => {
        this.isBusy = false;
        this.toastService.error(
          this.translocoService.translateObject('distributorManagement.distributorsGrid.loadDistributorsFailure'),
          'toastError',
          4000
        );
        reject({ data: [], totalCount: 0 });
      });

      (this.distributorManagementFacade.relationships$.pipe(takeUntil(this.unsubscribe)).subscribe((response) => {
        if (response && response.items && response.totalPages) {
          resolve({ relationships: response.items, totalPages: response.totalPages });
        }
      }),
        (error) => {
          this.isBusy = false;
          reject({ data: [], totalCount: 0 });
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
    let selectedDistributors: Distributor[] = [];

    event.selectedRowsData.forEach((element) => {
      let selectedDistributor = {
        distributorId: element.distributor.id,
        name: element.distributor.name,
      } as Distributor;

      selectedDistributors.push(selectedDistributor);
    });

    this.selectionChanged.emit(selectedDistributors);
  };

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
