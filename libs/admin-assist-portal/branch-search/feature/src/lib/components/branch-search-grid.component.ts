import { Component, EventEmitter, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { BranchSearchGridConfig } from './configuration/branch-search-grid-config';
import { BranchSearchGridColumnDefinition } from './configuration/branch-search-grid-column-definition';
import { defaultMEPGridOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { filter, Subject, take, takeUntil } from 'rxjs';
import { BranchSearchTranslocoLoadService } from '../services/branch-search-transloco-load.service';
import { StateService } from '../application-services/state.service';
import { ColumnChooserConfigModel, SectionModel } from '@hcworkspace/admin-assist-portal/shared/feature';
import { dxDataGridColumn } from 'devextreme/ui/data_grid';
import { SearchDistributorBranches, SortDirectionEnum } from '@hcworkspace/admin-assist-portal/app';
import { SortByPropertyEnum } from '../enums/sort-by-property.enum';

@Component({
  selector: 'mep-branch-search-grid',
  templateUrl: './branch-search-grid.component.html',
  styleUrls: ['./branch-search-grid.component.scss'],
  providers: [BranchSearchGridConfig, BranchSearchGridColumnDefinition],
  standalone: false
})
export class BranchSearchGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  openColumnChooserEvent: EventEmitter<{ columnChooserConfig: ColumnChooserConfigModel }> = new EventEmitter();

  private unsubscribe$ = new Subject<void>();

  isLoading = false;
  gridOptions: MEPGridOptions = defaultMEPGridOptions;
  totalPages: number = 0;
  totalItems: number = 0;
  currentPage: number = 1;
  currentPageSize: number = 25;

  constructor(
    private stateService: StateService,
    private gridConfig: BranchSearchGridConfig,
    private branchSearchTranslocoLoadService: BranchSearchTranslocoLoadService
  ) {}

  ngOnInit(): void {
    this.stateService.companySearchRequest$.pipe(take(1), filter(request => !!request)).subscribe((request) => {
      this.currentPage = request.pagination.pageNumber;
      this.currentPageSize = request.pagination.pageSize;
    });

    this.branchSearchTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupGridOptions();
      this.setupDataSource();
    });
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.onOptionChanged = (event) => this.onOptionChanged(event);
  }

  setupDataSource() {
    this.stateService.companySearchResults$.pipe(takeUntil(this.unsubscribe$), filter(result => !!result)).subscribe((result) => {
      this.gridOptions.dataSource = result.items || [];
      this.isLoading = false;

      this.totalItems = result.totalItems;
      this.totalPages = result.totalPages;
    });
  }

  openColumnChooser() {
    let storeKey = this.gridOptions.stateStoring.storageKey;
    const stateStore = JSON.parse(localStorage.getItem(storeKey));

    if(stateStore) {
      const columns = this.mepGrid.gridOptions.columns.map((gridColumn: dxDataGridColumn) => {
        const stateColumn = stateStore.columns?.find((stateColumn: dxDataGridColumn) => stateColumn.name === gridColumn.name && !stateColumn.fixed);

          return {
            ...gridColumn, 
            visible: stateColumn?.visible,
            visibleIndex: stateColumn?.visibleIndex
          };
        }).filter((column) => !!column) as dxDataGridColumn[];

      const sections = [
        { id: '1', title: 'Branch Details' }
      ] as SectionModel[];

      const columnChooserConfig = {
        mepGrid: this.mepGrid,
        sections: sections,
        columns: columns,
      } as ColumnChooserConfigModel;

      this.openColumnChooserEvent.emit({ columnChooserConfig: columnChooserConfig });
    }
  }

  onPageChange(pageNumber: number) {
    this.stateService.companySearchRequest$.pipe(take(1)).subscribe((cachedRequest: SearchDistributorBranches) => {
      const request: SearchDistributorBranches = {
        ...cachedRequest,
        pagination: { ...cachedRequest.pagination, pageNumber: pageNumber }
      };

      this.isLoading = true;
      this.stateService.searchDistributorBranches(request);
      this.setupDataSource();
    });
  }

  onPageSizeChange(pageSize: number) {
    this.stateService.companySearchRequest$.pipe(take(1)).subscribe((cachedRequest: SearchDistributorBranches) => {
      const request: SearchDistributorBranches = {
        ...cachedRequest,
        pagination: { ...cachedRequest.pagination, pageSize: pageSize }
      };

      this.isLoading = true;
      this.stateService.searchDistributorBranches(request);
      this.setupDataSource();
    });
  }

  onOptionChanged(e) {
    if (e.name === "sortOrder" || e.name === "sortIndex" || (e.fullName && e.fullName.includes("sortOrder"))) {
      const sortedColumn = e.component.getVisibleColumns().find(c => c.sortOrder);

      if (sortedColumn) {
        const dataField = sortedColumn.dataField;
        const sortByField = this.getSortFieldByDataField(dataField);
        const sortOrder = sortedColumn.sortOrder === 'asc' ? SortDirectionEnum.Asc : SortDirectionEnum.Desc;

        this.stateService.companySearchRequest$.pipe(take(1)).subscribe((cachedRequest: SearchDistributorBranches) => {
          const request: SearchDistributorBranches = {
            ...cachedRequest,
            sortBy: { property: sortByField, direction: sortOrder }
          };
        
          this.isLoading = true;
          this.stateService.searchDistributorBranches(request);
          this.setupDataSource();
        });
      } else {
        this.stateService.companySearchRequest$.pipe(take(1)).subscribe((cachedRequest: SearchDistributorBranches) => {
          const request: SearchDistributorBranches = {
            ...cachedRequest,
            sortBy: { property: SortByPropertyEnum.CompanyName, direction: SortDirectionEnum.Asc } //default sort
          };
          
          this.isLoading = true;
          this.stateService.searchDistributorBranches(request);
          this.setupDataSource();
        });
      }
    } 
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  private getSortFieldByDataField(dataField: string): SortByPropertyEnum {
    let rv: SortByPropertyEnum;

    switch (dataField) {
      case 'tsoCompanyId':
        rv = SortByPropertyEnum.TsoCompanyId;
        break;
      case 'tsoParentCompanyId':
        rv = SortByPropertyEnum.TsoParentCompanyId;
        break;
      case 'companyName':
        rv = SortByPropertyEnum.CompanyName;
        break;
      case 'companyStatus':
        rv = SortByPropertyEnum.CompanyStatus;
        break;
      case 'companyType':
        rv = SortByPropertyEnum.CompanyHierarchyLevel;
        break;
    }

    return rv;
  }
}