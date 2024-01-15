import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { DistributorsSelectGridColumnDefinition } from './configuration/distributors-select-grid-column-defenition';
import { DistributorsSelectGridConfig } from './configuration/distributors-select-grid.config';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { Distributor, DistributorResponse, RelationshipResponse, RelationshipStatus, SummaryView } from '@hcworkspace/shared/content/distributor/management/model';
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

  async loadRelationshipsByPage(pageNumber = 1): Promise<{relationships: RelationshipResponse[], totalPages: number}> {
    let relationships: RelationshipResponse[] = [];

    return new Promise((resolve) => {
      this.distributorManagementFacade.loadRelationships(pageNumber, 100, RelationshipStatus.Approved);

      this.distributorManagementFacade.relationships$.pipe(takeUntil(this.unsubscribe)).subscribe(async (response) => {
        if(response && response.items && response.totalPages) {
          //this extras calls to GET distributor by id is a temporary solution. We need to do these calls because the new GET relationships endpoint
          //does not return distributor address information and we need the address information in order to populate the address column of grid
          //from MySupplier page. The additional calls will be removed in this task: https://jira.trimble.tools/browse/CONHI-39519 after
          //the GET relationships will be modified to return the address information in this task: https://jira.trimble.tools/browse/CONHI-39518
          for (const item of response.items) {
              const response = await this.loadDistributorById(item.distributor.id);
              const newItem = {
                ...item,
                distributor: {
                  ...item.distributor,
                  address: response.distributor.address,
                } as SummaryView
              };

              relationships.push(newItem);
            }
          resolve({ relationships: relationships, totalPages: response.totalPages });
        }
      });
    });
  }

  async loadDistributorById(distributorId): Promise<{distributor: DistributorResponse}> {
    return new Promise((resolve) => {
      this.distributorManagementFacade.loadDistributor(distributorId);
      this.distributorManagementFacade.distributor$.pipe(takeUntil(this.unsubscribe)).subscribe((distributor) => {
        if(distributor) {
          resolve({ distributor: distributor });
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
    let selectedDistributors: Distributor[] = [];

    event.selectedRowsData.forEach(element => {
      let selectedDistributor = {
        distributorId: element.distributor.id,
        name: element.distributor.name
      } as Distributor;

      selectedDistributors.push(selectedDistributor);
    });

    this.selectionChanged.emit(selectedDistributors);
  };

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
