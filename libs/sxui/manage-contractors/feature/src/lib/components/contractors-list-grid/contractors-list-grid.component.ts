import { ContractorService, ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { AfterContentChecked, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { defaultMEPGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  AssignPopupRequest,
  ContactResponseItem,
  Contractor,
  DistributorResponse,
  Relationship
} from '@hcworkspace/sxui/manage-contractors/model';
import { Observable, Subject } from 'rxjs';
import { CellClickEvent } from 'devextreme/ui/data_grid';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-sxui-contractors-list-grid',
  templateUrl: './contractors-list-grid.component.html',
  styleUrls: ['./contractors-list-grid.component.scss']
})
export class ContractorsListGridComponent implements OnInit, OnDestroy, AfterContentChecked {
  isBusy = false;
  initialLoadDone = false;
  contractors: Contractor[] = [];
  distributorsBranches: DistributorResponse[] = [];
  relationships: Relationship[] = [];
  hasContractors: boolean = false;
  gridOptions: MEPGridOptions = defaultMEPGridOptions;
  isDrawerOpen = false;
  clickedRowData: Contractor;
  isAssignPopupVisible$: Observable<boolean>;
  isUploadPopupVisible$: Observable<boolean>;
  isEditPopupVisible$: Observable<boolean>;

  private unsubscribe$ = new Subject<void>();

  constructor(
    private manageContractorsFacade: ManageContractorsFacade,
    private contractorService: ContractorService,
    private cdref: ChangeDetectorRef
  ) {
  }

  ngOnInit() {
    this.isAssignPopupVisible$ = this.manageContractorsFacade.isAssignPopupVisible$;
    this.isUploadPopupVisible$ = this.manageContractorsFacade.isUploadPopupVisible$;
    this.isEditPopupVisible$ = this.manageContractorsFacade.isEditPopupVisible$;
    this.loadAllDistributors().finally(async () => {
      this.isBusy = true;
      const contractorDetails = await this.loadContractorDetails();
      this.contractors = [
        ...this.contractorService.mapToContractor(
          contractorDetails.contractorDetails,
          this.distributorsBranches,
          this.relationships
        )
      ];
    });
  }

  ngAfterContentChecked() {
    this.cdref.detectChanges();
  }

  onUpdate(data): void {
    const { updatedData, relationshipId } = data;

    this.contractors = this.contractors.map((contractor: Contractor) => {

      if (contractor.relationshipId === relationshipId) {
        if (updatedData?.branch) {
          updatedData.branch = this.distributorsBranches.find((branch) => branch?.id === updatedData?.branch)?.branchName;
        }

        contractor = { ...contractor, ...updatedData };
      }

      return contractor;
    });
  }

  onCellClick = (e: CellClickEvent) => {
    if (e.rowType === 'header' || e.columnIndex === 5 || e.columnIndex === 8) {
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

  onAssignPopUpClose() {
    const assignPopupRequest: AssignPopupRequest = {
      flag: false,
      data: null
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
      this.distributorsBranches = this.distributorsBranches.concat(nextBranchesPageResponse.distributors);
      this.relationships = this.relationships.concat(nextRelationshipsPageResponse.relationships);
    }
  }

  async loadRelationshipsByPage(pageNumber = 1): Promise<{
    relationships: Relationship[];
    totalPages: number
  }> {
    return new Promise((resolve) => {
      var distributorIds = [];
      this.distributorsBranches.forEach((distributor) => {
        distributorIds.push(distributor.id);
      });
      this.manageContractorsFacade.loadAllRelationships(pageNumber, distributorIds, 100);
      this.manageContractorsFacade.getAllRelationships$.pipe(takeUntil(this.unsubscribe$))
        .subscribe((response) => {
          if (response !== null && response.items.length > 0) {
            resolve({ relationships: response.items, totalPages: response.totalPages });
          }
        });
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  async loadDistributorBranchesByPage(
    pageNumber = 1
  ): Promise<{
    distributors: DistributorResponse[];
    totalPages: number
  }> {
    return new Promise((resolve) => {
      this.manageContractorsFacade.loadDistributorBranches(pageNumber);
      this.manageContractorsFacade.getDistributorBranches$
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe((distributorResponse) => {
          if (distributorResponse !== null && distributorResponse.items.length > 0) {
            resolve({ distributors: distributorResponse.items, totalPages: distributorResponse.totalPages });
          }
        });
    });
  }

  async loadContractorDetails(): Promise<{
    contractorDetails: ContactResponseItem[]
  }> {
    return new Promise((resolve) => {
      var contractorUserIds = [];
      this.relationships.forEach((element) => {
        contractorUserIds.push(element.contractorPointOfContact);
      });

      this.manageContractorsFacade.loadContractorDetails(contractorUserIds);
      this.manageContractorsFacade.getContractorDetails$
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe((contractorDetailsResponse) => {
          if (contractorDetailsResponse) {
            this.isBusy = false;
            resolve({ contractorDetails: contractorDetailsResponse.items });
          }
        });
    });
  }
}
