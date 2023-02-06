import { Component, OnInit } from '@angular/core';
import { defaultMEPGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { ManageContractorsTranslocoLoadService } from '../../manage-contractors-transloco-load.service';
import { ContractorsListGridColumnDefinition } from './configuration/contractors-list-grid-column-definition';
import { ContractorsListGridConfig } from './configuration/contractors-list-grid-config';
import { ContractorList, EditPopupRequest, UploadPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';
import mockData from './../../assets/json/mockdata.json';
import { CellClickEvent } from 'devextreme/ui/data_grid';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { Observable} from 'rxjs';
import { AssignPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';

@Component({
  selector: 'mep-sxui-contractors-list-grid',
  templateUrl: './contractors-list-grid.component.html',
  styleUrls: ['./contractors-list-grid.component.scss'],
  providers: [ContractorsListGridConfig, ContractorsListGridColumnDefinition],
})
export class ContractorsListGridComponent implements OnInit {
  isDataLoaded = false;
  initialLoadDone = false;
  contractors: ContractorList[] = mockData.contractorsMockData; // API's not ready so using mock data
  hasContractors: boolean = false;
  gridOptions: MEPGridOptions = defaultMEPGridOptions;
  isDrawerOpen = false;
  clickedRowData: ContractorList;
  isAssignPopupVisible$: Observable<boolean>;
  isUploadPopupVisible$: Observable<boolean>;
  isEditPopupVisible$: Observable<boolean>;
  
  constructor(
    private gridConfig: ContractorsListGridConfig,
    private translocoService: TranslocoService,
    private manageContractorsTranslocoLoadService: ManageContractorsTranslocoLoadService,
    private manageContractorsFacade: ManageContractorsFacade,
  ) {}

  ngOnInit() {
    this.manageContractorsTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupGridOptions();
    });
    this.isAssignPopupVisible$ = this.manageContractorsFacade.isAssignPopupVisible$;
    this.isUploadPopupVisible$ = this.manageContractorsFacade.isUploadPopupVisible$;
    this.isEditPopupVisible$ = this.manageContractorsFacade.isEditPopupVisible$;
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
    this.gridOptions.dataSource = this.contractors;
  }

  onCellClick = (e: CellClickEvent) => {
    if (e.rowType === 'header' || e.columnIndex === 5 || e.columnIndex === 8) {
      return;
    }
    this.isDrawerOpen = true;
    this.clickedRowData = this.contractors[e.rowIndex];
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

  onEditPopUpClose() {
    const editPopupRequest: EditPopupRequest = {
      flag: false
    };
    this.manageContractorsFacade.closeEditPopUp(editPopupRequest);
  }
}
