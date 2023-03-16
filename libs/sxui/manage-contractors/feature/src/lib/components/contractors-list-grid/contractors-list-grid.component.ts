import { AfterContentChecked, Component, OnInit, ViewChild } from '@angular/core';
import { defaultMEPGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  Contractor,
} from '@hcworkspace/sxui/manage-contractors/model';
import mockData from './../../assets/json/mockdata.json';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { Observable } from 'rxjs';
import { AssignPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';
import { CellClickEvent } from 'devextreme/ui/data_grid';
import { ChangeDetectorRef } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';

@Component({
  selector: 'mep-sxui-contractors-list-grid',
  templateUrl: './contractors-list-grid.component.html',
  styleUrls: ['./contractors-list-grid.component.scss'],
})
export class ContractorsListGridComponent implements OnInit, AfterContentChecked {
  isDataLoaded = false;
  initialLoadDone = false;
  contractors: Contractor[] = mockData.contractorsMockData; // API's not ready so using mock data
  contractorsDataSource: DataSource;
  hasContractors: boolean = false;
  gridOptions: MEPGridOptions = defaultMEPGridOptions;
  isDrawerOpen = false;
  clickedRowData: Contractor;
  isAssignPopupVisible$: Observable<boolean>;
  isUploadPopupVisible$: Observable<boolean>;
  isEditPopupVisible$: Observable<boolean>;

  constructor(
    private manageContractorsFacade: ManageContractorsFacade,
    private cdref: ChangeDetectorRef
  ) {
    this.contractorsDataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.contractors,
      }),
      requireTotalCount: true,
    });
  }

  ngOnInit() {
    this.isAssignPopupVisible$ = this.manageContractorsFacade.isAssignPopupVisible$;
    this.isUploadPopupVisible$ = this.manageContractorsFacade.isUploadPopupVisible$;
    this.isEditPopupVisible$ = this.manageContractorsFacade.isEditPopupVisible$;
  }

  ngAfterContentChecked() {
    this.cdref.detectChanges();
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
      flag: false,
      data: null,
    };
    this.manageContractorsFacade.closeAssignPopUp(assignPopupRequest);
  }

  onSortingMethod(value1, value2) {
    const statusDate1 = new Date(value1);
    const statusDate2 = new Date(value2);
    return statusDate1 > statusDate2 ? -1 : statusDate1 < statusDate2 ? 1 : 0;
  }
}
