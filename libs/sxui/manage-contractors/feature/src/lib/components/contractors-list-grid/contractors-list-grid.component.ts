import {
  AfterContentChecked,
  Component,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { defaultMEPGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  ContactResponseItem,
  Contractor,
  DistributorResponse,
  Relationship,
} from '@hcworkspace/sxui/manage-contractors/model';
import {
  ManageContractorsFacade,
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
  isBusy = true;
  initialLoadDone = false;
  contractors: Contractor[] = [];
  distributorsBranches: DistributorResponse[] = [];
  relationships: Relationship[] = [];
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
    this.loadAllDistributors().finally(async ()=>{
      const contractorDetails = await this.loadContractorDetails().finally(()=>{
        this.isBusy = false;
      });
      this.mapToContractor(contractorDetails.contractorDetails)
    });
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

  private async loadAllDistributors() {
    this.contractors = [];
    const distributorBranches = await this.loadDistributorBranchesByPage();
    this.distributorsBranches = this.distributorsBranches.concat(distributorBranches.distributors);
    const relationships = await this.loadRelationshipsByPage();
    this.relationships = this.relationships.concat(relationships.relationships);

    for (let index = 2; index <= distributorBranches.totalPages; index++) {
      const nextBranchesPageResponse = await this.loadDistributorBranchesByPage(index);
      const nextRelationshipsPageResponse = await this.loadRelationshipsByPage(index);
      this.distributorsBranches = this.distributorsBranches.concat(nextBranchesPageResponse.distributors)
      this.relationships = this.relationships.concat(nextRelationshipsPageResponse.relationships)
    }

  }

  async loadRelationshipsByPage(
    pageNumber = 1
  ): Promise<{ relationships: Relationship[]; totalPages: number }> {
    return new Promise((resolve) => {

      var distributorIds = [];
      this.distributorsBranches.forEach(distributor =>{
        distributorIds.push(distributor.id)
      })
      this.manageContractorsFacade.loadAllRelationships(pageNumber, 100, distributorIds);
      this.manageContractorsFacade.getAllRelationships$.pipe(takeUntil(this.unsubscribe$)).subscribe((response) => {
        if (response !== null && response.items.length > 0) {
          resolve({ relationships: response.items, totalPages: response.totalPages });
        }
      });
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  async loadDistributorBranchesByPage(pageNumber = 1) : Promise<{distributors: DistributorResponse[], totalPages: number}>{

    return new Promise((resolve) => {
      this.manageContractorsFacade.loadDistributorBranches(pageNumber);
      this.manageContractorsFacade.getDistributorBranches$.pipe(takeUntil(this.unsubscribe$)).subscribe((distributorResponse) => {
        if (distributorResponse !== undefined && distributorResponse.items.length > 0) {
          resolve({distributors: distributorResponse.items, totalPages: distributorResponse.totalPages})
        }
      });
    })
  }


  async loadContractorDetails() : Promise<{contractorDetails: ContactResponseItem[]}>{

    return new Promise((resolve) => {

      var contractorUserIds = [];
      this.relationships.forEach(element=>{
        contractorUserIds.push(element.contractorPointOfContact);
      })

      this.manageContractorsFacade.loadContractorDetails(contractorUserIds);
      this.manageContractorsFacade.getContractorDetails$.pipe(takeUntil(this.unsubscribe$)).subscribe((contractorDetailsResponse) => {
        if (contractorDetailsResponse) {
          resolve({ contractorDetails: contractorDetailsResponse.items});
        }
      });
    })
  }

   mapToContractor(contractorDetails: ContactResponseItem[]) {

    for(var i = 0 ; i< this.distributorsBranches.length; i++){

      var contractor = new Contractor();
      var contractorDetail: ContactResponseItem = undefined;
      var relationship = this.relationships.find(x=>x.relationship.distributor.id === this.distributorsBranches[i].id);

      if(relationship !== undefined){
        contractorDetail = contractorDetails.find(x=>x.item.contractor.id === relationship.relationship.contractor.id);
      }

      if(contractorDetail !== undefined){
        contractor.users = [];
        contractor.branch = this.distributorsBranches[i].branchName
        contractor.address = this.distributorsBranches[i].address.address1;
        contractor.status = relationship.relationship.status;
        contractor.statusDate =  relationship.relationship.statusUtc;
        contractor.companyAddress = contractorDetail.item.contractor.address.address1;
        contractor.contractorEmail = contractorDetail.item.email;
        contractor.priceColumn = relationship.priceColumn;
        contractor.accountNumber = relationship.accountNumber;
        contractor.supplierCompanyName = this.distributorsBranches[i].branchName;
        contractor.user = contractorDetail.item.name;
        contractor.phone = this.distributorsBranches[i].phone;
        contractor.contractorName = contractorDetail.item.contractor.name;
        contractor.companyName = contractorDetail.item.contractor.name;
        contractor.contactPerson = contractorDetail.item.name;
        contractor.contractorPhone = contractorDetail.item.contractor.phone;
        this.contractors.push(contractor);
      }
    }
}
}
