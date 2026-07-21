import { ContractorService, ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { AfterContentChecked, ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { defaultMEPGridOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Contractor, DistributorResponse, Relationship } from '@hcworkspace/sxui/manage-contractors/model';
import { combineLatest, Observable, Subject, withLatestFrom } from 'rxjs';
import { CellClickEvent } from 'devextreme/ui/data_grid';
import { TranslocoService } from '@jsverse/transloco';
import { ContractorsListGridConfig } from './configuration/contractors-list-grid-config';
import { ContractorsListGridColumnDefinition } from './configuration/contractors-list-grid-column-definition';
import { takeUntil } from 'rxjs/operators';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';

@Component({
  selector: 'mep-sxui-contractors-list-grid',
  templateUrl: './contractors-list-grid.component.html',
  styleUrls: ['./contractors-list-grid.component.scss'],
  providers: [ContractorsListGridConfig, ContractorsListGridColumnDefinition],
  standalone: false,
})
export class ContractorsListGridComponent implements OnInit, OnDestroy, AfterContentChecked {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  showLoader: boolean = true;
  contractors: Contractor[] = [];
  distributorsBranches: DistributorResponse[] = [];
  relationships: Relationship[] = [];
  gridOptions: MEPGridOptions = defaultMEPGridOptions;
  isDrawerOpen = false;
  clickedRowData: Contractor;
  isAssignPopupVisible$: Observable<boolean>;
  isUploadPopupVisible$: Observable<boolean>;
  isEditPopupVisible$: Observable<boolean>;
  contractorsCount: MEPToolbarItem = {
    text: 'Contractor',
    location: 'before',
    cssClass: 'contractorsCount',
  };

  private unsubscribe$ = new Subject<void>();

  constructor(
    private manageContractorsFacade: ManageContractorsFacade,
    private contractorService: ContractorService,
    private translocoService: TranslocoService,
    private cdref: ChangeDetectorRef,
    private gridConfig: ContractorsListGridConfig
  ) {}

  ngOnInit() {
    this.isAssignPopupVisible$ = this.manageContractorsFacade.isAssignPopupVisible$;
    this.isUploadPopupVisible$ = this.manageContractorsFacade.isUploadPopupVisible$;
    this.isEditPopupVisible$ = this.manageContractorsFacade.isEditPopupVisible$;

    this.setupGridOptions();
    this.setupGridDataSource();
  }

  ngAfterContentChecked() {
    this.cdref.detectChanges();
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.height = '100%';
    this.gridOptions.width = '100%';
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.loadPanel = null;
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.scrolling.mode = 'standard';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.showColumnLines = true;
    this.gridOptions.showBorders = true;
    this.gridOptions.allowColumnResizing = true;
    this.gridOptions.allowColumnReordering = false;
    this.gridOptions.remoteOperations = false;
    this.gridOptions.rowAlternationEnabled = false;
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.paging.enabled = true;
    this.gridOptions.toolbarOptions.showColumnPicker = true;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.headerFilter = {
      visible: true,
      texts: { ok: `${this.translocoService.translate('manageContractors.contractorsListGrid.apply')}` },
    };
    this.gridOptions.onCellClick = this.onCellClick.bind(this);
    this.gridOptions.onContentReady = (e) => {
      this.contractorsCount.text = `${e.component.getDataSource().items().length} Contractors`;
    };
  }

  setupGridDataSource(): void {
    this.showLoader = true;

    combineLatest(this.manageContractorsFacade.getContractorDetails$, this.manageContractorsFacade.getAllRelationships$)
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.manageContractorsFacade.getDistributorBranches$))
      .subscribe(([contractorsData, distributorsBranches]) => {
        const contractorDetails = contractorsData[0];
        const relationships = contractorsData[1];

        if (!relationships?.items.length && !contractorDetails?.items.length) {
          this.gridOptions.noDataText = `${this.translocoService.translate('manageContractors.contractorsListGrid.noData')}`;
          this.showLoader = false;
        } else {
          this.contractors = [
            ...this.contractorService.mapToContractor(
              contractorDetails?.items,
              distributorsBranches.items,
              relationships?.items
            ),
          ];

          this.relationships = relationships?.items;
          this.distributorsBranches = distributorsBranches?.items;
          this.gridOptions.dataSource = this.contractors;

          this.showLoader = false;
        }
      });
  }

  onUpdate(data): void {
    const { updatedData, relationshipId } = data;

    this.contractors = this.contractors.map((contractor: Contractor) => {
      if (contractor.relationshipId === relationshipId) {
        if (updatedData?.branch) {
          updatedData.branch = this.distributorsBranches.find(
            (branch) => branch?.id === updatedData?.branch
          )?.branchName;
        }

        contractor = { ...contractor, ...updatedData };
      }
      return contractor;
    });

    this.gridOptions.dataSource = this.contractors;
    this.mepGrid.dxGrid.instance.repaint();
  }

  onCellClick = (e: CellClickEvent) => {
    if (e.rowType === 'header' || e.columnIndex === 5 || e.columnIndex === 8 || e.rowType === undefined) {
      return;
    }
    this.isDrawerOpen = true;
    e.component.selectRows([e.key], false);
    this.clickedRowData = e.data;
  };

  getTranslation = (count: number) => {
    if (count > 1) {
      return 'contractorRelationships';
    } else {
      return 'contractorRelationship';
    }
  };

  onSortingMethod(value1, value2) {
    const statusDate1 = new Date(value1);
    const statusDate2 = new Date(value2);
    return statusDate1 > statusDate2 ? -1 : statusDate1 < statusDate2 ? 1 : 0;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
