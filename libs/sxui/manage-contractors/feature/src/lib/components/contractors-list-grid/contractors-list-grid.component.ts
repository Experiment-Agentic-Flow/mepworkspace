import { AfterContentChecked, Component, OnInit, ViewChild } from '@angular/core';
import { defaultMEPGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { ManageContractorsTranslocoLoadService } from '../../manage-contractors-transloco-load.service';
import { ContractorsListGridColumnDefinition } from './configuration/contractors-list-grid-column-definition';
import { ContractorsListGridConfig } from './configuration/contractors-list-grid-config';
import { ContractorList, UploadPopupRequest, ContractorStatusEnum } from '@hcworkspace/sxui/manage-contractors/model';
import mockData from './../../assets/json/mockdata.json';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { Observable} from 'rxjs';
import { AssignPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';
import { CellClickEvent } from 'devextreme/ui/data_grid';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { DxListComponent } from 'devextreme-angular';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'mep-sxui-contractors-list-grid',
  templateUrl: './contractors-list-grid.component.html',
  styleUrls: ['./contractors-list-grid.component.scss'],
  providers: [ContractorsListGridConfig, ContractorsListGridColumnDefinition],
})
export class ContractorsListGridComponent implements OnInit, AfterContentChecked {
  isDataLoaded = false;
  initialLoadDone = false;
  contractors: ContractorList[] = mockData.contractorsMockData; // API's not ready so using mock data
  filteredContractors: ContractorList[];
  hasContractors: boolean = false;
  gridOptions: MEPGridOptions = defaultMEPGridOptions;
  isDrawerOpen = false;
  clickedRowData: ContractorList;
  isAssignPopupVisible$: Observable<boolean>;
  isUploadPopupVisible$: Observable<boolean>;
  

  branchesList: DataSource;
  companiesList: DataSource;
  statusList: DataSource;
  priceColumnsList: DataSource;

  @ViewChild('branchesListRef', { static: false }) branchesDropdown: DxListComponent;
  @ViewChild('companiesListRef', { static: false }) companiesDropdown: DxListComponent;
  @ViewChild('statusListRef', { static: false }) statusDropdown: DxListComponent;
  @ViewChild('priceColumnsListRef', { static: false }) priceColumnsDropdown: DxListComponent;

  isBranchDropdownOpened = false;
  isCompanyDropdownOpened = false;
  isStatusDropdownOpened = false;
  isPriceColumnDropdownOpened = false;

  branchesList: DataSource;
  companiesList: DataSource;
  statusList: DataSource;
  priceColumnsList: DataSource;

  @ViewChild('branchesListRef', { static: false }) branchesDropdown: DxListComponent;
  @ViewChild('companiesListRef', { static: false }) companiesDropdown: DxListComponent;
  @ViewChild('statusListRef', { static: false }) statusDropdown: DxListComponent;
  @ViewChild('priceColumnsListRef', { static: false }) priceColumnsDropdown: DxListComponent;

  isBranchDropdownOpened = false;
  isCompanyDropdownOpened = false;
  isStatusDropdownOpened = false;
  isPriceColumnDropdownOpened = false;

  branchesList: DataSource;
  companiesList: DataSource;
  statusList: DataSource;
  priceColumnsList: DataSource;

  @ViewChild('branchesListRef', { static: false }) branchesDropdown: DxListComponent;
  @ViewChild('companiesListRef', { static: false }) companiesDropdown: DxListComponent;
  @ViewChild('statusListRef', { static: false }) statusDropdown: DxListComponent;
  @ViewChild('priceColumnsListRef', { static: false }) priceColumnsDropdown: DxListComponent;

  isBranchDropdownOpened = false;
  isCompanyDropdownOpened = false;
  isStatusDropdownOpened = false;
  isPriceColumnDropdownOpened = false;

  constructor(
    private gridConfig: ContractorsListGridConfig,
    private translocoService: TranslocoService,
    private manageContractorsTranslocoLoadService: ManageContractorsTranslocoLoadService,
    private manageContractorsFacade: ManageContractorsFacade,
    private cdref: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.filteredContractors = this.contractors;
    this.manageContractorsTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupGridOptions();
    });
    this.isAssignPopupVisible$ = this.manageContractorsFacade.isAssignPopupVisible$;
    this.isUploadPopupVisible$ = this.manageContractorsFacade.isUploadPopupVisible$;
    this.branchesList = this.getDataSource(mockData.branchesListMockData);
    this.companiesList = this.getDataSource(mockData.companiesListMockData);
    this.statusList = this.getDataSource(this.getStatusArray());
    this.priceColumnsList = this.getDataSource(mockData.priceColumnsListMockData);
  }

  ngAfterContentChecked() {
    this.cdref.detectChanges();
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing!.mode = 'cell';
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.height = '100%';
    this.gridOptions.width = '100%';
    this.gridOptions.scrolling!.showScrollbar = 'onHover';
    this.gridOptions.onCellClick = this.onCellClick;
    this.gridOptions.noDataText = `${this.translocoService.translate('manageContractors.contractorsListGrid.noData')}`;
    this.gridOptions.dataSource = this.filteredContractors;
    this.gridOptions.sorting.mode = 'single';
  }

  onCellClick = (e: CellClickEvent) => {
    if (e.rowType === 'header' || e.columnIndex === 5 || e.columnIndex === 8) {
      return;
    }
    this.isDrawerOpen = true;
    this.clickedRowData = e.data;
  };

  getTranslation = (count: number) => {
    if (count > 1) {
      return 'contractorRelationships';
    } else {
      return 'contractorRelationship';
    }
  };

  onAssignPopUpClose() {
    const assignPopupRequest: AssignPopupRequest = {
      flag: false
    };
    this.manageContractorsFacade.openAssignPopUp(assignPopupRequest);
  }

  onUploadPopUpClose() {
    const uploadPopupRequest: UploadPopupRequest = {
      flag: false
    };
    this.manageContractorsFacade.closeUploadPopUp(uploadPopupRequest);
  }

  getDataSource(data: any) {
    return new DataSource({
      store: new ArrayStore({
        key: 'name',
        data: data,
      }),
    });
  }

  getStatusArray() {
    const statusArray = Object.keys(ContractorStatusEnum).map((name) => {
      return {
        name,
        id: ContractorStatusEnum[name as keyof typeof ContractorStatusEnum],
      };
    });
    return statusArray;
  }

  onApplyFilter() {
    this.filteredContractors = this.contractors;
    this.filteredContractors = this.getFilteredData(
      this.filteredContractors,
      this.branchesDropdown.selectedItemKeys,
      'branch'
    );
    this.filteredContractors = this.getFilteredData(
      this.filteredContractors,
      this.companiesDropdown.selectedItemKeys,
      'contractorName'
    );
    this.filteredContractors = this.getFilteredData(
      this.filteredContractors,
      this.statusDropdown.selectedItemKeys,
      'status'
    );
    this.filteredContractors = this.getFilteredData(
      this.filteredContractors,
      this.priceColumnsDropdown.selectedItemKeys,
      'priceColumn'
    );
    this.gridOptions.dataSource = this.filteredContractors;
  }

  getFilteredData(arrayData: ContractorList[], selectedItemKeys: string[], key: string) {
    if (selectedItemKeys.length > 0) {
      return arrayData.filter((item) => selectedItemKeys.includes(item[key]));
    } else {
      return arrayData;
    }
  }

  getDisabledStatus(selectedItemKeys: string[]) {
    if (selectedItemKeys && selectedItemKeys.length > 0) {
      return false;
    }
    return true;
  }
}
