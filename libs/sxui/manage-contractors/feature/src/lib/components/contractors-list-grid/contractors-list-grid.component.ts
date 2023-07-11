import {
  AfterContentChecked,
  Component,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { defaultMEPGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  Contractor,
  ContractorResponse,
  DistributorResponse,
  Relationship,
  RelationshipResponse,
} from '@hcworkspace/sxui/manage-contractors/model';
import {
  DistributorService,
  ManageContractorsFacade,
  RelationshipManagerService,
} from '@hcworkspace/sxui/manage-contractors/data-access';
import { Observable, Subject } from 'rxjs';
import { AssignPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';
import { CellClickEvent } from 'devextreme/ui/data_grid';
import { ChangeDetectorRef } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-sxui-contractors-list-grid',
  templateUrl: './contractors-list-grid.component.html',
  styleUrls: ['./contractors-list-grid.component.scss'],
})
export class ContractorsListGridComponent implements OnInit, OnDestroy, AfterContentChecked {
  isDataLoaded = false;
  initialLoadDone = false;
  contractors: Contractor[] = [];
  contractorsDataSource: DataSource;
  hasContractors: boolean = false;
  gridOptions: MEPGridOptions = defaultMEPGridOptions;
  isDrawerOpen = false;
  clickedRowData: Contractor;
  isAssignPopupVisible$: Observable<boolean>;
  isUploadPopupVisible$: Observable<boolean>;
  isEditPopupVisible$: Observable<boolean>;

  private unsubscribe$ = new Subject();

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
    this.loadAllRelationships();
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

  async loadAllRelationships() {
    this.contractors = [];
    const response = await this.loadRelationshipsByPage();
    const distributors = await this.loadDistributors(response.relationships);
    const contractors = await this.loadContractorss(response.relationships);
    this.mapToContractor(response.relationships, distributors.distributors, contractors.contractors)

    for (let index = 2; index <= response.totalPages; index++) {
      const nextPageResponse = await this.loadRelationshipsByPage(index);
      await this.loadDistributors(response.relationships);
    }
  }

  async loadRelationshipsByPage(
    pageNumber = 1
  ): Promise<{ relationships: RelationshipResponse[]; totalPages: number }> {
    return new Promise((resolve) => {
      this.manageContractorsFacade.loadAllRelationships(pageNumber);
      this.manageContractorsFacade.getAllRelationships$.pipe(takeUntil(this.unsubscribe$)).subscribe((response) => {
        if (response) {
          resolve({ relationships: response.items, totalPages: response.totalPages });
        }
      });
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  async loadDistributors(relationships: RelationshipResponse[]) : Promise<{distributors: DistributorResponse[]}>{

    return new Promise((resolve) => {
      relationships.forEach(element=>{
        this.manageContractorsFacade.addDistributor(element.relationship.distributor.url);
        this.manageContractorsFacade.getDistributor$.pipe(takeUntil(this.unsubscribe$)).subscribe((distributorResponse) => {
          if (distributorResponse.length === relationships.length) {
            resolve({distributors: distributorResponse})
          }
        });
      })
    })
  }

  async loadContractorss(relationships: RelationshipResponse[]) : Promise<{contractors: ContractorResponse[]}>{

    return new Promise((resolve) => {
      relationships.forEach(element=>{
        this.manageContractorsFacade.addDistributor(element.relationship.distributor.url);
        this.manageContractorsFacade.getDistributor$.pipe(takeUntil(this.unsubscribe$)).subscribe((contractorResponse) => {
          if (contractorResponse.length === relationships.length) {
            resolve({contractors: contractorResponse})
          }
        });
      })
    })
  }

 mapToContractor(relationships: RelationshipResponse[], distributors: DistributorResponse[], contractors:ContractorResponse[]) {

    for(var i = 0 ; i< relationships.length; i++){
      var contractor = new Contractor();
      contractor.branch = distributors[i].branchName
      contractor.address = distributors[i].address.address1;
      contractor.status = relationships[i].relationship.status;
      contractor.statusDate = relationships[i].relationship.statusUtc;
      contractor.companyAddress = contractors[i].address.address1;
      contractor.companyName = contractors[i].name;
      this.contractors.push(contractor);
    }
}
}
